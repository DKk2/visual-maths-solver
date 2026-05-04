import type { TopicConfig } from "@/types/math";

export const TOPICS: TopicConfig[] = [
  {
    id: "algebra",
    label: "Algebra",
    description:
      "Solve linear and polynomial equations with step-by-step simplification and graph plotting.",
    icon: "Variable",
    accentClass: "topic-accent-algebra",
    accentColor: "oklch(var(--topic-algebra))",
    sampleProblems: [
      {
        label: "2x + 6 = 10",
        params: { equation: "2x + 6 = 10", variable: "x" },
      },
      {
        label: "3x − 5 = 7",
        params: { equation: "3x - 5 = 7", variable: "x" },
      },
      {
        label: "5x + 3 = 2x + 12",
        params: { equation: "5x + 3 = 2x + 12", variable: "x" },
      },
    ],
  },
  {
    id: "quadratic",
    label: "Quadratic Equations",
    description:
      "Find roots via factorisation or the quadratic formula; visualise the parabola with vertex and roots.",
    icon: "TrendingUp",
    accentClass: "topic-accent-quadratic",
    accentColor: "oklch(var(--topic-quadratic))",
    sampleProblems: [
      { label: "x² − 5x + 6 = 0", params: { a: 1, b: -5, c: 6 } },
      { label: "2x² + 3x − 2 = 0", params: { a: 2, b: 3, c: -2 } },
      { label: "x² + 4x + 4 = 0", params: { a: 1, b: 4, c: 4 } },
    ],
  },
  {
    id: "trigonometry",
    label: "Trigonometry",
    description:
      "Evaluate sin, cos, tan and their inverses; see the unit circle highlight the angle and value.",
    icon: "Circle",
    accentClass: "topic-accent-trig",
    accentColor: "oklch(var(--topic-trig))",
    sampleProblems: [
      {
        label: "sin(30°)",
        params: { func: "sin", angle: 30, unit: "degrees" },
      },
      {
        label: "cos(60°)",
        params: { func: "cos", angle: 60, unit: "degrees" },
      },
      {
        label: "tan(45°)",
        params: { func: "tan", angle: 45, unit: "degrees" },
      },
    ],
  },
  {
    id: "ap",
    label: "Arithmetic Progression",
    description:
      "Find nth term, sum of n terms and visualise the constant-difference sequence on a number line.",
    icon: "ArrowRight",
    accentClass: "topic-accent-apgp",
    accentColor: "oklch(var(--topic-apgp))",
    sampleProblems: [
      { label: "a=2, d=3, n=8", params: { firstTerm: 2, commonDiff: 3, n: 8 } },
      {
        label: "a=5, d=−2, n=10",
        params: { firstTerm: 5, commonDiff: -2, n: 10 },
      },
      {
        label: "a=1, d=1, n=100",
        params: { firstTerm: 1, commonDiff: 1, n: 100 },
      },
    ],
  },
  {
    id: "gp",
    label: "Geometric Progression",
    description:
      "Compute nth term and sum for geometric sequences; watch exponential growth on a bar chart.",
    icon: "BarChart2",
    accentClass: "topic-accent-apgp",
    accentColor: "oklch(var(--topic-apgp))",
    sampleProblems: [
      {
        label: "a=2, r=3, n=6",
        params: { firstTerm: 2, commonRatio: 3, n: 6 },
      },
      {
        label: "a=1, r=0.5, n=8",
        params: { firstTerm: 1, commonRatio: 0.5, n: 8 },
      },
      {
        label: "a=3, r=2, n=5",
        params: { firstTerm: 3, commonRatio: 2, n: 5 },
      },
    ],
  },
  {
    id: "settheory",
    label: "Set Theory",
    description:
      "Perform union, intersection, difference and complement; view results in Venn diagrams.",
    icon: "Layers",
    accentClass: "topic-accent-set",
    accentColor: "oklch(var(--topic-set))",
    sampleProblems: [
      {
        label: "A∪B: {1,2,3} ∪ {2,3,4}",
        params: { setA: "1,2,3", setB: "2,3,4", operation: "union" },
      },
      {
        label: "A∩B: {1,2,3} ∩ {2,3,4}",
        params: { setA: "1,2,3", setB: "2,3,4", operation: "intersection" },
      },
      {
        label: "A−B: {1,2,3,4} − {2,4}",
        params: { setA: "1,2,3,4", setB: "2,4", operation: "difference" },
      },
    ],
  },
  {
    id: "probability",
    label: "Probability",
    description:
      "Calculate classical probability with favorable and total outcomes; visualise with pie charts.",
    icon: "Percent",
    accentClass: "topic-accent-prob",
    accentColor: "oklch(var(--topic-prob))",
    sampleProblems: [
      {
        label: "Rolling a 6 on a die",
        params: { favorable: 1, total: 6, eventName: "Rolling a 6" },
      },
      {
        label: "Drawing a heart (52-card deck)",
        params: { favorable: 13, total: 52, eventName: "Drawing a heart" },
      },
      {
        label: "Tossing heads on a coin",
        params: { favorable: 1, total: 2, eventName: "Tossing heads" },
      },
    ],
  },
  {
    id: "relations",
    label: "Relations & Functions",
    description:
      "Determine domain, range, and whether a relation is a function; render mapping diagrams.",
    icon: "GitMerge",
    accentClass: "topic-accent-relations",
    accentColor: "oklch(var(--topic-relations))",
    sampleProblems: [
      {
        label: "f(x) = x² (points: (1,1),(2,4),(3,9))",
        params: { points: "(1,1),(2,4),(3,9)", funcExpr: "x^2" },
      },
      {
        label: "f(x) = 2x+1 (points: (0,1),(1,3),(2,5))",
        params: { points: "(0,1),(1,3),(2,5)", funcExpr: "2x+1" },
      },
      {
        label: "Not a function: (1,2),(1,3)",
        params: { points: "(1,2),(1,3),(2,4)", funcExpr: "" },
      },
    ],
  },
];

export const TOPIC_MAP = Object.fromEntries(
  TOPICS.map((t) => [t.id, t]),
) as Record<string, TopicConfig>;
