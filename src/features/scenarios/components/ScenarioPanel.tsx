import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { Checkbox } from "@/shared/ui/checkbox";
import { Label } from "@/shared/ui/label";
import { useScenario } from "@/shared/scenario/ScenarioProvider";
import { scenarioStore } from "@/shared/scenario/store";

export function ScenarioPanel() {
  const scenario = useScenario();

  return (
    <Card aria-label="Failure scenario controls" data-testid="scenario-panel">
      <CardHeader>
        <CardTitle>Failure scenarios</CardTitle>
        <p className="text-muted-foreground text-sm">
          Turn a case on during your review. Defaults stay off.
        </p>
      </CardHeader>
      <CardContent className="grid gap-3 sm:grid-cols-2">
        <div className="flex items-center gap-2">
          <Checkbox
            id="scenario-slow"
            checked={scenario.slowListMs > 0}
            onCheckedChange={(checked) =>
              scenarioStore.set({ slowListMs: checked === true ? 2500 : 0 })
            }
          />
          <Label htmlFor="scenario-slow">Slow list replies</Label>
        </div>
        <div className="flex items-center gap-2">
          <Checkbox
            id="scenario-timeout"
            checked={scenario.timeoutNextMutation}
            onCheckedChange={(checked) =>
              scenarioStore.set({ timeoutNextMutation: checked === true })
            }
          />
          <Label htmlFor="scenario-timeout">Timeout next publish</Label>
        </div>
        <div className="flex items-center gap-2">
          <Checkbox
            id="scenario-drop"
            checked={scenario.dropRoleOnNextPublish}
            onCheckedChange={(checked) =>
              scenarioStore.set({ dropRoleOnNextPublish: checked === true })
            }
          />
          <Label htmlFor="scenario-drop">Drop role on next publish</Label>
        </div>
        <div className="flex items-center gap-2">
          <Checkbox
            id="scenario-processing"
            checked={scenario.forceProcessing}
            onCheckedChange={(checked) => scenarioStore.set({ forceProcessing: checked === true })}
          />
          <Label htmlFor="scenario-processing">Force video processing</Label>
        </div>
      </CardContent>
    </Card>
  );
}
