import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { scenarioStore, defaultScenario } from "../graphql/types";
import type { Scenario } from "../graphql/types";

const ScenarioContext = createContext<Scenario>(defaultScenario);

export function ScenarioProvider({ children }: { children: ReactNode }) {
  const [scenario, setScenario] = useState<Scenario>(() => scenarioStore.get());

  useEffect(() => scenarioStore.subscribe(setScenario), []);

  return <ScenarioContext.Provider value={scenario}>{children}</ScenarioContext.Provider>;
}

export function useScenario(): Scenario {
  return useContext(ScenarioContext);
}
