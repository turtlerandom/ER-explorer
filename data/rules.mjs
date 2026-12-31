// Run JSON Schema validation first. These checks cover scientific invariants and references.
function check(condition, message) {
  if (!condition) throw new Error(message);
}

// Infer the broad design from the measured contrast, independently of expert linkage.
function classify(item, designs) {
  const { id, reference, indicator, target } = item;
  if (reference === "none") {
    check(indicator === null && ["original", "acquisition"].includes(target),
      id + ": observations without a contrast require a mechanism route");
    return null;
  }
  const expectedIndicator = { original: "infestation", burden: "infestation", harm: "performance" };
  check(indicator === expectedIndicator[target], id + ": incompatible indicator and target");
  const matches = Object.entries(designs).filter(([, design]) =>
    design.reference === reference && design.indicator === indicator);
  check(matches.length === 1, id + ": expected exactly one matching design");
  return matches[0][0];
}

// Each field has a machine value for selection and a readable label for display.
function navigation(item, labels, samples) {
  const { reference, indicator, comparator, target, scope, O } = item;
  const values = {
    reference, indicator, target, comparator, origin: scope.origin, specificity: scope.specificity,
    taxon: scope.taxon, measure: O.measure, unit: O.unit
  };
  const choices = {};
  for (const [field, value] of Object.entries(values)) {
    if (field === "indicator" && value === null) continue;
    const label = field === "taxon" ? (value ?? "Across sampled taxa") : labels[field][value];
    check(typeof label === "string" && label.trim(), item.id + ": missing label for " + field);
    choices[field] = { value, label };
  }
  if (comparator === "native_predator" || comparator === "native_competitor") {
    const nativeFish = samples.filter(sample => sample.nativeComparator);
    check(nativeFish.length === 1, item.id + ": expected one local comparator species");
    const name = nativeFish[0].nativeComparator;
    choices.nativeComparator = { value: name, label: name };
  }
  return choices;
}

export function assess({ relevance, pattern, basis }) {
  if (basis === "context_only") {
    check(relevance === "contextual" && pattern === "not_applicable", "Invalid contextual evidence");
    return "not_applicable";
  }
  check(relevance !== "contextual" && pattern !== "not_applicable", "Missing assessment");
  if (basis !== "resolved_contrast") return "neutral";
  check(relevance === "direct", "Indirect evidence cannot resolve a direct contrast");
  check(["predicted", "opposite"].includes(pattern), "Resolved contrast requires direction");
  return pattern === "predicted" ? "supports" : "contradicts";
}

function validateEvidence({ id, target, reference, comparator, expected, scope, O, E }) {
  const { basis, relevance } = E.assessment;
  const comparators = {
    across_ranges: ["conspecifics"],
    local_natives: ["native_competitor", "native_community", "native_predator"],
    none: ["none"]
  };
  check(comparators[reference].includes(comparator), id + ": inconsistent comparator");
  const condition = ["residual_condition", "relative_condition"].includes(O.measure);
  if (reference === "none") {
    const originReview = target === "original" && O.measure === "parasite_origin" && relevance === "indirect";
    const exchange = target === "acquisition" && O.measure === "parasite_exchange" && relevance === "contextual";
    check(originReview || exchange, id + ": invalid observation route");
  }
  check((target === "harm") === condition, id + ": check condition proxy");
  check((expected === "weaker_negative") === condition, id + ": check association prediction");
  const expectedOrigin = { original: "native_range", acquisition: "local" };
  check(scope.origin === (expectedOrigin[target] ?? "any"), id + ": check origin");
  check((target === "acquisition") === (basis === "context_only"), id + ": check context");
  check((expected === "none") === (basis === "context_only"), id + ": check prediction");
  if (O.measure === "intensity") check(O.unit === "infected_fish", id + ": check denominator");
  if (O.measure === "prevalence") check(O.unit === "fish", id + ": check denominator");
  for (const estimate of E.estimates ?? []) {
    const { statistic, value, ci95, nullValue, relation } = estimate;
    if (statistic === "p" || statistic === "prevalence") {
      check(value >= 0 && value <= 1, id + ": invalid probability");
    }
    if (ci95) {
      check(ci95[0] <= ci95[1], id + ": reversed confidence limits");
      if (nullValue !== undefined && basis === "resolved_contrast") {
        check(nullValue < ci95[0] || nullValue > ci95[1], id + ": interval includes reference");
      }
    }
    if (statistic === "p" && basis === "resolved_contrast") {
      check(relation !== "gt" && (value < 0.05 || (value === 0.05 && relation === "lt")),
        id + ": check reported test against the extraction threshold");
    }
  }
}

