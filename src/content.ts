/* ---------------------------------------------------------------------------
   THE ONLY FILE YOU NEED FOR PERSONAL CONTENT
   ---------------------------------------------------------------------------
   1. Change `birthdayName` below. It automatically updates the intro, finale,
      screen-reader labels and the {name} token used across the site.
   2. Replace media files in /public/assets/ using the matching paths below.
   3. Rewrite the captions, dates and final letter. Make them sound like you.
   4. For a YouTube/Vimeo message, see the `personalVideo` block at the bottom.

   Media paths always start with /assets/. Files live in /public/assets/.
   Keep exactly 20 memories — the museum and its 20 candles are built around them.
   The whole theme is pink-forward because pink is her favorite color.
   --------------------------------------------------------------------------- */

export type MemoryType = "image" | "video";
export type MemorySide = "left" | "right";

export interface Memory {
  id: string;
  type: MemoryType;
  /** For images: a .jpg/.webp/.png. For videos: a local .mp4/.webm. */
  src: string;
  /** Used as the video thumbnail until it is played. Also nice for images. */
  poster?: string;
  caption: string;
  /** Free-form, e.g. "June 2024" or "Our first autumn". Optional. */
  date?: string;
  side: MemorySide;
  /**
   * A tiny color accent used by the museum plaque and light. These default to
   * soft pinks and roses because pink is her favorite color.
   */
  accentColor?: string;
  /** Describe the photo/video for screen readers. Required. */
  alt: string;
}

export interface PersonalVideo {
  type: "mp4" | "embed";
  /**
   * Local file for "mp4", e.g. "/assets/personal-message.mp4".
   * Embed URL for "embed", e.g.
   * "https://www.youtube-nocookie.com/embed/VIDEO_ID?rel=0".
   */
  src: string;
  poster?: string;
  title?: string;
  /** A written version of the video message. Shown under the video. */
  transcript?: string;
  /** Optional .vtt captions for a self-hosted mp4. */
  captionsSrc?: string;
}

export interface MuseumContent {
  birthdayName: string;
  relationshipLabel: "girlfriend";
  /** Use the {name} token and it will be replaced with birthdayName. */
  introTitle: string;
  introSubtitle: string;
  enterButtonText: string;
  memories: Memory[];
  finalLetter: string;
  personalVideo: PersonalVideo;
  audio: {
    ambientSrc?: string;
    /**
     * true = "our song" begins after the Enter tap (browsers still block it
     * until that tap). Set to false if you want her to turn sound on herself.
     */
    enabledByDefault: boolean;
  };
}

/* --------------------------------------------------------------------------- */
/* EDIT HER NAME + THE INTRO                                                   */
/* --------------------------------------------------------------------------- */

const birthdayName = "Mia";

