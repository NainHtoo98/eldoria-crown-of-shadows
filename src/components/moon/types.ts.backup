import { ThemeId } from "./themes";
import moonIllustratedPortrait from "../../assets/images/moon_illustrated_portrait_1796799843452.jpg";

export interface MemoryEntry {
  id: string;
  caption: string;
  imageDataUrl: string | null;
}

export interface TimelineEntry {
  id: string;
  date: string;
  title: string;
  description: string;
}

export interface MoonSiteData {
  recipientName: string;
  birthdayDate: string;
  birthdayAge: string;
  heroPhotoDataUrl: string | null;
  heroPhotoCleared?: boolean;
  celebrationHeading: string;
  celebrationMessage: string;
  cakeVideoCaption: string;
  themeId: ThemeId;
  customBgColor: string | null;
  customIconColor: string | null;
  heroKicker: string;
  heroEyebrow: string;
  heroCopy: string;
  heroNote: string;
  letterSalutation: string;
  letterParagraphs: string[];
  letterClosingLine: string;
  letterSignature: string;
  memories: MemoryEntry[];
  timeline: TimelineEntry[];
}

export const DEFAULT_MOON_DATA: MoonSiteData = {
  recipientName: "Moon",
  birthdayDate: "December 8, 2026",
  birthdayAge: "35",
  heroPhotoDataUrl: moonIllustratedPortrait,
  heroPhotoCleared: false,
  celebrationHeading: "CELEBRATING YOUR DAY",
  celebrationMessage:
    "Happy Birthday, Moon — wishing you a year filled with gentle mornings, laughter, and endless love. ♡",
  cakeVideoCaption: "A moment worth replaying forever ♥",
  themeId: "rose-gold",
  customBgColor: null,
  customIconColor: null,
  heroKicker: "A little universe made just for you",
  heroEyebrow: "HAPPY BIRTHDAY, MY MOON",
  heroCopy:
    "To the girl who makes ordinary days feel like magic.\nToday, the whole little universe celebrates you.",
  heroNote: "Made with all my heart, just for you",
  letterSalutation: "My dearest Moon,",
  letterParagraphs: [
    "Happy birthday, my love. I hope today reminds you how precious you are and how much happiness you bring into my life.",
    "Thank you for every smile, every memory, every little moment, and for being someone so special to my heart. No matter how far the road goes, I want to keep choosing you, understanding you, and growing with you.",
    "May this new chapter bring you gentle days, beautiful surprises, brave dreams, and all the love you deserve. Whenever life feels heavy, I hope you remember that you never have to face it without someone cheering for you.",
  ],
  letterClosingLine: "I love you — more deeply than these words can say.",
  letterSignature: "Forever yours,",
  memories: [
    {
      id: "photo1",
      caption: "One of my favorite days",
      imageDataUrl: null,
    },
    {
      id: "photo2",
      caption: "Your smile, my favorite view",
      imageDataUrl: null,
    },
    {
      id: "photo3",
      caption: "A moment I'll keep forever",
      imageDataUrl: null,
    },
    {
      id: "photo4",
      caption: "Golden hour together",
      imageDataUrl: null,
    },
    {
      id: "photo5",
      caption: "Laughter in quiet places",
      imageDataUrl: null,
    },
    {
      id: "photo6",
      caption: "Every little adventure with you",
      imageDataUrl: null,
    },
    {
      id: "photo7",
      caption: "Soft skies and warm hands",
      imageDataUrl: null,
    },
    {
      id: "photo8",
      caption: "My favorite kind of magic",
      imageDataUrl: null,
    },
    {
      id: "photo9",
      caption: "Always us, in every season",
      imageDataUrl: null,
    },
  ],
  timeline: [
    {
      id: "chap1",
      date: "THE BEGINNING",
      title: "When our story started",
      description: "The day a simple hello became the beginning of something special.",
    },
    {
      id: "chap2",
      date: "A FAVORITE MEMORY",
      title: "The moments we keep",
      description: "Little adventures, silly laughs, and memories that still make me smile.",
    },
    {
      id: "chap3",
      date: "TODAY & ALWAYS",
      title: "Still choosing you",
      description: "Another birthday, another chapter, and a thousand reasons to love you.",
    },
  ],
};
