import { Layout } from "@/components/layout/Layout";
import { SampleProblems } from "@/components/shared/SampleProblems";
import { StepDisplay } from "@/components/shared/StepDisplay";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { TOPIC_MAP } from "@/config/topics";
import { useSolver } from "@/hooks/use-solver";
import type { FunctionsResult, Point } from "@/types/math";
import { useState } from "react";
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

const topic = TOPIC_MAP.relations;
const ACCENT = topic?.accentColor ?? "oklch(0.62 0.2 350)";

// ── Mapping Diagram ──────────────────────────────────────────────────────────

interface MappingPair {
  x: string;
  y: string;
}

function MappingDiagram({
  domain,
  range,
  pairs,
}: {
  // isFunction removed — unused
  domain: string[];
  range: string[];
  pairs: MappingPair[];
}) {
  if (domain.length === 0 && range.length === 0) return null;

  const DOT_R = 5;
  const PAD_X = 60;
  const PAD_Y = 30;
  const OVAL_W = 60;
  const OVAL_H = Math.max(80, domain.length * 32 + 20, range.length * 32 + 20);
  const SVG_W = 320;
  const SVG_H = OVAL_H + PAD_Y * 2;

  const domainX = PAD_X + OVAL_W / 2;
  const rangeX = SVG_W - PAD_X - OVAL_W / 2;

  function dotY(index: number, total: number, ovalTop: number) {
    if (total === 1) return ovalTop + OVAL_H / 2;
    const spacing = (OVAL_H - 24) / (total - 1);
    return ovalTop + 12 + index * spacing;
  }

  const ovalTop = PAD_Y;

  const domainDots = domain.map((val, i) => ({
    val,
    x: domainX - OVAL_W / 2 + 10,
    y: dotY(i, domain.length, ovalTop),
  }));

  const rangeDots = range.map((val, i) => ({
    val,
    x: rangeX + OVAL_W / 2 - 10,
    y: dotY(i, range.length, ovalTop),
  }));

  const rangeMap = Object.fromEntries(rangeDots.map((d) => [d.val, d]));
  const domainMap = Object.fromEntries(domainDots.map((d) => [d.val, d]));

  // count how many images each x has
  const xCount: Record<string, number> = {};
  for (const p of pairs) {
    xCount[p.x] = (xCount[p.x] ?? 0) + 1;
  }

  return (
    <svg
      width="100%"
      viewBox={`0 0 ${SVG_W} ${SVG_H}`}
      className="overflow-visible"
      role="img"
      aria-label="Mapping diagram"
    >
      <title>Mapping diagram</title>
      {/* Domain oval */}
      <ellipse
        cx={domainX}
        cy={ovalTop + OVAL_H / 2}
        rx={OVAL_W / 2}
        ry={OVAL_H / 2}
        fill="none"
        stroke={ACCENT}
        strokeWidth={1.5}
        opacity={0.6}
      />
      {/* Range oval */}
      <ellipse
        cx={rangeX}
        cy={ovalTop + OVAL_H / 2}
        rx={OVAL_W / 2}
        ry={OVAL_H / 2}
        fill="none"
        stroke={ACCENT}
        strokeWidth={1.5}
        opacity={0.6}
      />

      {/* Labels */}
      <text
        x={domainX}
        y={ovalTop - 8}
        textAnchor="middle"
        fontSize={11}
        fontWeight={600}
        fill={ACCENT}
      >
        Domain
      </text>
      <text
        x={rangeX}
        y={ovalTop - 8}
        textAnchor="middle"
        fontSize={11}
        fontWeight={600}
        fill={ACCENT}
      >
        Range
      </text>

      {/* Arrows */}
      <defs>
        <marker
          id="arrow-ok"
          markerWidth="6"
          markerHeight="6"
          refX="5"
          refY="3"
          orient="auto"
        >
          <path d="M0,0 L0,6 L6,3 z" fill={ACCENT} />
        </marker>
        <marker
          id="arrow-err"
          markerWidth="6"
          markerHeight="6"
          refX="5"
          refY="3"
          orient="auto"
        >
          <path d="M0,0 L0,6 L6,3 z" fill="oklch(0.55 0.22 25)" />
        </marker>
      </defs>

      {pairs.map((p) => {
        const from = domainMap[p.x];
        const to = rangeMap[p.y];
        if (!from || !to) return null;
        const isErr = (xCount[p.x] ?? 0) > 1;
        return (
          <line
            key={`${p.x}-${p.y}`}
            x1={from.x + DOT_R}
            y1={from.y}
            x2={to.x - DOT_R - 6}
            y2={to.y}
            stroke={isErr ? "oklch(0.55 0.22 25)" : ACCENT}
            strokeWidth={1.5}
            markerEnd={isErr ? "url(#arrow-err)" : "url(#arrow-ok)"}
            opacity={0.85}
          />
        );
      })}

      {/* Domain dots + labels */}
      {domainDots.map((d) => (
        <g key={d.val}>
          <circle cx={d.x} cy={d.y} r={DOT_R} fill={ACCENT} />
          <text
            x={d.x - DOT_R - 4}
            y={d.y + 4}
            textAnchor="end"
            fontSize={11}
            fill="currentColor"
          >
            {d.val}
          </text>
        </g>
      ))}

      {/* Range dots + labels */}
      {rangeDots.map((d) => (
        <g key={d.val}>
          <circle cx={d.x} cy={d.y} r={DOT_R} fill={ACCENT} />
          <text
            x={d.x + DOT_R + 4}
            y={d.y + 4}
            textAnchor="start"
            fontSize={11}
            fill="currentColor"
          >
            {d.val}
          </text>
        </g>
      ))}
    </svg>
  );
}

