import { cn } from "@/lib/utils";
import type { Step } from "@/types/math";
import { useEffect, useRef } from "react";

declare global {
  interface Window {
    katex: {
      renderToString: (
        latex: string,
        opts?: { throwOnError?: boolean; displayMode?: boolean },
      ) => string;
    };
  }
}

function LatexBlock({
  latex,
  display = false,
}: { latex: string; display?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    if (typeof window.katex !== "undefined") {
      try {
        ref.current.innerHTML = window.katex.renderToString(latex, {
          throwOnError: false,
          displayMode: display,
        });
      } catch {
        ref.current.textContent = latex;
      }
    } else {
      ref.current.textContent = latex;
    }
  }, [latex, display]);

  return <span ref={ref} className={display ? "block" : "inline"} />;
}

interface StepDisplayProps {
  steps: Step[];
  accentColor?: string;
}

export function StepDisplay({ steps, accentColor }: StepDisplayProps) {
  if (steps.length === 0) return null;

  return (
    <ol className="space-y-3" data-ocid="steps.list">
      {steps.map((s, i) => (
        <li
          key={s.step}
          data-ocid={`steps.item.${i + 1}`}
          className={cn(
            "flex gap-3 p-3 rounded-lg bg-muted/40 border border-border transition-smooth",
            "animate-in fade-in slide-in-from-bottom-2",
          )}
          style={{ animationDelay: `${i * 80}ms`, animationFillMode: "both" }}
        >
          {/* Step number badge */}
          <div
            className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-primary-foreground mt-0.5"
            style={{ backgroundColor: accentColor ?? "oklch(var(--primary))" }}
          >
            {s.step}
          </div>

          {/* Content */}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-foreground mb-1">
              {s.description}
            </p>
            {s.latex && (
              <div className="font-mono text-sm text-foreground/80 bg-background rounded px-3 py-1.5 border border-border overflow-x-auto">
                <LatexBlock latex={s.latex} display />
              </div>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
