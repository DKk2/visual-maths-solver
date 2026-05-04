import { TOPICS } from "@/config/topics";
import { cn } from "@/lib/utils";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart2,
  Circle,
  Clock,
  GitMerge,
  Layers,
  type LucideIcon,
  Percent,
  TrendingUp,
  Trophy,
  User,
  Variable,
} from "lucide-react";

const ICON_MAP: Record<string, LucideIcon> = {
  Variable,
  TrendingUp,
  Circle,
  ArrowRight,
  BarChart2,
  Layers,
  Percent,
  GitMerge,
};

const ACCOUNT_NAV = [
  { id: "profile", label: "Profile", icon: User, path: "/profile" },
  { id: "history", label: "History", icon: Clock, path: "/history" },
  {
    id: "leaderboard",
    label: "Leaderboard",
    icon: Trophy,
    path: "/leaderboard",
  },
] as const;

export function Sidebar({ onClose }: { onClose?: () => void }) {
  const routerState = useRouterState();
  const pathname = routerState.location.pathname;

  return (
    <nav className="flex flex-col h-full bg-sidebar border-r border-sidebar-border">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-sidebar-border shrink-0">
        <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center text-primary font-bold text-lg">
          ∑
        </div>
        <span className="font-display font-bold text-lg text-sidebar-foreground tracking-tight">
          Visual Maths
        </span>
      </div>

      {/* Topics label */}
      <p className="px-5 pt-4 pb-1.5 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        Topics
      </p>

      {/* Topic list */}
      <ul className="flex-1 overflow-y-auto px-2 pb-4 space-y-0.5">
        {TOPICS.map((topic) => {
          const Icon = ICON_MAP[topic.icon] ?? Variable;
          const isActive = pathname === `/${topic.id}`;
          return (
            <li key={topic.id}>
              <Link
                to={`/${topic.id}` as "/algebra"}
                data-ocid={`sidebar.${topic.id}.link`}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-smooth",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-foreground"
                    : "text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent/60",
                )}
                style={
                  isActive
                    ? {
                        borderLeft: `3px solid ${topic.accentColor}`,
                        paddingLeft: "calc(0.75rem - 3px)",
                      }
                    : {}
                }
              >
                <Icon
                  className="w-4 h-4 shrink-0"
                  style={{ color: topic.accentColor }}
                />
                <span className="truncate min-w-0">{topic.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>

      {/* Account section */}
      <div className="px-2 pb-2 shrink-0">
        <p className="px-3 pt-3 pb-1.5 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Account
        </p>
        <ul className="space-y-0.5">
          {ACCOUNT_NAV.map(({ id, label, icon: Icon, path }) => {
            const isActive = pathname === path;
            return (
              <li key={id}>
                <Link
                  to={path as "/profile"}
                  data-ocid={`sidebar.${id}.link`}
                  onClick={onClose}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-smooth",
                    isActive
                      ? "bg-sidebar-accent text-sidebar-foreground"
                      : "text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent/60",
                  )}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate min-w-0">{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Footer */}
      <div className="px-5 py-3 border-t border-sidebar-border shrink-0">
        <p className="text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()}. Built with{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
            className="underline underline-offset-2 hover:text-foreground transition-colors"
            target="_blank"
            rel="noopener noreferrer"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </nav>
  );
}
