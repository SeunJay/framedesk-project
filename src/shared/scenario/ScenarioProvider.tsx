import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";

import { defaultScenario, scenarioStore } from "@/shared/scenario/store";
import type { Scenario } from "@/shared/scenario/store";

const ScenarioContext = createContext<Scenario>(defaultScenario);

export function ScenarioProvider({ children }: { children: ReactNode }) {
  const [scenario, setScenario] = useState<Scenario>(() => scenarioStore.get());

  useEffect(() => scenarioStore.subscribe(setScenario), []);

  return <ScenarioContext.Provider value={scenario}>{children}</ScenarioContext.Provider>;
}

export function useScenario(): Scenario {
  return useContext(ScenarioContext);
}
