# MultiBench100 — dataset catalogue (temporary preview)

Static preview of the MultiBench100 dataset catalogue, published so that colleagues can look at
the catalogue without access to the internal server. **This is a demo, not a release.**

## What is here

- `metadata/publications.json` selects and orders the published AppleBench recipes. Grouped releases and site aliases live here.
- `metadata/editorial.json` and `metadata/additions.json` store bilingual descriptions, counts and other editorial additions keyed by site release ID.
- `metadata/previews.json` stores the existing public preview records and media URLs.
  The builder matches preview records by field key, a unique legacy display name, or
  an explicit mapping in `metadata/preview-field-aliases.json`. A composite input may
  declare the owning field on each upstream preview component.
- `catalog.json` is a generated catalogue. Edit the recipe or its editorial metadata and regenerate the outputs.
- `tools/build_catalog.py` generates `catalog.json`, the listing index, per-dataset detail JSON, sample-preview JSON and dataset route HTML. Public page inputs are allowlisted, and known internal paths and internal audit fields are removed from the public catalogue.
- `assets/dataset-detail-v5.js` — the shared React detail template. Input fields are independent of modality categories; the template also supports optional split metadata, inline previews, standalone curves and on-demand upstream viewers.
- `assets/catalog-shell-v5.js` — the existing catalogue shell, with the embedded full catalogue and old detail component removed.
- `licenses/` — verbatim texts of the licences the catalogue references (MIT, CC family, ODC,
  GPL-3.0, EMBL-EBI, GDC), plus the licence pages reachable at `/licenses/<id>`.
- `preview-assets/` — the sample previews for image / video / audio / CSV modalities.
- `404.html` — SPA fallback so deep links (`/datasets/hai`, `/licenses/mit`) work on GitHub Pages.

## Known limits of this preview

- Entries may have complete, partial or unavailable previews. Sequential signal previews render as
  inline SVG line charts. Image, audio and video previews use static files. Pre-rendered array
  and video-frame files support static hosting.
- Preview media for third-party datasets is redistributed here for review purposes only. Several
  datasets are released under `CC BY-NC-ND` or author "research use" terms; check the licence
  shown on each dataset page before reusing any of it.
- Counts and split evidence are editorial annotations. Task definitions come from the selected recipe version.

## Regenerating

Run the generator with an AppleBench checkout. The default is a sibling `AppleBench`
checkout. `--config-root` also accepts the checkout's `multibench100/datasets` directory.

```sh
python tools/build_catalog.py --config-root ../AppleBench
python tools/build_catalog.py --config-root ../AppleBench --check
```

The generator reads the selected `config.json` files for tasks, active input fields,
source modality and input structure, declared metrics, protocols, and source URLs.
Published pages use the union of the fields declared by their tasks. To change the
published set, update `metadata/publications.json` and supply editorial metadata for
each new release. `--check` verifies the current bytes of all generated files and
reports obsolete dataset page outputs.

Serve the repository at the web root to test locally. With Playwright and Chromium
available, run `node tools/check_catalog.mjs http://127.0.0.1:8740` for the route,
data loading and interaction checks.

AstroM3 shows standalone light curves identified by their source-file headers.
Their source IDs differ from the catalogue sample IDs. The standalone curves carry
no classification labels.

The listing counts distinct source modalities. Dataset details number the declared
input fields individually. When a public sample preview is unavailable, the preview
section links to the dataset structure, where the input fields, targets and task
protocols are documented.

### Preview sources and checks

- BigCloneBench loads up to three complete code pairs directly from the upstream CodeXGLUE Hugging Face dataset API and renders them in the standard sample cards. The upstream code is not copied into this repository.
- The short sensor excerpts are sampled from [UCI HAR (Anguita et al.)](https://archive.ics.uci.edu/dataset/240/human+activity+recognition+using+smartphones), [HHAR (Stisen et al.)](https://archive.ics.uci.edu/dataset/344/heterogeneity+activity+recognition), and [OPPORTUNITY (Roggen et al.)](https://archive.ics.uci.edu/dataset/226/opportunity+activity+recognition). Sources are CC BY 4.0. UCI HAR shows bounded source windows; HHAR shows paired windows from the recipe's shared 20 Hz time grid; OPPORTUNITY shows finite readings for a subset of channels in the same window.
- WESAD shows synchronized 2-second excerpts from three verified 60-second windows, one from each split. Recover the previews with \`python tools/build_wesad_previews.py <split-report.json>\` using a checkout with the source archive and the split report’s prepared sample manifest. The preview shows every fifth chest reading and every wrist reading. The detail page records the sensors’ native rates.
- The PLAsTiCC snippets use observations and photometric redshift from the same objects in the [MultimodalUniverse train parquet release](https://huggingface.co/datasets/MultimodalUniverse/plasticc) (CC BY 4.0; Kessler et al., 2019, DOI 10.1088/1538-3873/ab26f1).
- TCGA previews use one patient per seeded split from the [IntegrAO LUAD release](https://zenodo.org/records/13989262). The six tables and clinical Death labels are matched by patient ID. Previews show up to 128 source columns per input, including all eight BayesPrism cell-type fractions inferred from bulk RNA sequencing.
- Run the layout checks with `node tools/check_catalog.mjs <site-root>` and the sample-by-sample check with `node tools/check_previews.mjs <site-root>`. These distinguish missing previews from samples that load and render.

### Modality guide

The `/modalities/` handbook provides a localized index and one independently
addressable page per v5 modality. The handbook is loaded only on its own routes.
Its Material-inspired layout and locally hosted Roboto fonts do not change the
dataset detail template.

- `assets/modalities-v5.mjs`: canonical names and definitions.
- `assets/modality-details.mjs`: representative data formats and URL slugs.
- `assets/modality-figures.mjs`: per-image caption, author, original source, and license.
  The local WebP illustrations retain their source licenses. They are resized;
  the OCT and skeleton examples are still frames from the credited animations.
- `assets/modality-fonts/`: Roboto and Roboto Mono with their font licenses.

After changing the vocabulary, regenerate the static entry points with
`node tools/build_modality_pages.mjs` and check with
`node tools/build_modality_pages.mjs --check`. With Playwright and Chromium,
run `node tools/check_modality_guide.mjs http://127.0.0.1:8740` to exercise the
handbook and its images, plus representative dataset detail pages.

## Dataset groups

The top-level entries in `catalog.json` identify datasets. MET-Meme and
HarMeme each contain two independently routable records under `subsets`.
Their recipes supply the task details and protocols for each release. The generated
`catalog-data/v1/index.json` lists routable releases, with `seriesId` and
`series` on subset rows. Count unique `seriesId ?? id` for the catalogue.
Use each subset ID to open its original detail page. Sample and metric
values on grouped rows follow the order of their subset links.
