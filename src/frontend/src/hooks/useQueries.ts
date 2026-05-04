import { createActor } from "@/backend";
import type { LeaderboardEntry, SolveRecord, UserProfile } from "@/backend";
import { useActor } from "@caffeineai/core-infrastructure";
import type { Principal } from "@icp-sdk/core/principal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useUserProfile(principal: Principal | undefined) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<UserProfile | null>({
    queryKey: ["profile", principal?.toText()],
    queryFn: async () => {
      if (!actor || !principal) return null;
      return actor.getUserProfile(principal);
    },
    enabled: !!actor && !isFetching && !!principal,
  });
}

export function useSetDisplayName() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.setDisplayName(name);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["profile"] });
    },
  });
}

export function useHistory(principal: Principal | undefined) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<SolveRecord[]>({
    queryKey: ["history", principal?.toText()],
    queryFn: async () => {
      if (!actor || !principal) return [];
      return actor.getHistory(principal);
    },
    enabled: !!actor && !isFetching && !!principal,
  });
}

export function useLeaderboard() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<LeaderboardEntry[]>({
    queryKey: ["leaderboard"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getLeaderboard();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useRecordSolve() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      topic,
      equation,
      result,
    }: {
      topic: string;
      equation: string;
      result: string;
    }) => {
      if (!actor) return;
      return actor.recordSolve(topic, equation, result);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["history"] });
      qc.invalidateQueries({ queryKey: ["leaderboard"] });
    },
  });
}
