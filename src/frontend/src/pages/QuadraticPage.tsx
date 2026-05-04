import { Layout } from "@/components/layout/Layout";
import { SampleProblems } from "@/components/shared/SampleProblems";
import { StepDisplay } from "@/components/shared/StepDisplay";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TOPIC_MAP } from "@/config/topics";
import { useSolver } from "@/hooks/use-solver";
import { cn } from "@/lib/utils";
import type { QuadraticResult } from "@/types/math";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

// KaTeX global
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

function KatexSpan({
  latex,
  display = false,
  className,
}: {
  latex: string;
  display?: boolean;
  className?: string;
}) {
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
  return (
    <span ref={ref} className={cn(display ? "block" : "inline", className)} />
  );
}

function buildEquationLatex(a: string, b: string, c: string): string {
  const av = Number.parseFloat(a) || 0;
  const bv = Number.parseFloat(b) || 0;
  const cv = Number.parseFloat(c) || 0;

  const aTerm = av === 1 ? "x^2" : av === -1 ? "-x^2" : `${av}x^2`;
  let bTerm = "";
  if (bv > 0) bTerm = bv === 1 ? "+x" : `+${bv}x`;
  else if (bv < 0) bTerm = bv === -1 ? "-x" : `${bv}x`;

  let cTerm = "";
  if (cv > 0) cTerm = `+${cv}`;
  else if (cv < 0) cTerm = `${cv}`;

  return `${aTerm}${bTerm}${cTerm} = 0`;
}

function DiscriminantBadge({ disc }: { disc: number }) {
  if (disc > 0) {
    return (
      <Badge
        className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-700"
        data-ocid="quadratic.discriminant_badge"
      >
        Δ = {disc.toFixed(4)} — Two real roots
      </Badge>
    );
  }
  if (disc === 0) {
    return (
      <Badge
        className="bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 border-amber-200 dark:border-amber-700"
        data-ocid="quadratic.discriminant_badge"
      >
        Δ = 0 — One repeated root
      </Badge>
    );
  }
  return (
    <Badge
      className="bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300 border-red-200 dark:border-red-700"
      data-ocid="quadratic.discriminant_badge"
    >
      Δ = {disc.toFixed(4)} — Complex roots
    </Badge>
  );
}

const EMERALD = "#10b981";
const ROOT_COLOR = "#ef4444";
const ROOT2_COLOR = "#10b981";
const VERTEX_COLOR = "#3b82f6";

