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
    "Happy Birthday, Moon â€” wishing you a year filled with gentle mornings, laughter, and endless love. â™¡",
  cakeVideoCaption: "A moment worth replaying forever â™¥",
  themeId: "midnight-starlight",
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
  letterClosingLine: "I love you â€” more deeply than these words can say.",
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
      date: "အစပြုခဲ့တဲ့နေ့",
      title: "ငါတို့ရဲ့ ဇာတ်လမ်းလေး စတင်ခဲ့ချိန်",
      description: "လုံးဝမထင်ထားခဲ့တဲ့တစ်နေ့ အဲ့နေ့က မက အိင်္ကျအဖြူ၊ စကတ်အညိုရောင်လေးနဲ့ ခလေးတစ်‌‌‌ယောက်လိုအရမ်းလှနေခဲ့တယ် ဘုရားရှစ်ခိုနေတာကို အမှတ်တရအနေနဲ့ ဓာတ်ပုံခိုးရိုက်ခဲ့တယ်၊ ကျွန်တော်စိတ်ထဲမှာရှိနေခဲ့ပေမယ့် လုံးဝမထင်ထားခဲ့တဲ့ စကား မဆီကကြားခဲ့တေ့အံ့ဪသွားခဲ့တယ်။တကယ်တောကျွန်တော်စိတ်ထဲမှာ မသိမသာရှိနေခဲ့ပါတယ်မရယ်။ မ မှတ်မိမလာတော့မသိဘူး မ ဗိုက်အောင့်တုန်းက ဆေးလာပို့ပေးခဲ့တာတွေက အစပြုခဲ့တာထင်ပါတယ်မရယ်။",
    },
    {
      id: "chap2",
      date: "အမှတ်တရအဖြစ်ဆုံးနေ့များ",
      title: "အမြဲတမ်း သတိရနေမယ့် အခိုက်အတန့်များ",
      description: "အတူတူ လျှောက်လည်ခဲ့ကြတဲ့ နေရာတွေ၊အတူတူဆိုင်ကယ်စီးခဲ့တဲ့အချိန်တွေ ရယ်မောခဲ့ကြတဲ့ အချိန်လေးတွေနဲ့ ပြန်တွေးတိုင်း ပြုံးမိစေတဲ့ အမှတ်တရများ အမြဲတမ်းသိမ်းထားနေမာပါ။ မက ကျွန်တော်အတွက် အမြဲတမ်းအမှတ်တရရှိနေမယ့်သူပါမရယ်။",
    },
    {
      id: "chap3",
      date: "ဒီနေ့နဲ့ ထာဝရ",
      title: "ဒီနေ့လည်း မင်းကိုပဲ ရွေးချယ်နေဆဲ",
      description: "လူတွေက မပိုင်ဆိုင်ရတဲ့အခါ ဆုံရှုံးမှုအတွက် ပူဆွေးဝမ်းနည်းနေရတာသဘာဝပါ သို့ပေမဲ့လည်း ကျွန်တော်အတွက်တော့ ဆုံးရှုံးခဲ့ပြီးတာတောင် ထာဝရအနေနဲ့ရှိနေမာမို့ မ ဘဝလွတ်လပ်စွာပျံသန်းသွားပါ မရေ။",
    },
    {
      id: "chap4",
      date: "ဘဝရဲ့ ရာသီတိုင်းမှာ",
      title: "ဘယ်လိုအခြေအနေမျိုးမှာမဆို အတူတူ",
      description: "အခက်အခဲတွေကို အတူရင်ဆိုင်ခဲ့ကြတယ်၊ တစ်ယောက်ကိုတစ်ယောက် ပိုနားလည်လာခဲ့ကြတယ်။ ဘဝက မလွယ်ကူတဲ့အချိန်တွေမှာတောင် လက်မလွှတ်ဘဲ အတူရှိနေပေးခြင်းကသာ စစ်မှန်တဲ့အချစ်ဆိုတာကို သိလာခဲ့ကြတယ် အဲ့အတွက်လည်း ကျေးဇူးအများကြီးတင်ပါတယ်မရေ။",
    },
    {
      id: "chap5",
      date: "အတူတူ ရင့်ကျက်လာခြင်း",
      title: "နှစ်တွေကြာလာလေ ပိုခိုင်မြဲလာလေတဲ့",
      description: "ကျွန်တော်တို့ရဲ့ နှစ်လတာခရီးမှာ အတူတူ သွားကြလာကြပျော်ဖို့ကောင်းခဲ့ကြတယ်၊ ခွင့်လွှတ်ခဲ့ကြတယ်၊ နားလည်ပေးခဲ့ကြတယ်။ အချိန်ကာလအနေနဲ့တိုတောင်းပေမယ့်လည်း ပျော်ရွှင်မှုကို မနဲ့စပြုခွင့်ရခဲ့လို့ အဲ့အတွက်ကျေးဇူးအများကြီးတင်ပါတယ်မရေ။",
    },
    {
      id: "chap6",
      date: "ငါတို့ရဲ့ ထာဝရအနာဂတ်",
      title: "မင်းနဲ့အတူ ရေးဆွဲမယ့် အနာဂတ်",
      description: "တစ်ချို့ကိစ္စတွေက ထုတ်သာမပြောဖြစ်ခဲပေ့မယ် ရှေ့ဆက်ဖို့ တစ်စိတ်တစ်ပိုင်းအနေနဲ့ ရွေးတဲ့အထဲ မပါတယ် တစ်ခါတလေ ငါသစ္စာ မရှိတဲ့သူတစ်ယောက်များဖြစ်နေမလားပေါ့ မတတ်နိုင်ဘူးလေ နှလုံးသားအလိုကျ လိုက်လုပ်မိနေတာ မှားရင်တောင် အဲ့အမှားကို အပြည့်အဝခံဖို့ရည်ရွယ်ထားပီးသားပါမရယ်။ မ အတွက် လွယ်မနေမှန်းသိပြန်တော့လည်း ကျွန်တော်ရဲ့ စိတ်အလိုကျ လုပ်ခွင့်ရှိမနေဘူးလေ ဘာပဲဖြစ်ဖြစ်ပါ ရှိခဲ့တဲ့ကာလ မှာတော့ ကျွန်တော်ရဲ့ တစ်စိတ်တစ်ပိုင်းအဖြစ်နဲ့ မ ကိုချစ်ခဲ့ပါတယ် အဲ့အတွက်လည်း နောင်တ ဆိုတာ ချွင်းချက်မဲ့ ရှိမနေခဲ့ပါဘူးမရယ်။",
    },
  ],
};

