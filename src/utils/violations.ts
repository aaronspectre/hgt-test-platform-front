/** A survey's rule for one kind of violation, as the surveys API sends it. */
export type ViolationRule = { type: string; enabled: boolean; max_count: number };

/** The rules that are switched on: these are the violations counted during the test. */
export const activeViolationRules = (rules?: ViolationRule[] | null) =>
  (rules ?? []).filter((rule) => rule.enabled);
