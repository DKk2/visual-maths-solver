import { Layout } from "@/components/layout/Layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetLeaderboard } from "@/hooks/useUserQueries";
import type { LeaderboardEntry } from "@/hooks/useUserQueries";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { LogIn, Medal, Trophy } from "lucide-react";

const RANK_STYLES = [
  {
    bg: "bg-accent/10 border-accent/30",
    badge: "text-accent bg-accent/15",
    icon: "text-accent",
  },
  {
    bg: "bg-secondary/60 border-border",
    badge: "text-muted-foreground bg-muted",
    icon: "text-muted-foreground",
  },
  {
    bg: "bg-secondary/40 border-border",
    badge: "text-muted-foreground bg-muted",
    icon: "text-muted-foreground",
  },
  {
    bg: "bg-background border-border",
    badge: "text-muted-foreground bg-muted/40",
    icon: "text-muted-foreground",
  },
  {
    bg: "bg-background border-border",
    badge: "text-muted-foreground bg-muted/40",
    icon: "text-muted-foreground",
  },
];

function RankIcon({ rank }: { rank: number }) {
  if (rank === 1) return <Trophy className="w-5 h-5 text-accent" />;
  return <Medal className="w-5 h-5 text-muted-foreground" />;
}

function LeaderboardRow({
  entry,
  rank,
}: { entry: LeaderboardEntry; rank: number }) {
  const style = RANK_STYLES[rank - 1] ?? RANK_STYLES[4];
  return (
    <li
      className={`flex items-center gap-4 px-5 py-4 border rounded-xl mb-2.5 transition-smooth ${style.bg}`}
      data-ocid={`leaderboard.item.${rank}`}
    >
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center font-display font-bold text-sm shrink-0 ${style.badge}`}
      >
        {rank}
      </div>
      <RankIcon rank={rank} />
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-foreground truncate">
          {entry.displayName || "Anonymous"}
        </p>
        <p className="text-xs text-muted-foreground font-mono truncate">
          {entry.principal.toText().slice(0, 20)}…
        </p>
      </div>
      <Badge
        variant="secondary"
        className="shrink-0 font-semibold tabular-nums"
      >
        {Number(entry.solveCount)} solved
      </Badge>
    </li>
  );
}

function LoginPrompt({ onLogin }: { onLogin: () => void }) {
  return (
    <div className="flex flex-1 items-center justify-center p-6">
      <Card
        className="w-full max-w-sm shadow-md"
        data-ocid="leaderboard.login_card"
      >
        <CardHeader className="text-center pb-4">
          <div className="mx-auto w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-3">
            <Trophy className="w-7 h-7 text-primary" />
          </div>
          <CardTitle className="text-xl font-display">
            Sign in to see the leaderboard
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-1">
            Log in with Internet Identity to see the top solvers.
          </p>
        </CardHeader>
        <CardContent>
          <Button
            className="w-full"
            onClick={onLogin}
            data-ocid="leaderboard.login_button"
          >
            <LogIn className="w-4 h-4 mr-2" />
            Login with Internet Identity
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export function LeaderboardPage() {
  const { isAuthenticated, login } = useInternetIdentity();
  const { data: entries, isLoading } = useGetLeaderboard();

  const top5 = (entries ?? []).slice(0, 5);

  return (
    <Layout topicTitle="Leaderboard">
      {!isAuthenticated ? (
        <LoginPrompt onLogin={login} />
      ) : (
        <div
          className="max-w-xl mx-auto px-4 py-10 space-y-6"
          data-ocid="leaderboard.page"
        >
          <div>
            <h2 className="font-display font-bold text-2xl text-foreground flex items-center gap-2">
              <Trophy className="w-6 h-6 text-accent" />
              Leaderboard
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Top 5 solvers on the platform.
            </p>
          </div>

          <Card data-ocid="leaderboard.table">
            <CardHeader className="pb-3 pt-5 px-5">
              <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                Top Solvers
              </CardTitle>
            </CardHeader>
            <CardContent className="px-5 pb-5">
              {isLoading ? (
                <div
                  className="space-y-2.5"
                  data-ocid="leaderboard.loading_state"
                >
                  {["sk0", "sk1", "sk2", "sk3", "sk4"].map((key) => (
                    <div
                      key={key}
                      className="flex items-center gap-4 p-4 border rounded-xl"
                    >
                      <Skeleton className="w-8 h-8 rounded-full" />
                      <Skeleton className="w-5 h-5 rounded-full" />
                      <div className="flex-1 space-y-1.5">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-24" />
                      </div>
                      <Skeleton className="h-6 w-20 rounded-full" />
                    </div>
                  ))}
                </div>
              ) : top5.length === 0 ? (
                <div
                  className="py-8 text-center"
                  data-ocid="leaderboard.empty_state"
                >
                  <Trophy className="mx-auto w-9 h-9 text-muted-foreground opacity-50 mb-3" />
                  <p className="text-sm font-medium text-foreground">
                    No rankings yet
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Solve equations to appear on the leaderboard.
                  </p>
                </div>
              ) : (
                <ul data-ocid="leaderboard.list">
                  {top5.map((entry, i) => (
                    <LeaderboardRow
                      key={entry.principal.toText()}
                      entry={entry}
                      rank={i + 1}
                    />
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </Layout>
  );
}
