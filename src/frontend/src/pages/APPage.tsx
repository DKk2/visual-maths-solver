import { Layout } from "@/components/layout/Layout";
import { SampleProblems } from "@/components/shared/SampleProblems";
import { StepDisplay } from "@/components/shared/StepDisplay";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useSolver } from "@/hooks/use-solver";
import type { ProgressionResult } from "@/types/math";
import { useEffect, useRef, useState } from "react";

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

const ACCENT = "oklch(var(--topic-apgp))";
const ACCENT_BG =
  "color-mix(in oklch, oklch(var(--topic-apgp)) 12%, transparent)";

function KatexInline({ latex }: { latex: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    if (typeof window.katex !== "undefined") {
      try {
        ref.current.innerHTML = window.katex.renderToString(latex, {
          throwOnError: false,
        });
      } catch {
        ref.current.textContent = latex;
      }
    } else {
      ref.current.textContent = latex;
    }
  }, [latex]);
  return <span ref={ref} className="inline" />;
}

// AP Number Line SVG visualization
function APNumberLine({ terms, n }: { terms: number[]; n: number }) {
  const display = terms.slice(0, Math.min(n, 12));
  const dotSpacing = 80;
  const padding = 40;
  const svgWidth = padding * 2 + (display.length - 1) * dotSpacing;
  const svgHeight = 90;
  const cy = 44;

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-muted/20 p-3">
      <svg
        width={svgWidth}
        height={svgHeight}
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        style={{ minWidth: 240 }}
        role="img"
        aria-label="Arithmetic progression number line"
      >
        <title>Arithmetic progression number line</title>
        {/* Main line */}
        <line
          x1={padding - 12}
          y1={cy}
          x2={padding + (display.length - 1) * dotSpacing + 12}
          y2={cy}
          stroke="var(--tw-border-style, oklch(var(--border)))"
          strokeWidth={1.5}
          style={{ stroke: "oklch(var(--border))" }}
        />

        {display.map((val, i) => {
          const x = padding + i * dotSpacing;
          const isLast = i === display.length - 1;
          const isHighlighted =
            i === display.length - 1 && display.length === Math.min(n, 12);

          return (
            <g key={val}>
              {/* Arrow showing +d between dots */}
              {i < display.length - 1 && (
                <>
                  <line
                    x1={x + 14}
                    y1={cy - 16}
                    x2={x + dotSpacing - 14}
                    y2={cy - 16}
                    strokeWidth={1.5}
                    strokeDasharray="3 2"
                    style={{ stroke: ACCENT, opacity: 0.6 }}
                  />
                  <polygon
                    points={`${x + dotSpacing - 10},${cy - 19} ${x + dotSpacing - 4},${cy - 16} ${x + dotSpacing - 10},${cy - 13}`}
                    style={{ fill: ACCENT, opacity: 0.6 }}
                  />
                </>
              )}

              {/* Dot */}
              <circle
                cx={x}
                cy={cy}
                r={isHighlighted ? 9 : 7}
                style={{
                  fill: isHighlighted ? ACCENT : ACCENT_BG,
                  stroke: ACCENT,
                  strokeWidth: isHighlighted ? 2.5 : 1.5,
                }}
              />

              {/* Term index label above */}
              <text
                x={x}
                y={cy - 22}
                textAnchor="middle"
                fontSize={9}
                style={{
                  fill: "oklch(var(--muted-foreground))",
                  fontFamily: "var(--font-body)",
                }}
              >
                T{i + 1}
              </text>

              {/* Value label below */}
              <text
                x={x}
                y={cy + 22}
                textAnchor="middle"
                fontSize={isLast ? 11 : 10}
                fontWeight={isLast ? "700" : "500"}
                style={{
                  fill: isLast ? ACCENT : "oklch(var(--foreground))",
                  fontFamily: "var(--font-mono)",
                }}
              >
                {Number.isInteger(val) ? val : val.toFixed(2)}
              </text>
            </g>
          );
        })}
      </svg>
      {n > 12 && (
        <p className="text-xs text-muted-foreground mt-1 pl-1">
          Showing first 12 of {n} terms
        </p>
      )}
    </div>
  );
}

