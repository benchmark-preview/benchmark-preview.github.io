# MultiBench100 — dataset catalogue (temporary preview)

Static preview of the MultiBench100 dataset catalogue, published so that colleagues can look at
the catalogue without access to the internal server. **This is a demo, not a release.**

## What is here

- `index.html`, `assets/` — the built single-page app (React + Vite). All catalogue data is
  compiled into the JS bundle.
- `catalog.json` — the catalogue record. Internal server paths (`report_path`,
  `materializations`) were removed before publishing.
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
