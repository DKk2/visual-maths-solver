import { createActor } from "@/backend";
import type { LeaderboardEntry, SolveRecord, UserProfile } from "@/backend";
import { useActor } from "@caffeineai/core-infrastructure";
import type { Principal } from "@icp-sdk/core/principal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useGetUserProfile(principal: Principal | undefined) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<UserProfile | null>({
    queryKey: ["userProfile", principal?.toText()],
    queryFn: async () => {
      if (!actor || !principal) return null;
      return actor.getUserProfile(principal);
    },
    enabled: !!actor && !isFetching && !!principal,
  });
}

export function useSetDisplayName() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: async (name: string) => {
      if (!actor) throw new Error("Backend not ready");
      return actor.setDisplayName(name);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userProfile"] });
    },
  });
}

export function useGetHistory(principal: Principal | undefined) {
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

export function useGetLeaderboard() {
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

export type { UserProfile, SolveRecord, LeaderboardEntry };
