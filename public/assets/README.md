# Museum assets

Copyright (c) 2026 Ayush Das · https://github.com/apache2op

Everything here is a placeholder and can be replaced with your own files.
Content references live in **`src/content.ts`**; this folder just holds the files.
Original generated placeholder artwork and audio may not be reused without
permission. The third-party CC0 sample video and fonts retain their own terms.

## Folder map

```text
public/assets/
├── memories/
│   ├── 01.jpg                     ← memory 01 photo
│   ├── 02.mp4                     ← memory 02 video
│   ├── 02-poster.jpg              ← memory 02 poster
│   ├── 03.jpg
│   ├── 04.jpg
│   ├── 05.jpg
│   ├── 06.jpg
│   ├── 07.jpg
│   ├── 08.jpg
│   ├── 09.jpg
│   ├── 10.jpg
│   ├── 11.jpg
│   ├── 12.jpg
│   ├── 13.jpg
│   ├── 14.jpg
│   ├── 15.mp4                     ← memory 15 video
│   ├── 15-poster.jpg              ← memory 15 poster
│   ├── 16.jpg
│   ├── 17.jpg
│   ├── 18.jpg
│   ├── 19.jpg
│   └── 20.jpg
├── personal-message.mp4           ← final video message
├── personal-message-poster.jpg    ← its poster
├── personal-message.vtt           ← captions/transcript for that video
└── our-song.wav                   ← placeholder ambient track
```

File names do not have to match memory numbers, but `src/content.ts` must point to
the actual paths. Keeping 01–20 makes editing easier.

## Required files

- All 20 memories must have a `src`. Video memories also need a `poster`.
- `personal-message.mp4` (or your `personalVideo` embed URL).
- `personal-message-poster.jpg` if using a local video.
- `personal-message.vtt` is optional, but recommended.
- `our-song.wav`/`.mp3` is optional if you remove or blank `audio.ambientSrc`.

## Recommended formats

| Content | Format | Notes |
| --- | --- | --- |
| Photos | JPG / WebP | ~1600 px long edge, < ~800 KB each |
| Short videos | MP4 (H.264 + AAC) | 5–20 seconds, 720p/1080p, < ~8 MB |
| Video posters | JPG / WebP | same 3:2 or 16:9 crop, > 1200 px wide |
| Personal message | MP4 (H.264 + AAC) | 1920×1080 preferred, with an audio track |
| Song | MP3 / M4A / WAV | MP3 is best for size; loopable is ideal |

The 3D frame is a 3:2 landscape mat. Photos are cropped to fill that frame, but
the lightbox always shows the uncropped original.

Videos do not autoplay. In the lightbox the video starts muted after the visitor
presses the play button, with an explicit unmute control.

## Placeholders included

- The abstract photos/posters were generated specifically for this project.
- `our-song.wav` is an original 32-second generated ambient loop.
- `personal-message.mp4`, `02.mp4` and `15.mp4` are copies of MDN's CC0
  ["flower" sample video](https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4),
  included for a no-setup demo.
- `personal-message.vtt` contains placeholder captions that should be replaced
  alongside the video.

Replace the placeholder media before sharing the site with her. For compression,
try HandBrake or Squoosh, and keep the total asset payload reasonably small for
mobile connections.
