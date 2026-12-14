// Runs inside the Web Worker, before the compiled user code.
const post = (m) => self.postMessage(m);
const fmt = (a) => {
  if (typeof a === 'string') return a;
  if (a instanceof Error) return a.stack || a.message;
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

const isObj = (v) => v !== null && typeof v === 'object';
function deepEqual(a, b, strict) {
  if (Object.is(a, b)) return true;
  if (!isObj(a) || !isObj(b)) return false;
  if (Object.getPrototypeOf(a) !== Object.getPrototypeOf(b) && strict) return false;
  if (a instanceof Error && b instanceof Error) return a.name === b.name && a.message === b.message;
  if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime();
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

class AssertionError extends Error {}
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
            ? String(thrown.message).includes(exp)
            : exp instanceof RegExp
              ? exp.test(thrown.message)
              : thrown instanceof exp));
      check(ok, `expected function to throw${exp ? ' ' + exp : ''}`);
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

globalThis.__dsa = {
  describe,
  it,
  test,
  expect,
  beforeAll,
  afterAll,
  beforeEach,
  afterEach,
  fail: (e) => post({ type: 'error', text: fmt(e) }),
  async finish() {
    try {
      await runSuite(root, [], []);
      await new Promise((r) => setTimeout(r, 30));
    } catch (e) {
      post({ type: 'error', text: fmt(e) }); // e.g. a throwing beforeAll/afterAll hook
    } finally {
      post({ type: 'done' });
    }
  },
};
