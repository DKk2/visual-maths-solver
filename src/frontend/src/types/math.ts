export type TopicId =
  | "algebra"
  | "quadratic"
  | "trigonometry"
  | "ap"
  | "gp"
  | "settheory"
  | "probability"
  | "relations";

export interface Step {
  step: number;
  description: string;
  latex: string;
}

export interface Point {
  x: number;
  y: number;
}

export interface SampleProblem {
  label: string;
  params: Record<string, string | number>;
}

export interface TopicConfig {
  id: TopicId;
  label: string;
  description: string;
  icon: string;
  accentClass: string;
  accentColor: string;
  sampleProblems: SampleProblem[];
}

// Backend result types — mirror the JSON structures returned by Motoko
export interface AlgebraResult {
  equation: string;
  variable: string;
  answer: string;
  steps: Step[];
  graphPoints: Point[];
}

export interface QuadraticResult {
  a: number;
  b: number;
  c: number;
  discriminant: number;
  roots: string[];
  steps: Step[];
  parabolaPoints: Point[];
  vertex: Point;
}

export interface TrigResult {
  func_: string;
  angle: number;
  unit: string;
  value: number;
  unitCirclePoint: Point;
  waveGraphPoints: Point[];
  steps: Step[];
}

export interface ProgressionResult {
  nthTerm: number;
  sum: number;
  sequence: number[];
  steps: Step[];
  // fields injected by backend in extended JSON
  n?: number;
  firstTerm?: number;
  commonDiffOrRatio?: number;
}

export interface SetResult {
  setA: string[];
  setB: string[];
  operation: string;
  result: string[];
  steps: Step[];
}

export interface ProbabilityResult {
  eventName: string;
  favorable: number;
  total: number;
  probability: number;
  percentage: number;
  steps: Step[];
  chartData?: { favorable: number; unfavorable: number };
}

export interface MappingPairResult {
  input: string;
  output: string;
}

export interface FunctionsResult {
  graphPoints: Point[];
  funcExpr: string;
  isFunction: boolean;
  domain: string[];
  range: string[];
  mappingPairs: MappingPairResult[];
  steps: Step[];
}
