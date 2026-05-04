import { Layout } from "@/components/layout/Layout";
import { SampleProblems } from "@/components/shared/SampleProblems";
import { StepDisplay } from "@/components/shared/StepDisplay";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TOPIC_MAP } from "@/config/topics";
import { useSolver } from "@/hooks/use-solver";
import type { AlgebraResult } from "@/types/math";
import { AlertCircle, Loader2, TrendingUp, Variable } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const ACCENT = "#f59e0b";

function KaTeXSpan({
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

// ─── Custom dot to highlight solution point ──────────────────────────────────
interface CustomDotProps {
  cx?: number;
  cy?: number;
  payload?: { x: number; y: number };
  solutionX: number | null;
}

function SolutionDot({ cx = 0, cy = 0, payload, solutionX }: CustomDotProps) {
  if (!payload || solutionX === null) return null;
  const isRoot = Math.abs(payload.x - solutionX) < 0.05;
  if (!isRoot) return null;
  return (
    <>
      <circle
        cx={cx}
        cy={cy}
        r={8}
        fill={ACCENT}
        stroke="white"
        strokeWidth={2}
      />
      <circle cx={cx} cy={cy} r={4} fill="white" />
    </>
  );
}

// ─── AlgebraPage ─────────────────────────────────────────────────────────────
export function AlgebraPage() {
  const topic = TOPIC_MAP.algebra;
  const { solve, result, loading, error } = useSolver<AlgebraResult>("algebra");

  const [equation, setEquation] = useState("");
  const [variable, setVariable] = useState("x");
  const [selectedSample, setSelectedSample] = useState<string | undefined>();

  function handleSolve() {
    if (!equation.trim()) return;
    solve({ equation: equation.trim(), variable: variable.trim() || "x" });
  }

  function handleSampleSelect(params: Record<string, string | number>) {
    const eq = String(params.equation ?? "");
    const v = String(params.variable ?? "x");
    setEquation(eq);
    setVariable(v);
    setSelectedSample(eq);
    solve({ equation: eq, variable: v });
  }

  // Parse numeric solution for reference line
  const solutionX: number | null =
    result?.answer != null ? Number.parseFloat(result.answer) : null;
  const solutionIsNumeric = solutionX !== null && !Number.isNaN(solutionX);

  return (
    <Layout topicTitle="Algebra">
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* ── Topic header ── */}
        <div
          className="topic-accent-algebra mb-8 pl-4 py-3 rounded-r-lg bg-card border border-border border-l-0 shadow-sm"
          data-ocid="algebra.page"
        >
          <div className="flex items-center gap-3">
            <div
              className="flex items-center justify-center w-10 h-10 rounded-lg"
              style={{ backgroundColor: `${ACCENT}22` }}
            >
              <Variable size={22} style={{ color: ACCENT }} />
            </div>
            <div>
              <h1 className="font-display font-bold text-2xl text-foreground leading-tight">
                Algebra Solver
              </h1>
              <p className="text-muted-foreground text-sm mt-0.5">
                {topic?.description}
              </p>
            </div>
          </div>
        </div>

        {/* ── Two-column layout ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* ── LEFT: Input + Result + Steps ── */}
          <div className="flex flex-col gap-6">
            {/* Input Card */}
            <Card className="p-5 border-border shadow-sm bg-card">
              <h2 className="font-display font-semibold text-lg text-foreground mb-4">
                Enter Equation
              </h2>

              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="algebra-eq"
                    className="text-sm font-medium text-foreground"
                  >
                    Equation
                  </Label>
                  <Input
                    id="algebra-eq"
                    data-ocid="algebra.equation.input"
                    placeholder="e.g. 2x + 6 = 10"
                    value={equation}
                    onChange={(e) => setEquation(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSolve()}
                    className="font-mono"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="algebra-var"
                    className="text-sm font-medium text-foreground"
                  >
                    Variable
                  </Label>
                  <Input
                    id="algebra-var"
                    data-ocid="algebra.variable.input"
                    placeholder="x"
                    value={variable}
                    onChange={(e) => setVariable(e.target.value)}
                    className="font-mono w-24"
                    maxLength={4}
                  />
                </div>

                <Button
                  type="button"
                  data-ocid="algebra.solve_button"
                  onClick={handleSolve}
                  disabled={loading || !equation.trim()}
                  className="w-full font-semibold"
                  style={{ backgroundColor: ACCENT, color: "#fff" }}
                >
                  {loading ? (
                    <>
                      <Loader2 size={16} className="mr-2 animate-spin" />
                      Solving…
                    </>
                  ) : (
                    "Solve"
                  )}
                </Button>
              </div>

              {/* Sample Problems */}
              <div className="mt-4 pt-4 border-t border-border">
                <SampleProblems
                  topicId="algebra"
                  onSelect={handleSampleSelect}
                  selectedLabel={selectedSample}
                />
              </div>
            </Card>

            {/* Error state */}
            {error && (
              <div
                data-ocid="algebra.error_state"
                className="flex items-start gap-3 p-4 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive"
              >
                <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
                <p className="text-sm">{error}</p>
              </div>
            )}

            {/* Loading state skeleton */}
            {loading && (
              <div
                data-ocid="algebra.loading_state"
                className="flex flex-col gap-3"
              >
                <div className="h-24 rounded-xl bg-muted/50 animate-pulse" />
                <div className="h-4 w-3/4 rounded bg-muted/50 animate-pulse" />
                <div className="h-4 w-1/2 rounded bg-muted/50 animate-pulse" />
              </div>
            )}

            {/* Result */}
            {result && !loading && (
              <div
                data-ocid="algebra.success_state"
                className="flex flex-col gap-5 animate-in fade-in slide-in-from-bottom-3"
              >
                {/* Answer card */}
                <Card
                  className="p-5 border-2 bg-card shadow-sm"
                  style={{ borderColor: `${ACCENT}55` }}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className="flex-shrink-0 flex items-center justify-center w-9 h-9 rounded-full"
                      style={{ backgroundColor: `${ACCENT}22` }}
                    >
                      <TrendingUp size={18} style={{ color: ACCENT }} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">
                        Solution
                      </p>
                      <div
                        className="font-display font-bold text-foreground text-xl overflow-x-auto py-1"
                        data-ocid="algebra.result.card"
                      >
                        <KaTeXSpan
                          latex={
                            result.variable
                              ? `${result.variable} = ${result.answer}`
                              : result.answer
                          }
                          display
                        />
                      </div>
                      <p className="text-xs text-muted-foreground mt-2 font-mono truncate">
                        {result.equation}
                      </p>
                    </div>
                  </div>
                </Card>

                {/* Steps */}
                {result.steps.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
                      Step-by-step solution
                    </p>
                    <StepDisplay steps={result.steps} accentColor={ACCENT} />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ── RIGHT: Graph ── */}
          <div className="flex flex-col gap-4">
            <Card className="p-5 border-border shadow-sm bg-card flex-1 min-h-[380px]">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp size={16} style={{ color: ACCENT }} />
                <h2 className="font-display font-semibold text-base text-foreground">
                  {result?.equation ? `f(x) = ${result.equation}` : "Graph"}
                </h2>
              </div>

              {result && result.graphPoints.length > 0 ? (
                <div data-ocid="algebra.chart" className="w-full h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={result.graphPoints}
                      margin={{ top: 10, right: 16, left: 0, bottom: 10 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="oklch(var(--border))"
                        opacity={0.5}
                      />
                      <XAxis
                        dataKey="x"
                        type="number"
                        domain={["auto", "auto"]}
                        tickFormatter={(v: number) =>
                          Number.isInteger(v) ? String(v) : v.toFixed(1)
                        }
                        tick={{
                          fontSize: 11,
                          fill: "oklch(var(--muted-foreground))",
                        }}
                        label={{
                          value: "x",
                          position: "insideBottomRight",
                          offset: -4,
                          style: {
                            fontSize: 11,
                            fill: "oklch(var(--muted-foreground))",
                          },
                        }}
                      />
                      <YAxis
                        type="number"
                        domain={["auto", "auto"]}
                        tickFormatter={(v: number) =>
                          Number.isInteger(v) ? String(v) : v.toFixed(1)
                        }
                        tick={{
                          fontSize: 11,
                          fill: "oklch(var(--muted-foreground))",
                        }}
                        label={{
                          value: "f(x)",
                          angle: -90,
                          position: "insideLeft",
                          offset: 8,
                          style: {
                            fontSize: 11,
                            fill: "oklch(var(--muted-foreground))",
                          },
                        }}
                        width={46}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "oklch(var(--card))",
                          border: "1px solid oklch(var(--border))",
                          borderRadius: "6px",
                          fontSize: 12,
                          color: "oklch(var(--foreground))",
                        }}
                        formatter={(val: number) => [val.toFixed(4), "f(x)"]}
                        labelFormatter={(v: number) => `x = ${v}`}
                      />
                      {/* y = 0 reference line */}
                      <ReferenceLine
                        y={0}
                        stroke="oklch(var(--muted-foreground))"
                        strokeDasharray="4 2"
                        strokeWidth={1.5}
                      />
                      {/* x = solution reference line */}
                      {solutionIsNumeric && (
                        <ReferenceLine
                          x={solutionX!}
                          stroke={ACCENT}
                          strokeDasharray="5 3"
                          strokeWidth={1.5}
                          label={{
                            value: `x=${solutionX}`,
                            position: "top",
                            style: {
                              fontSize: 11,
                              fill: ACCENT,
                              fontWeight: 600,
                            },
                          }}
                        />
                      )}
                      <Line
                        type="monotone"
                        dataKey="y"
                        stroke={ACCENT}
                        strokeWidth={2.5}
                        dot={
                          <SolutionDot
                            solutionX={solutionIsNumeric ? solutionX : null}
                          />
                        }
                        activeDot={{
                          r: 5,
                          stroke: ACCENT,
                          fill: "white",
                          strokeWidth: 2,
                        }}
                        isAnimationActive
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div
                  data-ocid="algebra.chart.empty_state"
                  className="flex flex-col items-center justify-center h-64 text-muted-foreground"
                >
                  <TrendingUp size={36} className="mb-3 opacity-25" />
                  <p className="text-sm font-medium">
                    Graph will appear after solving
                  </p>
                  <p className="text-xs mt-1 opacity-70">
                    Enter an equation and press Solve
                  </p>
                </div>
              )}
            </Card>

            {/* Quick tips */}
            {!result && !loading && (
              <Card className="p-4 border-border bg-muted/30">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">
                  Tips
                </p>
                <ul className="text-xs text-muted-foreground space-y-1 list-disc list-inside">
                  <li>
                    Write equations using standard notation, e.g.{" "}
                    <code className="font-mono text-foreground/80">
                      2x + 6 = 10
                    </code>
                  </li>
                  <li>
                    Use <code className="font-mono text-foreground/80">/</code>{" "}
                    for division:{" "}
                    <code className="font-mono text-foreground/80">
                      x/2 + 3 = 7
                    </code>
                  </li>
                  <li>Choose any single-letter variable (default: x)</li>
                </ul>
              </Card>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
