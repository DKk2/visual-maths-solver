import { Layout } from "@/components/layout/Layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { TOPICS } from "@/config/topics";
import { useGetHistory } from "@/hooks/useUserQueries";
import type { SolveRecord } from "@/hooks/useUserQueries";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { ClockIcon, LogIn } from "lucide-react";
import { useState } from "react";

const TOPIC_COLORS: Record<string, string> = {
  algebra: "oklch(var(--topic-algebra))",
  quadratic: "oklch(var(--topic-quadratic))",
  trigonometry: "oklch(var(--topic-trig))",
  ap: "oklch(var(--topic-apgp))",
  gp: "oklch(var(--topic-apgp))",
  settheory: "oklch(var(--topic-set))",
  probability: "oklch(var(--topic-prob))",
  relations: "oklch(var(--topic-relations))",
};

function topicLabel(topicId: string): string {
  return TOPICS.find((t) => t.id === topicId)?.label ?? topicId;
}

function formatTimestamp(ts: bigint): string {
  const date = new Date(Number(ts) * 1000);
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function HistoryRow({ record, index }: { record: SolveRecord; index: number }) {
  const color = TOPIC_COLORS[record.topic] ?? "oklch(var(--muted-foreground))";
  return (
    <li
      className="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-4 py-3 px-4 border-b border-border last:border-0"
      data-ocid={`history.item.${index + 1}`}
    >
      <Badge
        className="shrink-0 text-xs self-start sm:mt-0.5 font-medium"
        style={{
          background: `${color}22`,
          color,
          border: `1px solid ${color}55`,
        }}
      >
        {topicLabel(record.topic)}
      </Badge>
      <div className="flex-1 min-w-0 space-y-0.5">
        <p className="font-mono text-sm text-foreground break-words">
          {record.equation}
        </p>
        <p className="text-xs text-muted-foreground line-clamp-2 break-words">
          {record.result}
        </p>
      </div>
      <p className="text-xs text-muted-foreground shrink-0 sm:text-right mt-0.5">
        {formatTimestamp(record.timestamp)}
      </p>
    </li>
  );
}

function LoginPrompt({ onLogin }: { onLogin: () => void }) {
  return (
    <div className="flex flex-1 items-center justify-center p-6">
      <Card
        className="w-full max-w-sm shadow-md"
        data-ocid="history.login_card"
      >
        <CardHeader className="text-center pb-4">
          <div className="mx-auto w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-3">
            <ClockIcon className="w-7 h-7 text-primary" />
          </div>
          <CardTitle className="text-xl font-display">
            Sign in to view your history
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-1">
            Log in with Internet Identity to see your past 20 solves.
          </p>
        </CardHeader>
        <CardContent>
          <Button
            className="w-full"
            onClick={onLogin}
            data-ocid="history.login_button"
          >
            <LogIn className="w-4 h-4 mr-2" />
            Login with Internet Identity
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export function HistoryPage() {
  const { isAuthenticated, login, identity } = useInternetIdentity();
  const principal = identity?.getPrincipal();

  const [topicFilter, setTopicFilter] = useState("all");
  const { data: history, isLoading } = useGetHistory(principal);

  const recent20 = (history ?? []).slice(-20).reverse();
  const filtered =
    topicFilter === "all"
      ? recent20
      : recent20.filter((r) => r.topic === topicFilter);

  return (
    <Layout topicTitle="Solve History">
      {!isAuthenticated ? (
        <LoginPrompt onLogin={login} />
      ) : (
        <div
          className="max-w-2xl mx-auto px-4 py-10 space-y-6"
          data-ocid="history.page"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-bold text-2xl text-foreground">
                Solve History
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                Your most recent 20 solves.
              </p>
            </div>
            <Select value={topicFilter} onValueChange={setTopicFilter}>
              <SelectTrigger className="w-48" data-ocid="history.topic_filter">
                <SelectValue placeholder="Filter by topic" />
              </SelectTrigger>
              <SelectContent data-ocid="history.topic_filter.dropdown_menu">
                <SelectItem value="all">All topics</SelectItem>
                {TOPICS.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Card data-ocid="history.list_card">
            {isLoading ? (
              <CardContent
                className="py-4 space-y-3"
                data-ocid="history.loading_state"
              >
                {["sk0", "sk1", "sk2", "sk3", "sk4"].map((key) => (
                  <div key={key} className="flex gap-3 items-start">
                    <Skeleton className="h-5 w-20 rounded-full" />
                    <div className="flex-1 space-y-1.5">
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-3 w-3/4" />
                    </div>
                    <Skeleton className="h-3 w-20" />
                  </div>
                ))}
              </CardContent>
            ) : filtered.length === 0 ? (
              <CardContent
                className="py-10 text-center"
                data-ocid="history.empty_state"
              >
                <ClockIcon className="mx-auto w-9 h-9 text-muted-foreground mb-3 opacity-50" />
                <p className="text-sm font-medium text-foreground">
                  No solves yet
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {topicFilter !== "all"
                    ? "No records for this topic. Try a different filter."
                    : "Solve an equation to start building your history."}
                </p>
              </CardContent>
            ) : (
              <ul data-ocid="history.list">
                {filtered.map((record, i) => (
                  <HistoryRow
                    key={`${record.topic}-${i}`}
                    record={record}
                    index={i}
                  />
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}
    </Layout>
  );
}