export const museumContent: MuseumContent = {
  birthdayName,
  relationshipLabel: "girlfriend",
  introTitle: "A little museum for {name}’s 20th",
  introSubtitle:
    "20 memories. One very loved girlfriend. Happy birthday, my love.",
  enterButtonText: "Enter the museum",

  /* ------------------------------------------------------------------------- */
  /* THE 20 EXHIBITS                                                           */
  /* ------------------------------------------------------------------------- */
  /* Replace each image/video in /public/assets/memories/ with a real favorite.
     Portrait or landscape both work. For videos, also replace the -poster.jpg
     so the 3D frame has something to show before playback. Keep `side`
     alternating if you like the rhythm of looking left, then right.           */

  memories: [
    {
      id: "m01",
      type: "image",
      src: "/assets/memories/01.jpg",
      caption: "The first time I knew.",
      date: "Our first golden hour",
      side: "left",
      accentColor: "#c57f89",
      alt: "Warm abstract artwork representing the moment I first knew I loved her.",
    },
    {
      id: "m02",
      type: "video",
      src: "/assets/memories/02.mp4",
      poster: "/assets/memories/02-poster.jpg",
      caption: "The first video I replayed until my cheeks hurt.",
      date: "Early days",
      side: "right",
      accentColor: "#b97a86",
      alt: "A short placeholder video of the two of us being playful together.",
    },
    {
      id: "m03",
      type: "image",
      src: "/assets/memories/03.jpg",
      caption: "That terrible pizza. Still the best dinner of my life.",
      date: "Our first date, sort of",
      side: "left",
      accentColor: "#d29a9f",
      alt: "A textured placeholder for the photo from our terrible-pizza first date.",
    },
    {
      id: "m04",
      type: "image",
      src: "/assets/memories/04.jpg",
      caption: "My favorite hello is still you.",
      date: "Every time",
      side: "right",
      accentColor: "#c98a7f",
      alt: "A sunlit abstract placeholder representing my favorite hello.",
    },
    {
      id: "m05",
      type: "image",
      src: "/assets/memories/05.jpg",
      caption: "You stole my hoodie. I let you.",
      date: "Still missing it",
      side: "left",
      accentColor: "#bf7d86",
      alt: "A soft placeholder image for the day she borrowed my hoodie for good.",
    },
    {
      id: "m06",
      type: "image",
      src: "/assets/memories/06.jpg",
      caption: "Kitchen dancing at 1 a.m., socks and all.",
      date: "Somewhere around 1 a.m.",
      side: "right",
      accentColor: "#d8a5a1",
      alt: "A warm abstract placeholder for our late-night kitchen dancing.",
    },
    {
      id: "m07",
      type: "image",
      src: "/assets/memories/07.jpg",
      caption:
        "The way you laugh at your own joke before the punchline gets me every time.",
      date: "Every single day",
      side: "left",
      accentColor: "#c88383",
      alt: "A playful placeholder artwork for her laugh and our inside jokes.",
    },
    {
      id: "m08",
      type: "image",
      src: "/assets/memories/08.jpg",
      caption:
        "Our first “I love you” — whispered, then said again, just to be sure.",
      date: "The night the world went quiet",
      side: "right",
      accentColor: "#bb8090",
      alt: "A dusky placeholder for the night we first said I love you.",
    },
    {
      id: "m09",
      type: "image",
      src: "/assets/memories/09.jpg",
      caption: "Sunday morning. Nowhere to be. Exactly where I want to be.",
      date: "Sunday mornings",
      side: "left",
      accentColor: "#d9a6a6",
      alt: "A pale, peaceful placeholder for our slow Sunday mornings.",
    },
    {
      id: "m10",
      type: "image",
      src: "/assets/memories/10.jpg",
      caption: "We said it wasn't that cold. We were both lying.",
      date: "Our first cold walk",
      side: "right",
      accentColor: "#c9868b",
      alt: "A cool-toned placeholder for the rainy walk we pretended was warm.",
    },
    {
      id: "m11",
      type: "image",
      src: "/assets/memories/11.jpg",
      caption: "Your hand finds mine without looking. Mine always finds you.",
      date: "Always",
      side: "left",
      accentColor: "#b67982",
      alt: "A tender green placeholder representing our hands finding each other.",
    },
    {
      id: "m12",
      type: "image",
      src: "/assets/memories/12.jpg",
      caption:
        "20 reasons I love you: #1 is your laugh. #2 is the way you wear pink.",
      date: "Her 20th",
      side: "right",
      accentColor: "#d79aa4",
      alt: "A celebratory placeholder artwork for twenty reasons I love her.",
    },
    {
      id: "m13",
      type: "image",
      src: "/assets/memories/13.jpg",
      caption:
        "The little café with the terrible playlist and absolutely perfect light.",
      date: "Our little ritual",
      side: "left",
      accentColor: "#c58b84",
      alt: "A café-colored abstract placeholder for our favorite little spot.",
    },
    {
      id: "m14",
      type: "image",
      src: "/assets/memories/14.jpg",
      caption: "Somewhere between all these days, “home” became you.",
      date: "All the in-between",
      side: "right",
      accentColor: "#bd7b83",
      alt: "A warm, homely abstract placeholder for the life we've built together.",
    },
    {
      id: "m15",
      type: "video",
      src: "/assets/memories/15.mp4",
      poster: "/assets/memories/15-poster.jpg",
      caption:
        "A twenty-second video that proves we are ridiculous. Perfectly us.",
      date: "No context needed",
      side: "left",
      accentColor: "#c99199",
      alt: "A short placeholder video of us being silly together.",
    },
    {
      id: "m16",
      type: "image",
      src: "/assets/memories/16.jpg",
      caption: "Golden hour, looking at you instead of the sunset.",
      date: "One ordinary Tuesday",
      side: "right",
      accentColor: "#d39a8d",
      alt: "A golden placeholder for the evening I chose her over the sunset.",
    },
    {
      id: "m17",
      type: "image",
      src: "/assets/memories/17.jpg",
      caption: "The night we talked until the sun caught us.",
      date: "Almost sunrise",
      side: "left",
      accentColor: "#c17f83",
      alt: "A pre-dawn placeholder for the night we talked until sunrise.",
    },
    {
      id: "m18",
      type: "image",
      src: "/assets/memories/18.jpg",
      caption: "“Five more minutes” has never once meant five minutes.",
      date: "Every weekend",
      side: "right",
      accentColor: "#d7a1a8",
      alt: "A sleepy, warm placeholder for our endless five-more-minutes.",
    },
    {
      id: "m19",
      type: "image",
      src: "/assets/memories/19.jpg",
      caption: "Proof that ordinary days with you are the good ones.",
      date: "All the in-between",
      side: "left",
      accentColor: "#bf8985",
      alt: "A quietly beautiful placeholder for our ordinary days together.",
    },
    {
      id: "m20",
      type: "image",
      src: "/assets/memories/20.jpg",
      caption:
        "In every version of this life, I'd choose you. Happy 20th, my love.",
      date: "Today",
      side: "right",
      accentColor: "#cf8d96",
      alt: "A celebratory final placeholder for her twentieth birthday.",
    },
  ],

  /* ------------------------------------------------------------------------- */
  /* THE LOVE LETTER                                                           */
  /* ------------------------------------------------------------------------- */
  /* 100–200 words. Sign it however feels like you.                          */

  finalLetter: `My love,

Twenty looks so beautiful on you. I hope this little museum makes you feel even a fraction of what you make me feel every day — known, loved, and a little more alive.

I built these rooms because I want you to see us the way I do: not just the big moments, but the ordinary ones that quietly became my favorite parts of my life. The slow mornings. The badly timed jokes. Your hand in mine when the world feels loud. Loving you has made everything feel more like home.

I even built this little place in your favorite color — that soft, warm pink that somehow makes everything feel a little more like you.

Thank you for your softness, your courage, and the way you make a Tuesday feel worth remembering. I am so proud of the person you are and so excited for every version of you still to come.

Whatever this next year holds, I'm on your side. Always.

Happy 20th, my love.

Forever yours,
[Your name]`,

  /* ------------------------------------------------------------------------- */
  /* THE PERSONAL VIDEO MESSAGE                                                */
  /* ------------------------------------------------------------------------- */
  /* Replace /public/assets/personal-message.mp4 and its poster.               */
  /* To use YouTube instead, swap the block for:                              */
  /* {                                                                         */
  /*   type: "embed",                                                          */
  /*   src: "https://www.youtube-nocookie.com/embed/VIDEO_ID?rel=0",           */
  /*   title: "A birthday message for you",                                    */
  /*   transcript: "Your written version goes here."                           */
  /* }                                                                         */

  personalVideo: {
    type: "mp4",
    src: "/assets/personal-message.mp4",
    poster: "/assets/personal-message-poster.jpg",
    title: "One last thing, for you",
    captionsSrc: "/assets/personal-message.vtt",
    transcript:
      "[Placeholder transcript] This is where the words from your video message can live. Replace this with an honest transcription (or a short summary) so the message is accessible and easy to revisit without sound.",
  },

  /* ------------------------------------------------------------------------- */
  /* OUR SONG                                                                  */
  /* ------------------------------------------------------------------------- */
  /* Drop your song into /public/assets/ and point ambientSrc at it.           */
  /* Audio always waits for the Enter tap — no autoplay surprises.             */

  audio: {
    ambientSrc: "/assets/our-song.wav",
    enabledByDefault: true,
  },
};

/** The correct preview src for images and video posters. */
export function previewSource(memory: Memory): string {
  return memory.type === "image" ? memory.src : memory.poster ?? memory.src;
}

/** Attribution for the site itself. */
export const creator = {
  name: "Ayush Das",
  github: "https://github.com/apache2op",
  handle: "apache2op",
  year: 2026,
} as const;
