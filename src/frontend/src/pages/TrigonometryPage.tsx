import { Layout } from "@/components/layout/Layout";
import { SampleProblems } from "@/components/shared/SampleProblems";
import { StepDisplay } from "@/components/shared/StepDisplay";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { TOPIC_MAP } from "@/config/topics";
import { useSolver } from "@/hooks/use-solver";
import type { TrigResult } from "@/types/math";
import { useCallback, useEffect, useRef, useState } from "react";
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

// ── KaTeX global declaration (mirrors StepDisplay) ────────────────────────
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

// ── Exact-value table ─────────────────────────────────────────────────────
const EXACT_VALUES: Record<string, Record<string, string>> = {
  sin: {
    "0": "0",
    "30": "\\frac{1}{2}",
    "45": "\\frac{\\sqrt{2}}{2}",
    "60": "\\frac{\\sqrt{3}}{2}",
    "90": "1",
    "120": "\\frac{\\sqrt{3}}{2}",
    "135": "\\frac{\\sqrt{2}}{2}",
    "150": "\\frac{1}{2}",
    "180": "0",
    "270": "-1",
    "360": "0",
  },
  cos: {
    "0": "1",
    "30": "\\frac{\\sqrt{3}}{2}",
    "45": "\\frac{\\sqrt{2}}{2}",
    "60": "\\frac{1}{2}",
    "90": "0",
    "120": "-\\frac{1}{2}",
    "135": "-\\frac{\\sqrt{2}}{2}",
    "150": "-\\frac{\\sqrt{3}}{2}",
    "180": "-1",
    "270": "0",
    "360": "1",
  },
  tan: {
    "0": "0",
    "30": "\\frac{1}{\\sqrt{3}}",
    "45": "1",
    "60": "\\sqrt{3}",
    "135": "-1",
    "150": "-\\frac{1}{\\sqrt{3}}",
    "180": "0",
    "360": "0",
  },
};

function getExactValue(
  func: string,
  angle: number,
  unit: string,
): string | null {
  const deg = unit === "degrees" ? angle : Math.round((angle * 180) / Math.PI);
  return EXACT_VALUES[func]?.[String(deg)] ?? null;
}

// ── KaTeX inline renderer ─────────────────────────────────────────────────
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

// ── Wave graph data generator ─────────────────────────────────────────────
const TRIG_FN: Record<string, (x: number) => number> = {
  sin: Math.sin,
  cos: Math.cos,
  tan: (x) => {
    const v = Math.tan(x);
    return Math.abs(v) > 10 ? Number.NaN : v;
  },
  cot: (x) => {
    const v = Math.cos(x) / Math.sin(x);
    return Math.abs(v) > 10 ? Number.NaN : v;
  },
  sec: (x) => {
    const v = 1 / Math.cos(x);
    return Math.abs(v) > 10 ? Number.NaN : v;
  },
  csc: (x) => {
    const v = 1 / Math.sin(x);
    return Math.abs(v) > 10 ? Number.NaN : v;
  },
};

function buildWavePoints(func: string): { x: string; y: number | null }[] {
  const fn = TRIG_FN[func] ?? Math.sin;
  const points: { x: string; y: number | null }[] = [];
  const steps = 120;
  for (let i = 0; i <= steps; i++) {
    const rad = (i / steps) * 2 * Math.PI;
    const y = fn(rad);
    const label =
      i === 0
        ? "0"
        : i === steps / 4
          ? "π/2"
          : i === steps / 2
            ? "π"
            : i === (3 * steps) / 4
              ? "3π/2"
              : i === steps
                ? "2π"
                : "";
    points.push({
      x: label,
      y: Number.isNaN(y) ? null : Math.round(y * 1000) / 1000,
    });
  }
  return points;
}

// ── Unit Circle SVG ───────────────────────────────────────────────────────
const ACCENT = "oklch(0.68 0.19 290)";
const ACCENT_DIM = "oklch(0.68 0.19 290 / 0.25)";

