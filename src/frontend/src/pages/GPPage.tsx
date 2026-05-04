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
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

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

// GP uses an orange accent
const ACCENT_GP = "oklch(0.64 0.20 48)";
const ACCENT_GP_BG =
  "color-mix(in oklch, oklch(0.64 0.20 48) 12%, transparent)";
const ACCENT_GP_FILL = "oklch(0.64 0.20 48)";
const ACCENT_GP_HIGHLIGHT = "oklch(0.74 0.22 38)";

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

interface ChartData {
  name: string;
  value: number;
  isLast: boolean;
}

function GPBarChart({ terms, n }: { terms: number[]; n: number }) {
  const display = terms.slice(0, Math.min(n, 10));
  const data: ChartData[] = display.map((val, i) => ({
    name: `T${i + 1}`,
    value: Math.abs(val), // show magnitude for display
    isLast: i === display.length - 1,
  }));

  return (
    <div className="rounded-xl border border-border bg-muted/20 p-4">
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <XAxis
            dataKey="name"
            tick={{ fontSize: 11, fill: "oklch(var(--muted-foreground))" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 10, fill: "oklch(var(--muted-foreground))" }}
            axisLine={false}
            tickLine={false}
            width={40}
          />
          <Tooltip
            cursor={{ fill: "oklch(var(--muted) / 0.4)" }}
            contentStyle={{
              borderRadius: "8px",
              background: "oklch(var(--card))",
              border: "1px solid oklch(var(--border))",
              color: "oklch(var(--foreground))",
              fontSize: 12,
            }}
            formatter={(value: number) => [value.toLocaleString(), "Value"]}
          />
          <Bar dataKey="value" radius={[4, 4, 0, 0]}>
            {data.map((entry, index) => (
              <Cell
                key={entry.name}
                fill={entry.isLast ? ACCENT_GP_HIGHLIGHT : ACCENT_GP_FILL}
                fillOpacity={0.7 + (index / data.length) * 0.3}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      {n > 10 && (
        <p className="text-xs text-muted-foreground mt-1 pl-1">
          Showing first 10 of {n} terms
        </p>
      )}
    </div>
  );
}

export function GPPage() {
  const [firstTerm, setFirstTerm] = useState("");
  const [commonRatio, setCommonRatio] = useState("");
  const [nVal, setNVal] = useState("");
  const [selectedLabel, setSelectedLabel] = useState<string | undefined>();

  const { solve, result, loading, error } = useSolver<ProgressionResult>("gp");

  function handleSolve() {
    solve({
      firstTerm: Number(firstTerm),
      commonRatio: Number(commonRatio),
      n: Number(nVal),
    });
  }

  function handleSample(params: Record<string, string | number>) {
    setFirstTerm(String(params.firstTerm ?? ""));
    setCommonRatio(String(params.commonRatio ?? ""));
    setNVal(String(params.n ?? ""));
    setSelectedLabel(String(params.label ?? ""));
    solve({
      firstTerm: Number(params.firstTerm),
      commonRatio: Number(params.commonRatio),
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
    <Layout topicTitle="Geometric Progression">
      <div
        className="px-4 md:px-8 py-8 max-w-4xl mx-auto space-y-6"
        data-ocid="gp.page"
      >
        {/* Header */}
        <div
          className="flex items-center gap-3 p-4 rounded-xl border-l-4"
          style={{ borderLeftColor: ACCENT_GP, backgroundColor: ACCENT_GP_BG }}
          data-ocid="gp.header"
        >
          <div
            className="text-3xl font-display font-bold"
            style={{ color: ACCENT_GP }}
          >
            GP
          </div>
          <div>
            <h1 className="font-display font-bold text-xl text-foreground">
              Geometric Progression
            </h1>
            <p className="text-sm text-muted-foreground">
              Find T<sub>n</sub> = ar<sup>n−1</sup> and S<sub>n</sub> = a(rⁿ −
              1) / (r − 1)
            </p>
          </div>
        </div>

        {/* Input form */}
        <Card className="p-5 space-y-4" data-ocid="gp.form">
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label
                htmlFor="gp-a"
                className="text-xs font-semibold uppercase tracking-widest text-muted-foreground"
              >
                First term (a)
              </Label>
              <Input
                id="gp-a"
                type="number"
                placeholder="e.g. 3"
                value={firstTerm}
                onChange={(e) => setFirstTerm(e.target.value)}
                data-ocid="gp.first_term.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="gp-r"
                className="text-xs font-semibold uppercase tracking-widest text-muted-foreground"
              >
                Common ratio (r)
              </Label>
              <Input
                id="gp-r"
                type="number"
                step="any"
                placeholder="e.g. 2"
                value={commonRatio}
                onChange={(e) => setCommonRatio(e.target.value)}
                data-ocid="gp.common_ratio.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="gp-n"
                className="text-xs font-semibold uppercase tracking-widest text-muted-foreground"
              >
                Term number (n)
              </Label>
              <Input
                id="gp-n"
                type="number"
                placeholder="e.g. 8"
                value={nVal}
                onChange={(e) => setNVal(e.target.value)}
                data-ocid="gp.n.input"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <SampleProblems
              topicId="gp"
              onSelect={handleSample}
              selectedLabel={selectedLabel}
            />
            <Button
              type="button"
              disabled={loading || !firstTerm || !commonRatio || !nVal}
              onClick={handleSolve}
              data-ocid="gp.solve_button"
              style={{ backgroundColor: ACCENT_GP }}
              className="text-primary-foreground font-semibold min-w-28 shrink-0"
            >
              {loading ? "Solving…" : "Solve"}
            </Button>
          </div>
        </Card>

        {/* Loading skeleton */}
        {loading && (
          <div className="space-y-3" data-ocid="gp.loading_state">
            <Skeleton className="h-20 w-full rounded-xl" />
            <Skeleton className="h-48 w-full rounded-xl" />
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div
            className="p-4 rounded-xl border border-destructive/40 bg-destructive/10 text-destructive text-sm"
            data-ocid="gp.error_state"
          >
            {error}
          </div>
        )}

        {/* Result */}
        {result && !loading && (
          <div className="space-y-5" data-ocid="gp.result_section">
            {/* Summary cards */}
            <div className="grid grid-cols-2 gap-4">
              <Card className="p-4 text-center" data-ocid="gp.nth_term_card">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1">
                  nth Term
                </p>
                <div
                  className="text-2xl font-display font-bold"
                  style={{ color: ACCENT_GP }}
                >
                  <KatexInline latex={nthTermLatex} />
                </div>
              </Card>
              <Card className="p-4 text-center" data-ocid="gp.sum_card">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1">
                  Sum of n Terms
                </p>
                <div
                  className="text-2xl font-display font-bold"
                  style={{ color: ACCENT_GP }}
                >
                  <KatexInline latex={sumLatex} />
                </div>
              </Card>
            </div>

            {/* Bar chart visualization */}
            {result.sequence.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  Exponential Growth
                </p>
                <GPBarChart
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
                <StepDisplay steps={result.steps} accentColor={ACCENT_GP} />
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
