import { TOPIC_MAP } from "@/config/topics";
import { cn } from "@/lib/utils";
import type { SampleProblem, TopicId } from "@/types/math";

interface SampleProblemsProps {
  topicId: TopicId;
  onSelect: (params: Record<string, string | number>) => void;
  selectedLabel?: string;
}

export function SampleProblems({
  topicId,
  onSelect,
  selectedLabel,
}: SampleProblemsProps) {
  const topic = TOPIC_MAP[topicId];
  if (!topic) return null;

  return (
    <div className="flex flex-col gap-1.5" data-ocid="samples.list">
      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        Sample Problems
      </p>
      <div className="flex flex-wrap gap-2">
        {topic.sampleProblems.map((problem: SampleProblem, i: number) => {
          const isSelected = selectedLabel === problem.label;
          return (
            <button
              key={problem.label}
              type="button"
              data-ocid={`samples.item.${i + 1}`}
              onClick={() => onSelect(problem.params)}
              className={cn(
                "inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium border transition-smooth",
                isSelected
                  ? "border-transparent text-primary-foreground"
                  : "border-border text-muted-foreground hover:text-foreground hover:border-foreground/30 bg-muted/30",
              )}
              style={
                isSelected
                  ? { backgroundColor: TOPIC_MAP[topicId]?.accentColor }
                  : {}
              }
            >
              {problem.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
