import { CheckIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function EventSteps({
  steps,
  current,
}: {
  steps: readonly string[];
  current: number;
}) {
  return (
    <ol className="flex items-center gap-3">
      {steps.map((title, index) => {
        const done = index < current;
        const active = index === current;

        return (
          <li
            key={title}
            aria-current={active ? "step" : undefined}
            className="flex flex-1 items-center gap-3 last:flex-none"
          >
            <span
              className={cn(
                "flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-medium text-muted-foreground",
                active && "border-foreground text-foreground",
                done && "border-primary bg-primary text-primary-foreground",
              )}
            >
              {done ? <CheckIcon className="size-3.5" /> : index + 1}
            </span>
            <span
              className={cn(
                "text-sm whitespace-nowrap text-muted-foreground",
                active ? "font-medium text-foreground" : "max-sm:hidden",
              )}
            >
              {title}
            </span>
            {index < steps.length - 1 && (
              <span
                className={cn("h-px flex-1 bg-border", done && "bg-primary")}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
