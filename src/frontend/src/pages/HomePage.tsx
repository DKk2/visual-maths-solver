import { Layout } from "@/components/layout/Layout";
import { TOPICS } from "@/config/topics";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart2,
  Circle,
  GitMerge,
  Layers,
  type LucideIcon,
  Percent,
  TrendingUp,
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

const FEATURES = [
  {
    icon: "\u{1F4DD}",
    title: "Step-by-Step",
    desc: "Every solution broken down into clear, numbered steps with LaTeX-rendered formulas.",
  },
  {
    icon: "\u{1F4CA}",
    title: "Interactive Charts",
    desc: "Recharts graphs, unit circles, Venn diagrams, and number lines built for each topic.",
  },
  {
    icon: "\u26A1",
    title: "Instant Answers",
    desc: "Powered by a symbolic math engine — exact results, never approximations.",
  },
];

export function HomePage() {
  return (
    <Layout>
      <div className="px-4 md:px-8 py-8 max-w-6xl mx-auto">
        {/* Hero */}
        <section className="mb-10" data-ocid="home.hero_section">
          <div className="flex flex-col gap-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold w-fit">
              <span className="text-base">∑</span>
              Interactive Math Solver
            </div>
            <h2 className="font-display font-bold text-3xl md:text-4xl xl:text-5xl text-foreground leading-tight">
              Visual Maths <span className="text-primary">Equation Solver</span>
            </h2>
            <p className="text-muted-foreground text-base md:text-lg max-w-2xl">
              Understand the <em>why</em> behind every step. Solve equations
              across 8 math topics with interactive visualisations, KaTeX
              rendering, and clear step-by-step breakdowns.
            </p>
          </div>
        </section>

        {/* Topic grid */}
        <section data-ocid="home.topics_section">
          <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-4">
            Choose a Topic
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {TOPICS.map((topic, i) => {
              const Icon = ICON_MAP[topic.icon] ?? Variable;
              return (
                <Link
                  key={topic.id}
                  to={`/${topic.id}` as "/algebra"}
                  data-ocid={`home.topic_card.${i + 1}`}
                  className="group flex flex-col gap-3 p-4 rounded-xl bg-card border border-border hover:border-foreground/20 hover:shadow-elevated transition-smooth relative overflow-hidden"
                >
                  {/* Accent stripe */}
                  <div
                    className="absolute inset-y-0 left-0 w-1 rounded-l-xl"
                    style={{ backgroundColor: topic.accentColor }}
                  />

                  {/* Icon */}
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center ml-2"
                    style={{
                      backgroundColor: `color-mix(in oklch, ${topic.accentColor} 15%, transparent)`,
                    }}
                  >
                    <Icon
                      className="w-5 h-5"
                      style={{ color: topic.accentColor }}
                    />
                  </div>

                  {/* Text */}
                  <div className="ml-2 min-w-0">
                    <h4 className="font-display font-semibold text-sm text-foreground group-hover:text-primary transition-colors">
                      {topic.label}
                    </h4>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                      {topic.description}
                    </p>
                  </div>

                  {/* CTA */}
                  <div className="ml-2 mt-auto">
                    <span className="text-xs font-semibold text-primary group-hover:underline underline-offset-2">
                      Solve →
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Features row */}
        <section
          className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4"
          data-ocid="home.features_section"
        >
          {FEATURES.map((f, i) => (
            <div
              key={f.title}
              data-ocid={`home.feature_card.${i + 1}`}
              className="flex gap-3 p-4 rounded-xl bg-muted/30 border border-border"
            >
              <span className="text-2xl shrink-0">{f.icon}</span>
              <div>
                <h5 className="font-semibold text-sm text-foreground">
                  {f.title}
                </h5>
                <p className="text-xs text-muted-foreground mt-0.5">{f.desc}</p>
              </div>
            </div>
          ))}
        </section>
      </div>
    </Layout>
  );
}