function UnitCircle({ angleRad }: { angleRad: number }) {
  const cx = 150;
  const cy = 150;
  const r = 110;

  const px = cx + Math.cos(angleRad) * r;
  const py = cy - Math.sin(angleRad) * r; // SVG y is flipped

  const cosVal = Math.round(Math.cos(angleRad) * 1000) / 1000;
  const sinVal = Math.round(Math.sin(angleRad) * 1000) / 1000;

  // Sweep flag for arc (>180° goes the long way)
  const largeArc = angleRad > Math.PI ? 1 : 0;
  const arcPath = `M ${cx + r} ${cy} A ${r} ${r} 0 ${largeArc} 0 ${px.toFixed(2)} ${py.toFixed(2)}`;

  // Label placement: offset from point
  const labelX = cx + Math.cos(angleRad) * (r + 22);
  const labelY = cy - Math.sin(angleRad) * (r + 22);

  return (
    <svg
      viewBox="0 0 300 300"
      width="300"
      height="300"
      role="img"
      aria-label="Unit circle diagram"
      className="mx-auto"
    >
      <title>Unit circle diagram</title>
      {/* Background */}
      <rect width="300" height="300" fill="none" />

      {/* Quadrant shading */}
      <circle cx={cx} cy={cy} r={r} fill={ACCENT_DIM} />

      {/* Circle */}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke={ACCENT}
        strokeWidth="2"
      />

      {/* Axes */}
      <line
        x1={cx - r - 16}
        y1={cy}
        x2={cx + r + 16}
        y2={cy}
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.4"
      />
      <line
        x1={cx}
        y1={cy - r - 16}
        x2={cx}
        y2={cy + r + 16}
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.4"
      />

      {/* Axis arrow tips */}
      <polygon
        points={`${cx + r + 16},${cy} ${cx + r + 10},${cy - 5} ${cx + r + 10},${cy + 5}`}
        fill="currentColor"
        fillOpacity="0.4"
      />
      <polygon
        points={`${cx},${cy - r - 16} ${cx - 5},${cy - r - 10} ${cx + 5},${cy - r - 10}`}
        fill="currentColor"
        fillOpacity="0.4"
      />

      {/* Axis labels */}
      <text
        x={cx + r + 18}
        y={cy + 14}
        fontSize="11"
        fill="currentColor"
        fillOpacity="0.6"
      >
        x
      </text>
      <text
        x={cx + 5}
        y={cy - r - 16}
        fontSize="11"
        fill="currentColor"
        fillOpacity="0.6"
      >
        y
      </text>

      {/* Degree labels */}
      <text
        x={cx + r + 4}
        y={cy - 6}
        fontSize="10"
        fill="currentColor"
        fillOpacity="0.55"
      >
        0°
      </text>
      <text
        x={cx - 8}
        y={cy - r - 4}
        fontSize="10"
        fill="currentColor"
        fillOpacity="0.55"
      >
        90°
      </text>
      <text
        x={cx - r - 26}
        y={cy - 6}
        fontSize="10"
        fill="currentColor"
        fillOpacity="0.55"
      >
        180°
      </text>
      <text
        x={cx - 14}
        y={cy + r + 14}
        fontSize="10"
        fill="currentColor"
        fillOpacity="0.55"
      >
        270°
      </text>

      {/* Angle arc */}
      <path
        d={arcPath}
        fill="none"
        stroke={ACCENT}
        strokeWidth="1.5"
        strokeOpacity="0.7"
      />

      {/* Dashed lines: radius to point */}
      <line
        x1={cx}
        y1={cy}
        x2={px}
        y2={py}
        stroke={ACCENT}
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />

      {/* Vertical projection */}
      <line
        x1={px}
        y1={py}
        x2={px}
        y2={cy}
        stroke={ACCENT}
        strokeWidth="1"
        strokeDasharray="3 3"
        strokeOpacity="0.55"
      />

      {/* Horizontal projection */}
      <line
        x1={px}
        y1={cy}
        x2={cx}
        y2={cy}
        stroke={ACCENT}
        strokeWidth="1"
        strokeDasharray="3 3"
        strokeOpacity="0.55"
      />

      {/* Point on circle */}
      <circle cx={px} cy={py} r="5" fill={ACCENT} />
      <circle cx={px} cy={py} r="9" fill={ACCENT} fillOpacity="0.2" />

      {/* Center dot */}
      <circle cx={cx} cy={cy} r="3" fill="currentColor" fillOpacity="0.5" />

      {/* Coordinate label */}
      <text
        x={labelX}
        y={labelY + 4}
        fontSize="9.5"
        fill={ACCENT}
        textAnchor="middle"
        fontFamily="monospace"
      >
        ({cosVal}, {sinVal})
      </text>
    </svg>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────
const TRIG_FUNCTIONS = ["sin", "cos", "tan", "cot", "sec", "csc"];
const topicAccent = TOPIC_MAP.trigonometry?.accentColor ?? ACCENT;

export function TrigonometryPage() {
  const [func, setFunc] = useState("sin");
  const [angle, setAngle] = useState<number>(30);
  const [unit, setUnit] = useState<"degrees" | "radians">("degrees");
  const [selectedLabel, setSelectedLabel] = useState<string | undefined>(
    "sin(30°)",
  );

  const { solve, result, loading, error } =
    useSolver<TrigResult>("trigonometry");

  // Derive angle in radians for visualizations (live, not just after solve)
  const angleRad = unit === "degrees" ? (angle * Math.PI) / 180 : angle;

  const wavePoints = buildWavePoints(func);

  // KaTeX result string
  const resultLatex = result
    ? `${result.func_}(${result.angle}${result.unit === "degrees" ? "°" : "\\,\\text{rad}"}) = ${result.value.toFixed(6)}`
    : null;

  const exactValue = result
    ? getExactValue(result.func_, result.angle, result.unit)
    : null;

  const handleSolve = useCallback(() => {
    solve({ func, angle, unit });
  }, [solve, func, angle, unit]);

  const handleSampleSelect = useCallback(
    (params: Record<string, string | number>) => {
      if (params.func) setFunc(String(params.func));
      if (params.angle !== undefined) setAngle(Number(params.angle));
      if (params.unit) setUnit(String(params.unit) as "degrees" | "radians");
      const sample = TOPIC_MAP.trigonometry?.sampleProblems.find(
        (p) => JSON.stringify(p.params) === JSON.stringify(params),
      );
      setSelectedLabel(sample?.label);
      solve(params);
    },
    [solve],
  );

  // Auto-solve default on mount — intentionally run once
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    solve({ func: "sin", angle: 30, unit: "degrees" });
  }, [solve]);

  return (
    <Layout topicTitle="Trigonometry">
      {/* ── Topic header ─────────────────────────────────────── */}
      <div
        className="px-4 py-5 border-b border-border"
        style={{ background: `${topicAccent}18` }}
      >
        <div className="max-w-5xl mx-auto flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center text-lg"
            style={{ backgroundColor: topicAccent, color: "white" }}
          >
            ○
          </div>
          <div>
            <h1 className="font-display font-bold text-xl text-foreground leading-tight">
              Trigonometry
            </h1>
            <p className="text-muted-foreground text-sm">
              Evaluate sin, cos, tan and more — with unit circle and wave
              visualization
            </p>
          </div>
        </div>
      </div>

      {/* ── Main content ──────────────────────────────────────── */}
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* ── LEFT COLUMN: Form + Results ─────────────────── */}
          <div className="flex flex-col gap-6">
            {/* Input card */}
            <div
              className="rounded-xl border border-border bg-card p-5 shadow-sm topic-accent-trig"
              data-ocid="trig.input_panel"
            >
              <h2 className="font-display font-semibold text-base text-foreground mb-4">
                Calculate Trigonometric Value
              </h2>

              <div className="grid grid-cols-3 gap-3 mb-4">
                {/* Function */}
                <div className="flex flex-col gap-1">
                  <Label
                    htmlFor="trig-func"
                    className="text-xs text-muted-foreground font-medium"
                  >
                    Function
                  </Label>
                  <select
                    id="trig-func"
                    data-ocid="trig.func_select"
                    value={func}
                    onChange={(e) => setFunc(e.target.value)}
                    className="h-9 rounded-md border border-input bg-background px-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-smooth"
                  >
                    {TRIG_FUNCTIONS.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Angle */}
                <div className="flex flex-col gap-1">
                  <Label
                    htmlFor="trig-angle"
                    className="text-xs text-muted-foreground font-medium"
                  >
                    Angle
                  </Label>
                  <input
                    id="trig-angle"
                    data-ocid="trig.angle_input"
                    type="number"
                    value={angle}
                    onChange={(e) => setAngle(Number(e.target.value))}
                    className="h-9 rounded-md border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-smooth"
                    placeholder="e.g. 30"
                  />
                </div>

                {/* Unit */}
                <div className="flex flex-col gap-1">
                  <Label
                    htmlFor="trig-unit"
                    className="text-xs text-muted-foreground font-medium"
                  >
                    Unit
                  </Label>
                  <select
                    id="trig-unit"
                    data-ocid="trig.unit_select"
                    value={unit}
                    onChange={(e) =>
                      setUnit(e.target.value as "degrees" | "radians")
                    }
                    className="h-9 rounded-md border border-input bg-background px-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-smooth"
                  >
                    <option value="degrees">degrees</option>
                    <option value="radians">radians</option>
                  </select>
                </div>
              </div>

              <Button
                type="button"
                data-ocid="trig.solve_button"
                className="w-full"
                onClick={handleSolve}
                disabled={loading}
                style={{ backgroundColor: topicAccent, color: "white" }}
              >
                {loading ? "Calculating…" : "Calculate"}
              </Button>

              {error && (
                <p
                  data-ocid="trig.error_state"
                  className="mt-2 text-xs text-destructive"
                >
                  {error}
                </p>
              )}
            </div>

            {/* Sample problems */}
            <SampleProblems
              topicId="trigonometry"
              onSelect={handleSampleSelect}
              selectedLabel={selectedLabel}
            />

            {/* Result display */}
            {result && (
              <div
                className="rounded-xl border border-border bg-card p-5 shadow-sm animate-in fade-in slide-in-from-bottom-3"
                data-ocid="trig.result_panel"
              >
                <p className="text-xs uppercase font-semibold tracking-widest text-muted-foreground mb-3">
                  Result
                </p>

                {/* Big KaTeX result */}
                <div className="rounded-lg bg-muted/30 border border-border px-4 py-4 mb-3 text-center overflow-x-auto">
                  {resultLatex && (
                    <div className="text-xl font-mono">
                      <KatexSpan latex={resultLatex} display />
                    </div>
                  )}
                </div>

                {/* Exact value hint */}
                {exactValue && (
                  <div className="flex items-center gap-2 text-sm mb-4">
                    <span className="text-muted-foreground">Exact value:</span>
                    <span
                      className="font-mono rounded px-2 py-0.5 text-sm"
                      style={{
                        backgroundColor: `${topicAccent}20`,
                        color: topicAccent,
                      }}
                    >
                      <KatexSpan latex={exactValue} />
                    </span>
                  </div>
                )}

                {/* Steps */}
                {result.steps?.length > 0 && (
                  <div>
                    <p className="text-xs uppercase font-semibold tracking-widest text-muted-foreground mb-2">
                      Step-by-step
                    </p>
                    <StepDisplay
                      steps={result.steps}
                      accentColor={topicAccent}
                    />
                  </div>
                )}
              </div>
            )}

            {/* Loading skeleton */}
            {loading && !result && (
              <div
                data-ocid="trig.loading_state"
                className="rounded-xl border border-border bg-card p-5 space-y-3"
              >
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-8 bg-muted/50 rounded animate-pulse"
                  />
                ))}
              </div>
            )}
          </div>

          {/* ── RIGHT COLUMN: Visualizations ───────────────── */}
          <div className="flex flex-col gap-6">
            {/* Unit circle card */}
            <div
              className="rounded-xl border border-border bg-card p-5 shadow-sm"
              data-ocid="trig.unit_circle"
            >
              <h2 className="font-display font-semibold text-base text-foreground mb-4">
                Unit Circle
              </h2>
              <UnitCircle angleRad={angleRad} />

              {/* Coordinate readout */}
              <div className="mt-3 grid grid-cols-2 gap-2 text-center">
                <div className="rounded-lg bg-muted/30 border border-border py-2">
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">
                    cos θ
                  </p>
                  <p
                    className="font-mono text-sm font-bold"
                    style={{ color: topicAccent }}
                  >
                    {Math.round(Math.cos(angleRad) * 10000) / 10000}
                  </p>
                </div>
                <div className="rounded-lg bg-muted/30 border border-border py-2">
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">
                    sin θ
                  </p>
                  <p
                    className="font-mono text-sm font-bold"
                    style={{ color: topicAccent }}
                  >
                    {Math.round(Math.sin(angleRad) * 10000) / 10000}
                  </p>
                </div>
              </div>
            </div>

            {/* Wave graph card */}
            <div
              className="rounded-xl border border-border bg-card p-5 shadow-sm"
              data-ocid="trig.wave_graph"
            >
              <h2 className="font-display font-semibold text-base text-foreground mb-1">
                Wave Graph
              </h2>
              <p className="text-xs text-muted-foreground mb-4">
                {func}(x) over [0, 2π]
              </p>

              <ResponsiveContainer width="100%" height={200}>
                <LineChart
                  data={wavePoints}
                  margin={{ top: 4, right: 8, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                  <XAxis
                    dataKey="x"
                    tick={{ fontSize: 10, fill: "currentColor", opacity: 0.6 }}
                    interval={29}
                  />
                  <YAxis
                    domain={[-2, 2]}
                    tick={{ fontSize: 10, fill: "currentColor", opacity: 0.6 }}
                    allowDataOverflow
                  />
                  <Tooltip
                    contentStyle={{
                      background: "oklch(var(--card))",
                      border: "1px solid oklch(var(--border))",
                      borderRadius: "6px",
                      fontSize: "12px",
                    }}
                    formatter={(value: number) => [value?.toFixed(4), func]}
                  />
                  <ReferenceLine
                    y={0}
                    stroke="currentColor"
                    strokeOpacity={0.3}
                    strokeDasharray="4 4"
                  />
                  <Line
                    type="monotone"
                    dataKey="y"
                    stroke={topicAccent}
                    strokeWidth={2}
                    dot={false}
                    connectNulls={false}
                    animationDuration={400}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
