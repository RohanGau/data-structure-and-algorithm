import { ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Visualizer } from './unit';

export function VisualizerView({ visualizer, url }: { visualizer: Visualizer; url: string }) {
  return (
    <div className="flex h-full min-h-[480px] flex-col gap-2">
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground capitalize">{visualizer.label}</span>
        <Button asChild size="sm" variant="outline" className="ml-auto">
          <a href={url} target="_blank" rel="noopener">
            <ExternalLink /> Open in new tab
          </a>
        </Button>
      </div>
      <iframe
        title={visualizer.label}
        src={url}
        className="min-h-0 flex-1 rounded-md border bg-white"
      />
    </div>
  );
}
