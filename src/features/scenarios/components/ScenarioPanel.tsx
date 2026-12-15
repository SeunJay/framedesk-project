import type { LucideIcon } from "lucide-react";
import {
  FlaskConicalIcon,
  HourglassIcon,
  LoaderIcon,
  ShieldOffIcon,
  TimerOffIcon,
} from "lucide-react";

import { cn } from "@/shared/lib/utils";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { Checkbox } from "@/shared/ui/checkbox";
import { Label } from "@/shared/ui/label";
import { useScenario } from "@/shared/scenario/ScenarioProvider";
import { defaultScenario, scenarioStore } from "@/shared/scenario/store";
import type { Scenario } from "@/shared/scenario/store";

interface ScenarioToggle {
  id: string;
  label: string;
  description: string;
  icon: LucideIcon;
  checked: (scenario: Scenario) => boolean;
  patch: (checked: boolean) => Partial<Scenario>;
}

const toggles: ScenarioToggle[] = [
  {
    id: "scenario-slow",
    label: "Slow list replies",
    description: "List replies arrive 2.5 seconds late.",
    icon: HourglassIcon,
    checked: (scenario) => scenario.slowListMs > 0,
    patch: (checked) => ({ slowListMs: checked ? 2500 : 0 }),
  },
  {
    id: "scenario-timeout",
    label: "Timeout next publish",
    description: "The next publish or unpublish times out.",
    icon: TimerOffIcon,
    checked: (scenario) => scenario.timeoutNextMutation,
    patch: (checked) => ({ timeoutNextMutation: checked }),
  },
  {
    id: "scenario-drop",
    label: "Drop role on next publish",
    description: "Your role drops before the next publish lands.",
    icon: ShieldOffIcon,
    checked: (scenario) => scenario.dropRoleOnNextPublish,
    patch: (checked) => ({ dropRoleOnNextPublish: checked }),
  },
  {
    id: "scenario-processing",
    label: "Force video processing",
    description: "Videos report as processing until you turn this off.",
    icon: LoaderIcon,
    checked: (scenario) => scenario.forceProcessing,
    patch: (checked) => ({ forceProcessing: checked }),
  },
];

export function ScenarioPanel({
  onScenarioChange,
}: {
  onScenarioChange?: (scenario: Scenario) => void;
}) {
  const scenario = useScenario();
  const activeCount = toggles.filter((toggle) => toggle.checked(scenario)).length;

  function apply(patch: Partial<Scenario>) {
    scenarioStore.set(patch);
    onScenarioChange?.(scenarioStore.get());
  }

  return (
    <Card
      aria-label="Failure scenario controls"
      data-testid="scenario-panel"
      className="p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span
            aria-hidden="true"
            className="bg-warning-soft text-warning grid size-9 shrink-0 place-items-center rounded-xl"
          >
            <FlaskConicalIcon className="size-[1.125rem]" />
          </span>
          <div className="min-w-0">
            <h2 className="text-card-foreground flex items-center gap-2 text-sm font-semibold">
              Failure scenarios
              {activeCount > 0 ? <Badge variant="warning">{`${activeCount} on`}</Badge> : null}
            </h2>
            <p className="text-muted-foreground text-sm">
              Turn a case for the review. Defaults stay off, and changes show at once.
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={activeCount === 0}
          onClick={() => apply({ ...defaultScenario })}
        >
          Turn all off
        </Button>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {toggles.map((toggle) => {
          const checked = toggle.checked(scenario);
          const Icon = toggle.icon;
          return (
            <div
              key={toggle.id}
              className={cn(
                "flex items-start gap-3 rounded-xl border p-3 transition-colors",
                checked
                  ? "border-primary/40 bg-accent/60"
                  : "border-border/70 bg-surface-sunken/60 hover:border-primary/30",
              )}
            >
              <Checkbox
                id={toggle.id}
                className="mt-0.5"
                aria-describedby={`${toggle.id}-help`}
                checked={checked}
                onCheckedChange={(value) => apply(toggle.patch(value === true))}
              />
              <div className="grid min-w-0 gap-1">
                <Label htmlFor={toggle.id} className="cursor-pointer leading-snug">
                  {toggle.label}
                </Label>
                <p id={`${toggle.id}-help`} className="text-muted-foreground text-xs">
                  {toggle.description}
                </p>
              </div>
              <Icon
                aria-hidden="true"
                className={cn(
                  "ml-auto size-4 shrink-0",
                  checked ? "text-primary" : "text-muted-foreground/60",
                )}
              />
            </div>
          );
        })}
      </div>
    </Card>
  );
}
