import { Layout } from "@/components/layout/Layout";
import { SampleProblems } from "@/components/shared/SampleProblems";
import { StepDisplay } from "@/components/shared/StepDisplay";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TOPIC_MAP } from "@/config/topics";
import { useSolver } from "@/hooks/use-solver";
import type { ProbabilityResult } from "@/types/math";
import { useEffect, useRef, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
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

function KatexSpan({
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

const ACCENT_COLOR = "oklch(var(--topic-prob))";
const UNFAV_COLOR = "oklch(var(--muted-foreground))";

interface ChartEntry {
  name: string;
  value: number;
  fill: string;
}

export function ProbabilityPage() {
  const topic = TOPIC_MAP.probability;
  const { solve, result, loading, error } =
    useSolver<ProbabilityResult>("probability");

  const [favorable, setFavorable] = useState("");
  const [total, setTotal] = useState("");
  const [eventName, setEventName] = useState("");
  const [selectedLabel, setSelectedLabel] = useState<string | undefined>(
    undefined,
  );

  function handleSampleSelect(params: Record<string, string | number>) {
    const sample = topic?.sampleProblems.find(
      (p) =>
        p.params.favorable === params.favorable &&
        p.params.total === params.total &&
        p.params.eventName === params.eventName,
    );
    setFavorable(String(params.favorable ?? ""));
    setTotal(String(params.total ?? ""));
    setEventName(String(params.eventName ?? ""));
    setSelectedLabel(sample?.label);
  }

  function handleSolve() {
    const fav = Number(favorable);
    const tot = Number(total);
    if (!tot || tot <= 0 || fav < 0 || fav > tot) return;
    solve({ favorable: fav, total: tot, eventName: eventName || "Event" });
  }

  const chartData: ChartEntry[] | null = result
    ? [
        { name: "Favorable", value: result.favorable, fill: ACCENT_COLOR },
        {
          name: "Unfavorable",
          value: result.total - result.favorable,
          fill: UNFAV_COLOR,
        },
      ]
    : null;

  const probFraction = result
    ? `\\frac{${result.favorable}}{${result.total}}`
    : null;

  return (
    <Layout topicTitle={topic?.label}>
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        {/* Topic Header */}
        <div
          className={`p-5 rounded-xl ${topic?.accentClass} bg-card border border-border`}
        >
          <div className="flex items-center gap-3">
            <span className="text-2xl">🎲</span>
            <div>
              <h1 className="font-display font-bold text-2xl text-foreground">
                {topic?.label}
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                {topic?.description}
              </p>
            </div>
          </div>
        </div>

        {/* Two-column grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* ── Left column: Input + Steps ── */}
          <div className="space-y-5">
            <Card className="p-5 space-y-5 border-border">
              <h2 className="font-display font-semibold text-lg text-foreground">
                Calculate Probability
              </h2>

              {/* Sample problems */}
              <SampleProblems
                topicId="probability"
                onSelect={handleSampleSelect}
                selectedLabel={selectedLabel}
              />

              {/* Inputs */}
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="prob-favorable"
                    className="text-sm font-medium"
                  >
                    Favorable Outcomes
                  </Label>
                  <Input
                    id="prob-favorable"
                    type="number"
                    min={0}
                    placeholder="e.g. 1"
                    value={favorable}
                    onChange={(e) => setFavorable(e.target.value)}
                    data-ocid="prob.favorable_input"
                    className="bg-background"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="prob-total" className="text-sm font-medium">
                    Total Outcomes
                  </Label>
                  <Input
                    id="prob-total"
                    type="number"
                    min={1}
                    placeholder="e.g. 6"
                    value={total}
                    onChange={(e) => setTotal(e.target.value)}
                    data-ocid="prob.total_input"
                    className="bg-background"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="prob-event" className="text-sm font-medium">
                    Event Name
                  </Label>
                  <Input
                    id="prob-event"
                    type="text"
                    placeholder="e.g. Getting a head"
                    value={eventName}
                    onChange={(e) => setEventName(e.target.value)}
                    data-ocid="prob.event_input"
                    className="bg-background"
                  />
                </div>
              </div>

              <Button
                type="button"
                className="w-full font-semibold"
                onClick={handleSolve}
                disabled={loading || !favorable || !total}
                data-ocid="prob.solve_button"
                style={{ backgroundColor: ACCENT_COLOR }}
              >
                {loading ? "Solving…" : "Solve"}
              </Button>

              {error && (
                <p
                  className="text-sm text-destructive text-center"
                  data-ocid="prob.error_state"
                >
                  {error}
                </p>
              )}
            </Card>

            {/* Result summary */}
            {result && (
              <Card
                className="p-5 space-y-4 border-border"
                data-ocid="prob.result_card"
              >
                <h3 className="font-display font-semibold text-base text-foreground">
                  Result
                </h3>

                {/* Event name + fraction */}
                <div className="rounded-lg bg-muted/40 border border-border px-4 py-3 space-y-2">
                  <p className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">
                    {result.eventName}
                  </p>
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-xs text-muted-foreground font-medium">
                        P(E) =
                      </span>
                      <span className="text-foreground font-mono text-base">
                        <KatexSpan latex={probFraction!} />
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span
                        className="text-2xl font-bold font-display"
                        style={{ color: ACCENT_COLOR }}
                      >
                        {typeof result.percentage === "number"
                          ? `${result.percentage.toFixed(2)}%`
                          : result.percentage}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Decimal ≈{" "}
                    <span className="font-mono text-foreground">
                      {result.probability.toFixed(4)}
                    </span>
                  </p>
                </div>

                <StepDisplay steps={result.steps} accentColor={ACCENT_COLOR} />
              </Card>
            )}

            {loading && (
              <Card
                className="p-5 animate-pulse space-y-3 border-border"
                data-ocid="prob.loading_state"
              >
                <div className="h-4 rounded bg-muted w-1/2" />
                <div className="h-4 rounded bg-muted w-3/4" />
                <div className="h-4 rounded bg-muted w-2/3" />
              </Card>
            )}
          </div>

          {/* ── Right column: Charts ── */}
          <div className="space-y-5 lg:sticky lg:top-6">
            {chartData ? (
              <>
                {/* Bar Chart */}
                <Card className="p-5 border-border" data-ocid="prob.bar_chart">
                  <h3 className="font-display font-semibold text-base text-foreground mb-4">
                    Outcomes Comparison
                  </h3>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={chartData} barCategoryGap="40%">
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="oklch(var(--border))"
                      />
                      <XAxis
                        dataKey="name"
                        tick={{
                          fontSize: 12,
                          fill: "oklch(var(--muted-foreground))",
                        }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{
                          fontSize: 11,
                          fill: "oklch(var(--muted-foreground))",
                        }}
                        axisLine={false}
                        tickLine={false}
                        allowDecimals={false}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "oklch(var(--card))",
                          border: "1px solid oklch(var(--border))",
                          borderRadius: "8px",
                          color: "oklch(var(--foreground))",
                          fontSize: 13,
                        }}
                        cursor={{ fill: "oklch(var(--muted) / 0.4)" }}
                      />
                      <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                        {chartData.map((entry) => (
                          <Cell key={entry.name} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </Card>

                {/* Pie Chart */}
                <Card className="p-5 border-border" data-ocid="prob.pie_chart">
                  <h3 className="font-display font-semibold text-base text-foreground mb-4">
                    Probability Distribution
                  </h3>
                  <ResponsiveContainer width="100%" height={240}>
                    <PieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        outerRadius={85}
                        dataKey="value"
                        label={({ name, percent }) =>
                          `${name} ${(percent * 100).toFixed(1)}%`
                        }
                        labelLine={false}
                      >
                        {chartData.map((entry) => (
                          <Cell key={entry.name} fill={entry.fill} />
                        ))}
                      </Pie>
                      <Legend
                        iconType="circle"
                        iconSize={10}
                        formatter={(value) => (
                          <span
                            style={{
                              color: "oklch(var(--foreground))",
                              fontSize: 12,
                            }}
                          >
                            {value}
                          </span>
                        )}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "oklch(var(--card))",
                          border: "1px solid oklch(var(--border))",
                          borderRadius: "8px",
                          color: "oklch(var(--foreground))",
                          fontSize: 13,
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </Card>
              </>
            ) : (
              /* Placeholder when no result yet */
              <Card
                className="p-8 flex flex-col items-center justify-center gap-4 border-dashed border-2 border-border min-h-[300px]"
                data-ocid="prob.chart_empty_state"
              >
                <div className="text-5xl">📊</div>
                <div className="text-center">
                  <p className="font-semibold text-foreground">
                    Charts will appear here
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Enter favorable and total outcomes, then click Solve.
                  </p>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
