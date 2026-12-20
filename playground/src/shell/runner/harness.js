// Runs inside the Web Worker, before the compiled user code. Shared by the JS and DSA playgrounds.
// Provides a small Vitest-compatible surface (describe/it/expect/vi) plus `__pg.task` for async
// entry code such as demo runners. Everything reports through postMessage (see run.ts).
const post = (m) => self.postMessage(m);
// Bound, because worker timers throw "Illegal invocation" when called with another `this`.
const real = {
  setTimeout: globalThis.setTimeout.bind(globalThis),
  clearTimeout: globalThis.clearTimeout.bind(globalThis),
  setInterval: globalThis.setInterval.bind(globalThis),
  clearInterval: globalThis.clearInterval.bind(globalThis),
  Date: globalThis.Date,
};
const fmt = (a) => {
  if (typeof a === 'string') return a;
  if (a instanceof Error) return a.stack || a.message;
  if (typeof a === 'function' && a._isMockFunction) return 'vi.fn()';
  try {
    return (
      JSON.stringify(
        a,
        (_, v) =>
          typeof v === 'bigint'
            ? v + 'n'
            : v instanceof Map
              ? { Map: [...v] }
              : v instanceof Set
                ? { Set: [...v] }
                : v,
        2
      ) ?? String(a)
    );
  } catch {
    return String(a);
  }
};
for (const level of ['log', 'info', 'warn', 'error', 'debug']) {
  console[level] = (...a) => post({ type: 'console', level, text: a.map(fmt).join(' ') });
}
self.addEventListener('error', (e) => post({ type: 'error', text: e.message }));
self.addEventListener('unhandledrejection', (e) => post({ type: 'error', text: fmt(e.reason) }));

/* ── equality ─────────────────────────────────────────────────────────── */

const isObj = (v) => v !== null && typeof v === 'object';
function deepEqual(a, b, strict) {
  if (Object.is(a, b)) return true;
  if (!isObj(a) || !isObj(b)) return false;
  if (Object.getPrototypeOf(a) !== Object.getPrototypeOf(b) && strict) return false;
  if (a instanceof Error && b instanceof Error) return a.name === b.name && a.message === b.message;
  if (a instanceof real.Date && b instanceof real.Date) return a.getTime() === b.getTime();
  if (a instanceof Map && b instanceof Map) {
    return (
      a.size === b.size && [...a].every(([k, v]) => b.has(k) && deepEqual(v, b.get(k), strict))
    );
  }
  if (a instanceof Set && b instanceof Set) {
    return (
      a.size === b.size &&
      [...a].every((v) => b.has(v) || [...b].some((w) => deepEqual(v, w, strict)))
    );
  }
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a).filter((k) => strict || a[k] !== undefined);
  const kb = Object.keys(b).filter((k) => strict || b[k] !== undefined);
  if (ka.length !== kb.length) return false;
  return ka.every(
    (k) => Object.prototype.hasOwnProperty.call(b, k) && deepEqual(a[k], b[k], strict)
  );
}

/* ── vi: mocks and fake timers ────────────────────────────────────────── */

const spies = [];
function fn(impl) {
  let implementation = impl;
  const once = [];
  const state = { calls: [], results: [], instances: [] };
  const mock = function (...args) {
    state.calls.push(args);
    state.instances.push(this);
    const f = once.length ? once.shift() : implementation;
    try {
      const value = f ? f.apply(this, args) : undefined;
      state.results.push({ type: 'return', value });
      return value;
    } catch (e) {
      state.results.push({ type: 'throw', value: e });
      throw e;
    }
  };
  Object.defineProperty(state, 'lastCall', { get: () => state.calls[state.calls.length - 1] });
  mock.mock = state;
  mock._isMockFunction = true;
  mock.getMockName = () => 'vi.fn()';
  mock.mockImplementation = (f) => ((implementation = f), mock);
  mock.mockImplementationOnce = (f) => (once.push(f), mock);
  mock.mockReturnValue = (v) => mock.mockImplementation(() => v);
  mock.mockReturnValueOnce = (v) => mock.mockImplementationOnce(() => v);
  mock.mockResolvedValue = (v) => mock.mockImplementation(() => Promise.resolve(v));
  mock.mockResolvedValueOnce = (v) => mock.mockImplementationOnce(() => Promise.resolve(v));
  mock.mockRejectedValue = (v) => mock.mockImplementation(() => Promise.reject(v));
  mock.mockRejectedValueOnce = (v) => mock.mockImplementationOnce(() => Promise.reject(v));
  mock.mockClear = () => {
    state.calls.length = 0;
    state.results.length = 0;
    state.instances.length = 0;
    return mock;
  };
  mock.mockReset = () => {
    mock.mockClear();
    implementation = impl;
    once.length = 0;
    return mock;
  };
  mock.mockRestore = () => mock.mockReset();
  return mock;
}

