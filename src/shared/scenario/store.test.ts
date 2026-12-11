import { beforeEach, describe, expect, it, vi } from "vitest";
import { ScenarioStore, defaultScenario } from "@/shared/scenario/store";

describe("ScenarioStore", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns the default scenario with every switch off", () => {
    // covers: scaffold boots with the happy path on by default
    const store = new ScenarioStore();
    expect(store.get()).toEqual(defaultScenario);
    expect(store.get().slowListMs).toBe(0);
  });

  it("returns a copy so callers cannot mutate the stored scenario", () => {
    const store = new ScenarioStore();
    const snapshot = store.get();
    snapshot.slowListMs = 9999;
    expect(store.get().slowListMs).toBe(0);
  });

  it("merges a patch and leaves the other switches alone", () => {
    const store = new ScenarioStore();
    store.set({ timeoutNextMutation: true });
    expect(store.get()).toEqual({ ...defaultScenario, timeoutNextMutation: true });
  });

  it("notifies subscribers with the new scenario on every set", () => {
    const store = new ScenarioStore();
    const listener = vi.fn();
    store.subscribe(listener);
    store.set({ forceProcessing: true });
    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledWith({ ...defaultScenario, forceProcessing: true });
  });

  it("stops notifying after unsubscribe", () => {
    const store = new ScenarioStore();
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    unsubscribe();
    store.set({ slowListMs: 100 });
    expect(listener).not.toHaveBeenCalled();
  });
});