export function QuadraticPage() {
  const topic = TOPIC_MAP.quadratic;
  const accentColor = topic?.accentColor ?? EMERALD;

  const [a, setA] = useState("1");
  const [b, setB] = useState("-5");
  const [c, setC] = useState("6");
  const [selectedLabel, setSelectedLabel] = useState<string | undefined>(
    undefined,
  );

  const { solve, result, loading, error } =
    useSolver<QuadraticResult>("quadratic");

  const handleSolve = useCallback(() => {
    const av = Number.parseFloat(a);
    const bv = Number.parseFloat(b);
    const cv = Number.parseFloat(c);
    if (Number.isNaN(av) || Number.isNaN(bv) || Number.isNaN(cv)) return;
    solve({ a: av, b: bv, c: cv });
  }, [a, b, c, solve]);

  const handleSampleSelect = useCallback(
    (params: Record<string, string | number>) => {
      setA(String(params.a ?? 1));
      setB(String(params.b ?? 0));
      setC(String(params.c ?? 0));
      const foundLabel = topic?.sampleProblems.find(
        (p) =>
          p.params.a === params.a &&
          p.params.b === params.b &&
          p.params.c === params.c,
      )?.label;
      setSelectedLabel(foundLabel);
      // auto-solve
      solve({
        a: Number(params.a ?? 1),
        b: Number(params.b ?? 0),
        c: Number(params.c ?? 0),
      });
    },
    [solve, topic],
  );

  const equationLatex = buildEquationLatex(a, b, c);

  const graphPoints = result?.parabolaPoints ?? [];
  const disc = result?.discriminant ?? 0;
  const rootType =
    disc > 0 ? "real-distinct" : disc === 0 ? "real-equal" : "complex";
  const hasRoots = result && rootType !== "complex" && result.roots.length > 0;

  return (
    <Layout topicTitle="Quadratic Equations">
      <div className="min-h-full bg-background" data-ocid="quadratic.page">
        {/* Topic header */}
        <div
          className="px-4 md:px-8 py-5 border-b border-border bg-card topic-accent-quadratic"
          data-ocid="quadratic.header"
        >
          <div className="max-w-6xl mx-auto flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-sm"
              style={{ backgroundColor: accentColor }}
            >
              f(x)
            </div>
            <div>
              <h2 className="font-display font-bold text-xl text-foreground">
                Quadratic Equations
              </h2>
              <p className="text-sm text-muted-foreground">
                Find roots, vertex, and visualise the parabola
              </p>
            </div>
          </div>
        </div>

        {/* Main content */}
        <div className="max-w-6xl mx-auto p-4 md:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* ─── Left column: Input + Results + Steps ─── */}
            <div className="flex flex-col gap-5">
              {/* Input form */}
              <Card
                className="p-5 border-border shadow-sm"
                data-ocid="quadratic.input_card"
              >
                <h3 className="font-display font-semibold text-base text-foreground mb-4">
                  Enter Coefficients
                </h3>

                {/* Equation preview */}
                <div className="rounded-lg bg-muted/40 border border-border px-4 py-3 mb-5 text-center overflow-x-auto">
                  <KatexSpan
                    latex={equationLatex}
                    display
                    className="text-foreground text-lg"
                  />
                </div>

                {/* Coefficient grid */}
                <div className="grid grid-cols-3 gap-3 mb-5">
                  {(
                    [
                      {
                        id: "a",
                        label: "a  (x²)",
                        value: a,
                        setter: setA,
                        ocid: "quadratic.a_input",
                      },
                      {
                        id: "b",
                        label: "b  (x)",
                        value: b,
                        setter: setB,
                        ocid: "quadratic.b_input",
                      },
                      {
                        id: "c",
                        label: "c  (constant)",
                        value: c,
                        setter: setC,
                        ocid: "quadratic.c_input",
                      },
                    ] as const
                  ).map((field) => (
                    <div key={field.id} className="flex flex-col gap-1.5">
                      <label
                        htmlFor={field.id}
                        className="text-xs font-semibold uppercase tracking-wide text-muted-foreground"
                      >
                        {field.label}
                      </label>
                      <input
                        id={field.id}
                        type="number"
                        step="any"
                        value={field.value}
                        onChange={(e) => {
                          field.setter(e.target.value);
                          setSelectedLabel(undefined);
                        }}
                        data-ocid={field.ocid}
                        className={cn(
                          "w-full rounded-md border border-input bg-background px-3 py-2",
                          "text-foreground text-sm font-mono placeholder:text-muted-foreground",
                          "focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-smooth",
                        )}
                        placeholder="0"
                      />
                    </div>
                  ))}
                </div>

                {/* Solve button */}
                <Button
                  type="button"
                  onClick={handleSolve}
                  disabled={loading}
                  data-ocid="quadratic.solve_button"
                  className="w-full font-semibold"
                  style={{ backgroundColor: accentColor }}
                >
                  {loading ? "Solving…" : "Solve Equation"}
                </Button>

                {error && (
                  <p
                    className="mt-3 text-sm text-destructive"
                    data-ocid="quadratic.error_state"
                  >
                    {error}
                  </p>
                )}
              </Card>

              {/* Sample problems */}
              <div data-ocid="quadratic.samples_section">
                <SampleProblems
                  topicId="quadratic"
                  onSelect={handleSampleSelect}
                  selectedLabel={selectedLabel}
                />
              </div>

              {/* Results */}
              {result && (
                <Card
                  className="p-5 border-border shadow-sm animate-in fade-in slide-in-from-bottom-3"
                  data-ocid="quadratic.results_card"
                >
                  <h3 className="font-display font-semibold text-base text-foreground mb-4">
                    Solution
                  </h3>

                  {/* Discriminant */}
                  <div className="mb-4">
                    <DiscriminantBadge disc={result.discriminant} />
                  </div>

                  {/* Roots */}
                  <div
                    className="space-y-2 mb-4"
                    data-ocid="quadratic.roots_section"
                  >
                    {result.roots.map((root) => (
                      <div
                        key={root}
                        data-ocid={`quadratic.root.${result.roots.indexOf(root) + 1}`}
                        className="flex items-center gap-3 rounded-lg bg-muted/30 border border-border px-3 py-2"
                      >
                        <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground w-12 shrink-0">
                          x{result.roots.indexOf(root) === 0 ? "₁" : "₂"} =
                        </span>
                        <KatexSpan
                          latex={root}
                          className="text-foreground text-sm"
                        />
                      </div>
                    ))}
                  </div>

                  {/* Vertex */}
                  <div
                    className="flex items-center gap-3 rounded-lg bg-muted/30 border border-border px-3 py-2 mb-4"
                    data-ocid="quadratic.vertex"
                  >
                    <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground w-16 shrink-0">
                      Vertex
                    </span>
                    <KatexSpan
                      latex={`\\left(${result.vertex.x.toFixed(3)},\\, ${result.vertex.y.toFixed(3)}\\right)`}
                      className="text-foreground text-sm"
                    />
                  </div>
                </Card>
              )}

              {/* Steps */}
              {result && result.steps.length > 0 && (
                <Card
                  className="p-5 border-border shadow-sm"
                  data-ocid="quadratic.steps_card"
                >
                  <h3 className="font-display font-semibold text-base text-foreground mb-4">
                    Step-by-Step Solution
                  </h3>
                  <StepDisplay steps={result.steps} accentColor={accentColor} />
                </Card>
              )}

              {/* Loading skeleton */}
              {loading && (
                <Card
                  className="p-5 border-border shadow-sm space-y-3"
                  data-ocid="quadratic.loading_state"
                >
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="h-4 rounded-md bg-muted animate-pulse"
                      style={{ width: `${60 + i * 10}%` }}
                    />
                  ))}
                </Card>
              )}
            </div>

            {/* ─── Right column: Parabola graph ─── */}
            <div className="flex flex-col gap-5">
              <Card
                className="p-5 border-border shadow-sm sticky top-4"
                data-ocid="quadratic.graph_card"
              >
                <h3 className="font-display font-semibold text-base text-foreground mb-4">
                  Parabola Graph
                </h3>

                {graphPoints.length > 0 ? (
                  <ResponsiveContainer width="100%" height={340}>
                    <LineChart
                      data={graphPoints}
                      margin={{ top: 10, right: 16, bottom: 10, left: 0 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="var(--border)"
                        opacity={0.5}
                      />
                      <XAxis
                        dataKey="x"
                        type="number"
                        domain={["dataMin", "dataMax"]}
                        tickFormatter={(v: number) => v.toFixed(1)}
                        label={{
                          value: "x",
                          position: "insideRight",
                          offset: -4,
                          style: { fill: "oklch(var(--muted-foreground))" },
                        }}
                        stroke="oklch(var(--muted-foreground))"
                        tick={{ fontSize: 11 }}
                      />
                      <YAxis
                        tickFormatter={(v: number) => v.toFixed(1)}
                        label={{
                          value: "y",
                          angle: -90,
                          position: "insideTop",
                          offset: 10,
                          style: { fill: "oklch(var(--muted-foreground))" },
                        }}
                        stroke="oklch(var(--muted-foreground))"
                        tick={{ fontSize: 11 }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "oklch(var(--card))",
                          border: "1px solid oklch(var(--border))",
                          borderRadius: "6px",
                          fontSize: "12px",
                        }}
                        labelFormatter={(v) => `x = ${Number(v).toFixed(3)}`}
                        formatter={(v: number) => [v.toFixed(4), "y"]}
                      />
                      <Legend
                        formatter={() => {
                          const av = Number.parseFloat(a) || 0;
                          const bv = Number.parseFloat(b) || 0;
                          const cv = Number.parseFloat(c) || 0;
                          let s = `${av}x²`;
                          if (bv >= 0) s += ` + ${bv}x`;
                          else s += ` ${bv}x`;
                          if (cv >= 0) s += ` + ${cv}`;
                          else s += ` ${cv}`;
                          return `y = ${s}`;
                        }}
                      />
                      {/* x-axis reference line */}
                      <ReferenceLine
                        y={0}
                        stroke="oklch(var(--foreground))"
                        strokeWidth={1.5}
                        opacity={0.3}
                      />

                      {/* Root dots */}
                      {hasRoots &&
                        result.roots.map((rootStr) => {
                          const rootIdx = result.roots.indexOf(rootStr);
                          const rootVal = Number.parseFloat(
                            rootStr.replace(/[^\d.\-+]/g, ""),
                          );
                          if (Number.isNaN(rootVal)) return null;
                          return (
                            <ReferenceDot
                              key={`root-dot-${rootStr}`}
                              x={rootVal}
                              y={0}
                              r={5}
                              fill={rootIdx === 0 ? ROOT_COLOR : ROOT2_COLOR}
                              stroke="#fff"
                              strokeWidth={1.5}
                              label={{
                                value: `x${rootIdx === 0 ? "₁" : "₂"}`,
                                position: "insideTopRight",
                                fontSize: 10,
                                fill: rootIdx === 0 ? ROOT_COLOR : ROOT2_COLOR,
                              }}
                            />
                          );
                        })}

                      {/* Vertex dot */}
                      {result && (
                        <ReferenceDot
                          x={result.vertex.x}
                          y={result.vertex.y}
                          r={5}
                          fill={VERTEX_COLOR}
                          stroke="#fff"
                          strokeWidth={1.5}
                          label={{
                            value: "V",
                            position: "insideTopRight",
                            fontSize: 10,
                            fill: VERTEX_COLOR,
                          }}
                        />
                      )}

                      <Line
                        type="monotone"
                        dataKey="y"
                        stroke={EMERALD}
                        strokeWidth={2.5}
                        dot={false}
                        activeDot={{ r: 4 }}
                        name="y = f(x)"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div
                    className="flex flex-col items-center justify-center h-64 rounded-lg bg-muted/30 border border-dashed border-border"
                    data-ocid="quadratic.graph_empty_state"
                  >
                    <div className="text-4xl mb-3" aria-hidden="true">
                      📈
                    </div>
                    <p className="text-sm text-muted-foreground font-medium">
                      Enter coefficients and solve to see the parabola
                    </p>
                  </div>
                )}

                {/* Legend: colour key */}
                {result && (
                  <div className="flex flex-wrap gap-4 mt-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <span
                        className="inline-block w-3 h-3 rounded-full"
                        style={{ backgroundColor: EMERALD }}
                      />
                      Parabola
                    </span>
                    {hasRoots && (
                      <>
                        <span className="flex items-center gap-1.5">
                          <span
                            className="inline-block w-3 h-3 rounded-full"
                            style={{ backgroundColor: ROOT_COLOR }}
                          />
                          Root x₁
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span
                            className="inline-block w-3 h-3 rounded-full"
                            style={{ backgroundColor: ROOT2_COLOR }}
                          />
                          Root x₂
                        </span>
                      </>
                    )}
                    <span className="flex items-center gap-1.5">
                      <span
                        className="inline-block w-3 h-3 rounded-full"
                        style={{ backgroundColor: VERTEX_COLOR }}
                      />
                      Vertex
                    </span>
                  </div>
                )}
              </Card>

              {/* Root type explainer */}
              {result && (
                <Card
                  className="p-5 border-border shadow-sm"
                  data-ocid="quadratic.roottype_card"
                >
                  <h3 className="font-display font-semibold text-sm text-foreground mb-3">
                    Nature of Roots
                  </h3>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    {rootType === "real-distinct" && (
                      <p>
                        The discriminant Δ = b² − 4ac &gt; 0, so the parabola
                        crosses the x-axis at{" "}
                        <strong className="text-foreground">
                          two distinct real points
                        </strong>
                        .
                      </p>
                    )}
                    {rootType === "real-equal" && (
                      <p>
                        The discriminant Δ = 0, so the parabola is tangent to
                        the x-axis at{" "}
                        <strong className="text-foreground">
                          exactly one point
                        </strong>{" "}
                        (a repeated root).
                      </p>
                    )}
                    {rootType === "complex" && (
                      <p>
                        The discriminant Δ &lt; 0, so the parabola does{" "}
                        <strong className="text-foreground">
                          not cross the x-axis
                        </strong>{" "}
                        — roots are complex conjugates.
                      </p>
                    )}
                    <p>
                      <strong className="text-foreground">Vertex</strong>{" "}
                      (turning point) at ({result.vertex.x.toFixed(3)},{" "}
                      {result.vertex.y.toFixed(3)}) — this is where the parabola
                      {result.vertex.y > 0
                        ? " reaches its minimum."
                        : " reaches its maximum."}
                    </p>
                  </div>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