function spyOn(obj, key) {
  const original = obj[key];
  const spy = fn(function (...a) {
    return original.apply(this, a);
  });
  spy.mockRestore = () => {
    spy.mockClear();
    obj[key] = original;
    return spy;
  };
  obj[key] = spy;
  spies.push(spy);
  return spy;
}

// A minimal clock: timers are ordered by due time, then by creation order.
let clock = null;
let seq = 0;
function schedule(cb, ms, args, every) {
  const id = ++seq;
  const delay = Math.max(0, Number(ms) || 0);
  clock.timers.set(id, {
    id,
    at: clock.now + delay,
    cb,
    args,
    every: every ? Math.max(1, delay) : 0,
  });
  return id;
}
const nextTimer = (limit) => {
  let best = null;
  for (const t of clock.timers.values())
    if (t.at <= limit && (!best || t.at < best.at || (t.at === best.at && t.id < best.id)))
      best = t;
  return best;
};
function fire(t) {
  clock.now = Math.max(clock.now, t.at);
  if (t.every) t.at += t.every;
  else clock.timers.delete(t.id);
  if (typeof t.cb === 'function') t.cb(...t.args);
}
// Let promise chains settle between timers, like Vitest's *Async timer helpers.
const yieldToEventLoop = () =>
  new Promise((r) => {
    if (typeof MessageChannel === 'function') {
      const c = new MessageChannel();
      c.port1.onmessage = () => r();
      c.port2.postMessage(0);
    } else real.setTimeout(r, 0);
  });
const LOOP_LIMIT = 10000;
const loopError = () => new Error(`Aborting after running ${LOOP_LIMIT} timers`);
const needClock = () => {
  if (!clock) throw new Error('Timers are not mocked. Call vi.useFakeTimers() first.');
};

const vi = {
  fn,
  spyOn,
  isMockFunction: (f) => typeof f === 'function' && f._isMockFunction === true,
  restoreAllMocks() {
    while (spies.length) spies.pop().mockRestore();
    return vi;
  },
  clearAllMocks: () => vi,
  resetAllMocks: () => vi,
  useFakeTimers() {
    if (clock) return vi;
    clock = { now: real.Date.now(), timers: new Map() };
    const c = clock;
    class FakeDate extends real.Date {
      constructor(...a) {
        if (a.length) super(...a);
        else super(c.now);
      }
      static now() {
        return c.now;
      }
    }
    globalThis.Date = FakeDate;
    globalThis.setTimeout = (cb, ms, ...args) => schedule(cb, ms, args, false);
    globalThis.setInterval = (cb, ms, ...args) => schedule(cb, ms, args, true);
    globalThis.clearTimeout = globalThis.clearInterval = (id) => void c.timers.delete(id);
    return vi;
  },
  useRealTimers() {
    clock = null;
    Object.assign(globalThis, real);
    return vi;
  },
  isFakeTimers: () => clock !== null,
  getTimerCount: () => (clock ? clock.timers.size : 0),
  clearAllTimers() {
    clock?.timers.clear();
    return vi;
  },
  setSystemTime(t) {
    needClock();
    clock.now = typeof t === 'number' ? t : new real.Date(t).getTime();
    return vi;
  },
  advanceTimersByTime(ms) {
    needClock();
    const target = clock.now + ms;
    for (let i = 0, t; (t = nextTimer(target)); i++) {
      if (i >= LOOP_LIMIT) throw loopError();
      fire(t);
    }
    clock.now = target;
    return vi;
  },
  async advanceTimersByTimeAsync(ms) {
    needClock();
    const target = clock.now + ms;
    await yieldToEventLoop();
    for (let i = 0, t; (t = nextTimer(target)); i++) {
      if (i >= LOOP_LIMIT) throw loopError();
      fire(t);
      await yieldToEventLoop();
    }
    clock.now = target;
    return vi;
  },
  runAllTimers() {
    needClock();
    for (let i = 0, t; (t = nextTimer(Infinity)); i++) {
      if (i >= LOOP_LIMIT) throw loopError();
      fire(t);
    }
    return vi;
  },
  async runAllTimersAsync() {
    needClock();
    await yieldToEventLoop();
    for (let i = 0, t; (t = nextTimer(Infinity)); i++) {
      if (i >= LOOP_LIMIT) throw loopError();
      fire(t);
      await yieldToEventLoop();
    }
    return vi;
  },
  runOnlyPendingTimers() {
    needClock();
    const due = [...clock.timers.values()].map((t) => t.at);
    return due.length ? vi.advanceTimersByTime(Math.max(...due) - clock.now) : vi;
  },
};

/* ── expect ───────────────────────────────────────────────────────────── */

