import { createActor } from "@/backend";
import type { TopicId } from "@/types/math";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation } from "@tanstack/react-query";

type SolverParams = Record<string, string | number>;

export interface SolverState<T> {
  solve: (params: SolverParams) => void;
  result: T | null;
  loading: boolean;
  error: string | null;
}

export function useSolver<T>(topicId: TopicId): SolverState<T> {
  const { actor, isFetching } = useActor(createActor);

  const mutation = useMutation<T, Error, SolverParams>({
    mutationFn: async (params: SolverParams): Promise<T> => {
      if (!actor || isFetching) throw new Error("Backend not ready");

      let raw: string;
      switch (topicId) {
        case "algebra":
          raw = await (
            actor as unknown as {
              solveAlgebra: (eq: string, v: string) => Promise<string>;
            }
          ).solveAlgebra(
            String(params.equation ?? ""),
            String(params.variable ?? "x"),
          );
          break;
        case "quadratic":
          raw = await (
            actor as unknown as {
              solveQuadratic: (
                a: number,
                b: number,
                c: number,
              ) => Promise<string>;
            }
          ).solveQuadratic(
            Number(params.a ?? 1),
            Number(params.b ?? 0),
            Number(params.c ?? 0),
          );
          break;
        case "trigonometry":
          raw = await (
            actor as unknown as {
              solveTrigonometry: (
                f: string,
                angle: number,
                unit: string,
              ) => Promise<string>;
            }
          ).solveTrigonometry(
            String(params.func ?? "sin"),
            Number(params.angle ?? 0),
            String(params.unit ?? "degrees"),
          );
          break;
        case "ap":
          raw = await (
            actor as unknown as {
              solveAP: (a: number, d: number, n: number) => Promise<string>;
            }
          ).solveAP(
            Number(params.firstTerm ?? 1),
            Number(params.commonDiff ?? 1),
            Number(params.n ?? 5),
          );
          break;
        case "gp":
          raw = await (
            actor as unknown as {
              solveGP: (a: number, r: number, n: number) => Promise<string>;
            }
          ).solveGP(
            Number(params.firstTerm ?? 1),
            Number(params.commonRatio ?? 2),
            Number(params.n ?? 5),
          );
          break;
        case "settheory":
          raw = await (
            actor as unknown as {
              solveSetTheory: (
                a: string,
                b: string,
                op: string,
              ) => Promise<string>;
            }
          ).solveSetTheory(
            String(params.setA ?? ""),
            String(params.setB ?? ""),
            String(params.operation ?? "union"),
          );
          break;
        case "probability":
          raw = await (
            actor as unknown as {
              solveProbability: (
                fav: number,
                tot: number,
                name: string,
              ) => Promise<string>;
            }
          ).solveProbability(
            Number(params.favorable ?? 1),
            Number(params.total ?? 1),
            String(params.eventName ?? "Event"),
          );
          break;
        case "relations":
          raw = await (
            actor as unknown as {
              solveRelationsAndFunctions: (
                pts: string,
                expr: string,
              ) => Promise<string>;
            }
          ).solveRelationsAndFunctions(
            String(params.points ?? ""),
            String(params.funcExpr ?? ""),
          );
          break;
        default:
          throw new Error(`Unknown topic: ${topicId}`);
      }

      return JSON.parse(raw) as T;
    },
  });

  return {
    solve: mutation.mutate,
    result: mutation.data ?? null,
    loading: mutation.isPending,
    error: mutation.error?.message ?? null,
  };
}
