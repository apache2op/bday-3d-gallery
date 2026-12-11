# The Museum of Us - a 3D birthday museum

Copyright (c) 2026 **Ayush Das** - <https://github.com/apache2op>  
All rights reserved. See [`LICENSE`](LICENSE).

A single-page, mobile-first birthday experience: a warm 3D gallery of 20 framed
memories, a pink birthday cake with 20 candles, a microphone-friendly wish, and a
final letter plus personal video message.

Built with **Vite + React + TypeScript**, **Three.js / React Three Fiber / drei**,
and **GSAP**. It is a static website with no backend, database, auth or API keys.

The visual theme is intentionally pink-forward - blush plaster, dusty-rose
plaques, a rose-and-cream cake, pink balloons and small blossoms - because pink is
her favorite color. The accent colors for each exhibit live beside their captions
in `src/content.ts` if you want to fine-tune them.

---

## Quick start

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually <http://localhost:5173>).

```bash
npm run build      # type-check + production build
npm run preview    # preview the production build locally
npm run typecheck  # TypeScript only
```

The repo includes placeholder photos, two placeholder videos, a placeholder
personal message, a generated 32-second ambient track and captions. It works
immediately, before you replace anything.

---

## Make it yours

All personal copy and media references live in **`src/content.ts`**. That is the
only file you need to edit for content.

### 1. Her name

Change:

```ts
const birthdayName = "Mia";
```

The name flows into the intro, progress labels, finale prompt, reveal, document
title and screen-reader announcements. `introTitle` uses the `{name}` token; keep
that token if you want the name to stay automatic.

### 2. The 20 exhibits

Each exhibit looks like this:

```ts
{
  id: "m01",
  type: "image",                  // or "video"
  src: "/assets/memories/01.jpg",
  caption: "The first time I knew.",
  date: "Our first golden hour",  // optional
  side: "left",                   // "left" or "right"
  accentColor: "#c57f89",         // plaque accent (pink by default)
  alt: "Describe the photo for screen readers.",
}
```

- Keep **exactly 20** memories - the 3D museum and its 20 candles are designed
  around 20.
- For a video, set `type: "video"`, point `src` at a local MP4 and also set
  `poster` to a still image. The poster is shown in the 3D frame; the film is only
  loaded when she opens it.
- Portrait and landscape photos both work. The 3D frame crops to a 3:2 mat, while
  the lightbox shows the full image.
- `date` can be any text you like: `"June 2024"`, `"Our first autumn"`, or omit it.
- Keep the captions personal and specific. The current ones are placeholders with
  the right emotional tone. Replace them with your real inside jokes and moments.
- `alt` is required and should describe what is happening in the photo/video.

### 3. The love letter

Edit the `finalLetter` template string near the bottom of `src/content.ts`.
Aim for 100-200 words. It is rendered as real DOM text on the reveal screen.
Replace `[Your name]` at the end.

### 4. The personal video

Replace `public/assets/personal-message.mp4` and
`public/assets/personal-message-poster.jpg`, then update the poster/transcript in
`content.ts` if needed.

For a self-hosted MP4:

```ts
personalVideo: {
  type: "mp4",
  src: "/assets/personal-message.mp4",
  poster: "/assets/personal-message-poster.jpg",
  title: "One last thing, for you",
  captionsSrc: "/assets/personal-message.vtt",
  transcript: "The written version of your message.",
}
```

`captionsSrc` is optional. The included `personal-message.vtt` is a placeholder -
replace it with real captions or a transcript. The transcript also appears in a
collapsible section under the video.

For YouTube/Vimeo, use the privacy-friendly embed URL:

```ts
personalVideo: {
  type: "embed",
  src: "https://www.youtube-nocookie.com/embed/VIDEO_ID?rel=0",
  title: "A birthday message for you",
  transcript: "A written version of the message.",
}
```