class AssertionError extends Error {}
const calls = (m) => {
  if (!vi.isMockFunction(m)) throw new AssertionError(`${fmt(m)} is not a spy or a call to a spy`);
  return m.mock.calls;
};
const calledWith = (args, expected) => deepEqual(args, expected, false);
function makeMatchers(actual, negate) {
  const check = (pass, msg) => {
    if (!!pass === negate) throw new AssertionError(negate ? 'not: ' + msg : msg);
  };
  const m = {
    toBe: (e) => check(Object.is(actual, e), `expected ${fmt(actual)} to be ${fmt(e)}`),
    toEqual: (e) =>
      check(deepEqual(actual, e, false), `expected ${fmt(actual)} to equal ${fmt(e)}`),
    toStrictEqual: (e) =>
      check(deepEqual(actual, e, true), `expected ${fmt(actual)} to strictly equal ${fmt(e)}`),
    toBeTruthy: () => check(!!actual, `expected ${fmt(actual)} to be truthy`),
    toBeFalsy: () => check(!actual, `expected ${fmt(actual)} to be falsy`),
    toBeNull: () => check(actual === null, `expected ${fmt(actual)} to be null`),
    toBeUndefined: () => check(actual === undefined, `expected ${fmt(actual)} to be undefined`),
    toBeDefined: () => check(actual !== undefined, `expected value to be defined`),
    toBeNaN: () => check(Number.isNaN(actual), `expected ${fmt(actual)} to be NaN`),
    toBeInstanceOf: (c) =>
      check(actual instanceof c, `expected ${fmt(actual)} to be an instance of ${c?.name}`),
    toBeGreaterThan: (e) => check(actual > e, `expected ${fmt(actual)} > ${fmt(e)}`),
    toBeGreaterThanOrEqual: (e) => check(actual >= e, `expected ${fmt(actual)} >= ${fmt(e)}`),
    toBeLessThan: (e) => check(actual < e, `expected ${fmt(actual)} < ${fmt(e)}`),
    toBeLessThanOrEqual: (e) => check(actual <= e, `expected ${fmt(actual)} <= ${fmt(e)}`),
    toBeCloseTo: (e, d = 2) =>
      check(
        Math.abs(actual - e) < Math.pow(10, -d) / 2,
        `expected ${fmt(actual)} to be close to ${fmt(e)}`
      ),
    toHaveLength: (n) =>
      check(actual?.length === n, `expected length ${actual?.length} to be ${n}`),
    toHaveProperty: (k) =>
      check(isObj(actual) && k in actual, `expected ${fmt(actual)} to have property ${k}`),
    toContain: (e) => check(actual?.includes?.(e), `expected ${fmt(actual)} to contain ${fmt(e)}`),
    toContainEqual: (e) =>
      check(
        [...actual].some((v) => deepEqual(v, e, false)),
        `expected ${fmt(actual)} to contain equal ${fmt(e)}`
      ),
    toMatch: (re) =>
      check(
        typeof re === 'string' ? actual.includes(re) : re.test(actual),
        `expected ${fmt(actual)} to match ${re}`
      ),
    toThrow: (exp) => {
      let thrown,
        didThrow = false;
      try {
        actual();
      } catch (e) {
        thrown = e;
        didThrow = true;
      }
      const ok =
        didThrow &&
        (exp === undefined ||
          (exp instanceof Error ? thrown?.message === exp.message : false) ||
          (typeof exp === 'string'
            ? String(thrown?.message).includes(exp)
            : exp instanceof RegExp
              ? exp.test(thrown?.message)
              : typeof exp === 'function' && thrown instanceof exp));
      check(ok, `expected function to throw${exp ? ' ' + exp : ''}`);
    },
    toHaveBeenCalled: () => check(calls(actual).length > 0, `expected spy to have been called`),
    toHaveBeenCalledTimes: (n) => {
      const got = calls(actual).length;
      check(got === n, `expected spy to have been called ${n} times, but got ${got} times`);
    },
    toHaveBeenCalledWith: (...e) =>
      check(
        calls(actual).some((a) => calledWith(a, e)),
        `expected spy to have been called with ${fmt(e)}; calls: ${fmt(calls(actual))}`
      ),
    toHaveBeenLastCalledWith: (...e) => {
      const all = calls(actual);
      check(
        all.length > 0 && calledWith(all[all.length - 1], e),
        `expected last call to be ${fmt(e)}; calls: ${fmt(all)}`
      );
    },
    toHaveBeenNthCalledWith: (n, ...e) => {
      const all = calls(actual);
      check(
        all.length >= n && calledWith(all[n - 1], e),
        `expected call ${n} to be ${fmt(e)}; calls: ${fmt(all)}`
      );
    },
  };
  return m;
}
function expect(actual) {
  const m = makeMatchers(actual, false);
  m.not = makeMatchers(actual, true);
  const viaPromise = (settle) =>
    new Proxy(
      {},
      {
        get:
          (_, k) =>
          async (...a) =>
            makeMatchers(await settle(), false)[k](...a),
      }
    );
  m.resolves = viaPromise(() => actual);
  m.rejects = new Proxy(
    {},
    {
      get:
        (_, k) =>
        async (...a) => {
          let reason,
            rejected = false;
          try {
            await actual;
          } catch (e) {
            reason = e;
            rejected = true;
          }
          if (!rejected) throw new AssertionError('expected promise to reject');
          return (
            k === 'toThrow'
              ? makeMatchers(() => {
                  throw reason;
                }, false)
              : makeMatchers(reason, false)
          )[k](...a);
        },
    }
  );
  return m;
}