export function indexEvidence(data) {
  const index = new Map();
  const { designs, labels } = data.comparisonFramework;
  for (const { from, to } of data.hypothesis.links) {
    check(Object.hasOwn(data.hypothesis.nodes, from) && Object.hasOwn(data.hypothesis.nodes, to),
      "Unknown mechanism node");
  }
  for (const [row, annotation] of Object.entries(data.expertAnnotations)) {
    check(Object.hasOwn(data.studies, annotation.study), "Unknown study in row " + row);
  }
  for (const [questionId, question] of Object.entries(data.questions)) {
    const { study, expertRow, C } = question;
    const paper = data.studies[study];
    check(paper && questionId.startsWith(study), questionId + ": invalid study");
    const expert = expertRow === null ? null : data.expertAnnotations[expertRow];
    check(expertRow === null || expert?.study === study, questionId + ": incorrect expert link");
    check(C.samples.every(key => Object.hasOwn(paper.samples, key)), questionId + ": unknown sample");

    for (const item of question.analyses) {
      const { id, O, E } = item;
      check(id.startsWith(questionId + ".") && !index.has(id), id + ": invalid or duplicate ID");
      const samples = O.sampleSubset ?? C.samples;
      check(samples.every(key => C.samples.includes(key)), id + ": sample outside question");
      const code = classify(item, designs);
      check(!expert || expert.code === code, id + ": inconsistent expert scope");
      validateEvidence(item);
      const { specificity, taxon } = item.scope;
      const subset = taxon ?? (specificity === "unrestricted" ? "all_sampled" : specificity);
      const sampleDetails = samples.map(key => paper.samples[key]);
      check(Object.hasOwn(labels.method, O.method), id + ": missing method label");
      index.set(id, {
        ...item, questionId, study, code, expertRow,
        scope: { ...item.scope, subset },
        designQuestion: designs[code]?.question ?? null,
        navigation: navigation(item, labels, sampleDetails),
        methodLabel: labels.method[O.method],
        citation: paper.citation, doi: paper.doi,
        H: question.H, C: { ...C, samples: sampleDetails },
        authors: question.authors, expert: expert ?? null,
        sampleIds: samples.map(key => study + "." + key).sort(),
        direction: assess(E.assessment),
        coverage: paper.coverage, region: paper.region, design: paper.design
      });
    }
  }
  return index;
}

// Each option must be reachable while holding the other selections fixed.
export function explore(index, filters = {}) {
  const conditions = Object.entries(filters);
  const all = [...index.values()];
  for (const [field] of conditions) {
    check(all.some(row => Object.hasOwn(row.navigation, field)), "Unknown filter " + field);
  }
  const options = {};
  const questions = new Map();
  for (const row of all) {
    const mismatches = conditions.filter(([field, value]) =>
      !Object.hasOwn(row.navigation, field) || row.navigation[field].value !== value);
    if (mismatches.length > 1) continue;
    for (const [field, choice] of Object.entries(row.navigation)) {
      if (mismatches.length && field !== mismatches[0][0]) continue;
      options[field] ??= [];
      if (!options[field].some(option => option.value === choice.value)) options[field].push(choice);
    }
    if (mismatches.length) continue;
    if (!questions.has(row.questionId)) {
      questions.set(row.questionId, { question: row.H.text, citation: row.citation, analyses: [] });
    }
    questions.get(row.questionId).analyses.push(row);
  }
  return { options, questions: [...questions.values()] };
}

// A node can have several findings. Never aggregate them into a study vote.
export function evidenceAt(index, node, study) {
  check(["original", "burden", "harm", "acquisition", "success"].includes(node),
    "Expected an evidence target");
  if (study) check([...index.values()].some(item => item.study === study), "Unknown study");
  const rows = [...index.values()].filter(item => item.target === node && (!study || item.study === study));
  const relevance = new Set(rows.map(item => item.E.assessment.relevance));
  let coverage = "not_tested";
  if (relevance.has("direct")) coverage = "direct";
  else if (relevance.has("indirect")) coverage = "indirect_only";
  else if (relevance.has("contextual")) coverage = "context_only";
  return { coverage, rows };
}

function dimensions(item) {
  const { target, reference, comparator, scope, expected, O, region, design, coverage, sampleIds } = item;
  return {
    meaning: {
      target, reference, comparator, indicator: item.indicator, origin: scope.origin,
      specificity: scope.specificity, taxon: scope.taxon, expected
    },
    measurement: { measure: O.measure, unit: O.unit },
    analysis: { method: O.method, selection: O.selection ?? null },
    context: {
      region, design, coverage, samples: sampleIds, nativeComparator: item.navigation.nativeComparator?.value
    }
  };
}

function readableValue(item, field) {
  if (field === "samples") return item.C.samples.map(sample => sample.description);
  if (field === "method") return item.methodLabel;
  if (field === "selection") return item.O.selection ?? null;
  if (field === "expected") {
    const predictions = {
      lower: "Lower in introduced fish", higher: "Higher in introduced fish",
      weaker_negative: "Weaker negative association in introduced fish", none: "No directional prediction"
    };
    return predictions[item.expected];
  }
  if (["region", "coverage", "design"].includes(field)) return item[field];
  return item.navigation[field]?.label ?? null;
}

export function compare(index, leftId, rightId) {
  const left = index.get(leftId);
  const right = index.get(rightId);
  check(left && right, "Unknown analysis ID");
  const a = dimensions(left);
  const b = dimensions(right);
  const differences = {};
  const changes = [];
  for (const [axis, fields] of Object.entries(a)) {
    differences[axis] = Object.keys(fields).filter(key =>
      JSON.stringify(fields[key]) !== JSON.stringify(b[axis][key]));
    for (const field of differences[axis]) {
      changes.push({ axis, field, from: readableValue(left, field), to: readableValue(right, field) });
    }
  }
  return {
    leftId, rightId, differences, changes,
    questions: [left.question, right.question],
    designs: [left.code, right.code],
    sharedSampleSources: left.sampleIds.filter(key => right.sampleIds.includes(key)),
    sharedExpertRow: left.expertRow === right.expertRow ? left.expertRow : null,
    directions: [left.direction, right.direction]
  };
}
