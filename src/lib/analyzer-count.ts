import data from '../data/analyzer-rules.json';

const ids = data.rules
  .map((rule) => rule.id)
  .filter((id) => /^NINO\d+$/.test(id))
  .sort();

/**
 * How many rules Nino's analyzer has, and the id of the last one, without
 * nino-gen's NINOGEN ids. Pages write `%NINO_RULE_COUNT%` and
 * `%NINO_LAST_RULE%` (src/lib/remark-release.ts), so a rule added to
 * analyzer-rules.json needs no other edit.
 */
export const analyzerRuleCount = ids.length;
export const lastAnalyzerRule = ids[ids.length - 1];