/* ── suites ───────────────────────────────────────────────────────────── */

const newSuite = (name) => ({
  name,
  children: [],
  tests: [],
  hooks: { beforeAll: [], afterAll: [], beforeEach: [], afterEach: [] },
});
const root = newSuite('');
let hasOnly = false;
let current = root;
function describe(name, fn) {
  const suite = newSuite(name);
  current.children.push(suite);
  const prev = current;
  current = suite;
  try {
    fn();
  } finally {
    current = prev;
  }
}
const addTest = (name, fn, status, only = false) => {
  hasOnly ||= only;
  current.tests.push({ name, fn, status, only });
};
const addHook = (k) => (fn) => current.hooks[k].push(fn);
function it(name, fn) {
  addTest(name, fn, 'run');
}
it.skip = (name) => addTest(name, null, 'skipped');
it.todo = (name) => addTest(name, null, 'todo');
it.only = (name, fn) => addTest(name, fn, 'run', true);
describe.only = describe;
describe.skip = (name) => addTest(`${name} (suite skipped)`, null, 'skipped');
const format = (tpl, args) => {
  let i = 0;
  return tpl.replace(/%([sdifjoOp%])/g, (_, c) => {
    if (c === '%') return '%';
    const v = args[i++];
    return c === 's'
      ? String(v)
      : c === 'd' || c === 'i' || c === 'f'
        ? String(Number(v))
        : JSON.stringify(v);
  });
};
it.each = (table) => (name, fn) => {
  for (const row of table) {
    const args = Array.isArray(row) ? row : [row];
    addTest(format(name, args), () => fn(...args), 'run');
  }
};
describe.each = (table) => (name, fn) => {
  for (const row of table) {
    const args = Array.isArray(row) ? row : [row];
    describe(format(name, args), () => fn(...args));
  }
};
it.skip.each = () => () => {};
const test = it;
const beforeAll = addHook('beforeAll'),
  afterAll = addHook('afterAll'),
  beforeEach = addHook('beforeEach'),
  afterEach = addHook('afterEach');

async function runSuite(suite, prefix, chain) {
  const label = suite.name ? [...prefix, suite.name] : prefix;
  const suites = [...chain, suite];
  const failAll = async (fn) => {
    try {
      await fn();
      return null;
    } catch (e) {
      return e?.message ?? String(e);
    }
  };
  for (const h of suite.hooks.beforeAll) await h();
  for (const t of suite.tests) {
    const name = [...label, t.name].join(' › ');
    if (t.status !== 'run' || (hasOnly && !t.only)) {
      post({ type: 'test', name, status: t.status === 'todo' ? 'todo' : 'skipped' });
      continue;
    }
    const start = performance.now();
    let error = null;
    try {
      for (const s of suites) for (const h of s.hooks.beforeEach) await h();
      await t.fn();
    } catch (e) {
      error = e?.message ?? String(e);
    }
    for (const s of [...suites].reverse())
      for (const h of s.hooks.afterEach) {
        error ??= await failAll(h);
      }
    post({
      type: 'test',
      name,
      status: error === null ? 'pass' : 'fail',
      error: error ?? undefined,
      ms: performance.now() - start,
    });
  }
  for (const c of suite.children) await runSuite(c, label, suites);
  for (const h of suite.hooks.afterAll) await h();
}

const tasks = [];
globalThis.__pg = {
  describe,
  it,
  test,
  expect,
  vi,
  beforeAll,
  afterAll,
  beforeEach,
  afterEach,
  post,
  /** Queue async work (e.g. demo cases); `finish` awaits it before running the suites. */
  task: (fn) => void tasks.push(fn),
  fail: (e) => post({ type: 'error', text: fmt(e) }),
  async finish() {
    try {
      for (const t of tasks) await t();
      await runSuite(root, [], []);
      vi.useRealTimers();
      await new Promise((r) => real.setTimeout(r, 30));
    } catch (e) {
      post({ type: 'error', text: fmt(e) }); // e.g. a throwing beforeAll/afterAll hook
    } finally {
      post({ type: 'done' });
    }
  },
};