export function APPage() {
  const [firstTerm, setFirstTerm] = useState("");
  const [commonDiff, setCommonDiff] = useState("");
  const [nVal, setNVal] = useState("");
  const [selectedLabel, setSelectedLabel] = useState<string | undefined>();

  const { solve, result, loading, error } = useSolver<ProgressionResult>("ap");

  function handleSolve() {
    solve({
      firstTerm: Number(firstTerm),
      commonDiff: Number(commonDiff),
      n: Number(nVal),
    });
  }

  function handleSample(params: Record<string, string | number>) {
    setFirstTerm(String(params.firstTerm ?? ""));
    setCommonDiff(String(params.commonDiff ?? ""));
    setNVal(String(params.n ?? ""));
    setSelectedLabel(String(params.label ?? ""));
    solve({
      firstTerm: Number(params.firstTerm),
      commonDiff: Number(params.commonDiff),
      n: Number(params.n),
    });
  }

  const nthTermLatex = result
    ? `T_{${result.n ?? "n"}} = ${Number.isInteger(result.nthTerm) ? result.nthTerm : result.nthTerm.toFixed(4)}`
    : "";
  const sumLatex = result
    ? `S_{${result.n ?? "n"}} = ${Number.isInteger(result.sum) ? result.sum : result.sum.toFixed(4)}`
    : "";

  return (
    <Layout topicTitle="Arithmetic Progression">
      <div
        className="px-4 md:px-8 py-8 max-w-4xl mx-auto space-y-6"
        data-ocid="ap.page"
      >
        {/* Header */}
        <div
          className="flex items-center gap-3 p-4 rounded-xl border-l-4"
          style={{ borderLeftColor: ACCENT, backgroundColor: ACCENT_BG }}
          data-ocid="ap.header"
        >
          <div
            className="text-3xl font-display font-bold"
            style={{ color: ACCENT }}
          >
            AP
          </div>
          <div>
            <h1 className="font-display font-bold text-xl text-foreground">
              Arithmetic Progression
            </h1>
            <p className="text-sm text-muted-foreground">
              Find T<sub>n</sub> = a + (n−1)d and S<sub>n</sub> = n/2 · [2a +
              (n−1)d]
            </p>
          </div>
        </div>

        {/* Input form */}
        <Card className="p-5 space-y-4" data-ocid="ap.form">
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label
                htmlFor="ap-a"
                className="text-xs font-semibold uppercase tracking-widest text-muted-foreground"
              >
                First term (a)
              </Label>
              <Input
                id="ap-a"
                type="number"
                placeholder="e.g. 2"
                value={firstTerm}
                onChange={(e) => setFirstTerm(e.target.value)}
                data-ocid="ap.first_term.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="ap-d"
                className="text-xs font-semibold uppercase tracking-widest text-muted-foreground"
              >
                Common diff (d)
              </Label>
              <Input
                id="ap-d"
                type="number"
                placeholder="e.g. 3"
                value={commonDiff}
                onChange={(e) => setCommonDiff(e.target.value)}
                data-ocid="ap.common_diff.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="ap-n"
                className="text-xs font-semibold uppercase tracking-widest text-muted-foreground"
              >
                Term number (n)
              </Label>
              <Input
                id="ap-n"
                type="number"
                placeholder="e.g. 10"
                value={nVal}
                onChange={(e) => setNVal(e.target.value)}
                data-ocid="ap.n.input"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <SampleProblems
              topicId="ap"
              onSelect={handleSample}
              selectedLabel={selectedLabel}
            />
            <Button
              type="button"
              disabled={loading || !firstTerm || !commonDiff || !nVal}
              onClick={handleSolve}
              data-ocid="ap.solve_button"
              style={{ backgroundColor: ACCENT }}
              className="text-primary-foreground font-semibold min-w-28 shrink-0"
            >
              {loading ? "Solving…" : "Solve"}
            </Button>
          </div>
        </Card>

        {/* Loading skeleton */}
        {loading && (
          <div className="space-y-3" data-ocid="ap.loading_state">
            <Skeleton className="h-20 w-full rounded-xl" />
            <Skeleton className="h-32 w-full rounded-xl" />
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div
            className="p-4 rounded-xl border border-destructive/40 bg-destructive/10 text-destructive text-sm"
            data-ocid="ap.error_state"
          >
            {error}
          </div>
        )}

        {/* Result */}
        {result && !loading && (
          <div className="space-y-5" data-ocid="ap.result_section">
            {/* Summary cards */}
            <div className="grid grid-cols-2 gap-4">
              <Card className="p-4 text-center" data-ocid="ap.nth_term_card">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1">
                  nth Term
                </p>
                <div
                  className="text-2xl font-display font-bold"
                  style={{ color: ACCENT }}
                >
                  <KatexInline latex={nthTermLatex} />
                </div>
              </Card>
              <Card className="p-4 text-center" data-ocid="ap.sum_card">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1">
                  Sum of n Terms
                </p>
                <div
                  className="text-2xl font-display font-bold"
                  style={{ color: ACCENT }}
                >
                  <KatexInline latex={sumLatex} />
                </div>
              </Card>
            </div>

            {/* Number line visualization */}
            {result.sequence.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  Number Line
                </p>
                <APNumberLine
                  terms={result.sequence}
                  n={result.n ?? result.sequence.length}
                />
              </div>
            )}

            {/* Steps */}
            {result.steps.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  Step-by-Step Solution
                </p>
                <StepDisplay steps={result.steps} accentColor={ACCENT} />
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
