export interface Scenario {
  slowListMs: number;
  timeoutNextMutation: boolean;
  dropRoleOnNextPublish: boolean;
  forceProcessing: boolean;
}

export const defaultScenario: Scenario = {
  slowListMs: 0,
  timeoutNextMutation: false,
  dropRoleOnNextPublish: false,
  forceProcessing: false,
};

export type ScenarioListener = (scenario: Scenario) => void;

export class ScenarioStore {
  private current: Scenario = { ...defaultScenario };
  private listeners = new Set<ScenarioListener>();

  get(): Scenario {
    return { ...this.current };
  }

  set(patch: Partial<Scenario>): void {
    this.current = { ...this.current, ...patch };
    const snapshot = this.get();
    this.listeners.forEach((listener) => listener(snapshot));
  }

  subscribe(listener: ScenarioListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
}

export const scenarioStore = new ScenarioStore();
