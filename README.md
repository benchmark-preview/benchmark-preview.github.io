# MultiBench100 — dataset catalogue (temporary preview)

Static preview of the MultiBench100 dataset catalogue, published so that colleagues can look at
the catalogue without access to the internal server. **This is a demo, not a release.**

## What is here

- `catalog.json` — the maintained public catalogue. Edit dataset metadata here, not in a JS bundle or a route.
- `tools/build_catalog.py` generates the small listing index, per-dataset detail JSON, and separate sample-preview JSON in `catalog-data/v1/`. Public page inputs are allowlisted, and known internal paths and internal audit fields are removed from the public catalogue.
- `assets/dataset-detail-v2.js` — the shared React detail template. Input fields are independent of modality categories; the template also supports optional split metadata, inline previews, standalone curves and on-demand upstream viewers.
- `assets/catalog-shell-v2.js` — the existing catalogue shell, with the embedded full catalogue and old detail component removed.
- `licenses/` — verbatim texts of the licences the catalogue references (MIT, CC family, ODC,
  GPL-3.0, EMBL-EBI, GDC), plus the licence pages reachable at `/licenses/<id>`.
- `preview-assets/` — the sample previews for image / video / audio / CSV modalities.
- `404.html` — SPA fallback so deep links (`/datasets/hai`, `/licenses/mit`) work on GitHub Pages.

## Known limits of this preview

- Modalities whose samples are `.npy` arrays or `.avi` videos are **not** included: the real site
  decodes them through a private Python endpoint (`/api/array`, `/api/video-frame`) that does not
  exist on static hosting, so those preview tiles will report the asset as unavailable.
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

The visible layout contract is independent of record completeness: all detail routes
retain the same section order, overview rows, task-and-split rows, sample navigation
and label area, field table columns, and citation/resource areas. Empty values get an
explicit state. If only input declarations are recorded, the field table identifies
them as declarations rather than a validated export schema.
