# Brandon Nova · Data Engineering

A static, interactive technical portfolio at **https://data.brandontnova.com**. Seven chapters follow one fictional utility asset through an illustrative pipeline. Case studies describe separate projects, not one client system.

## Local development

Use Node.js 22.12+ (Node.js 24 recommended).

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. All fonts, geometry, examples, and data are served locally. No API keys, backend, analytics, authentication, remote models, or runtime services are required.

```sh
npm run typecheck
npm run lint
npm test
npm run build
npm run preview
```

The static production output is `dist/`. Optional browser tests:

```sh
npx playwright install chromium webkit
npm run test:e2e
```

Browser tests start a local Vite server on port 4173, exercise the demonstrations in Chromium and mobile-sized WebKit, check seven viewport widths, and capture screenshots from both engines under `test-results/screenshots/`. Generated reports and screenshots are not committed.

## Deployment

1. Push the implementation to `main` on GitHub.
2. In repository **Settings → Pages**, choose **GitHub Actions** as the build source.
3. The workflow in `.github/workflows/deploy.yml` runs a reproducible lockfile install, checks, tests, and production build, then deploys `dist/`.
4. In Pages settings, confirm the custom domain is `data.brandontnova.com`. Preserve existing DNS; this project does not change it. Enable HTTPS when the certificate is available.

`public/CNAME` is copied unchanged to the output. Vite uses `/` for asset paths because the custom domain serves the site at its root. Routes use fragments, including `#validation/investigate`, so refreshing does not require server rewrites. Publishing and repository Pages settings require repository permissions; adding a workflow does not itself publish an unpushed branch.

## Editing content

- `src/content/chapters.ts`: main copy, questions, experience descriptions, investigation steps.
- `src/content/projects.ts`: the experience index.
- `src/content/examples.ts`: illustrative Python and SQL, never executed.
- `src/components/details/TechnicalContent.tsx`: chapter-specific editorial sections.
- `src/data/synthetic.ts`: the canonical fictional device, XML, normalized record, and fictional profiles.
- `src/utils/engineering.ts`: local deterministic normalization, validation, and allowlisted configuration generation.

Preserve the distinction between contributions, completed implementations, investigations, proposed approaches, and synthetic demonstrations. The synthetic XML is simplified and is not standards-compliant CIM. The amber exception uses a separate synthetic identifier, TX-00428; TX-00427 remains valid. The staffing demonstration uses transparent local keyword filtering, not a remote AI service.

## Animation and rendering

`src/scene/PipelineScene.tsx` renders a scroll-controlled data-lineage diagram inside each chapter's own sticky frame. Copy, controls, and diagram enter and leave together; no fixed diagram carries over into the next chapter. `PipelineDiagrams.tsx` renders the actual concepts at each stage: a data contract, source XML becoming staging rows, primary/foreign keys, explicit numeric conversions, a quarantine branch, persistent storage, and a normalized output with lineage. The glass treatment is retained as thin layered document surfaces, not invented machinery.

`src/hooks/useJourney.ts` centralizes the light/dark timeline and page progress. Chapters occupy 1.65 viewport heights each, giving a measured pause before the entire composition scrolls away. The record's path completes within the middle 78% of the actual sticky travel, leaving a reading beat at either end. The full pipeline is an inline part of the closing section, not a separate pinned reveal. All animation follows native reversible scrolling. There is no camera fly-through, scroll hijacking, or decorative idle animation.

The animation uses resolution-independent SVG, local deterministic calculations, and CSS for glass depth. There is no WebGL or Three.js dependency. Frames are requested only during scrolling and a short settling interval, and stop when the tab or chapter is hidden. Technical content and demonstrations are lazy-loaded. All explanatory content remains available without interacting with the diagrams.

Reduced-motion preference uses a static composition per chapter without easing while retaining every interaction. Use `?static` to inspect that mode explicitly; the legacy `?no-webgl` link remains supported. All visitors receive the same readable SVG experience, including browsers without WebGL.

## Assets and accessibility

Fonts are self-hosted through Fontsource packages (Inter Tight and IBM Plex Mono, under their included open font licenses). The build bundles font and runtime dependency notices into `/licenses/third-party.txt`. The favicon is original SVG geometry. `public/og-image.png` is an original locally generated composition. The UI uses native modal dialogs with Escape, focus restoration, scroll locking, semantic controls, skip navigation, visible focus indicators, and horizontally scrollable code/tables.

Physical iOS devices and mobile GPU testing remain recommended before public launch; automated desktop Chromium and mobile-sized WebKit checks are not a substitute for real hardware. The original Open Graph image can be regenerated with `node scripts/generate-og.mjs` while the development server is running on port 5173.
