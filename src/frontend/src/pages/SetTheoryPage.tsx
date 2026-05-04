import { Layout } from "@/components/layout/Layout";
import { SampleProblems } from "@/components/shared/SampleProblems";
import { StepDisplay } from "@/components/shared/StepDisplay";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TOPIC_MAP } from "@/config/topics";
import { useSolver } from "@/hooks/use-solver";
import type { SetResult } from "@/types/math";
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

type Operation = "union" | "intersection" | "difference" | "difference_ba";

const OPERATION_LABELS: Record<Operation, string> = {
  union: "A ∪ B (Union)",
  intersection: "A ∩ B (Intersection)",
  difference: "A − B (Difference)",
  difference_ba: "B − A (Difference)",
};

const OPERATION_LATEX: Record<Operation, string> = {
  union: "A \\cup B",
  intersection: "A \\cap B",
  difference: "A \\setminus B",
  difference_ba: "B \\setminus A",
};

const OPERATION_SYMBOL: Record<Operation, string> = {
  union: "∪",
  intersection: "∩",
  difference: "−",
  difference_ba: "−",
};

const ACCENT = "oklch(var(--topic-set))";
// rose/orange hue from --topic-set (oklch hue 20)
const VENN_A_FILL = "oklch(0.92 0.07 20)";
const VENN_B_FILL = "oklch(0.92 0.07 220)";
const VENN_A_FILL_DARK = "oklch(0.52 0.14 20)";
const VENN_B_FILL_DARK = "oklch(0.52 0.14 220)";
const VENN_OVERLAP_FILL = "oklch(0.87 0.09 120)";
const VENN_OVERLAP_FILL_DARK = "oklch(0.47 0.14 120)";
const VENN_HIGHLIGHT_A = "oklch(0.75 0.20 20)";
const VENN_HIGHLIGHT_B = "oklch(0.75 0.20 220)";
const VENN_HIGHLIGHT_OVERLAP = "oklch(0.70 0.20 120)";

interface VennData {
  onlyA: string[];
  intersection: string[];
  onlyB: string[];
}

function computeVennData(rawA: string, rawB: string): VennData {
  const parse = (s: string) =>
    s
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean);
  const aArr = parse(rawA);
  const bArr = parse(rawB);
  const bSet = new Set(bArr);
  const aSet = new Set(aArr);
  return {
    onlyA: aArr.filter((v) => !bSet.has(v)),
    intersection: aArr.filter((v) => bSet.has(v)),
    onlyB: bArr.filter((v) => !aSet.has(v)),
  };
}

function formatResultLabel(op: Operation, result: string[] | number[]): string {
  const els = result.map(String).join(", ");
  switch (op) {
    case "union":
      return `A ∪ B = {${els}}`;
    case "intersection":
      return `A ∩ B = {${els}}`;
    case "difference":
      return `A − B = {${els}}`;
    case "difference_ba":
      return `B − A = {${els}}`;
  }
}

function LatexFormula({ latex }: { latex: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    if (typeof window.katex !== "undefined") {
      try {
        ref.current.innerHTML = window.katex.renderToString(latex, {
          throwOnError: false,
          displayMode: true,
        });
      } catch {
        ref.current.textContent = latex;
      }
    } else {
      ref.current.textContent = latex;
    }
  }, [latex]);
  return <span ref={ref} className="block" />;
}

// ─── Venn Diagram SVG ────────────────────────────────────────────────────────

interface VennDiagramProps {
  vennData: VennData;
  operation: Operation;
  isDark: boolean;
}

