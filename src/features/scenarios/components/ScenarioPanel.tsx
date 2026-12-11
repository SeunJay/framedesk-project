import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { Checkbox } from "@/shared/ui/checkbox";
import { Label } from "@/shared/ui/label";
import { useScenario } from "@/shared/scenario/ScenarioProvider";
import { defaultScenario, scenarioStore } from "@/shared/scenario/store";
import type { Scenario } from "@/shared/scenario/store";

export function ScenarioPanel({
  onScenarioChange,
}: {
  onScenarioChange?: (scenario: Scenario) => void;
}) {
  const scenario = useScenario();

  function apply(patch: Partial<Scenario>) {
    scenarioStore.set(patch);
    onScenarioChange?.(scenarioStore.get());
  }

  return (
    <Card aria-label="Failure scenario controls" data-testid="scenario-panel">
      <CardHeader>
        <CardTitle>Failure scenarios</CardTitle>
        <p className="text-muted-foreground text-sm">
          Turn a case on during your review. Defaults stay off, and changes show at once.
        </p>
      </CardHeader>
      <CardContent className="grid gap-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex items-center gap-2">
            <Checkbox
              id="scenario-slow"
              checked={scenario.slowListMs > 0}
              onCheckedChange={(checked) =>
                apply({ slowListMs: checked === true ? 2500 : 0 })
              }
            />
            <Label htmlFor="scenario-slow">Slow list replies</Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="scenario-timeout"
              checked={scenario.timeoutNextMutation}
              onCheckedChange={(checked) => apply({ timeoutNextMutation: checked === true })}
            />
            <Label htmlFor="scenario-timeout">Timeout next publish</Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="scenario-drop"
              checked={scenario.dropRoleOnNextPublish}
              onCheckedChange={(checked) => apply({ dropRoleOnNextPublish: checked === true })}
            />
            <Label htmlFor="scenario-drop">Drop role on next publish</Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="scenario-processing"
              checked={scenario.forceProcessing}
              onCheckedChange={(checked) => apply({ forceProcessing: checked === true })}
            />
            <Label htmlFor="scenario-processing">Force video processing</Label>
          </div>
        </div>
        <div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => apply({ ...defaultScenario })}
          >
            Turn all off
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
