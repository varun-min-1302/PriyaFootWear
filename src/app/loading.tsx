import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-[60vh] flex flex-col items-center justify-center px-4 bg-background"
    >
      <div className="flex items-center gap-2.5 text-muted-foreground">
        <Loader2 className="h-5 w-5 text-foreground animate-spin motion-reduce:animate-none" />
        <span className="text-xs font-medium tracking-wide">Loading...</span>
        <span className="sr-only">Loading page content, please wait...</span>
      </div>
    </div>
  );
}