function VennDiagram({ vennData, operation, isDark }: VennDiagramProps) {
  // SVG geometry
  const W = 400;
  const H = 260;
  const R = 90;
  const cy = H / 2 - 14;
  const cx1 = W / 2 - 52;
  const cx2 = W / 2 + 52;

  // Highlight states
  const highlightA = operation === "union" || operation === "difference";
  const highlightB = operation === "union" || operation === "difference_ba";
  const highlightOverlap =
    operation === "union" || operation === "intersection";

  const fillA = highlightA
    ? VENN_HIGHLIGHT_A
    : isDark
      ? VENN_A_FILL_DARK
      : VENN_A_FILL;
  const fillB = highlightB
    ? VENN_HIGHLIGHT_B
    : isDark
      ? VENN_B_FILL_DARK
      : VENN_B_FILL;
  const fillOverlap = highlightOverlap
    ? VENN_HIGHLIGHT_OVERLAP
    : isDark
      ? VENN_OVERLAP_FILL_DARK
      : VENN_OVERLAP_FILL;

  // Text positions
  const textOnlyA = { x: cx1 - 32, y: cy };
  const textOverlap = { x: W / 2, y: cy };
  const textOnlyB = { x: cx2 + 32, y: cy };

  // Build multi-line text for each region (max 3 items + ellipsis)
  function regionLines(items: string[], maxItems = 3): string[] {
    if (items.length === 0) return ["∅"];
    const shown = items.slice(0, maxItems);
    const rest = items.length - shown.length;
    const lines: string[] = [];
    // Group into pairs of 2 per line
    for (let i = 0; i < shown.length; i += 2) {
      lines.push(shown.slice(i, i + 2).join(", "));
    }
    if (rest > 0) lines.push(`+${rest} more`);
    return lines;
  }

  const linesA = regionLines(vennData.onlyA);
  const linesOverlap = regionLines(vennData.intersection);
  const linesB = regionLines(vennData.onlyB);
  const lineHeight = 14;

  function renderLines(lines: string[], cx: number, cy: number, color: string) {
    const totalH = (lines.length - 1) * lineHeight;
    return lines.map((line, i) => (
      <text
        key={`${cx}-${cy}-${i}-${line}`}
        x={cx}
        y={cy - totalH / 2 + i * lineHeight}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="10"
        fontFamily="var(--font-body, sans-serif)"
        fill={color}
        fontWeight="600"
      >
        {line}
      </text>
    ));
  }

  const textColor = isDark ? "oklch(0.90 0 0)" : "oklch(0.18 0 0)";
  const labelColor = isDark ? "oklch(0.60 0 0)" : "oklch(0.35 0 0)";
  const strokeColor = isDark ? "oklch(0.35 0 0)" : "oklch(0.75 0 0)";

  const opLabels: Record<Operation, string> = {
    union: "Union — highlighted region = A ∪ B",
    intersection: "Intersection — highlighted region = A ∩ B",
    difference: "Difference — highlighted region = A − B",
    difference_ba: "Difference — highlighted region = B − A",
  };

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width="100%"
      height="100%"
      aria-label="Venn Diagram"
      role="img"
    >
      <defs>
        {/* Clip paths for left-only (A minus overlap) and right-only (B minus overlap) */}
        <clipPath id="clip-only-a">
          <circle cx={cx1} cy={cy} r={R} />
        </clipPath>
        <clipPath id="clip-only-b">
          <circle cx={cx2} cy={cy} r={R} />
        </clipPath>
      </defs>

      {/* Background plate */}
      <rect
        x="4"
        y="4"
        width={W - 8}
        height={H - 28}
        rx="12"
        fill={isDark ? "oklch(0.16 0 0)" : "oklch(0.97 0 0)"}
        stroke={strokeColor}
        strokeWidth="1"
      />

      {/* Circle A base */}
      <circle
        cx={cx1}
        cy={cy}
        r={R}
        fill={fillA}
        stroke={strokeColor}
        strokeWidth="1.5"
        opacity="0.85"
      />

      {/* Circle B base */}
      <circle
        cx={cx2}
        cy={cy}
        r={R}
        fill={fillB}
        stroke={strokeColor}
        strokeWidth="1.5"
        opacity="0.85"
      />

      {/* Overlap region — drawn on top */}
      <circle
        cx={cx2}
        cy={cy}
        r={R}
        fill={fillOverlap}
        stroke="none"
        clipPath="url(#clip-only-a)"
        opacity="0.9"
      />

      {/* Circle outlines on top */}
      <circle
        cx={cx1}
        cy={cy}
        r={R}
        fill="none"
        stroke={strokeColor}
        strokeWidth="1.5"
      />
      <circle
        cx={cx2}
        cy={cy}
        r={R}
        fill="none"
        stroke={strokeColor}
        strokeWidth="1.5"
      />

      {/* Label A */}
      <text
        x={cx1 - 62}
        y={cy - 68}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="14"
        fontWeight="700"
        fontFamily="var(--font-display, sans-serif)"
        fill={VENN_HIGHLIGHT_A}
      >
        A
      </text>

      {/* Label B */}
      <text
        x={cx2 + 62}
        y={cy - 68}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="14"
        fontWeight="700"
        fontFamily="var(--font-display, sans-serif)"
        fill={VENN_HIGHLIGHT_B}
      >
        B
      </text>

      {/* Region content */}
      {renderLines(linesA, textOnlyA.x, textOnlyA.y, textColor)}
      {renderLines(linesOverlap, textOverlap.x, textOverlap.y, textColor)}
      {renderLines(linesB, textOnlyB.x, textOnlyB.y, textColor)}

      {/* Operation label below */}
      <text
        x={W / 2}
        y={H - 8}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="10"
        fontFamily="var(--font-body, sans-serif)"
        fill={labelColor}
      >
        {opLabels[operation]}
      </text>
    </svg>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

const topic = TOPIC_MAP.settheory;

export function SetTheoryPage() {
  const [setA, setSetA] = useState("1, 2, 3, 4");
  const [setB, setSetB] = useState("3, 4, 5, 6");
  const [operation, setOperation] = useState<Operation>("union");
  const [selectedSample, setSelectedSample] = useState<string | undefined>();
  const [isDark, setIsDark] = useState(() =>
    document.documentElement.classList.contains("dark"),
  );

  // Sync dark mode observer
  useEffect(() => {
    const obs = new MutationObserver(() =>
      setIsDark(document.documentElement.classList.contains("dark")),
    );
    obs.observe(document.documentElement, { attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);

  const { solve, result, loading, error } = useSolver<SetResult>("settheory");

  const vennData = computeVennData(setA, setB);

  const handleSolve = () => {
    solve({ setA, setB, operation });
  };

  const handleSample = (params: Record<string, string | number>) => {
    if (typeof params.setA === "string") setSetA(params.setA);
    if (typeof params.setB === "string") setSetB(params.setB);
    if (typeof params.operation === "string")
      setOperation(params.operation as Operation);
    setSelectedSample(undefined);
    solve(params);
  };

  const resultSet: string[] = result?.result?.map(String) ?? [];
  const hasResult = result !== null;

  const formulaLatex = hasResult
    ? `${OPERATION_LATEX[operation]} = \\{${resultSet.join(",\\, ")}\\}`
    : OPERATION_LATEX[operation];

  return (
    <Layout topicTitle={topic?.label}>
      <div className="px-4 md:px-8 py-6 max-w-6xl mx-auto">
        {/* Topic header */}
        <div
          className="mb-6 flex items-center gap-3"
          data-ocid="settheory.page"
        >
          <div
            className="w-1.5 h-10 rounded-full shrink-0"
            style={{ backgroundColor: ACCENT }}
          />
          <div>
            <h2
              className="font-display font-bold text-2xl"
              style={{ color: ACCENT }}
            >
              Set Theory
            </h2>
            <p className="text-sm text-muted-foreground">
              Perform union, intersection &amp; difference operations —
              visualised live in a Venn diagram.
            </p>
          </div>
        </div>

        {/* Two-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* LEFT — Input + Results */}
          <div className="flex flex-col gap-5">
            {/* Input form card */}
            <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
              <h3 className="font-display font-semibold text-base text-foreground mb-4">
                Enter Sets &amp; Operation
              </h3>

              <div className="space-y-4">
                {/* Set A */}
                <div className="space-y-1.5">
                  <Label
                    htmlFor="setA"
                    className="text-sm font-medium text-foreground"
                  >
                    Set A
                    <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                      (comma-separated)
                    </span>
                  </Label>
                  <Input
                    id="setA"
                    data-ocid="settheory.set_a.input"
                    value={setA}
                    onChange={(e) => setSetA(e.target.value)}
                    placeholder="e.g. 1, 2, 3, 4"
                    className="font-mono text-sm"
                  />
                </div>

                {/* Set B */}
                <div className="space-y-1.5">
                  <Label
                    htmlFor="setB"
                    className="text-sm font-medium text-foreground"
                  >
                    Set B
                    <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                      (comma-separated)
                    </span>
                  </Label>
                  <Input
                    id="setB"
                    data-ocid="settheory.set_b.input"
                    value={setB}
                    onChange={(e) => setSetB(e.target.value)}
                    placeholder="e.g. 3, 4, 5, 6"
                    className="font-mono text-sm"
                  />
                </div>

                {/* Operation select */}
                <div className="space-y-1.5">
                  <Label className="text-sm font-medium text-foreground">
                    Operation
                  </Label>
                  <Select
                    value={operation}
                    onValueChange={(v) => setOperation(v as Operation)}
                  >
                    <SelectTrigger data-ocid="settheory.operation.select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(
                        Object.entries(OPERATION_LABELS) as [
                          Operation,
                          string,
                        ][]
                      ).map(([val, label]) => (
                        <SelectItem key={val} value={val}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Solve button */}
                <Button
                  type="button"
                  data-ocid="settheory.solve_button"
                  onClick={handleSolve}
                  disabled={loading}
                  className="w-full font-semibold"
                  style={{
                    backgroundColor: ACCENT,
                    color: "oklch(0.99 0 0)",
                    opacity: loading ? 0.7 : 1,
                  }}
                >
                  {loading
                    ? "Solving…"
                    : `Solve ${OPERATION_SYMBOL[operation]}`}
                </Button>
              </div>
            </div>

            {/* Sample problems */}
            <SampleProblems
              topicId="settheory"
              onSelect={handleSample}
              selectedLabel={selectedSample}
            />

            {/* Error */}
            {error && (
              <div
                className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                data-ocid="settheory.error_state"
              >
                {error}
              </div>
            )}

            {/* Loading skeleton */}
            {loading && (
              <div className="space-y-2" data-ocid="settheory.loading_state">
                <div className="h-4 w-3/4 rounded bg-muted animate-pulse" />
                <div className="h-4 w-1/2 rounded bg-muted animate-pulse" />
                <div className="h-4 w-2/3 rounded bg-muted animate-pulse" />
              </div>
            )}

            {/* Result */}
            {hasResult && !loading && (
              <div
                className="rounded-xl border border-border bg-card p-5 shadow-sm space-y-4"
                data-ocid="settheory.result_state"
              >
                {/* Result set */}
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">
                    Result
                  </p>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge
                      className="font-mono text-sm px-3 py-1.5 rounded-lg text-primary-foreground"
                      style={{ backgroundColor: ACCENT }}
                    >
                      {formatResultLabel(operation, resultSet)}
                    </Badge>
                  </div>
                </div>

                {/* KaTeX formula */}
                <div className="bg-muted/40 border border-border rounded-lg px-4 py-3 overflow-x-auto">
                  <LatexFormula latex={formulaLatex} />
                </div>

                {/* Steps */}
                {result.steps && result.steps.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
                      Step-by-Step Solution
                    </p>
                    <StepDisplay steps={result.steps} accentColor={ACCENT} />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* RIGHT — Venn Diagram */}
          <div className="flex flex-col gap-4">
            <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-display font-semibold text-base text-foreground">
                  Venn Diagram
                </h3>
                <Badge variant="outline" className="text-xs font-mono">
                  {OPERATION_LABELS[operation]}
                </Badge>
              </div>

              <div
                className="w-full rounded-lg overflow-hidden"
                style={{ minHeight: 220 }}
                data-ocid="settheory.venn_diagram"
              >
                <VennDiagram
                  vennData={vennData}
                  operation={operation}
                  isDark={isDark}
                />
              </div>

              {/* Legend */}
              <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted-foreground border-t border-border pt-3">
                <span className="flex items-center gap-1.5">
                  <span
                    className="inline-block w-3 h-3 rounded-full"
                    style={{ backgroundColor: VENN_HIGHLIGHT_A }}
                  />
                  Set A only
                </span>
                <span className="flex items-center gap-1.5">
                  <span
                    className="inline-block w-3 h-3 rounded-full"
                    style={{ backgroundColor: VENN_HIGHLIGHT_OVERLAP }}
                  />
                  A ∩ B
                </span>
                <span className="flex items-center gap-1.5">
                  <span
                    className="inline-block w-3 h-3 rounded-full"
                    style={{ backgroundColor: VENN_HIGHLIGHT_B }}
                  />
                  Set B only
                </span>
              </div>
            </div>

            {/* Set breakdown card */}
            <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Set Breakdown
              </p>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-card border border-border px-2 py-2.5">
                  <p className="text-xs text-muted-foreground mb-1 font-medium">
                    A only
                  </p>
                  <p className="font-mono text-sm font-bold text-foreground">
                    {vennData.onlyA.length === 0
                      ? "∅"
                      : vennData.onlyA.slice(0, 4).join(", ") +
                        (vennData.onlyA.length > 4 ? "…" : "")}
                  </p>
                </div>
                <div className="rounded-lg bg-card border border-border px-2 py-2.5">
                  <p className="text-xs text-muted-foreground mb-1 font-medium">
                    A ∩ B
                  </p>
                  <p className="font-mono text-sm font-bold text-foreground">
                    {vennData.intersection.length === 0
                      ? "∅"
                      : vennData.intersection.slice(0, 4).join(", ") +
                        (vennData.intersection.length > 4 ? "…" : "")}
                  </p>
                </div>
                <div className="rounded-lg bg-card border border-border px-2 py-2.5">
                  <p className="text-xs text-muted-foreground mb-1 font-medium">
                    B only
                  </p>
                  <p className="font-mono text-sm font-bold text-foreground">
                    {vennData.onlyB.length === 0
                      ? "∅"
                      : vennData.onlyB.slice(0, 4).join(", ") +
                        (vennData.onlyB.length > 4 ? "…" : "")}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
