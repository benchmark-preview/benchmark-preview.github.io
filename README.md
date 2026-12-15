# MultiBench100 — dataset catalogue (temporary preview)

Static preview of the MultiBench100 dataset catalogue, published so that colleagues can look at
the catalogue without access to the internal server. **This is a demo, not a release.**

## What is here

- `catalog.json` — the maintained public catalogue. Edit dataset metadata here, not in a JS bundle or a route.
- `tools/build_catalog.py` generates the small listing index, per-dataset detail JSON, and separate sample-preview JSON in `catalog-data/v1/`. Public page inputs are allowlisted, and known internal paths and internal audit fields are removed from the public catalogue.
- `assets/dataset-detail-v5.js` — the shared React detail template. Input fields are independent of modality categories; the template also supports optional split metadata, inline previews, standalone curves and on-demand upstream viewers.
- `assets/catalog-shell-v5.js` — the existing catalogue shell, with the embedded full catalogue and old detail component removed.
- `licenses/` — verbatim texts of the licences the catalogue references (MIT, CC family, ODC,
  GPL-3.0, EMBL-EBI, GDC), plus the licence pages reachable at `/licenses/<id>`.
- `preview-assets/` — the sample previews for image / video / audio / CSV modalities.
- `404.html` — SPA fallback so deep links (`/datasets/hai`, `/licenses/mit`) work on GitHub Pages.

## Known limits of this preview

- Every catalogue entry now ships at least one sample preview. Time-series modalities render as
  inline SVG line charts; image/audio/video samples are static files. Array and video-frame
  modalities ship pre-rendered `.array.json` / `.frame.png` fallbacks, because the private
  `/api/array` and `/api/video-frame` endpoints do not exist on static hosting.
- Preview media for third-party datasets is redistributed here for review purposes only. Several
  datasets are released under `CC BY-NC-ND` or author "research use" terms; check the licence
  shown on each dataset page before reusing any of it.
- Numbers come from one internal snapshot; the server version is authoritative.

## Regenerating

The site is built from the MultiBench100 runtime project (`website-runtime/MultiBench100`) and
assembled by `build_ghpages.py` on the lab server.


After changing `catalog.json`, run:

```sh
python tools/build_catalog.py
python tools/build_catalog.py --check
```

Serve the repository at the web root to test locally. With Playwright and Chromium available, run `node tools/check_catalog.mjs http://127.0.0.1:8740` for the route, data loading and interaction checks.

AstroM3 currently shows standalone light curves identified by their source-file headers.
These do not match the catalogue sample IDs, so the website does not display them as
paired samples or attach classification labels to them. To restore paired previews,
first regenerate and verify all modalities against the same source IDs.

When importing a new snapshot from the internal generator, merge it into the public
`catalog.json`; do not copy its generated HTML or bundled catalogue over this site.

The details layout deliberately shows only the name, description, the requested
summary rows (one numbered row per modality type), data preview, data structure,
and citation/resources. The global site navigation is unchanged. Metadata not in
this layout remains in the catalogue for other consumers. Citations and resources are shown as compact cards; the citation card copies BibTeX.

### Preview sources and checks

- BigCloneBench loads up to three complete code pairs directly from the upstream CodeXGLUE Hugging Face dataset API and renders them in the standard sample cards. The upstream code is not copied into this repository.
- The short sensor excerpts are sampled from [UCI HAR (Anguita et al.)](https://archive.ics.uci.edu/dataset/240/human+activity+recognition+using+smartphones), [HHAR (Stisen et al.)](https://archive.ics.uci.edu/dataset/344/heterogeneity+activity+recognition), and [OPPORTUNITY (Roggen et al.)](https://archive.ics.uci.edu/dataset/226/opportunity+activity+recognition). Sources are CC BY 4.0. UCI HAR shows bounded source windows; HHAR shows paired windows from the recipe's shared 20 Hz time grid; OPPORTUNITY shows finite readings for a subset of channels in the same window.
- The PLAsTiCC snippets use observations and photometric redshift from the same objects in the [MultimodalUniverse train parquet release](https://huggingface.co/datasets/MultimodalUniverse/plasticc) (CC BY 4.0; Kessler et al., 2019, DOI 10.1088/1538-3873/ab26f1).
- ClaRAN does not show the earlier image URLs: the infrared requests yielded a rendered "no data" message and the radio images were blank. The verified catalogue arrays remain available.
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
HarMeme each contain two independent records under `subsets`. Preserve
their existing IDs, numbers, annotations and protocols. The generated
`catalog-data/v1/index.json` lists routable releases, with `seriesId` and
`series` on subset rows. Count unique `seriesId ?? id` for the catalogue.
Use each subset ID to open its original detail page. Sample and metric
values on grouped rows follow the order of their subset links.
