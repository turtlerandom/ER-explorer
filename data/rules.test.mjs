import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { compare, evidenceAt, explore, indexEvidence } from "./rules.mjs";

const data = JSON.parse(readFileSync(new URL("./er.json", import.meta.url), "utf8"));
const index = indexEvidence(data);

test("four comparison designs and two mechanism observations cover the full extraction", () => {
  const routes = [
    ["across_ranges", "infestation", "HAI", ["L1", "S1", "S2", "S3"]],
    ["local_natives", "infestation", "ANI", ["L3", "R2", "R3", "S4"]],
    ["across_ranges", "performance", "P HA", ["L2"]],
    ["local_natives", "performance", "P AN", ["L4", "R4"]],
    ["none", null, null, ["R1", "S5"]]
  ];
  const reached = [];
  for (const [reference, indicator, code, expected] of routes) {
    const filters = indicator ? { reference, indicator } : { reference };
    const { questions } = explore(index, filters);
    assert.deepEqual(questions.map(q => q.analyses[0].questionId).sort(), expected);
    for (const row of questions.flatMap(q => q.analyses)) {
      assert.equal(row.code, code);
      assert.equal(row.indicator, indicator);
      assert.ok(row.H.source && row.O.source && row.C.source && row.E.source && row.authors.source);
      assert.ok(row.question.endsWith("?"));
      assert.doesNotMatch(row.question + row.H.text, /\b[SLR]\d+\b/);
      reached.push(row.id);
    }
  }
  assert.equal(explore(index).questions.length, 13);
  assert.equal(reached.length, 24);
  assert.deepEqual(reached.sort(), [...index.keys()].sort());
  assert.equal(evidenceAt(index, "original", "R").coverage, "indirect_only");
  assert.equal(evidenceAt(index, "acquisition").coverage, "context_only");
  assert.equal(evidenceAt(index, "success").coverage, "not_tested");
});

test("inferred design, expert linkage and evidence direction stay separate", () => {
  assert.equal(index.get("S4.richness").expert, null);
  assert.equal(index.get("L4.condition").expert, null);
  assert.equal(index.get("S2.richness").expert.verdict, "Supported");
  assert.equal(index.get("S2.richness").direction, "neutral");
  assert.equal(index.get("R4.condition").direction, "neutral");
  assert.equal(index.get("L3.eye_fluke").direction, "neutral");
  const invalid = structuredClone(data);
  invalid.questions.S4.analyses[0].indicator = "performance";
  assert.throws(() => indexEvidence(invalid), /incompatible indicator/);
});

test("origin, specificity, measure, denominator and comparator species vary independently", () => {
  const scope = compare(index, "S1.richness", "S2.richness");
  assert.equal(scope.sharedExpertRow, 241);
  assert.deepEqual(scope.differences.meaning, ["target", "origin"]);
  assert.deepEqual(scope.differences.analysis, ["selection"]);
  assert.deepEqual(scope.differences.measurement, []);
  assert.deepEqual(compare(index, "S1.richness", "S3.original").differences.meaning, ["specificity"]);
  const counts = compare(index, "R2.richness", "R3.abundance");
  assert.equal(counts.sharedExpertRow, 135);
  assert.deepEqual(counts.differences.meaning, []);
  assert.deepEqual(counts.differences.measurement, ["measure"]);
  const worms = compare(index, "L1.prevalence", "L1.intensity");
  assert.deepEqual(worms.differences.measurement, ["measure", "unit"]);
  const predators = compare(index, "L3.hoplias", "L3.raphiodon");
  assert.deepEqual(predators.sharedSampleSources, ["L.parana"]);
  assert.equal(predators.changes.find(change => change.field === "nativeComparator").to, "Raphiodon vulpinus");
});

test("every offered choice leads to evidence with the other filters held fixed", () => {
  for (const row of index.values()) {
    const filters = {};
    for (const [field, { value }] of Object.entries(row.navigation)) {
      filters[field] = value;
      const { options, questions } = explore(index, filters);
      assert.ok(questions.some(q => q.analyses.includes(row)));
      for (const [key, choices] of Object.entries(options)) {
        for (const choice of choices) {
          const next = explore(index, { ...filters, [key]: choice.value });
          assert.ok(next.questions.length > 0);
        }
      }
    }
  }
  const empty = explore(index, { reference: "across_ranges", indicator: "performance", measure: "prevalence" });
  assert.equal(empty.questions.length, 0);
});
