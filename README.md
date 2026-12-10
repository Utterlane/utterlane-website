# Utterlane website

The **Quiet confidence** landing page for [Utterlane](https://github.com/Utterlane/Utterlane), the local-first voice-typing and audio-transcription project. It presents both products: the stable Android app and the public Utterlane Desktop preview.

This repository contains only the website. It is published by GitHub Actions to GitHub Pages at **https://utterlane.app/**.

## Development

Requires Node.js **22.12+** (CI uses Node 24) and npm.

```text
npm ci
npm run dev -- --host 127.0.0.1
```

Open the local URL printed by Vite. All artwork is bundled locally. There are no remote fonts, analytics, cookies, microphone requests, or third-party embeds. The only cross-origin request on page load is a public GitHub API lookup for the release line. GitHub receives the website origin and the visitor's IP address, but no cookies or page referrer.

```text
npm run check
npm run build
npx playwright install chromium
npm test
npm run preview -- --host 127.0.0.1
```

Browser tests run against the **built artifact** at `/utterlane-website/` to check Pages subpath behavior, not just the development server. Build before running them. On Linux CI, install Chromium with `npx playwright install --with-deps chromium`.

For reproducible desktop/mobile visual captures with the preview server running:

```text
node tools/capture.mjs http://127.0.0.1:4174 /absolute/path/to/screenshots
node tools/capture.mjs http://127.0.0.1:4174 /absolute/path/to/screenshots "#speed" "#everyday" ".closing"
```

The capture utility explicitly pauses animations so a full-page image shows the completed story, in desktop, portrait and landscape layouts. Optional trailing selectors also capture individual sections at native resolution. Check the live scroll sequence and play/pause control in a browser too.

## GitHub Pages

Public URL: **https://utterlane.app/** (custom domain). The default project URL **https://utterlane.github.io/utterlane-website/** remains available for diagnostics.

`.github/workflows/pages.yml` checks types, builds the static site, runs Chromium interaction/accessibility tests, and uploads/deploys `dist`. Pushes to `main` deploy; pull requests targeting `main` validate without deployment.

Repository settings:

1. **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. **Settings → Pages → Custom domain**: `utterlane.app`, with **Enforce HTTPS** enabled.
3. The `github-pages` environment allows deployments from `main`. If the environment has a branch restriction, keep `main` allowed.
4. Inspect the **Website — validate and deploy** workflow and its deployment URL.

The custom domain requires the apex `A`/`AAAA` records to point at GitHub Pages and `www` to be a `CNAME` for `utterlane.github.io`. The organization must verify `utterlane.app` with the `_github-pages-challenge-utterlane` `TXT` record shown in the organization's Pages settings.

GitHub Pages configuration does not publish uncommitted local files. No custom token or secret is needed; deployment uses the workflow's scoped `GITHUB_TOKEN` and OIDC token. Build permissions are read-only; Pages permissions belong only to the deployment job.

The Vite base is `./`, so assets work beneath repository paths and custom domains. If the public domain or repository name changes, also update the canonical/Open Graph URLs in `index.html`, `download/index.html`, `public/robots.txt`, and `public/sitemap.xml`.

## Download page

`download/index.html` is a second Vite entry point published at **https://utterlane.app/download/**. It lists Android, Windows, macOS and Linux with their real status, and every download route on the landing page now leads there.

`src/download.ts` reads `navigator.userAgentData.platform` first and the user agent second, moves the matching card to the front and marks it **Suggested for this device**. Detection is advisory only: all four cards stay in the DOM, a visitor can ignore the suggestion, JavaScript-disabled visitors see the static order, and an iPhone or iPad visitor gets an explanation that no iOS build exists. Linux is one card because a browser cannot distinguish X11 from Wayland.

Keep the platform content and destinations in sync with both product repositories, and update `tests/download.spec.ts` when a platform, its status or a link changes.

## Page and motion architecture

- `index.html`: complete semantic content, native FAQ disclosures, metadata.
- `download/index.html`: every supported platform, its status and its real download or source link.
- `src/download.ts`: advisory platform detection and card ordering; the static page works without it.
- `src/download.css`: download-page cards and layout, using the shared tokens.
- `src/styles.css`: Blue harmony tokens, typography, layout and breakpoints.
- `src/illustrations.css`: original CSS phone and on-device processing scenes.
- `src/theme.ts`: explicit light/dark choice, local persistence and header control.
- `src/release.ts`: loads the latest version and publication date from GitHub for the first download button only, without cookies or a referrer.
- `src/motion.ts`: autoplay and manual Play/Pause, offscreen/background pausing.
- `ViewportReveals` in `src/motion.ts`: one-shot section entrances that settle on completion, pause, or keyboard focus; resuming does not replay already-read text.
- `src/scroll-story.ts`: requestAnimationFrame-coalesced scroll progression.
- `src/demos.ts`: bounded decorative waveform construction (no audio capture).
- `public/brand/`: original artwork and its provenance.
- `tests/landing.spec.ts`: user-facing contracts and accessibility checks.
- `tests/download.spec.ts`: platform detection, override links, no-JavaScript behavior and download-page accessibility.

Animations start automatically on every visit, even when `prefers-reduced-motion` is enabled. The fixed control lets a visitor explicitly play or pause them for that visit; OS preference changes do not override this control. No motion preference is stored. Without JavaScript, the core page content, download links, and FAQs remain available. On small or short screens, the story uses normal page flow rather than a pinned viewport.

The header's moon/sun button switches the complete website between light and dark mode, independently of device appearance. Light is the initial default. A choice is remembered locally in `localStorage` under `utterlane-theme` and restored in the HTML head before the first paint. If browser storage is unavailable, switching still works for the current visit. No preference is sent to a server. Without JavaScript the light page remains readable and the theme control is hidden.

The illustrations are labeled demonstrations. Text arrives in **segments** to reflect the app's behavior; no unsupported latency benchmark is implied.

## Content and design maintenance

The initial content follows the Android README at `cad85a1`. Keep requirements, model sizes, feature claims, privacy details, and download URLs in sync with [the current Android README](https://github.com/Utterlane/Utterlane#readme) and the [desktop README](https://github.com/Utterlane/Utterlane-Desktop#readme). The quickstart app cards state the tested platform (Windows x64 preview) and that macOS, Linux X11 and Linux Wayland are experimental; do not upgrade those labels until the desktop repository records native acceptance.

The primary download links point to GitHub Releases, not a specific APK or an unverified store listing. Setup copy states that an Utterlane APK must be available there; building from source remains linked as an alternative.

The design follows [the approved specification](docs/design.md) and the app's [Blue harmony kit](https://github.com/Utterlane/Utterlane/tree/main/docs/design). The source-derived logo is not redrawn, recolored, or substituted with text.

## License

Apache-2.0. See [LICENSE](LICENSE), [NOTICE](NOTICE), and [brand provenance](public/brand/README.md).