No `poster` is needed for embeds. Add the transcript so the message remains
accessible without sound (and for anyone who can't play the embed).

### 5. Our song

The placeholder at `public/assets/our-song.wav` is an original generated ambient
loop. Replace it with your song (an MP3 is ideal) and update:

```ts
audio: {
  ambientSrc: "/assets/our-song.mp3",
  enabledByDefault: true,
}
```

- Browsers never autoplay audio. The track starts **only after the Enter tap**
  when `enabledByDefault` is `true`.
- Set `enabledByDefault: false` if you want her to turn the sound on herself. The
  sound toggle is always available in the top-right corner.
- Keep the file to a reasonable size, and make sure you have the rights to use it.
  Music is not included beyond the generated placeholder.

---

## Media replacement guide

All assets live in `public/assets/` and are referenced with root paths in
`content.ts`, e.g. `/assets/memories/01.jpg`. See
[`public/assets/README.md`](public/assets/README.md) for the full file list and
recommended formats.

```text
public/assets/
  memories/
    01.jpg ... 20.jpg        # photos (02 and 15 are videos in the demo)
    02.mp4, 02-poster.jpg    # moving memory #2
    15.mp4, 15-poster.jpg    # moving memory #15
  personal-message.mp4
  personal-message-poster.jpg
  personal-message.vtt
  our-song.wav
```

The included artwork and ambient loop are placeholders generated for this
project. The sample MP4 is the CC0 flower video from MDN's media examples. Replace
it with your own recordings.

Recommended:

- Photos: JPEG/WebP, roughly 1600 px on the long edge, under 800 KB each.
- Videos: H.264 MP4 + AAC audio, 720p or 1080p, 5-20 seconds, under about 8 MB.
- Video posters: 1600x1067 or the same aspect as the video.
- Personal message: 1920x1080 16:9 if possible.
- Compress with [HandBrake](https://handbrake.fr/) or Squoosh before deploying.

---

## Controls and experience

- Scroll / trackpad, touch swipe, mouse drag, arrow keys, or the on-screen
  **Back / Next** buttons move through the exhibits.
- Click/tap the active frame - or **Look closer** - to open a DOM lightbox.
- Videos show a poster. Tap play, muted by default, with a visible unmute control.
  Closing the lightbox pauses/removes the video and restores the ambient track.
- The finale offers **Use mic** (permission is requested only after that tap) and
  an always-available **Hold to blow** button. Holding for about 2.6 seconds
  extinguishes the 20 candles, triggers CSS/GSAP confetti, warms the room, then
  opens the final reveal after a short pause.
- **Esc** closes the lightbox and final reveal. Focus is trapped inside dialogs
  and restored when they close, and the background page is made inert.
- The final reveal includes the video message, the real-text love letter, a
  transcript, the replay button and a close button.
- The active exhibit is announced via an ARIA live region; all captions, dates and
  the letter are real DOM text, never canvas-only.
- Reduced motion (`prefers-reduced-motion: reduce`) switches to a calm, scrollable
  2D gallery. Every memory, caption, the cake and the reveal are still present.
- If WebGL is unavailable (or the 3D scene fails), the same accessible 2D gallery
  is rendered automatically.
- Add `?view=2d` to the URL to open the accessible 2D edition deliberately. This
  is useful for testing and for anyone who prefers a flat gallery.

### Microphone notes

- The mic is never requested on page load. Permission is requested only after
  tapping **Use mic**.
- Mic access requires a secure context: `https://` or `localhost`. To test on a
  real phone, deploy to Vercel/Netlify (HTTPS) or use an HTTPS tunnel. A plain
  `http://192.168.x.x` LAN address will usually not allow the microphone.
- If permission is denied or the browser doesn't support audio analysis, the
  **Hold to blow** fallback stays available with a clear message.
- The mic stream is never recorded or uploaded. It is stopped when the wish ends,
  when you tap stop, or when you leave the final room.
- Blow detection uses a simple sustained RMS threshold in
  `src/hooks/useBlowDetection.ts`. Phones vary; if your phone needs a stronger
  blow, adjust `BLOW_RMS_THRESHOLD` (currently `0.11`) or `REQUIRED_BLOW_MS`
  (`320`). Test in a relatively quiet room.
- iOS Safari and Android Chrome both support the required APIs. Testing over
  HTTPS matters.

---

## Performance choices

- Canvas device pixel ratio is capped at 2 on desktop and 1.6 on phones/coarse
  pointers. A performant phone therefore gets a lighter backbuffer without giving
  up visual sharpness.
- The 3D render loop is paused while the lightbox or full-screen final reveal is
  open, saving battery when a DOM layer covers the canvas.
- Exhibit textures are lazy-loaded only for the current exhibit and its immediate
  neighbors. Videos are never preloaded; only their poster images are.
- Touch screen controls meet a 44px minimum hit area, and animations/motion adapt
  to the OS reduced-motion setting.
- Video files are created/loaded only when she presses play inside the lightbox.
  The personal message is only mounted in the final reveal.
- All 20 frames reuse one set of box/plane geometries and shared walnut, brass,
  mat and backing materials.
- The scene uses a small number of lights, no shadows and no post-processing.
  Dust is one lightweight points cloud; confetti and balloons are CSS + GSAP.
- Three.js is split into its own Vite chunk and only loads when entering the 3D
  museum. The 2D fallback does not load it.
- The first few images are preloaded during the boot screen; local fonts are
  bundled.

---

## Deploy

### Vercel

1. Push the repo to GitHub/GitLab.
2. Import it in Vercel.
3. Framework preset: **Vite**. Build command `npm run build`, output `dist`.
4. Deploy. No environment variables are required.

### Netlify

1. New site from Git.
2. Build command `npm run build`, publish directory `dist`.
3. Deploy.

You can also drag the `dist` folder into Netlify Drop.

### GitHub Pages

This repository includes an automated Pages deployment at
[`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml). Every
push to `main` builds the site with the correct repository base path and deploys it
to **https://apache2op.github.io/bday-3d-gallery/**.

The workflow:

1. Installs with `npm ci`.
2. Uses `actions/configure-pages` to discover the Pages base path.
3. Runs `npm run build -- --base="<repository path>/"`.
4. Uploads `dist` as the Pages artifact and deploys with `actions/deploy-pages`.

For a manual project-site build, use:

```bash
npm run build -- --base=/bday-3d-gallery/
```

For a user/org site or custom domain, use `--base=/`. For a renamed repository,
the workflow automatically picks up the new path.

All content asset references go through `src/utils/assets.ts`, which respects
Vite's `BASE_URL`, so photos and videos keep working under the `/bday-3d-gallery/`
subpath.

---

## Project structure

```text
src/
  App.tsx                    # boot -> intro -> 3D or accessible 2D mode
  main.tsx
  content.ts                 # <-- all names, captions, letter, media paths
  components/
    MuseumScene.tsx          # Canvas, corridor, room, camera rig, dust
    ExhibitFrame.tsx         # shared frame geometry/materials, lazy textures
    CakeFinale.tsx           # 20-candle cake + warm lights + smoke
    IntroOverlay.tsx         # invitation / audio gate
    LoadingScreen.tsx
    GalleryHUD.tsx
    ExhibitPlaque.tsx
    Lightbox.tsx
    FinalePanel.tsx
    FinalReveal.tsx
    FallbackGallery.tsx      # reduced-motion / no-WebGL gallery + CSS cake
    Confetti.tsx
    FinaleDecor.tsx
    Decorations.tsx
    Icons.tsx
    SoundToggle.tsx
    GalleryExperience.tsx    # navigation shell and interactions
  hooks/
    useAmbientAudio.ts
    useBlowDetection.ts
    useHoldToComplete.ts
    useLazyTexture.ts
    useFocusTrap.ts
    useMediaQuery.ts
    useWebGLSupport.ts
  styles/
    global.css
    landing.css
    experience.css
    fallback.css
  utils/
    layout.ts
    assets.ts
    webgl.ts
    proceduralTextures.ts
```

`public/assets/README.md` documents every media file and its recommended format.
`LICENSE` contains the copyright notice for Ayush Das. The public folder also
includes the pink Apple touch icon, favicon, and robots policy.

---

## Notes and troubleshooting

- If an exhibit texture fails to load, the frame keeps its warm accent-color
  placeholder and the rest of the museum still works. Check the path casing and
  that the file is inside `public/`.
- The preview and final build expect the files in `public/assets/`; don't put
  media in `src/` unless you import it through Vite.
- The 20-candle finale is intentionally tied to 20 years. If you change the
  number of memories, update the copy and the candle count in
  `src/components/CakeFinale.tsx` as well.
- Sound won't play until a tap. That's a browser rule, not a bug.
- If you open a built `dist/index.html` directly via `file://`, some browsers block
  media/fetch. Use `npm run preview` or a static host.
- Both `?view=2d` and `prefers-reduced-motion` are intended escape hatches and are
  fully usable without WebGL.

## Copyright

Copyright (c) 2026 **Ayush Das**. All rights reserved.

- GitHub: <https://github.com/apache2op>
- License: [`LICENSE`](LICENSE)

The source code, original design, original copy, 3D compositions and generated
media in this repository may not be copied, redistributed or reused without
written permission. Third-party dependencies, fonts and the CC0 placeholder video
remain under their own licenses. The visible site credit links back to the author's
GitHub profile.

---

Made with a lot of pink and more love than a static site should contain.
