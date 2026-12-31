# Enemy release evidence model · v1.1

Start at a question about enemy release (ER). Follow a hypothesis node to the analyses that address it, then to the measurements, observed results, limitations and source locations. The three publications supply evidence for different parts of ER. The model contains 13 editorial questions and 24 selected analyses or summaries. They reuse observations.

## From ecological questions to evidence

Start with the reference group and outcome in `comparisonFramework`, or select a mechanism in `hypothesis.nodes`. Both paths reach the same analysis records. These four broad designs reflect the selected expert records. The full workbook includes other indicators such as damage.

| Who is compared? | What is investigated? | Broad design | Questions | Analyses |
| --- | --- | --- | ---: | ---: |
| Same species across ranges | Infestation | HAI | 4 | 10 |
| Introduced fish and local natives | Infestation | ANI | 4 | 7 |
| Same species across ranges | Performance | P HA | 1 | 3 |
| Introduced fish and local natives | Performance | P AN | 2 | 2 |
| Origin of tilapia parasites in Panama | Indirect evidence for escape | No paired baseline | 1 | 1 |
| Parasites shared with local fish in England and Wales | Context for acquisition | No directional ER contrast | 1 | 1 |

The last two observations can be reached from loss of original parasites and acquisition of local parasites, respectively. They have `reference: "none"`, a null indicator and a null design code. The comparison path uses `reference` and `indicator` to look up a broad design. A specialist analysis can fit that design even when it has no separate expert rating.

### Navigation and display

The examples below use the extraction in [er.json](er.json) and the [comparison rules](rules.mjs). The [view model](../src/model.mjs) applies [reviewed wording and source locations](readings.mjs) before rendering. For example, the shared-parasite record supplies contextual evidence. The displayed question is an editorial reconstruction. Its formulation and its role in the evidence are distinct.

Use `explore(index, filters)` to return questions grouped by their original research question. Use the English `question` on each group for the parent question and `analyses[].question` for the individual editorial prompts. The same analysis carries its citation, DOI, H, O, C, E, authors' interpretation, inferred design question, assessment direction and optional expert record. The index resolves sample IDs into descriptions and sources in C. Keep IDs as lookup keys. The interface displays the expert judgement. Workbook row identifiers remain available in the data for traceability.

Each navigation choice has a stable `value` and an English `label`. Filters are conjunctive. Every option returned for one field has evidence under the other filters. A missing filter allows any value. A null taxon selects analyses across sampled taxa. An empty question list indicates no match for that selection. Query `evidenceAt` separately for coverage of an entire mechanism.

For example, pass the following filters to examine richness across ranges, then switch between the two available origins. Leave `target` free so that it follows the meaning of the selected parasite set.

```js
const selection = {
  reference: "across_ranges", indicator: "infestation",
  measure: "species_richness", unit: "population", specificity: "unrestricted"
}
const { options } = explore(index, selection)
const original = explore(index, { ...selection, origin: "native_range" })
const overall = explore(index, { ...selection, origin: "any" })
```

Changing the broad question can require clearing dependent filters. For instance, start the performance path with `{ reference: "across_ranges", indicator: "performance" }` so the earlier richness measure and unit do not constrain it. To explore acquisition directly use `{ target: "acquisition" }`.

## What the graph means

The nodes in `hypothesis` distinguish escape from original enemies, parasitism relative to a comparator, harm to hosts, acquisition of local enemies and invasion success. Introduction supplies the starting context. Every link is a proposed ecological relationship. An assessment applies only to its own prediction. It never propagates to another node, an arrow or ER as a whole.

- `original` concerns taxa recorded in the native range. Shared records cannot establish a route of introduction.
- `burden` covers infestation measures. To examine overall parasitism select `{ target: "burden", origin: "any", specificity: "unrestricted", taxon: null }`. Taxon-specific findings remain local to their subset. Even overall measures are bounded by the study's sampling coverage.
- `harm` addresses a possible performance benefit. The operational prediction here is a weaker negative abundance–condition association. Total harm could also decline with exposure at a constant slope. Body condition is a proxy. A contrast of observational associations would still require causal qualification.
- `acquisition` provides context for replacement of lost taxa. `success` requires evidence relating release to establishment or spread. This corpus has no direct test of that link.

## Annotation contract

Each question has a stable ID from the earlier HOCE review. H records the study claim as a paraphrase, with its source and formulation status. Explicit predictions are distinguished from directional reconstructions of research aims or null tests. C specifies sample sources and context. Each analysis supplies O and E. Read the operational prediction by combining H with the analysis target, reference, comparator, scope, expected direction, measure and unit. The focal group is always the introduced host. A reference of `none` marks the lack of a measured comparator. Exploratory table readings are marked separately.

Three interpretations remain independently accessible.

1. `expertAnnotations` transcribes columns E, F and I of the **Relevant papers** sheet in Hi-K_Enemy_release.xlsx. Object keys are Excel row numbers. A question's `expertRow` links to the broader record. Null means no dedicated expert row. A design code inferred by the rules is never a new expert annotation.
2. `authors` records the authors' interpretation and its journal location.
3. `E.assessment` records the editorial reading of a specific result. `reason` and `limitations` explain the judgment. `E.observation` stores what was reported.