// ── Function Graph ────────────────────────────────────────────────────────────

function FunctionGraph({ points }: { points: Point[] }) {
  if (points.length < 2) return null;

  const data = [...points].sort((a, b) => a.x - b.x);

  return (
    <div className="w-full h-56" data-ocid="relations.graph">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{ top: 8, right: 16, left: 0, bottom: 8 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="oklch(var(--border))" />
          <XAxis
            dataKey="x"
            type="number"
            domain={["auto", "auto"]}
            tickCount={7}
            stroke="oklch(var(--muted-foreground))"
            tick={{ fontSize: 11 }}
            label={{
              value: "x",
              position: "insideRight",
              offset: -4,
              fontSize: 12,
            }}
          />
          <YAxis
            stroke="oklch(var(--muted-foreground))"
            tick={{ fontSize: 11 }}
            label={{
              value: "y",
              angle: -90,
              position: "insideTop",
              offset: 10,
              fontSize: 12,
            }}
          />
          <Tooltip
            contentStyle={{
              background: "oklch(var(--card))",
              border: "1px solid oklch(var(--border))",
              borderRadius: "6px",
              fontSize: 12,
            }}
            formatter={(v: number) => [v.toFixed(3), "y"]}
            labelFormatter={(v: number) => `x = ${v}`}
          />
          <ReferenceLine
            y={0}
            stroke="oklch(var(--border))"
            strokeWidth={1.5}
          />
          <ReferenceLine
            x={0}
            stroke="oklch(var(--border))"
            strokeWidth={1.5}
          />
          <Line
            type="monotone"
            dataKey="y"
            dot={{ r: 4, fill: ACCENT, strokeWidth: 0 }}
            activeDot={{ r: 6 }}
            stroke={ACCENT}
            strokeWidth={2}
            isAnimationActive
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export function RelationsPage() {
  const [points, setPoints] = useState("(1,2),(3,4),(5,6)");
  const [funcExpr, setFuncExpr] = useState("");
  const [selectedLabel, setSelectedLabel] = useState<string | undefined>(
    undefined,
  );

  const { solve, result, loading, error } =
    useSolver<FunctionsResult>("relations");

  function handleSolve() {
    solve({ points, funcExpr });
  }

  function handleSampleSelect(params: Record<string, string | number>) {
    const p = String(params.points ?? "");
    const f = String(params.funcExpr ?? "");
    setPoints(p);
    setFuncExpr(f);
    // find label
    const found = TOPIC_MAP.relations?.sampleProblems.find(
      (s) =>
        s.params.points === params.points &&
        s.params.funcExpr === params.funcExpr,
    );
    setSelectedLabel(found?.label);
    solve({ points: p, funcExpr: f });
  }

  const pairs: MappingPair[] =
    result?.mappingPairs?.map((p) => ({ x: p.input, y: p.output })) ?? [];
  const domain = result?.domain ?? [];
  const range = result?.range ?? [];
  const graphPoints = result?.graphPoints ?? [];

  return (
    <Layout topicTitle={topic?.label}>
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Topic header */}
        <div
          className="mb-8 topic-accent-relations pl-4 py-1"
          data-ocid="relations.page"
        >
          <h1
            className="font-display font-bold text-3xl"
            style={{ color: ACCENT }}
          >
            Relations &amp; Functions
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Determine domain, range, and whether a relation is a function;
            render mapping diagrams.
          </p>
        </div>

        {/* Two-column grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* ── Left column: form + results ── */}
          <div className="flex flex-col gap-5">
            {/* Input card */}
            <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
              <h2 className="font-display font-semibold text-base mb-4">
                Enter Relation
              </h2>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="points-input">Ordered Pairs</Label>
                  <Input
                    id="points-input"
                    data-ocid="relations.points.input"
                    placeholder="e.g. (1,2),(3,4),(5,6)"
                    value={points}
                    onChange={(e) => setPoints(e.target.value)}
                    className="font-mono text-sm"
                  />
                  <p className="text-xs text-muted-foreground">
                    Comma-separated ordered pairs like (x,y)
                  </p>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="func-input">
                    Function Expression{" "}
                    <span className="text-muted-foreground font-normal">
                      (optional)
                    </span>
                  </Label>
                  <Input
                    id="func-input"
                    data-ocid="relations.func.input"
                    placeholder="e.g. 2x+1 or x^2"
                    value={funcExpr}
                    onChange={(e) => setFuncExpr(e.target.value)}
                    className="font-mono text-sm"
                  />
                </div>

                <Button
                  type="button"
                  data-ocid="relations.solve_button"
                  className="w-full"
                  style={{ backgroundColor: ACCENT }}
                  onClick={handleSolve}
                  disabled={loading || (!points.trim() && !funcExpr.trim())}
                >
                  {loading ? "Analysing…" : "Solve"}
                </Button>
              </div>

              <div className="mt-5 pt-4 border-t border-border">
                <SampleProblems
                  topicId="relations"
                  onSelect={handleSampleSelect}
                  selectedLabel={selectedLabel}
                />
              </div>
            </div>

            {/* Loading skeleton */}
            {loading && (
              <div className="space-y-3" data-ocid="relations.loading_state">
                <Skeleton className="h-12 w-full rounded-lg" />
                <Skeleton className="h-12 w-full rounded-lg" />
                <Skeleton className="h-24 w-full rounded-lg" />
              </div>
            )}

            {/* Error state */}
            {error && (
              <div
                className="rounded-xl border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive"
                data-ocid="relations.error_state"
              >
                {error}
              </div>
            )}

            {/* Results */}
            {result && !loading && (
              <div
                className="flex flex-col gap-4"
                data-ocid="relations.result.panel"
              >
                {/* Domain / Range / Is Function */}
                <div className="rounded-xl border border-border bg-card p-4 shadow-sm space-y-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs uppercase tracking-widest font-semibold text-muted-foreground w-20">
                      Domain
                    </span>
                    <span
                      className="font-mono text-sm font-medium"
                      data-ocid="relations.domain.output"
                    >
                      &#123;{domain.join(", ")}&#125;
                    </span>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs uppercase tracking-widest font-semibold text-muted-foreground w-20">
                      Range
                    </span>
                    <span
                      className="font-mono text-sm font-medium"
                      data-ocid="relations.range.output"
                    >
                      &#123;{range.join(", ")}&#125;
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs uppercase tracking-widest font-semibold text-muted-foreground w-20">
                      Function?
                    </span>
                    <Badge
                      data-ocid="relations.isfunction.badge"
                      className="text-xs font-semibold"
                      style={{
                        backgroundColor: result.isFunction
                          ? "oklch(0.58 0.2 142)"
                          : "oklch(0.55 0.22 25)",
                        color: "oklch(0.98 0 0)",
                        border: "none",
                      }}
                    >
                      {result.isFunction
                        ? "Yes — it's a function"
                        : "No — not a function"}
                    </Badge>
                  </div>
                </div>

                {/* Steps */}
                {result.steps.length > 0 && (
                  <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
                    <h3 className="font-display font-semibold text-sm mb-3">
                      Step-by-Step Solution
                    </h3>
                    <StepDisplay steps={result.steps} accentColor={ACCENT} />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ── Right column: visualizations ── */}
          <div className="flex flex-col gap-5">
            {/* Mapping Diagram */}
            <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
              <h2 className="font-display font-semibold text-base mb-4">
                Mapping Diagram
              </h2>
              {result && pairs.length > 0 ? (
                <div data-ocid="relations.mapping_diagram">
                  <MappingDiagram domain={domain} range={range} pairs={pairs} />
                  {!result.isFunction && (
                    <p className="mt-2 text-xs text-destructive font-medium">
                      Red arrows indicate one-to-many mappings — this is not a
                      function.
                    </p>
                  )}
                </div>
              ) : (
                <div
                  className="flex flex-col items-center justify-center h-40 text-center gap-2"
                  data-ocid="relations.mapping_diagram.empty_state"
                >
                  <svg
                    width="64"
                    height="64"
                    viewBox="0 0 64 64"
                    fill="none"
                    role="img"
                    aria-label="Mapping diagram placeholder"
                    className="opacity-30"
                  >
                    <title>Mapping diagram placeholder</title>
                    <ellipse
                      cx="18"
                      cy="32"
                      rx="14"
                      ry="22"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                    <ellipse
                      cx="46"
                      cy="32"
                      rx="14"
                      ry="22"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                    <line
                      x1="24"
                      y1="22"
                      x2="38"
                      y2="28"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                    <line
                      x1="24"
                      y1="32"
                      x2="38"
                      y2="32"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                    <line
                      x1="24"
                      y1="42"
                      x2="38"
                      y2="36"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                  </svg>
                  <p className="text-sm text-muted-foreground">
                    Enter ordered pairs and solve to see the mapping.
                  </p>
                </div>
              )}
            </div>

            {/* Function Graph */}
            <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
              <h2 className="font-display font-semibold text-base mb-4">
                Function Graph
              </h2>
              {graphPoints.length >= 2 ? (
                <FunctionGraph points={graphPoints} />
              ) : (
                <div
                  className="flex flex-col items-center justify-center h-40 text-center gap-2"
                  data-ocid="relations.graph.empty_state"
                >
                  <svg
                    width="64"
                    height="48"
                    viewBox="0 0 64 48"
                    fill="none"
                    role="img"
                    aria-label="Graph placeholder"
                    className="opacity-30"
                  >
                    <title>Graph placeholder</title>
                    <polyline
                      points="4,44 16,28 28,32 40,12 52,20 60,8"
                      stroke="currentColor"
                      strokeWidth="2"
                      fill="none"
                    />
                    <line
                      x1="4"
                      y1="44"
                      x2="60"
                      y2="44"
                      stroke="currentColor"
                      strokeWidth="1"
                    />
                    <line
                      x1="4"
                      y1="4"
                      x2="4"
                      y2="44"
                      stroke="currentColor"
                      strokeWidth="1"
                    />
                  </svg>
                  <p className="text-sm text-muted-foreground">
                    Graph appears when at least 2 points are returned.
                  </p>
                </div>
              )}
            </div>

            {/* Function expression info */}
            {result?.funcExpr && (
              <div className="rounded-xl border border-border bg-muted/30 px-4 py-3">
                <span className="text-xs uppercase tracking-widest font-semibold text-muted-foreground">
                  Expression
                </span>
                <p
                  className="font-mono text-sm font-medium mt-1"
                  data-ocid="relations.funcexpr.output"
                >
                  f(x) = {result.funcExpr}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
