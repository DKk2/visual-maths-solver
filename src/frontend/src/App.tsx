import { Layout } from "@/components/layout/Layout";
import { TOPIC_MAP } from "@/config/topics";
import { APPage } from "@/pages/APPage";
import { AlgebraPage } from "@/pages/AlgebraPage";
import { GPPage } from "@/pages/GPPage";
import { HistoryPage } from "@/pages/HistoryPage";
import { HomePage } from "@/pages/HomePage";
import { LeaderboardPage } from "@/pages/LeaderboardPage";
import { ProbabilityPage } from "@/pages/ProbabilityPage";
import { ProfilePage } from "@/pages/ProfilePage";
import { QuadraticPage } from "@/pages/QuadraticPage";
import { RelationsPage } from "@/pages/RelationsPage";
import { SetTheoryPage } from "@/pages/SetTheoryPage";
import { TrigonometryPage } from "@/pages/TrigonometryPage";
import type { TopicId } from "@/types/math";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000 } },
});

export function TopicSolverPage({ topicId }: { topicId: TopicId }) {
  const topic = TOPIC_MAP[topicId];
  return (
    <Layout topicTitle={topic?.label}>
      <div className="flex flex-col items-center justify-center h-full px-4 py-20 text-center">
        <div className="text-5xl mb-4">&#128295;</div>
        <h2 className="font-display font-bold text-2xl text-foreground mb-2">
          {topic?.label ?? topicId}
        </h2>
        <p className="text-muted-foreground text-sm max-w-sm">
          Full solver for this topic is coming in the next wave.
          <br />
          The foundation infrastructure is ready.
        </p>
      </div>
    </Layout>
  );
}

const rootRoute = createRootRoute({ component: Outlet });

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
});

const algebraRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/algebra",
  component: AlgebraPage,
});

const quadraticRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/quadratic",
  component: QuadraticPage,
});

const trigRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/trigonometry",
  component: TrigonometryPage,
});

const apRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/ap",
  component: APPage,
});

const gpRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/gp",
  component: GPPage,
});

const setRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/settheory",
  component: SetTheoryPage,
});

const probRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/probability",
  component: ProbabilityPage,
});

const relationsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/relations",
  component: RelationsPage,
});

const profileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/profile",
  component: ProfilePage,
});

const historyRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/history",
  component: HistoryPage,
});

const leaderboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/leaderboard",
  component: LeaderboardPage,
});

const routeTree = rootRoute.addChildren([
  homeRoute,
  algebraRoute,
  quadraticRoute,
  trigRoute,
  apRoute,
  gpRoute,
  setRoute,
  probRoute,
  relationsRoute,
  profileRoute,
  historyRoute,
  leaderboardRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}