Journal pages refer to the parent study DOI. H, O, C, observations and authors each have a source. An estimate inherits its observation's source unless it gives a narrower one. The references are self-contained without the working Markdown line numbers. Values are published summaries. Prevalence is a fraction. An omitted `relation` denotes a reported point value, while `lt` and `gt` preserve inequalities. A missing interval is unavailable in this extraction. Never replace missing data with zero. A confidence interval belongs to its estimate. Sheath slopes use 1 as the reference for the authors' comparison across ranges or hosts.

## Comparison

`compare` returns the fields that differ on four axes and their readable values in `changes`. The two entries in `designs` are inferred independently from the original annotation link in `sharedExpertRow`.

| Axis | Interpretation |
| --- | --- |
| Meaning | Target, indicator, reference design, comparator role, parasite origin, host specificity, focal taxon and prediction |
| Measurement | Measured variable or proxy definition and unit or denominator |
| Analysis | Method and explicit sample exclusions |
| Context | Region, study design, survey coverage, sample sources and named native comparator |

Version 1.1 splits the old parasite subset field into `scope.specificity` and `scope.taxon`. Unrestricted specificity means no specialist/generalist restriction for that analysis. The index derives the previous `scope.subset` value for compatibility. Sheath's specialist question contributes two analyses with different origins. Lacerda's two nematode comparisons retain the same comparator role while changing the named predator and sample source.

A change in measurement can change the specific estimand within a shared broad proposition. Compare estimates numerically only after checking scales, populations and methods. Empty differences on an axis indicate agreement in coded fields only. Survey coverage describes collection boundaries. A deliberate restriction such as specialists changes the target population of parasites. A method difference or sampling difference alone cannot explain a difference in outcomes.

Shared sample IDs flag potential dependence, including overlapping subsets of a survey. The optional O.sampleSubset narrows C.samples for a specific contrast. Expert rows and sample sources have different meanings. There is no independence assumption or vote count.

## Evidence decisions

An editor first checks the published contrast, direction, precision, model terms and reporting quality. The deterministic function `assess` maps that coding to a direction. The code does not infer a scientific claim from a p-value.

| Evidence basis | Rule |
| --- | --- |
| resolved_contrast | Require a direct, interpretable comparison and a resolved direction under the reported analysis. Predicted gives supports. Opposite gives contradicts. |
| unresolved_contrast | Neutral. The result leaves the prediction unresolved. |
| descriptive_only | Neutral for inference. Preserve the observed pattern, including an opposite direction. |
| missing_contrast | Neutral. The contrast needed for this prediction is absent or unverified. |
| reporting_issue | Neutral pending clarification. Retain the printed result and flag the issue. |
| context_only | Outside the ER direction scale. |

For resolved results the current checks screen reported p-values against 0.05 and relevant confidence limits against their specified reference. The editor must identify the appropriate test first. Separate within-group tests do not establish an interaction. Equality requires its own justification. Different directions within a question remain visible as separate results.

`evidenceAt` returns the matching rows and a coverage label. Direct coverage means at least one direct comparison, irrespective of its direction. Indirect-only and context-only coverage have distinct labels. No matching evidence yields `not_tested` within this extraction. Use the complete index to assess coverage.

## Worked comparisons

- S1.richness and S2.richness share row 241. Restricting origin changes meaning. The all-origin slope also excludes one outlier. A significance change cannot isolate the effect of origin.
- R2.richness and R3.abundance share row 135 and both host samples. Species and individual counts distinguish the two measurement questions.
- R2.richness and S4.richness both map to ANI by design. A competitor and a community represent different comparators. Per-fish and per-population richness use different units.
- L1.prevalence and L1.intensity use the same tapeworm and samples. Conditioning on infection changes the denominator. The observed directions differ. Neither summary is a direct statistical test of the between-range difference.
- R4.condition and L2.tapeworm use different condition proxies. The required between-group association differences remain unresolved. Lacerda's model supplement was unavailable for this review.

## Reproduce the checks

Validate er.json against er.schema.json using a JSON Schema Draft 2020-12 validator. In PowerShell 7.6 from this directory run

```powershell
Test-Json -LiteralPath er.json -SchemaFile er.schema.json
node --test rules.test.mjs
```

Then use Node.js from this directory to check references and inspect an example. The rules have no runtime dependencies.

```sh
node --input-type=module -e "
import { readFileSync } from 'node:fs'
import { indexEvidence, compare, evidenceAt, explore } from './rules.mjs'
const data = JSON.parse(readFileSync('er.json', 'utf8'))
const index = indexEvidence(data)
console.log(explore(index, { target: 'harm' }).questions.map(group => group.question))
console.log(compare(index, 'S1.richness', 'S2.richness'))
console.log(evidenceAt(index, 'success'))
"
```

## Provenance

This working model adapts the Claude-assisted HOCE draft and the ChatGPT-assisted review of quotations and published summary tables. Codex assisted with structuring, paraphrasing, evidence adjudication, comparison code and validation. The editorial judgments are provisional. The model includes selected results, with no reconstruction of individual observations or reanalysis of raw data.
