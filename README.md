# Enemy release in freshwater fish

**[Explore the live application ↗](https://turtlerandom.github.io/ER-explorer/)**

Can introduced fish lose their original parasites yet carry just as many parasite species in total? This interactive explorer uses three freshwater studies to separate the loss of original enemies, a reduction in overall infestation and a reduction in harm to hosts.

[Run locally](#run-locally) · [One-page methods (PDF)](output/pdf/METHODS.pdf) · [Evidence model](data/MODEL.md) · [References](#references)

![Mechanism diagram and evidence comparing introduced fish with local native fish](screenshots/mechanism.png)

## Two comparisons to try

In **Compare**, click the selected card to choose a starting analysis. Select a suggested comparison or use **Choose any analysis**. Use **Change** to replace one side of a pair.

| Question | Compare | What to look for |
| --- | --- | --- |
| Does the measure change? | Roche et al. (2010) · **Richness per fish** and **Parasite abundance** | The same prediction is tested by counting parasite species or individual parasites per fish. |
| Does the meaning change? | Sheath et al. (2015) · **Original parasite richness** and **All-origin richness** | Including acquired parasites changes the claim even though both analyses use richness per population. Check **Analysis** for the outlier exclusion. |

![Comparing which parasites count in the two analyses by Sheath et al.](screenshots/scope.png)

## Follow a result to its source

- **Mechanism** links each prediction to the studies that address it. Select a chart row to read the hypothesis, operationalization, context and evidence (HOCE).
- **Question index** groups 24 analyses or descriptive summaries under 13 research questions. Filter by branch, study, measure or expert rating. A question appears if any of its analyses matches the selected measure.
- **Sources** opens the cited page or a location guide. Choose a page beside a section to see the relevant passage, table or figure. **Locate** recentres the highlight.
- **Compare HOCE** aligns two records and links each component to its source. **Glossary** explains the terms and sub-hypothesis codes.

Eight questions link to six expert ratings. Each rating applies to a study and sub-hypothesis. Blank entries have no linked rating. Some analyses share observations, so counting them as independent votes would overstate the evidence.

[Question index](screenshots/question-index.png) · [Expanded evidence](screenshots/inline.png) · [Analysis selector](screenshots/analysis-selector.png) · [Mobile view](screenshots/mobile.png)

## Run locally

Use Node.js 22 or later. From the repository root, run

```sh
npm start
```

Open [the local explorer](http://127.0.0.1:4180/) in a recent browser. On Windows, **Start-local.cmd** is an alternative. The server listens on the local machine only. Stop it with Ctrl+C. Opening `index.html` directly can block JavaScript modules and data requests.

The app uses static HTML, CSS, ES modules and JSON. It needs no package installation, build step or external data service. The included Node server is only for local use.

## Methods and data

The [one-page methodology](output/pdf/METHODS.pdf) describes selection, extraction, comparison and interpretation. The [Markdown source](METHODS.md) contains the same text.

| File | Role |
| --- | --- |
| [er.json](data/er.json) · [JSON Schema](data/er.schema.json) | Extracted questions, published estimates, sample links, source locations and six transcribed expert records |
| [readings.mjs](data/readings.mjs) · [model.mjs](src/model.mjs) | Reviewed wording, study context, source refinements and the mapping from the extraction to the interface |
| [rules.mjs](data/rules.mjs) · [MODEL.md](data/MODEL.md) | Comparison and evidence rules, shared samples, worked examples and validation |
| [glossary.json](data/glossary.json) | Definitions used in the glossary and inline explanations |
| [app.mjs](src/app.mjs) · [compare.mjs](src/compare.mjs) · [contrast.mjs](src/contrast.mjs) | Navigation, comparison views and explanations of differences |

## References

The [Hi Knowledge Invasion Biology Hypothesis Network](https://v2020.hi-knowledge.org/invasion-biology/) supplies the Enemy Release workbook. We used **Relevant papers**, columns E–I, rows 135–136, 182–184 and 241. None of these records distinguishes specialists from generalists. We also extracted specialist analyses from Sheath et al.

**Framework** · Heger & Jeschke (2014). [The enemy release hypothesis as a hierarchy of hypotheses](https://doi.org/10.1111/j.1600-0706.2013.01263.x). See also the [hierarchy-of-hypotheses synthesis, example 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC8038874/).

**Primary studies**

- Roche et al. (2010). [Higher parasite richness, abundance and impact in native versus introduced cichlid fishes](https://doi.org/10.1016/j.ijpara.2010.05.007). *International Journal for Parasitology*, 40, 1525–1530.
- Lacerda et al. (2013). [Parasites of the fish Cichla piquiti (Cichlidae) in native and invaded Brazilian basins: release not from the enemy, but from its effects](https://doi.org/10.1007/s00436-012-3135-z). *Parasitology Research*, 112, 279–288.
- Sheath et al. (2015). [Parasites of non-native freshwater fishes introduced into England and Wales suggest enemy release and parasite acquisition](https://doi.org/10.1007/s10530-015-0857-8). *Biological Invasions*, 17, 2235–2246.

## Verification

Run `npm test` to check evidence rules, record coverage, source locators, chart selection and comparisons. See the [model checks](data/MODEL.md#reproduce-the-checks) for JSON Schema validation.

For optional browser tests, start the local server and run these commands in a second terminal from the repository root.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
npm run test:browser
```

The browser tests regenerate the screenshots. Set `CHROME_PATH` to use an existing Chrome executable instead of installing Chromium. Set `CHECK_PAGES=1` to include private preview checks.

To regenerate the methods PDF from the Markdown, run `python tools/methods.py` with ReportLab installed.

### Article viewer

The [original PDF](assets/Sheath.pdf) by Danny J. Sheath, Chris F. Williams, Amy J. Reading and J. Robert Britton ([2015](https://doi.org/10.1007/s10530-015-0857-8)) is included unchanged under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The viewer overlays highlights and supplies journal page numbers.

The other two PDFs are hosted externally. Desktop Chrome can display [Lacerda et al.](https://www.otago.ac.nz/parasitegroup/PDF%20papers/Lacerdaetal2013-PRes.pdf) directly from the University of Otago. [Roche et al.](https://repository.si.edu/items/9733a2da-2ee8-42a8-a19c-89adbf83343d) opens in a separate tab through the Smithsonian. Its repository copy includes a cover page. Access may require browser verification.

The page guide shows approximate locations and our summaries. For full highlights, choose **Use my PDF** with the corresponding published paper. The file stays in memory in the current tab and is never uploaded. The viewer uses [PDF.js](https://github.com/mozilla/pdf.js) 5.6.205 ([Apache 2.0](vendor/LICENSE)).

### Optional private paper previews

If you have the articles, place copies named `Roche.pdf`, `Lacerda.pdf` and `Sheath.pdf` one directory above the repository. With Python, Pillow and pypdfium2 installed, run `python tools/pages.py` and reload the local app. The ignored `local-pages/` directory holds the rendered previews.

The first PDF pages correspond to journal pages 1525, 279 and 2235 respectively. The Sheath copy used here lacks printed page numbers. The viewer rotates Lacerda's Table 1 on p. 283. Check the [highlight coordinates](src/locations.mjs) if your edition differs.

## AI assistance

Claude assisted with the initial HOCE extraction and quotations. ChatGPT assisted with review of text, tables and statistical interpretation. OpenAI Codex assisted with the knowledge model, comparison and assessment logic, design prototypes, illustration, implementation, automated checks and documentation. AI-assisted extraction and interpretation can contain errors. The evidence records preserve source locations for review and distinguish expert ratings, the authors' interpretations and our assessments.
