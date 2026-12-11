import { useScenario } from "../app/ScenarioContext";
import { scenarioStore } from "../graphql/types";

export function ScenarioPanel() {
  const scenario = useScenario();

  return (
    <section aria-label="Failure scenario controls" data-testid="scenario-panel">
      <h2>Failure scenarios</h2>
      <p>Turn a case on during your review. Defaults stay off.</p>
      <label>
        <input
          type="checkbox"
          checked={scenario.slowListMs > 0}
          onChange={(event) =>
            scenarioStore.set({ slowListMs: event.target.checked ? 2500 : 0 })
          }
        />
        Slow list replies
      </label>
      <label>
        <input
          type="checkbox"
          checked={scenario.timeoutNextMutation}
          onChange={(event) =>
            scenarioStore.set({ timeoutNextMutation: event.target.checked })
          }
        />
        Timeout next publish
      </label>
      <label>
        <input
          type="checkbox"
          checked={scenario.dropRoleOnNextPublish}
          onChange={(event) =>
            scenarioStore.set({ dropRoleOnNextPublish: event.target.checked })
          }
        />
        Drop role on next publish
      </label>
      <label>
        <input
          type="checkbox"
          checked={scenario.forceProcessing}
          onChange={(event) =>
            scenarioStore.set({ forceProcessing: event.target.checked })
          }
        />
        Force video processing
      </label>
    </section>
  );
}
