import React, { useCallback, useEffect, useRef, useState } from "react";
import { Cake, Calendar, Camera, Check, Film, Heart, Music, Palette, Pause, PenLine, RotateCcw, Sparkles, Video, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { BurmeseOrchidIcon, MiniGangawFlower } from "./components/moon/BurmeseOrchidIcon";
import { CustomizeDrawer } from "./components/moon/CustomizeDrawer";
import { GangawBouquet } from "./components/moon/GangawBouquet";
import { romanticAudio } from "./components/moon/melodyAudio";
import { MemoryIllustration } from "./components/moon/MemoryIllustration";
import { MOON_THEMES, THEME_LIST } from "./components/moon/themes";
import { DEFAULT_MOON_DATA, MemoryEntry, MoonSiteData } from "./components/moon/types";
import { clearCakeVideo, loadCakeVideo, saveCakeVideo } from "./components/moon/videoStorage";
import { WelcomeEntrance } from "./components/moon/WelcomeEntrance";

const STORAGE_KEY = "deeply_love_for_moon_v1";
const THEME_DEFAULT_VERSION_KEY = "deeply_love_for_moon_theme_default_v2";

interface LetterPreset {
  id: string;
  label: string;
  salutation: string;
  paragraphs: string[];
  closingLine: string;
  signature: string;
}

const LETTER_PRESETS: LetterPreset[] = [
  {
    id: "original",
    label: "Birthday Original",
    salutation: DEFAULT_MOON_DATA.letterSalutation,
    paragraphs: DEFAULT_MOON_DATA.letterParagraphs,
    closingLine: DEFAULT_MOON_DATA.letterClosingLine,
    signature: DEFAULT_MOON_DATA.letterSignature,
  },
  {
    id: "sweet",
    label: "Sweet & Simple",
    salutation: "My favorite person,",
    paragraphs: [
      "Happy birthday! Every day with you feels lighter, warmer, and brighter than the one before.",
      "Thank you for being my safe place, my favorite laugh, and the best part of every ordinary day. I hope this year brings you everything that makes your eyes light up.",
    ],
    closingLine: "Always cheering for you, today and every day.",
    signature: "All my love,",
  },
  {
    id: "romantic",
    label: "Deeply Romantic",
    salutation: "To my whole heart,",
    paragraphs: [
      "Before you, I never knew someone could mean this much to my life. You turned quiet moments into memories I carry everywhere I go.",
      "On your birthday, my only wish is to keep standing beside you through every season—celebrating your wins, holding your hand through storms, and loving you more with every passing year.",
    ],
    closingLine: "In every lifetime, I would still find my way back to you.",
    signature: "Yours completely,",
  },
  {
    id: "blank",
    label: "Write From Scratch",
    salutation: "My dearest,",
    paragraphs: [""],
    closingLine: "With all my love,",
    signature: "Forever yours,",
  },
];

interface FloatingBlossom {
  id: number;
  leftPct: number;
  sizePx: number;
  durationSec: number;
  rotationDeg: number;
}

function loadSavedData(): MoonSiteData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const shouldApplyMidnightDefault =
      localStorage.getItem(THEME_DEFAULT_VERSION_KEY) !== "1";

    if (shouldApplyMidnightDefault) {
      localStorage.setItem(THEME_DEFAULT_VERSION_KEY, "1");
    }

    if (!raw) {
      return { ...DEFAULT_MOON_DATA, themeId: "midnight-starlight" };
    }
    const parsed = JSON.parse(raw) as Partial<MoonSiteData>;
    const savedMemories = Array.isArray(parsed.memories) ? parsed.memories : [];
    const mergedMemories: MemoryEntry[] = DEFAULT_MOON_DATA.memories.map(
      (defItem, idx) => savedMemories[idx] ?? defItem
    );
    const normalizedAge =
      parsed.birthdayAge === "35 year" ? "35" : parsed.birthdayAge;
    const isLegacyRawPhoto =
      parsed.heroPhotoDataUrl === "/assets/aistudio/12_f4bc3a50.jpg";
    const resolvedHeroPhoto =
      parsed.heroPhotoDataUrl && !isLegacyRawPhoto
        ? parsed.heroPhotoDataUrl
        : parsed.heroPhotoCleared
          ? null
          : DEFAULT_MOON_DATA.heroPhotoDataUrl;
    return {
      ...DEFAULT_MOON_DATA,
      ...parsed,
      themeId: shouldApplyMidnightDefault
        ? "midnight-starlight"
        : (parsed.themeId || DEFAULT_MOON_DATA.themeId),
      heroPhotoDataUrl: resolvedHeroPhoto,
      birthdayAge: normalizedAge || DEFAULT_MOON_DATA.birthdayAge,
      memories: mergedMemories,
      timeline: [
        ...DEFAULT_MOON_DATA.timeline.map((item) => {
          const savedItem = Array.isArray(parsed.timeline)
            ? parsed.timeline.find((saved) => saved.id === item.id)
            : undefined;
          return savedItem
            ? {
                ...savedItem,
                date: item.date,
                title: item.title,
                description: item.description,
              }
            : item;
        }),
        ...(Array.isArray(parsed.timeline)
          ? parsed.timeline.filter(
              (saved) =>
                !DEFAULT_MOON_DATA.timeline.some((item) => item.id === saved.id)
            )
          : []),
      ],
    };
  } catch {
    return DEFAULT_MOON_DATA;
  }
}

export default function App() {
  const [data, setData] = useState<MoonSiteData>(loadSavedData);
  const [hasEntered, setHasEntered] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [hasCustomSong, setHasCustomSong] = useState(false);
  const [candlesBlown, setCandlesBlown] = useState(false);
  const [celebrationActive, setCelebrationActive] = useState(false);
  const [blossoms, setBlossoms] = useState<FloatingBlossom[]>([]);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [editingLetter, setEditingLetter] = useState(false);
  const [editingDate, setEditingDate] = useState(false);
  const [editingCelebration, setEditingCelebration] = useState(false);
  const [editingVideoCaption, setEditingVideoCaption] = useState(false);
  const [cakeVideoUrl, setCakeVideoUrl] = useState<string | null>(null);
  const [cakeVideoName, setCakeVideoName] = useState<string>("");
  const displayCakeVideoUrl =
    cakeVideoUrl || `${import.meta.env.BASE_URL}assets/memories/video.mp4`;
  const [letterBodyDraft, setLetterBodyDraft] = useState(() =>
    loadSavedData().letterParagraphs.join("\n\n")
  );
  const [lightboxMemory, setLightboxMemory] = useState<MemoryEntry | null>(null);

  const nextBlossomId = useRef(1);
  const customSongUrlRef = useRef<string | null>(null);
  const cakeVideoUrlRef = useRef<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [data]);

  const spawnBlossoms = useCallback((count: number) => {
    for (let i = 0; i < count; i++) {
      window.setTimeout(() => {
        const id = nextBlossomId.current++;
        const durationSec = 6.5 + Math.random() * 5;
        const blossom: FloatingBlossom = {
          id,
          leftPct: Math.random() * 96 + 2,
          sizePx: 20 + Math.random() * 16,
          durationSec,
          rotationDeg: Math.round(Math.random() * 50 - 25),
        };
        setBlossoms((prev) => [...prev.slice(-36), blossom]);
        window.setTimeout(() => {
          setBlossoms((prev) => prev.filter((b) => b.id !== id));
        }, durationSec * 1000 + 300);
      }, i * 75);
    }
  }, []);

  // Load persisted cake video & clean up object URLs on unmount
  useEffect(() => {
    let active = true;
    loadCakeVideo().then((saved) => {
      if (!active || !saved) return;
      cakeVideoUrlRef.current = saved.url;
      setCakeVideoUrl(saved.url);
      setCakeVideoName(saved.name);
    });
    return () => {
      active = false;
      if (cakeVideoUrlRef.current) {
        URL.revokeObjectURL(cakeVideoUrlRef.current);
      }
    };
  }, []);

  // Gentle ambient floating Gangaw flowers
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (Math.random() > 0.3) {
        spawnBlossoms(1);
      }
    }, 1800);
    return () => {
      window.clearInterval(timer);
      romanticAudio.stop();
      if (customSongUrlRef.current) {
        URL.revokeObjectURL(customSongUrlRef.current);
      }
    };
  }, [spawnBlossoms]);

  // Close lightbox on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxMemory(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const handleToggleMusic = async () => {
    if (musicPlaying) {
      romanticAudio.stop();
      setMusicPlaying(false);
    } else {
      try {
        await romanticAudio.play();
        setMusicPlaying(true);
      } catch {
        setMusicPlaying(false);
      }
    }
  };

  const handleUploadSong = (file: File) => {
    if (customSongUrlRef.current) {
      URL.revokeObjectURL(customSongUrlRef.current);
    }
    const url = URL.createObjectURL(file);
    customSongUrlRef.current = url;
    romanticAudio.setCustomAudioUrl(url);
    setHasCustomSong(true);
    setMusicPlaying(false);
  };

  const handleClearSong = () => {
    if (customSongUrlRef.current) {
      URL.revokeObjectURL(customSongUrlRef.current);
      customSongUrlRef.current = null;
    }
    romanticAudio.setCustomAudioUrl(null);
    setHasCustomSong(false);
    setMusicPlaying(false);
  };

  const handleBlowCandles = () => {
    if (!candlesBlown) {
      setCandlesBlown(true);
      setCelebrationActive(true);
      window.setTimeout(() => setCelebrationActive(false), 5500);
      romanticAudio.playWishChime();
      spawnBlossoms(24);
    } else {
      setCandlesBlown(false);
      setCelebrationActive(false);
    }
  };

  const handleEnterBirthdayPage = () => {
    setHasEntered(true);
    romanticAudio.playWishChime();
    spawnBlossoms(18);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const handleUploadCakeVideo = async (file: File) => {
    if (cakeVideoUrlRef.current) {
      URL.revokeObjectURL(cakeVideoUrlRef.current);
    }
    const url = URL.createObjectURL(file);
    cakeVideoUrlRef.current = url;
    setCakeVideoUrl(url);
    setCakeVideoName(file.name);
    await saveCakeVideo(file);
  };

  const handleClearCakeVideo = async () => {
    if (cakeVideoUrlRef.current) {
      URL.revokeObjectURL(cakeVideoUrlRef.current);
      cakeVideoUrlRef.current = null;
    }
    setCakeVideoUrl(null);
    setCakeVideoName("");
    await clearCakeVideo();
  };

  const recipient = data.recipientName.trim() || "Moon";
  const theme = MOON_THEMES[data.themeId] ?? MOON_THEMES["rose-gold"];
  const bgCanvas = data.customBgColor || theme.bgCanvas;
  const iconAccent = data.customIconColor || theme.accent;
  const iconSoft = data.customIconColor || theme.iconSoft;

  return (
    <div
      className="min-h-screen relative overflow-x-hidden transition-colors duration-300"
      style={{ backgroundColor: bgCanvas, color: theme.textMain }}
    >
      {/* Luminous ambient background glows */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-0 transition-opacity duration-300"
        style={{
          background: `radial-gradient(circle at 12% 14%, ${theme.ambientOne} 0%, transparent 36%), radial-gradient(circle at 88% 48%, ${theme.ambientTwo} 0%, transparent 38%), radial-gradient(circle at 48% 92%, ${theme.ambientOne}55 0%, transparent 34%)`,
        }}
      />

      {/* Floating Gangaw Flowers Layer */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-20 overflow-hidden"
      >
        {blossoms.map((b) => (
          <div
            key={b.id}
            className="floating-heart absolute -bottom-10 opacity-90 select-none"
            style={{
              left: `${b.leftPct}%`,
              width: `${b.sizePx}px`,
              height: `${b.sizePx}px`,
              animationDuration: `${b.durationSec}s`,
            }}
          >
            <MiniGangawFlower
              accentColor={iconAccent}
              goldColor={theme.goldAccent}
              leafColor={theme.isDark ? "#76B67D" : "#5B8E62"}
              className="w-full h-full drop-shadow-xs"
              style={{ transform: `rotate(${b.rotationDeg}deg)` }}
            />
          </div>
        ))}
      </div>

      {/* Birthday Celebration Effects */}
      <AnimatePresence>
        {celebrationActive && (
          <motion.div
            key="birthday-celebration"
            aria-hidden="true"
            className="fixed inset-0 z-[60] pointer-events-none overflow-hidden"
          >
            {/* Golden Confetti Rain */}
            {Array.from({ length: 64 }, (_, i) => {
              const colors = ["#FFD700", "#FFF1B8", "#F5CBA7", "#FFFFFF", "#E8B4CB"];
              return (
                <motion.span
                  key={`confetti-${i}`}
                  className="absolute top-0 rounded-sm"
                  initial={{ y: "-10vh", opacity: 0, rotate: 0 }}
                  animate={{
                    y: "110vh",
                    x: ((i * 17) % 120) - 60,
                    opacity: [0, 1, 1, 0],
                    rotate: 720 + (i % 4) * 180,
                  }}
                  transition={{
                    duration: 3.8 + (i % 9) * 0.18,
                    delay: (i % 16) * 0.055,
                    ease: "linear",
                  }}
                  style={{
                    left: `${(i * 37) % 100}%`,
                    width: `${5 + (i % 4) * 2}px`,
                    height: `${9 + (i % 5) * 3}px`,
                    backgroundColor: colors[i % colors.length],
                    boxShadow: "0 0 9px rgba(255,215,0,0.45)",
                  }}
                />
              );
            })}

            {/* Golden Fireworks Bursts */}
            {Array.from({ length: 3 }, (_, burst) => (
              <div
                key={`firework-${burst}`}
                className="absolute"
                style={{
                  left: `${24 + burst * 26}%`,
                  top: `${22 + (burst % 2) * 18}%`,
                }}
              >
                {Array.from({ length: 18 }, (_, p) => {
                  const angle = (p * 20 * Math.PI) / 180;
                  const distance = 65 + (p % 3) * 17;
                  return (
                    <motion.span
                      key={`spark-${burst}-${p}`}
                      className="absolute w-2 h-2 rounded-full"
                      initial={{ x: 0, y: 0, opacity: 0, scale: 0 }}
                      animate={{
                        x: Math.cos(angle) * distance,
                        y: Math.sin(angle) * distance,
                        opacity: [0, 1, 0],
                        scale: [0.2, 1.2, 0],
                      }}
                      transition={{
                        duration: 1.4,
                        delay: burst * 0.28,
                        ease: "easeOut",
                      }}
                      style={{
                        backgroundColor: p % 3 === 0 ? "#FFFFFF" : "#FFD700",
                        boxShadow: "0 0 12px #FFD700",
                      }}
                    />
                  );
                })}
              </div>
            ))}

            {/* Floating Romantic Hearts */}
            {Array.from({ length: 300 }, (_, i) => (
              <motion.span
                key={`heart-${i}`}
                className="absolute text-2xl sm:text-3xl drop-shadow-lg"
                initial={{ y: 30, opacity: 0, scale: 0.5 }}
                animate={{
                  y: -190 - (i % 4) * 35,
                  x: (i % 2 === 0 ? 1 : -1) * (25 + (i % 5) * 12),
                  opacity: [0, 1, 0],
                  scale: [0.5, 1.15, 0.8],
                }}
                transition={{
                  duration: 3.2 + (i % 4) * 0.3,
                  delay: i * 0.12,
                  ease: "easeOut",
                }}
                style={{ left: `${8 + (i * 23) % 84}%`, bottom: "8%" }}
              >
                {i % 3 === 0 ? "💖" : i % 3 === 1 ? "♡" : "✨"}
              </motion.span>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence mode="wait">
        {!hasEntered ? (
          <WelcomeEntrance
            key="welcome-entrance"
            recipientName={recipient}
            theme={theme}
            iconAccent={iconAccent}
            onEnter={handleEnterBirthdayPage}
          />
        ) : (
          <motion.div
            key="birthday-webpage"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* 3-Zone Top Bar */}
            <header
        className="sticky top-0 z-30 backdrop-blur-md border-b transition-colors duration-300"
        style={{
          backgroundColor: theme.headerBg,
          borderColor: theme.cardBorder,
        }}
      >
        <div className="max-w-6xl mx-auto px-6 h-[74px] flex items-center justify-between gap-8">
          <a
            href="#home"
            className="font-serif-editorial italic text-xl whitespace-nowrap shrink-0 inline-flex items-center gap-2"
            style={{ color: iconAccent }}
          >
            <Cake className="w-4 h-4" />
            <span>for {recipient}</span>
          </a>

          <nav
            className="hidden md:flex items-center gap-6 text-sm font-medium"
            style={{ color: theme.textMuted }}
          >
            <a
              href="#letter"
              className="hover:opacity-75 transition-opacity whitespace-nowrap shrink-0"
            >
              Letter
            </a>
            <a
              href="#memories"
              className="hover:opacity-75 transition-opacity whitespace-nowrap shrink-0"
            >
              Memories
            </a>
            <a
              href="#cake"
              className="hover:opacity-75 transition-opacity whitespace-nowrap shrink-0"
            >
              Cake
            </a>
            <a
              href="#timeline"
              className="hover:opacity-75 transition-opacity whitespace-nowrap shrink-0"
            >
              Chapters
            </a>
          </nav>

          <button
            type="button"
            onClick={handleToggleMusic}
            aria-pressed={musicPlaying}
            className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold tracking-wide transition-colors whitespace-nowrap shrink-0"
            style={{
              borderColor: theme.cardBorder,
              backgroundColor: theme.cardBg,
              color: iconAccent,
            }}
          >
            {musicPlaying ? (
              <Pause className="w-3.5 h-3.5" />
            ) : (
              <Music className="w-3.5 h-3.5" />
            )}
            <span>{musicPlaying ? "Pause our song" : "Play our song"}</span>
          </button>
        </div>
      </header>

      <main className="relative z-10">
        {/* Hero Section */}
        <section
          id="home"
          className="relative min-h-[720px] flex flex-col items-center justify-center text-center px-6 lg:px-[220px] xl:px-[260px] py-20 overflow-hidden"
        >
          {/* Left-Side Illustrated Keepsake Frame for Moon's Portrait */}
          <div className="mb-10 lg:mb-0 lg:absolute lg:left-[3%] xl:left-[7%] lg:top-[20%] z-20 lg:-rotate-3 hover:rotate-0 transition-transform duration-300">
            <figure
              className="group relative w-[210px] xl:w-[236px] p-3.5 pb-4 rounded-t-[120px] rounded-b-[28px] border shadow-[0_24px_54px_rgba(142,82,96,0.18)] mx-auto"
              style={{
                backgroundColor: theme.cardBg,
                borderColor: theme.cardBorder,
              }}
            >
              {/* Top Heart Wax-Seal Crest */}
              <div
                aria-hidden="true"
                className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-7 h-7 rounded-full flex items-center justify-center shadow border-2 z-30"
                style={{
                  backgroundColor: iconAccent,
                  borderColor: theme.cardBg,
                }}
              >
                <Heart className="w-3 h-3 text-white fill-current" />
              </div>

              {/* Dashed Gilt Storybook Arch Inner Frame */}
              <div
                aria-hidden="true"
                className="absolute inset-2 rounded-t-[112px] rounded-b-[22px] border border-dashed pointer-events-none opacity-65 z-10"
                style={{ borderColor: theme.goldAccent }}
              />

              {/* Hand-Drawn Botanical Vine Accent (Left Shoulder) */}
              <svg
                aria-hidden="true"
                viewBox="0 0 64 64"
                className="absolute -top-2 -left-2.5 w-12 h-12 pointer-events-none z-20"
                fill="none"
              >
                <path
                  d="M46 12 C28 16 18 28 14 48"
                  stroke={theme.goldAccent}
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
                <path
                  d="M28 22 C20 16 14 18 16 25 C22 26 26 24 28 22 Z"
                  fill={theme.isDark ? "#76B67D" : "#5B8E62"}
                  opacity="0.85"
                />
                <path
                  d="M20 34 C11 32 8 36 12 42 C17 41 20 37 20 34 Z"
                  fill={theme.isDark ? "#76B67D" : "#5B8E62"}
                  opacity="0.85"
                />
              </svg>

              {/* Decorative Gangaw Blossom Pins */}
              <div
                aria-hidden="true"
                className="absolute top-2 -right-3 z-30 pointer-events-none rotate-12"
              >
                <MiniGangawFlower
                  accentColor={iconAccent}
                  goldColor={theme.goldAccent}
                  leafColor={theme.isDark ? "#76B67D" : "#5B8E62"}
                  className="w-8 h-8 drop-shadow-sm"
                />
              </div>
              <div
                aria-hidden="true"
                className="absolute bottom-8 -left-3 z-30 pointer-events-none -rotate-12"
              >
                <MiniGangawFlower
                  accentColor={iconAccent}
                  goldColor={theme.goldAccent}
                  leafColor={theme.isDark ? "#76B67D" : "#5B8E62"}
                  className="w-7 h-7 drop-shadow-sm"
                />
              </div>

              {data.heroPhotoDataUrl ? (
                <div
                  className="relative aspect-[4/5] w-full rounded-t-[106px] rounded-b-[18px] overflow-hidden border"
                  style={{
                    borderColor: theme.cardInnerBorder,
                    backgroundColor: theme.bgTint,
                  }}
                >
                  <img
                    src={data.heroPhotoDataUrl}
                    alt={`Birthday portrait of ${recipient}`}
                    referrerPolicy="no-referrer"
                    onClick={() =>
                      setLightboxMemory({
                        id: "hero-portrait",
                        caption: `Happy Birthday, ${recipient} 💙`,
                        imageDataUrl: data.heroPhotoDataUrl,
                      })
                    }
                    className="w-full h-full object-cover object-top cursor-pointer transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  {/* Soft Storybook Painterly Edge Vignette */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 pointer-events-none rounded-t-[106px] rounded-b-[18px]"
                    style={{
                      boxShadow: "inset 0 0 26px rgba(78, 46, 59, 0.16)",
                    }}
                  />
                  <div className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-between gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity z-20">
                    <label
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium cursor-pointer shadow border backdrop-blur-sm"
                      style={{
                        backgroundColor: theme.cardBg,
                        borderColor: theme.cardBorder,
                        color: iconAccent,
                      }}
                    >
                      <Camera className="w-3 h-3" />
                      Change
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const reader = new FileReader();
                          reader.onload = () => {
                            setData((prev) => ({
                              ...prev,
                              heroPhotoDataUrl: String(reader.result),
                              heroPhotoCleared: false,
                            }));
                          };
                          reader.readAsDataURL(file);
                          e.target.value = "";
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      aria-label="Remove birthday photo"
                      onClick={() =>
                        setData((prev) => ({
                          ...prev,
                          heroPhotoDataUrl: null,
                          heroPhotoCleared: true,
                        }))
                      }
                      className="p-1.5 rounded-full shadow border backdrop-blur-sm"
                      style={{
                        backgroundColor: theme.cardBg,
                        borderColor: theme.cardBorder,
                        color: theme.textMuted,
                      }}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ) : (
                <label
                  className="aspect-[4/5] w-full rounded-t-[106px] rounded-b-[18px] border border-dashed flex flex-col items-center justify-center gap-2 px-3 cursor-pointer transition-opacity hover:opacity-85 relative overflow-hidden"
                  style={{
                    background: `radial-gradient(circle at 50% 38%, #FFFFFF, ${theme.bgTint} 85%)`,
                    borderColor: theme.cardBorder,
                    color: iconAccent,
                  }}
                >
                  <svg viewBox="0 0 120 100" className="w-20 h-16" aria-hidden="true">
                    <circle
                      cx="60"
                      cy="48"
                      r="34"
                      fill="none"
                      stroke={theme.goldAccent}
                      strokeWidth="1.2"
                      strokeDasharray="3 3"
                    />
                    <path
                      d="M68 24c-14 2-24 14-22 29 2 14 14 24 28 22-10 7-24 6-33-4-9-10-9-26 0-36 7-8 18-12 27-11z"
                      fill={iconAccent}
                    />
                    <circle cx="78" cy="36" r="2.2" fill={theme.goldAccent} />
                  </svg>
                  <div className="text-center">
                    <p className="font-serif-editorial italic text-xs font-medium">
                      Add {recipient}&apos;s Photo
                    </p>
                    <p
                      className="text-[10px] mt-0.5"
                      style={{ color: theme.textMuted }}
                    >
                      Click to upload
                    </p>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        setData((prev) => ({
                          ...prev,
                          heroPhotoDataUrl: String(reader.result),
                          heroPhotoCleared: false,
                        }));
                      };
                      reader.readAsDataURL(file);
                      e.target.value = "";
                    }}
                  />
                </label>
              )}

              <figcaption className="relative text-center pt-3 px-1">
                <p
                  className="font-serif-editorial italic text-sm truncate"
                  style={{ color: theme.textMain }}
                >
                  My {recipient} <span style={{ color: iconAccent }}>💙</span>
                </p>
                <label
                  className="mt-1 inline-flex items-center gap-1 text-[10px] font-medium cursor-pointer transition-opacity hover:opacity-75"
                  style={{ color: iconAccent }}
                >
                  <Camera className="w-2.5 h-2.5" />
                  <span>Click to upload photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        setData((prev) => ({
                          ...prev,
                          heroPhotoDataUrl: String(reader.result),
                          heroPhotoCleared: false,
                        }));
                      };
                      reader.readAsDataURL(file);
                      e.target.value = "";
                    }}
                  />
                </label>
              </figcaption>
            </figure>
          </div>

          {/* Large Illustrated Gangaw Flower Bouquet (Right Side) */}
          <motion.div
            aria-hidden="true"
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
            className="hidden lg:flex flex-col items-center justify-center absolute right-[2%] xl:right-[6%] top-[19%] z-20 rotate-3 hover:rotate-0 transition-transform duration-300"
          >
            <GangawBouquet
              accentColor={iconAccent}
              goldColor={theme.goldAccent}
              cardBg={theme.cardBg}
              cardBorder={theme.cardBorder}
              isDark={theme.isDark}
              className="w-[228px] xl:w-[264px] h-auto drop-shadow-[0_20px_38px_rgba(142,82,96,0.16)]"
            />
          </motion.div>

          <div
            className="flex items-center gap-3 text-[11px] tracking-[0.2em] uppercase mb-5"
            style={{ color: theme.textMuted }}
          >
            <span className="w-6 h-px" style={{ backgroundColor: theme.cardBorder }} />
            <span>{data.heroKicker}</span>
            <span className="w-6 h-px" style={{ backgroundColor: theme.cardBorder }} />
          </div>

          {/* Illustrated Gangaw Flower Medallion */}
          <div
            className="w-16 h-16 rounded-full border flex items-center justify-center mb-4 shadow-sm"
            style={{
              borderColor: theme.cardBorder,
              backgroundColor: theme.cardBg,
            }}
            aria-hidden="true"
          >
            <BurmeseOrchidIcon
              variant="emblem"
              accentColor={iconAccent}
              softColor={iconSoft}
              goldColor={theme.goldAccent}
              leafColor={theme.isDark ? "#76B67D" : "#5B8E62"}
              className="w-12 h-12"
            />
          </div>

          <p
  className="font-serif-editorial text-sm sm:text-base font-semibold uppercase tracking-[0.12em] mb-5"
  style={{
    color: "#E8D5A9",
    textShadow: "0 0 12px rgba(232, 213, 169, 0.35)",
    letterSpacing: "0.12em",
  }}
>
  {data.heroEyebrow}
</p>

          <h1
            className="font-serif-editorial text-5xl sm:text-7xl lg:text-8xl font-medium leading-[0.98] tracking-tight max-w-4xl text-balance"
            style={{ color: theme.textMain }}
          >
            Deeply Love
            <br />
            <em className="font-medium" style={{ color: iconAccent }}>
              for {recipient}
            </em>
          </h1>

          <p
            className="text-sm sm:text-base leading-relaxed max-w-lg mt-7 mb-8 whitespace-pre-line"
            style={{ color: theme.textMuted }}
          >
            {data.heroCopy}
          </p>

          <a
            href="#letter"
            className="inline-flex items-center gap-3 rounded-full text-white px-6 py-3.5 text-xs font-semibold tracking-wide shadow-lg transition-all hover:-translate-y-0.5"
            style={{
              backgroundColor: iconAccent,
              boxShadow: `0 12px 30px ${iconAccent}40`,
            }}
          >
            <span>Open your birthday surprise</span>
            <span aria-hidden="true">♡</span>
          </a>

          <p
            className="font-serif-editorial italic text-sm mt-5"
            style={{ color: theme.textMuted }}
          >
            {data.heroNote}
          </p>

          {/* Theme & Color Palette Switcher */}
          <div
            className="mt-8 inline-flex flex-wrap items-center justify-center gap-2 px-4 py-2.5 rounded-2xl border backdrop-blur-sm"
            style={{
              backgroundColor: theme.cardBg,
              borderColor: theme.cardBorder,
            }}
          >
            <span
              className="inline-flex items-center gap-1.5 text-[11px] font-medium mr-1"
              style={{ color: theme.textMuted }}
            >
              <Palette className="w-3.5 h-3.5" style={{ color: iconAccent }} />
              Style:
            </span>
            {THEME_LIST.map((t) => {
              const active = data.themeId === t.id && !data.customBgColor && !data.customIconColor;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() =>
                    setData((prev) => ({
                      ...prev,
                      themeId: t.id,
                      customBgColor: null,
                      customIconColor: null,
                    }))
                  }
                  title={t.name}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-all"
                  style={{
                    borderColor: active ? t.accent : theme.cardBorder,
                    backgroundColor: active ? `${t.accent}18` : "transparent",
                    color: theme.textMain,
                  }}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0 flex items-center justify-center"
                    style={{ backgroundColor: t.bgCanvas }}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: t.accent }}
                    />
                  </span>
                  <span className="hidden sm:inline">{t.name.split(" ")[0]}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setCustomizeOpen(true)}
              className="px-2.5 py-1 text-xs font-medium underline underline-offset-4 transition-opacity hover:opacity-75"
              style={{ color: iconAccent }}
            >
              Custom
            </button>
          </div>

          {/* Mobile & Tablet Gangaw Bouquet */}
          <div className="flex lg:hidden justify-center mt-8" aria-hidden="true">
            <GangawBouquet
              accentColor={iconAccent}
              goldColor={theme.goldAccent}
              cardBg={theme.cardBg}
              cardBorder={theme.cardBorder}
              isDark={theme.isDark}
              className="w-[180px] h-auto drop-shadow-[0_14px_28px_rgba(142,82,96,0.14)]"
            />
          </div>

          <div
            className="mt-10 text-[10px] tracking-[0.22em] uppercase"
            style={{ color: theme.textMuted }}
          >
            <span>Scroll to feel the love</span>
            <span className="block text-lg mt-1" aria-hidden="true">
              
            </span>
          </div>
        </section>

        {/* Love Letter Section */}
        <section
          id="letter"
          className="py-24 px-6 transition-colors duration-300"
          style={{
            background: "linear-gradient(145deg, #1B0F16 0%, #321923 50%, #1B0F16 100%)",
          }}
        >
          <div className="max-w-xl mx-auto text-center mb-12">
            <p
              className="text-[11px] tracking-[0.25em] font-bold uppercase mb-3"
              style={{ color: "#D8B875" }}
            >
              A LETTER FROM MY HEART
            </p>
            <h2
              className="font-royal-title text-3xl sm:text-5xl font-bold mb-3"
              style={{ color: "#F0D99B" }}
            >
              For you, <em style={{ color: "#D8B875" }}>{recipient}.</em>
            </h2>
            <p className="text-sm" style={{ color: "#E8DCCB" }}>
              Some feelings are too big for a message, but I&apos;ll try.
            </p>
          </div>

          <article
            className="max-w-[680px] mx-auto p-8 sm:p-14 pt-12 sm:pt-16 rounded-[28px] border-2 shadow-2xl relative transition-colors duration-300"
            style={{ background: "linear-gradient(145deg, #FFF8EB 0%, #F5E9D5 100%)", borderColor: "#C9A96E", boxShadow: "0 20px 55px rgba(0,0,0,0.35)" }}
          >
            {/* Top Heart Wax Seal */}
            <div
              aria-hidden="true"
              className="absolute -top-6 left-1/2 -translate-x-1/2 w-12 h-12 rounded-full border flex items-center justify-center shadow-md z-10"
              style={{ backgroundColor: "#6F263B", borderColor: "#E8C77D", boxShadow: "0 8px 25px rgba(201,169,110,0.35)" }}
            >
              <Heart className="w-5 h-5" style={{ color: "#F0D99B", fill: "#F0D99B" }} />
            </div>

            {/* Double Rounded Invitation Frame */}
            <div
              aria-hidden="true"
              className="absolute inset-3 rounded-[22px] border pointer-events-none"
              style={{ borderColor: "rgba(232,199,125,0.55)" }}
            />
            <div
              aria-hidden="true"
              className="absolute inset-5 rounded-[16px] border border-dashed pointer-events-none opacity-65"
              style={{ borderColor: "rgba(232,199,125,0.35)" }}
            />

            {/* Delicate Corner Heart Flourishes & Faint Watermark */}
            <span
              aria-hidden="true"
              className="absolute top-6 left-7 text-xs opacity-60 pointer-events-none"
              style={{ color: "#D8B875" }}
            >
              ♡
            </span>
            <span
              aria-hidden="true"
              className="absolute top-6 right-7 text-xs opacity-60 pointer-events-none"
              style={{ color: "#D8B875" }}
            >
              ♡
            </span>
            <span
              aria-hidden="true"
              className="absolute bottom-6 left-7 text-xs opacity-60 pointer-events-none"
              style={{ color: "#D8B875" }}
            >
              ♡
            </span>
            <span
              aria-hidden="true"
              className="absolute bottom-6 right-7 text-xs opacity-60 pointer-events-none"
              style={{ color: "#D8B875" }}
            >
              ♡
            </span>
            <div
              aria-hidden="true"
              className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.045]"
              style={{ color: "#D8B875" }}
            >
              <Heart className="w-64 h-64 fill-current" />
            </div>
            <div className="relative">
              <div className="flex items-center justify-between gap-4 mb-8">
                <span className="w-20 hidden sm:inline-block" aria-hidden="true" />
                <div
                  className="text-center font-royal-title italic text-xs sm:text-sm tracking-wider mx-auto"
                  style={{ color: "#D8B875" }}
                >
                  ♡ <span className="px-2">A little love letter</span> ♡
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (!editingLetter) {
                      setLetterBodyDraft(data.letterParagraphs.join("\n\n"));
                      setEditingLetter(true);
                    } else {
                      setData((prev) => ({
                        ...prev,
                        letterParagraphs: letterBodyDraft.split(/\n{2,}/),
                      }));
                      setEditingLetter(false);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-opacity hover:opacity-85 whitespace-nowrap shrink-0"
                  style={{
                    borderColor: theme.cardBorder,
                    backgroundColor: theme.bgTint,
                    color: iconAccent,
                  }}
                >
                  {editingLetter ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      Save Letter
                    </>
                  ) : (
                    <>
                      <PenLine className="w-3.5 h-3.5" />
                      Write Custom
                    </>
                  )}
                </button>
              </div>

              {editingLetter ? (
                <div className="space-y-5">
                  <div
                    className="flex flex-wrap items-center gap-2 pb-3 border-b"
                    style={{ borderColor: theme.cardBorder }}
                  >
                    <span
                      className="text-[11px] font-medium mr-1"
                      style={{ color: "#38202A" }}
                    >
                      Templates:
                    </span>
                    {LETTER_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          const nextBody = preset.paragraphs.join("\n\n");
                          setLetterBodyDraft(nextBody);
                          setData((prev) => ({
                            ...prev,
                            letterSalutation: preset.salutation,
                            letterParagraphs: preset.paragraphs,
                            letterClosingLine: preset.closingLine,
                            letterSignature: preset.signature,
                          }));
                        }}
                        className="px-2.5 py-1 text-xs rounded-md border transition-opacity hover:opacity-85"
                        style={{
                          borderColor: theme.cardBorder,
                          backgroundColor: theme.bgTint,
                          color: theme.textMain,
                        }}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  <div>
                    <label
                      htmlFor="letter-salutation"
                      className="block text-[11px] uppercase tracking-wider font-semibold mb-1.5"
                      style={{ color: "#D8B875" }}
                    >
                      Greeting
                    </label>
                    <input
                      id="letter-salutation"
                      type="text"
                      value={data.letterSalutation}
                      onChange={(e) =>
                        setData((prev) => ({ ...prev, letterSalutation: e.target.value }))
                      }
                      placeholder="My dearest Moon,"
                      className="w-full px-3.5 py-2 font-serif-editorial text-lg border rounded-lg focus:outline-none"
                      style={{
                        color: iconAccent,
                        backgroundColor: theme.bgTint,
                        borderColor: theme.cardBorder,
                      }}
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="letter-body"
                        className="text-[11px] uppercase tracking-wider font-semibold"
                        style={{ color: "#D8B875" }}
                      >
                        Your Letter (blank line for new paragraph)
                      </label>
                      <span className="text-[11px]" style={{ color: "#38202A" }}>
                        {letterBodyDraft.trim() ? letterBodyDraft.trim().split(/\s+/).length : 0} words
                      </span>
                    </div>
                    <textarea
                      id="letter-body"
                      rows={8}
                      value={letterBodyDraft}
                      onChange={(e) => {
                        const val = e.target.value;
                        setLetterBodyDraft(val);
                        setData((prev) => ({
                          ...prev,
                          letterParagraphs: val.split(/\n{2,}/),
                        }));
                      }}
                      placeholder="Write your own heartfelt birthday letter here..."
                      className="w-full px-4 py-3 font-serif-editorial text-[15px] leading-[1.9] border rounded-lg focus:outline-none resize-y"
                      style={{
                        color: theme.textMain,
                        backgroundColor: theme.bgTint,
                        borderColor: theme.cardBorder,
                      }}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="letter-closing"
                        className="block text-[11px] uppercase tracking-wider font-semibold mb-1.5"
                        style={{ color: "#D8B875" }}
                      >
                        Closing Line
                      </label>
                      <input
                        id="letter-closing"
                        type="text"
                        value={data.letterClosingLine}
                        onChange={(e) =>
                          setData((prev) => ({ ...prev, letterClosingLine: e.target.value }))
                        }
                        placeholder="I love you more than words can say."
                        className="w-full px-3.5 py-2 font-serif-editorial italic text-sm border rounded-lg focus:outline-none"
                        style={{
                          color: iconAccent,
                          backgroundColor: theme.bgTint,
                          borderColor: theme.cardBorder,
                        }}
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="letter-signature"
                        className="block text-[11px] uppercase tracking-wider font-semibold mb-1.5"
                        style={{ color: "#D8B875" }}
                      >
                        Signature
                      </label>
                      <input
                        id="letter-signature"
                        type="text"
                        value={data.letterSignature}
                        onChange={(e) =>
                          setData((prev) => ({ ...prev, letterSignature: e.target.value }))
                        }
                        placeholder="Forever yours,"
                        className="w-full px-3.5 py-2 font-serif-editorial text-sm border rounded-lg focus:outline-none"
                        style={{
                          color: theme.textMain,
                          backgroundColor: theme.bgTint,
                          borderColor: theme.cardBorder,
                        }}
                      />
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setData((prev) => ({
                          ...prev,
                          letterSalutation: DEFAULT_MOON_DATA.letterSalutation,
                          letterParagraphs: DEFAULT_MOON_DATA.letterParagraphs,
                          letterClosingLine: DEFAULT_MOON_DATA.letterClosingLine,
                          letterSignature: DEFAULT_MOON_DATA.letterSignature,
                        }));
                        setLetterBodyDraft(DEFAULT_MOON_DATA.letterParagraphs.join("\n\n"));
                      }}
                      className="text-xs transition-opacity hover:opacity-75"
                      style={{ color: "#38202A" }}
                    >
                      Restore original
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingLetter(false)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-white text-xs font-semibold transition-opacity hover:opacity-90"
                      style={{ backgroundColor: iconAccent }}
                    >
                      <Check className="w-3.5 h-3.5" />
                      Done Writing
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <p
                    className="font-royal-body text-xl sm:text-2xl font-semibold mb-5"
                    style={{ color: "#D8B875" }}
                  >
                    {data.letterSalutation}
                  </p>

                  <div
                    className="space-y-5 font-royal-body text-lg sm:text-xl leading-[2] tracking-wide"
                    style={{ color: "#38202A" }}
                  >
                    {data.letterParagraphs.filter((p) => p.trim().length > 0).length > 0 ? (
                      data.letterParagraphs
                        .filter((p) => p.trim().length > 0)
                        .map((paragraph, index) => <p key={index}>{paragraph}</p>)
                    ) : (
                      <p className="italic opacity-70">
                        Click &ldquo;Write Custom&rdquo; above to write your own personal letter.
                      </p>
                    )}
                  </div>

                  <p
                    className="font-royal-body italic text-lg sm:text-xl leading-[2] mt-6"
                    style={{ color: "#D8B875" }}
                  >
                    {data.letterClosingLine}
                  </p>

                  <p
                    className="font-royal-body text-lg sm:text-xl text-right mt-8"
                    style={{ color: "#38202A" }}
                  >
                    {data.letterSignature}{" "}
                    <span className="text-xl align-middle" style={{ color: "#D8B875" }}>
                      ♡
                    </span>
                  </p>
                </>
              )}
            </div>
          </article>
        </section>

        {/* Memories Section */}
        <section id="memories" className="py-24 px-6">
          <div className="max-w-xl mx-auto text-center mb-12">
            <p
              className="text-[11px] tracking-[0.25em] font-bold uppercase mb-3"
              style={{ color: iconAccent }}
            >
              LITTLE MOMENTS, BIG LOVE
            </p>
            <h2
              className="font-serif-editorial text-4xl sm:text-5xl font-medium mb-3"
              style={{ color: theme.textMain }}
            >
              Our <em style={{ color: iconAccent }}>memories.</em>
            </h2>
            <p className="text-sm" style={{ color: theme.textMuted }}>
              Every picture holds a piece of my favorite story.
            </p>
          </div>

          <div className="max-w-[1040px] mx-auto space-y-7">
            {/* Helper renderer for any memory slot */}
            {(() => {
              const renderMemoryCard = (
                memory: MemoryEntry,
                idx: number,
                options: {
                  featured?: boolean;
                  arched?: boolean;
                  tiltClass?: string;
                  wrapperClass?: string;
                }
              ) => {
                const {
                  featured = false,
                  arched = false,
                  tiltClass = "",
                  wrapperClass = "",
                } = options;
                const chapterNum = String(idx + 1).padStart(2, "0");
                const defaultPhoto =
                  idx < 8
                    ? `${import.meta.env.BASE_URL}assets/memories/photo${idx + 1}.${idx === 5 ? "jpg" : "jpeg"}`
                    : null;
                const displayPhoto = memory.imageDataUrl || defaultPhoto;
                const photoShapeClass = featured
                  ? "rounded-t-[160px] rounded-b-[24px] h-[340px] sm:h-[400px] md:h-[432px]"
                  : arched
                    ? "rounded-t-[96px] rounded-b-[16px] h-[190px]"
                    : "rounded-[16px] h-[190px]";

                return (
                  <figure
                    key={memory.id}
                    className={`group relative flex flex-col justify-between p-3.5 pb-5 border shadow-[0_16px_42px_rgba(142,82,96,0.10)] transition-all duration-300 hover:-translate-y-1.5 hover:rotate-0 ${
                      featured ? "rounded-[32px] p-4 sm:p-5 pb-6" : "rounded-[24px]"
                    } ${tiltClass} ${wrapperClass}`}
                    style={{
                      backgroundColor: theme.cardBg,
                      borderColor: theme.cardBorder,
                    }}
                  >
                    {/* Top keepsake pin / wax crest */}
                    {featured ? (
                      <>
                        <div
                          aria-hidden="true"
                          className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full flex items-center justify-center shadow border-2 z-20"
                          style={{
                            backgroundColor: iconAccent,
                            borderColor: theme.cardBg,
                          }}
                        >
                          <Heart className="w-3.5 h-3.5 text-white fill-current" />
                        </div>
                        <div
                          aria-hidden="true"
                          className="absolute -top-3.5 -right-2.5 z-20 pointer-events-none rotate-12"
                        >
                          <MiniGangawFlower
                            accentColor={iconAccent}
                            goldColor={theme.goldAccent}
                            leafColor={theme.isDark ? "#76B67D" : "#5B8E62"}
                            className="w-8 h-8 drop-shadow-xs"
                          />
                        </div>
                      </>
                    ) : (
                      <div
                        aria-hidden="true"
                        className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-12 h-4 rounded-full border backdrop-blur-xs z-20 opacity-85 flex items-center justify-center"
                        style={{
                          backgroundColor: theme.bgTint,
                          borderColor: theme.cardBorder,
                        }}
                      >
                        <span
                          className="text-[9px] leading-none"
                          style={{ color: iconAccent }}
                        >
                          💙
                        </span>
                      </div>
                    )}

                    {/* Delicate inner gilt hairline border on featured card */}
                    {featured && (
                      <div
                        aria-hidden="true"
                        className="absolute inset-2.5 rounded-[24px] border border-dashed pointer-events-none opacity-55"
                        style={{ borderColor: theme.goldAccent }}
                      />
                    )}

                    {/* Photo Window */}
                    {displayPhoto ? (
                      <div
                        className={`relative w-full overflow-hidden border ${photoShapeClass}`}
                        style={{
                          backgroundColor: theme.bgTint,
                          borderColor: theme.cardInnerBorder,
                        }}
                      >
                        <img
                          src={displayPhoto}
                          alt={memory.caption}
                          referrerPolicy="no-referrer"
                          onClick={() => setLightboxMemory({ ...memory, imageDataUrl: displayPhoto })}
                          className="w-full h-full object-cover cursor-pointer transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                        <label
                          className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium cursor-pointer shadow border backdrop-blur-sm opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity"
                          style={{
                            backgroundColor: theme.cardBg,
                            borderColor: theme.cardBorder,
                            color: iconAccent,
                          }}
                        >
                          <Camera className="w-3 h-3" />
                          Change
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const reader = new FileReader();
                              reader.onload = () => {
                                const url = String(reader.result);
                                setData((prev) => ({
                                  ...prev,
                                  memories: prev.memories.map((m, i) =>
                                    i === idx ? { ...m, imageDataUrl: url } : m
                                  ),
                                }));
                              };
                              reader.readAsDataURL(file);
                              e.target.value = "";
                            }}
                          />
                        </label>
                      </div>
                    ) : (
                      <label
                        className={`relative block w-full overflow-hidden cursor-pointer border ${photoShapeClass}`}
                        style={{
                          backgroundColor: theme.bgTint,
                          borderColor: theme.cardInnerBorder,
                        }}
                      >
                        <MemoryIllustration
                          index={idx}
                          iconColor={iconAccent}
                          softColor={iconSoft}
                          bgTint={theme.bgTint}
                        />
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const reader = new FileReader();
                            reader.onload = () => {
                              const url = String(reader.result);
                              setData((prev) => ({
                                ...prev,
                                memories: prev.memories.map((m, i) =>
                                  i === idx ? { ...m, imageDataUrl: url } : m
                                ),
                              }));
                            };
                            reader.readAsDataURL(file);
                            e.target.value = "";
                          }}
                        />
                      </label>
                    )}

                    {/* Romantic Keepsake Caption */}
                    <figcaption className="relative text-center pt-4 px-2">
                      <span
                        className="text-[11px] tracking-[0.16em] font-semibold mr-1.5"
                        style={{ color: theme.goldAccent }}
                      >
                        {chapterNum} .
                      </span>
                      <span
                        className={`font-serif-editorial italic ${
                          featured ? "text-base sm:text-lg" : "text-sm"
                        }`}
                        style={{ color: theme.textMuted }}
                      >
                        {memory.caption}
                      </span>
                    </figcaption>
                  </figure>
                );
              };

              return (
                <>
                  {/* Upper Curated Spread: Featured Arch + 4 Keepsake Postcards */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
                    {data.memories[0] &&
                      renderMemoryCard(data.memories[0], 0, {
                        featured: true,
                        arched: true,
                        wrapperClass: "md:col-span-6",
                      })}
                    <div className="md:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {data.memories.slice(1, 5).map((mem, offset) =>
                        renderMemoryCard(mem, offset + 1, {
                          arched: offset === 1 || offset === 2,
                          tiltClass:
                            offset % 2 === 0
                              ? "md:-rotate-1.5"
                              : "md:rotate-1.5",
                        })
                      )}
                    </div>
                  </div>

                
{/* Lower 3-Card Keepsake Strip */}
{/* Lower 3-Card Keepsake Strip */}
<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 w-full">
  {data.memories.slice(5, 8).map((mem, offset) =>
    renderMemoryCard(mem, offset + 5, {
      arched: offset % 2 === 0,
      tiltClass:
        offset % 2 === 0 ? "md:rotate-1" : "md:-rotate-1",
    })
  )}
</div>

                </>
              );
            })()}
          </div>
          <div className="text-center mt-8">
            <button
              type="button"
              onClick={() => setCustomizeOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium underline underline-offset-4 transition-opacity hover:opacity-75"
              style={{ color: iconAccent }}
            >
              <PenLine className="w-3.5 h-3.5" />
              Edit captions or manage all 9 photos
            </button>
          </div>
        </section>

        {/* Birthday Cake Section */}
        <section
          id="cake"
          className="py-24 px-6 text-center transition-colors duration-300"
          style={{ backgroundColor: theme.bgTint }}
        >
          <div className="max-w-xl mx-auto mb-8">
            <p
              className="text-[11px] tracking-[0.25em] font-bold uppercase mb-3"
              style={{ color: iconAccent }}
            >
              MAKE A WISH
            </p>
            <h2
              className="font-serif-editorial text-4xl sm:text-5xl font-medium mb-3"
              style={{ color: theme.textMain }}
            >
              A cake made <em style={{ color: iconAccent }}>for you.</em>
            </h2>
            <p className="text-sm" style={{ color: theme.textMuted }}>
              Close your eyes, make a wish, then tap the button.
            </p>

            {/* Editorial Birthday Date Keepsake Header */}
            <div className="mt-6 flex flex-col items-center">
              {editingDate ? (
                <div
                  className="inline-flex flex-wrap items-center justify-center gap-2 border rounded-xl px-4 py-2.5 shadow-sm"
                  style={{
                    backgroundColor: theme.cardBg,
                    borderColor: theme.cardBorder,
                  }}
                >
                  <Calendar className="w-4 h-4" style={{ color: iconAccent }} />
                  <input
                    type="text"
                    value={data.birthdayDate}
                    onChange={(e) =>
                      setData((prev) => ({ ...prev, birthdayDate: e.target.value }))
                    }
                    placeholder="December 8, 2026"
                    aria-label="Birthday date text"
                    className="px-2.5 py-1 text-sm font-serif-editorial bg-transparent border rounded-md focus:outline-none w-44"
                    style={{
                      color: theme.textMain,
                      borderColor: theme.cardBorder,
                    }}
                  />
                  <input
                    type="date"
                    aria-label="Pick calendar date"
                    onChange={(e) => {
                      if (!e.target.value) return;
                      const [y, m, d] = e.target.value.split("-").map(Number);
                      const formatted = new Date(y, m - 1, d).toLocaleDateString("en-US", {
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      });
                      setData((prev) => ({ ...prev, birthdayDate: formatted }));
                    }}
                    className="text-xs bg-transparent border rounded-md px-2 py-1 focus:outline-none"
                    style={{
                      color: theme.textMuted,
                      borderColor: theme.cardBorder,
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setEditingDate(false)}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-white text-xs font-semibold transition-colors"
                    style={{ backgroundColor: iconAccent }}
                  >
                    <Check className="w-3 h-3" />
                    Save
                  </button>
                </div>
              ) : (
                <div className="inline-flex items-center gap-3" style={{ color: iconAccent }}>
                  <span className="w-8 h-px" style={{ backgroundColor: theme.cardBorder }} aria-hidden="true" />
                  <span className="font-serif-editorial italic text-base sm:text-lg tracking-wide">
                    {data.birthdayDate || "December 8, 2026"}
                  </span>
                  <span className="w-8 h-px" style={{ backgroundColor: theme.cardBorder }} aria-hidden="true" />
                  <button
                    type="button"
                    onClick={() => setEditingDate(true)}
                    className="ml-1 inline-flex items-center gap-1 text-[11px] font-medium underline underline-offset-4 transition-opacity hover:opacity-75"
                    style={{ color: theme.textMuted }}
                  >
                    <PenLine className="w-3 h-3" />
                    Edit date
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Romantic Stage: Centered Cake Before Blowing, Cake + Video Reveal After Blowing */}
          <div
            className={
              candlesBlown
                ? "max-w-[1060px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center"
                : "max-w-xl mx-auto flex flex-col items-center"
            }
          >
            <div
              className={
                candlesBlown
                  ? "lg:col-span-6 flex flex-col items-center"
                  : "w-full flex flex-col items-center"
              }
            >
              {/* Upgraded Artisan Birthday Cake + Heart-Shaped Invitation Overlay */}
              <div className="h-[445px] w-full flex items-end justify-center relative mb-6 pb-2">
            <div
              aria-hidden="true"
              className="absolute w-[280px] h-[190px] rounded-full blur-[55px] opacity-65"
              style={{ backgroundColor: iconSoft }}
            />

            {/* Animated Heart-Shaped Invitation Card Floating Over Cake */}
            <AnimatePresence>
              {candlesBlown && (
                <motion.div
                  key="cake-age-animation"
                  initial={{ opacity: 0, y: 42, scale: 0.55 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 18, scale: 0.8 }}
                  transition={{ type: "spring", stiffness: 220, damping: 16 }}
                  className="absolute -top-2 left-1/2 -translate-x-1/2 z-40 pointer-events-none flex flex-col items-center"
                >
                  {/* Bursting Golden Sparkles & Mini Gangaw Flowers Around Heart Card */}
                 {[
  { x: -138, y: 46, delay: 0.04, char: "💙", color: "#60A5FA" },
  { x: 138, y: 44, delay: 0.09, char: "💙", color: "#60A5FA" },
  { x: -116, y: -4, delay: 0.14, char: "💙", color: "#93C5FD" },
  { x: 118, y: -6, delay: 0.18, char: "💙", color: "#93C5FD" },
                  ].map((sp, i) => (
                    <motion.span
                      key={i}
                      aria-hidden="true"
                      initial={{ opacity: 0, x: 0, y: 36, scale: 0.3 }}
                      animate={{
                        opacity: [0, 1, 0.9, 1],
                        x: sp.x,
                        y: [sp.y + 8, sp.y - 4, sp.y + 2],
                        scale: [0.4, 1.18, 0.95, 1.1],
                      }}
                      transition={{
                        delay: sp.delay,
                        duration: 2.6,
                        repeat: Infinity,
                        repeatType: "reverse",
                        ease: "easeInOut",
                      }}
                      className="absolute top-6 text-base select-none"
                      style={{ color: sp.color }}
                    >
                     <span
  className="text-xl"
  style={{
    color: "#60A5FA",
    filter: "drop-shadow(0 0 6px rgba(96,165,250,0.65))",
  }}
>
  💙
</span>
                    </motion.span>
                  ))}

                  {/* Heart-Shaped Invitation Card Over Cake */}
                  <motion.div
                    animate={{ y: [0, -7, 0] }}
                    transition={{
                      duration: 2.8,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="relative w-[294px] sm:w-[324px] h-[244px] sm:h-[268px] flex items-center justify-center"
                    style={{
                      filter: `drop-shadow(0 18px 34px ${iconAccent}38) drop-shadow(0 0 18px rgba(255,255,255,0.55))`,
                    }}
                  >
                    <svg
                      viewBox="0 0 320 265"
                      className="w-full h-full overflow-visible"
                      aria-hidden="true"
                    >
                      {/* Outer Sculpted Heart Invitation Base */}
                      <path
                        d="M 160 48 C 138 10, 56 8, 28 58 C 4 102, 26 168, 160 248 C 294 168, 316 102, 292 58 C 264 8, 182 10, 160 48 Z"
                        fill={
                          theme.isDark
                            ? "rgba(33, 28, 48, 0.95)"
                            : "rgba(255, 253, 254, 0.96)"
                        }
                        stroke={theme.cardBorder}
                        strokeWidth="2"
                      />
                      {/* Inner Gilded Hairline Heart Frame */}
                      <path
                        d="M 160 48 C 138 10, 56 8, 28 58 C 4 102, 26 168, 160 248 C 294 168, 316 102, 292 58 C 264 8, 182 10, 160 48 Z"
                        transform="translate(160, 132) scale(0.91) translate(-160, -132)"
                        fill="none"
                        stroke={theme.goldAccent}
                        strokeOpacity="0.72"
                        strokeWidth="1.2"
                        strokeDasharray="3 3"
                      />
                    </svg>

                    {/* Centered Invitation Content Inside Heart */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center pt-1 pb-6 px-6 text-center">
                      <p
                        className="font-serif-editorial text-5xl font-bold tracking-tight leading-none"
                        style={{ color: iconAccent }}
                      >
                        {data.birthdayAge || "35"}
                      </p>
                      <p
                        className="font-serif-editorial italic text-[14px] sm:text-[16px] font-medium mt-2 whitespace-nowrap inline-flex items-center justify-center gap-1.5"
                        style={{ color: theme.textMain }}
                      >
                        <Heart
                          className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current shrink-0"
                          style={{ color: theme.isDark ? "#60A5FA" : "#1E3A8A" }}
                          aria-hidden="true"
                        />
                        <span>Happy Birthday My {recipient}</span>
                        <span
                          style={{ color: theme.isDark ? "#60A5FA" : "#1E3A8A" }}
                          aria-hidden="true"
                        >
                          💙
                        </span>
                      </p>
                      <span
                        aria-hidden="true"
                        className="text-xs mt-2"
                        style={{ color: theme.goldAccent }}
                      >
                        💙
                      </span>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="relative w-[240px] h-[208px] z-10">
              {/* Elegant Tiered Taper Candles & Sculpted White Flames */}
              <div className="absolute z-30 bottom-[164px] left-1/2 -translate-x-1/2 flex items-end gap-[22px]">
                {[
                  { height: 42, delay: "0s" },
                  { height: 54, delay: "0.35s" },
                  { height: 42, delay: "0.7s" },
                ].map((cfg, candleIdx) => (
                  <div
                    key={candleIdx}
                    className="relative flex flex-col items-center"
                  >
                    {/* Flame or Smoke Wisp */}
                    <div className="relative h-[34px] w-[26px] flex items-end justify-center mb-[1px]">
                      {!candlesBlown ? (
                        <>
                          {/* Soft Radiant White Aura */}
                          <span
                            aria-hidden="true"
                            className="flame-aura absolute bottom-[4px] w-[30px] h-[34px] rounded-full blur-[10px]"
                            style={{
                              background:
                                "radial-gradient(circle, rgba(255,255,255,0.98) 0%, rgba(255,255,255,0.45) 55%, transparent 100%)",
                              animationDelay: cfg.delay,
                            }}
                          />
                          {/* Graceful Sculpted White Teardrop Flame SVG */}
                          <svg
                            viewBox="0 0 28 38"
                            className="candle-flame relative z-10 w-[20px] h-[28px] overflow-visible"
                            style={{
                              animationDelay: cfg.delay,
                              filter:
                                "drop-shadow(0 0 8px rgba(255,255,255,0.98)) drop-shadow(0 0 18px rgba(255,255,255,0.78))",
                            }}
                            aria-hidden="true"
                          >
                            <defs>
                              <radialGradient
                                id={`whiteFlameOuter-${candleIdx}`}
                                cx="50%"
                                cy="65%"
                                r="55%"
                              >
                                <stop offset="0%" stopColor="#FFFFFF" />
                                <stop offset="72%" stopColor="#FFFFFF" />
                                <stop offset="100%" stopColor="#E6EEFF" stopOpacity="0.92" />
                              </radialGradient>
                            </defs>
                            {/* Outer Teardrop */}
                            <path
                              d="M14 2 C17 11 23 18 22.5 26.5 C22 32 18.5 35.5 14 35.5 C9.5 35.5 6 32 5.5 26.5 C5 18 11 11 14 2 Z"
                              fill={`url(#whiteFlameOuter-${candleIdx})`}
                              stroke="rgba(216, 224, 238, 0.55)"
                              strokeWidth="0.6"
                            />
                            {/* Inner Luminous Heart */}
                            <path
                              d="M14 11 C16 17 19 21 18.5 26.5 C18.2 30 16.4 32 14 32 C11.6 32 9.8 30 9.5 26.5 C9 21 12 17 14 11 Z"
                              fill="#FFFFFF"
                            />
                            {/* Subtle Blue-Pearl Wick Base Kiss */}
                            <ellipse
                              cx="14"
                              cy="32"
                              rx="2.4"
                              ry="1.6"
                              fill="#DBEAFE"
                              fillOpacity="0.65"
                            />
                          </svg>
                        </>
                      ) : (
                        <motion.svg
                          initial={{ opacity: 0.7, y: 4 }}
                          animate={{ opacity: 0, y: -14 }}
                          transition={{ duration: 1.8, ease: "easeOut" }}
                          viewBox="0 0 20 28"
                          className="w-[14px] h-[22px]"
                          aria-hidden="true"
                        >
                          <path
                            d="M10 26 C7 20 13 15 9 9 C7 6 9 3 11 1"
                            fill="none"
                            stroke={theme.textMuted}
                            strokeWidth="1.6"
                            strokeLinecap="round"
                            strokeOpacity="0.5"
                          />
                        </motion.svg>
                      )}
                    </div>

                    {/* Delicate Wick */}
                    <span
                      aria-hidden="true"
                      className="w-[1.5px] h-[5px] rounded-full -mb-[1px] z-10"
                      style={{ backgroundColor: theme.textMuted }}
                    />

                    {/* Sculpted Pearl-Ivory Taper Candle Body with Wax Drip & Gold Ribbon */}
                    <div
                      className="w-[11px] rounded-t-md rounded-b-[3px] relative overflow-hidden shadow-xs"
                      style={{
                        height: `${cfg.height}px`,
                        background:
                          "linear-gradient(90deg, #EFE5EA 0%, #FFFFFF 45%, #F7EFF3 80%, #E7D8DF 100%)",
                        boxShadow: !candlesBlown
                          ? `inset 0 10px 10px rgba(255,255,255,0.95), 0 0 10px rgba(255,255,255,0.45)`
                          : undefined,
                      }}
                    >
                      {/* Delicate Gold Spiral Accent */}
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 opacity-65"
                        style={{
                          background: `repeating-linear-gradient(142deg, transparent 0 7px, ${theme.goldAccent}80 7px 9px)`,
                        }}
                      />
                      {/* Soft Melted Wax Rim at Top */}
                      <span
                        aria-hidden="true"
                        className="absolute top-0 inset-x-0 h-[4px] rounded-b-full bg-white/95"
                      />
                    </div>

                    {/* Tiny Gold Candle Cup Holder */}
                    <div
                      aria-hidden="true"
                      className="w-[15px] h-[4px] rounded-b-full -mt-[1px]"
                      style={{
                        background: `linear-gradient(90deg, ${theme.goldAccent}, #FFF3D1 50%, ${theme.goldAccent})`,
                      }}
                    />
                  </div>
                ))}
              </div>

              {/* Top Tier + Scalloped Icing + Pearl Dots */}
              <div
                className="absolute left-1/2 -translate-x-1/2 w-[144px] h-[44px] bottom-[122px] rounded-t-2xl rounded-b-xl overflow-hidden"
                style={{
                  background: theme.cakeTop,
                  boxShadow: `inset 0 -6px 0 ${iconSoft}55`,
                }}
              >
                <div
                  className="h-3.5 w-full flex justify-around"
                  style={{ backgroundColor: theme.cakeIcing }}
                >
                  {[0, 1, 2, 3, 4].map((d) => (
                    <span
                      key={d}
                      className="w-5 h-3.5 rounded-b-full translate-y-1.5"
                      style={{ backgroundColor: theme.cakeIcing }}
                    />
                  ))}
                </div>
                <div className="flex justify-center gap-4 mt-2.5">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: theme.goldAccent }} />
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: iconAccent }} />
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: theme.goldAccent }} />
                </div>
              </div>

              {/* Middle Tier + Icing Drips */}
              <div
                className="absolute left-1/2 -translate-x-1/2 w-[182px] h-[52px] bottom-[78px] rounded-xl overflow-hidden"
                style={{
                  background: theme.cakeMid,
                  boxShadow: `inset 0 -7px 0 ${iconAccent}45`,
                }}
              >
                <div
                  className="h-3.5 w-full flex justify-around"
                  style={{ backgroundColor: theme.cakeIcing }}
                >
                  {[0, 1, 2, 3, 4, 5].map((d) => (
                    <span
                      key={d}
                      className="w-5 h-3.5 rounded-b-full translate-y-1.5"
                      style={{ backgroundColor: theme.cakeIcing }}
                    />
                  ))}
                </div>
                <div className="flex justify-center gap-5 mt-3">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: iconAccent }} />
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: theme.goldAccent }} />
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: iconAccent }} />
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: theme.goldAccent }} />
                </div>
              </div>

              {/* Bottom Tier + Icing Drips */}
              <div
                className="absolute left-1/2 -translate-x-1/2 w-[218px] h-[60px] bottom-[24px] rounded-xl overflow-hidden"
                style={{
                  background: theme.cakeBase,
                  boxShadow: `inset 0 -8px 0 ${iconAccent}55`,
                }}
              >
                <div
                  className="h-3.5 w-full flex justify-around"
                  style={{ backgroundColor: theme.cakeIcing }}
                >
                  {[0, 1, 2, 3, 4, 5, 6].map((d) => (
                    <span
                      key={d}
                      className="w-5 h-3.5 rounded-b-full translate-y-1.5"
                      style={{ backgroundColor: theme.cakeIcing }}
                    />
                  ))}
                </div>
                <div className="flex justify-center gap-6 mt-3.5">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: theme.cakeIcing }} />
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: theme.goldAccent }} />
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: theme.cakeIcing }} />
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: theme.goldAccent }} />
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: theme.cakeIcing }} />
                </div>
              </div>

              {/* Porcelain Cake Stand Plate */}
              <div
                className="absolute left-1/2 -translate-x-1/2 bottom-[10px] w-[248px] h-[16px] rounded-full shadow-sm"
                style={{ backgroundColor: theme.cardBorder }}
              />
              <div
                className="absolute left-1/2 -translate-x-1/2 bottom-0 w-[86px] h-[12px] rounded-b-lg"
                style={{ backgroundColor: iconSoft }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleBlowCandles}
            className="inline-flex items-center gap-2.5 rounded-full text-white px-6 py-3.5 text-xs font-semibold tracking-wide shadow-lg transition-all hover:-translate-y-0.5"
            style={{
              backgroundColor: iconAccent,
              boxShadow: `0 12px 30px ${iconAccent}40`,
            }}
          >
            {candlesBlown ? (
              <>
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Relight candles</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>Blow the candles</span>
              </>
            )}
          </button>

          <AnimatePresence>
            {candlesBlown && (
              <motion.p
                key="wish-made-message"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.45, delay: 0.12 }}
                aria-live="polite"
                className="font-serif-editorial italic text-lg mt-5 min-h-[28px]"
                style={{ color: iconAccent }}
              >
                Wish made! May all your dreams come true, {recipient}. ♡
              </motion.p>
            )}
          </AnimatePresence>
            </div>

            {/* Right Column: Romantic Video Keepsake Card (Reveals After Candles Are Blown) */}
            <AnimatePresence>
              {candlesBlown && (
                <motion.div
                  key="cake-video-reveal"
                  initial={{ opacity: 0, y: 24, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 16, scale: 0.96 }}
                 transition={{
  duration: 5,
  delay: 0.2,
  ease: "easeInOut",
}}
                  className="lg:col-span-6 flex flex-col items-center"
                >
                  <div
                    className="relative w-full max-w-[440px] rounded-[32px] border p-5 pt-10 pb-6 sm:p-6 sm:pt-11 sm:pb-7 shadow-[0_24px_60px_rgba(142,82,96,0.14)] text-center transition-colors duration-300"
                    style={{
                      backgroundColor: theme.cardBg,
                      borderColor: theme.cardBorder,
                    }}
                  >
                {/* Top Heart Wax-Seal Crest */}
                <div
                  aria-hidden="true"
                  className="absolute -top-5 left-1/2 -translate-x-1/2 w-10 h-10 rounded-full border flex items-center justify-center shadow-md z-20"
                  style={{
                    backgroundColor: iconAccent,
                    borderColor: theme.cardBg,
                    boxShadow: `0 6px 18px ${iconAccent}45`,
                  }}
                >
                  <Heart className="w-4 h-4 text-white fill-current" />
                </div>

                {/* Double Invitation Inner Borders */}
                <div
                  aria-hidden="true"
                  className="absolute inset-2.5 rounded-[24px] border pointer-events-none"
                  style={{ borderColor: theme.cardInnerBorder }}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-4 rounded-[18px] border border-dashed pointer-events-none opacity-60"
                  style={{ borderColor: theme.goldAccent }}
                />

                {/* Flanking Gangaw Blossom Pins */}
                <div
                  aria-hidden="true"
                  className="absolute -top-3.5 -right-2.5 z-20 pointer-events-none rotate-12"
                >
                  <MiniGangawFlower
                    accentColor={iconAccent}
                    goldColor={theme.goldAccent}
                    leafColor={theme.isDark ? "#76B67D" : "#5B8E62"}
                    className="w-8 h-8 drop-shadow-sm"
                  />
                </div>
                <div
                  aria-hidden="true"
                  className="absolute -bottom-3 -left-2.5 z-20 pointer-events-none -rotate-12"
                >
                  <MiniGangawFlower
                    accentColor={iconAccent}
                    goldColor={theme.goldAccent}
                    leafColor={theme.isDark ? "#76B67D" : "#5B8E62"}
                    className="w-7 h-7 drop-shadow-sm"
                  />
                </div>

                {/* Faint Heart Watermark */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.04]"
                  style={{ color: iconAccent }}
                >
                  <Heart className="w-44 h-44 fill-current" />
                </div>

                <div className="relative z-10">
                  <div className="flex items-center justify-center gap-2 mb-1.5">
                    <span className="w-4 h-px" style={{ backgroundColor: theme.goldAccent }} />
                    <p
                      className="text-[10px] tracking-[0.24em] font-bold uppercase"
                      style={{ color: iconAccent }}
                    >
                      A Video Memory
                    </p>
                    <span className="w-4 h-px" style={{ backgroundColor: theme.goldAccent }} />
                  </div>
                  <h3
                    className="font-serif-editorial text-xl sm:text-2xl font-medium mb-4"
                    style={{ color: theme.textMain }}
                  >
                    Our favorite <em style={{ color: iconAccent }}>moment</em>
                  </h3>

                  {/* Romantic Cinema Video Window */}
                 
 
{displayCakeVideoUrl ? (
  <motion.div
    initial={{
      opacity: 0,
      y: 0,
      scale: 0.96,
      filter: "blur(12px)",
    }}
    animate={{
      opacity: 1,
      y: 0,
      scale: 1,
      filter: "blur(0px)",
    }}
    transition={{
      opacity: {
        duration: 5,
        delay: 0.5,
        ease: "easeInOut",
      },
      scale: {
        duration: 5,
        delay: 0.5,
        ease: "easeOut",
      },
      filter: {
        duration: 5,
        delay: 0.5,
        ease: "easeInOut",
      },
    }}
    className="relative aspect-[4/3] w-full rounded-[20px] overflow-hidden border shadow-inner bg-black/90"
    style={{ borderColor: theme.cardBorder }}
  >
    <motion.video
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{
        duration: 0.1,
        delay: 5.5,
      }}
      src={displayCakeVideoUrl}
      controls
      playsInline
      className="w-full h-full object-contain"
    />
  </motion.div>
) : (
                    <label
                      className="group aspect-[4/3] w-full rounded-[20px] border border-dashed flex flex-col items-center justify-center gap-3 px-5 cursor-pointer transition-all hover:opacity-90 relative overflow-hidden"
                      style={{
                        background: `radial-gradient(circle at 50% 35%, ${theme.cardBg}, ${theme.bgTint} 85%)`,
                        borderColor: theme.cardBorder,
                      }}
                    >
                      <svg viewBox="0 0 120 92" className="w-24 h-20" aria-hidden="true">
                        <rect
                          x="16"
                          y="16"
                          width="88"
                          height="60"
                          rx="12"
                          fill="none"
                          stroke={theme.goldAccent}
                          strokeWidth="1.4"
                          strokeDasharray="3 3"
                        />
                        <circle cx="60" cy="46" r="19" fill={iconAccent} fillOpacity="0.14" stroke={iconAccent} strokeWidth="1.5" />
                        <path d="M55 38 L70 46 L55 54 Z" fill={iconAccent} />
                        <circle cx="28" cy="28" r="2.5" fill={theme.goldAccent} />
                        <circle cx="92" cy="64" r="2.5" fill={theme.goldAccent} />
                      </svg>
                      <div>
                        <p
                          className="font-serif-editorial italic text-base font-medium"
                          style={{ color: theme.textMain }}
                        >
                          Add a Memorable Video
                        </p>
                        <p
                          className="text-[11px] mt-1"
                          style={{ color: theme.textMuted }}
                        >
                          Upload MP4, MOV, or WebM to watch beside the cake
                        </p>
                      </div>
                      <span
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-white text-xs font-semibold shadow-sm transition-transform group-hover:-translate-y-0.5"
                        style={{ backgroundColor: iconAccent }}
                      >
                        <Video className="w-3.5 h-3.5" />
                        Choose Video File
                      </span>
                      <input
                        type="file"
                        accept="video/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            void handleUploadCakeVideo(file);
                          }
                          e.target.value = "";
                        }}
                      />
                    </label>
                  )}

                  {/* Caption & Video Controls */}
                  <div className="mt-4 pt-3 border-t" style={{ borderColor: theme.cardInnerBorder }}>
                    {editingVideoCaption ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={data.cakeVideoCaption}
                          onChange={(e) =>
                            setData((prev) => ({
                              ...prev,
                              cakeVideoCaption: e.target.value,
                            }))
                          }
                          placeholder="Write a sweet caption for this video..."
                          className="flex-1 px-3 py-1.5 text-xs font-serif-editorial italic bg-transparent border rounded-lg focus:outline-none"
                          style={{
                            color: theme.textMain,
                            borderColor: theme.cardBorder,
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => setEditingVideoCaption(false)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-white text-[11px] font-semibold shrink-0"
                          style={{ backgroundColor: iconAccent }}
                        >
                          <Check className="w-3 h-3" />
                          Save
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center gap-2">
                        <p
                          className="font-serif-editorial italic text-sm"
                          style={{ color: theme.textMuted }}
                        >
                          {data.cakeVideoCaption || "A moment worth replaying forever 💙"}
                        </p>
                        <button
                          type="button"
                          onClick={() => setEditingVideoCaption(true)}
                          aria-label="Edit video caption"
                          className="p-1 rounded-full transition-opacity hover:opacity-70"
                          style={{ color: iconAccent }}
                        >
                          <PenLine className="w-3 h-3" />
                        </button>
                      </div>
                    )}

                    {cakeVideoUrl && (
                      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                        {cakeVideoName && (
                          <span
                            className="inline-flex items-center gap-1 text-[11px] max-w-[170px] truncate"
                            style={{ color: theme.textMuted }}
                          >
                            <Film className="w-3 h-3 shrink-0" style={{ color: iconAccent }} />
                            {cakeVideoName}
                          </span>
                        )}
                        <label
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-full border text-[11px] font-medium cursor-pointer transition-opacity hover:opacity-80"
                          style={{
                            borderColor: theme.cardBorder,
                            backgroundColor: theme.bgTint,
                            color: iconAccent,
                          }}
                        >
                          <Video className="w-3 h-3" />
                          Change Video
                          <input
                            type="file"
                            accept="video/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                void handleUploadCakeVideo(file);
                              }
                              e.target.value = "";
                            }}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => void handleClearCakeVideo()}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-medium transition-opacity hover:opacity-80"
                          style={{
                            borderColor: theme.cardBorder,
                            backgroundColor: theme.bgTint,
                            color: theme.textMuted,
                          }}
                        >
                          <X className="w-3 h-3" />
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Heart-Themed Invitation Card when candles are blown (Card Title + Wish Message) */}
          <AnimatePresence>
            {candlesBlown && (
              <motion.div
                key="celebrating-day-reveal"
                initial={{ opacity: 0, y: 24, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 14, scale: 0.97 }}
                transition={{ duration: 0.55, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="max-w-md mx-auto mt-10 rounded-[30px] border p-7 pt-10 sm:p-9 sm:pt-11 shadow-[0_22px_56px_rgba(142,82,96,0.13)] relative transition-colors duration-300"
                style={{
                  backgroundColor: theme.cardBg,
                  borderColor: theme.cardBorder,
                }}
              >
              {/* Top Heart Wax Seal Crest */}
              <div
                aria-hidden="true"
                className="absolute -top-5 left-1/2 -translate-x-1/2 w-10 h-10 rounded-full border flex items-center justify-center shadow-md z-10"
                style={{
                  backgroundColor: iconAccent,
                  borderColor: theme.cardBg,
                  boxShadow: `0 6px 18px ${iconAccent}45`,
                }}
              >
                <Heart className="w-4 h-4 text-white fill-current" />
              </div>

              <div
                aria-hidden="true"
                className="absolute inset-2.5 rounded-[22px] border pointer-events-none"
                style={{ borderColor: theme.cardInnerBorder }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-4 rounded-[16px] border border-dashed pointer-events-none opacity-65"
                style={{ borderColor: theme.goldAccent }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.045]"
                style={{ color: iconAccent }}
              >
                <Heart className="w-40 h-40 fill-current" />
              </div>
              <div className="relative">
                <div className="flex items-center justify-end mb-2">
                  <button
                    type="button"
                    onClick={() => setEditingCelebration((prev) => !prev)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-medium transition-colors"
                    style={{
                      borderColor: theme.cardBorder,
                      backgroundColor: theme.bgTint,
                      color: iconAccent,
                    }}
                  >
                    {editingCelebration ? (
                      <>
                        <Check className="w-3 h-3" />
                        Save
                      </>
                    ) : (
                      <>
                        <PenLine className="w-3 h-3" />
                        Customize
                      </>
                    )}
                  </button>
                </div>

                {editingCelebration ? (
                  <div className="space-y-3 text-left">
                    <div>
                      <label
                        htmlFor="celebration-heading"
                        className="block text-[10px] uppercase tracking-widest font-bold mb-1"
                        style={{ color: iconAccent }}
                      >
                        Card Title
                      </label>
                      <input
                        id="celebration-heading"
                        type="text"
                        value={data.celebrationHeading}
                        onChange={(e) =>
                          setData((prev) => ({
                            ...prev,
                            celebrationHeading: e.target.value,
                          }))
                        }
                        placeholder="CELEBRATING YOUR DAY"
                        className="w-full px-3 py-1.5 text-xs tracking-wider uppercase bg-transparent border rounded-lg focus:outline-none"
                        style={{
                          color: theme.textMain,
                          borderColor: theme.cardBorder,
                        }}
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="celebration-message"
                        className="block text-[10px] uppercase tracking-widest font-bold mb-1"
                        style={{ color: iconAccent }}
                      >
                        Wish Message
                      </label>
                      <textarea
                        id="celebration-message"
                        rows={3}
                        value={data.celebrationMessage}
                        onChange={(e) =>
                          setData((prev) => ({
                            ...prev,
                            celebrationMessage: e.target.value,
                          }))
                        }
                        placeholder="Write your custom wish message..."
                        className="w-full px-3 py-2 font-serif-editorial italic text-sm bg-transparent border rounded-lg focus:outline-none"
                        style={{
                          color: theme.textMain,
                          borderColor: theme.cardBorder,
                        }}
                      />
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          setData((prev) => ({
                            ...prev,
                            celebrationHeading: DEFAULT_MOON_DATA.celebrationHeading,
                            celebrationMessage: DEFAULT_MOON_DATA.celebrationMessage,
                          }))
                        }
                        className="text-xs transition-opacity hover:opacity-75"
                        style={{ color: theme.textMuted }}
                      >
                        Restore default
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingCelebration(false)}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-white text-xs font-semibold transition-colors"
                        style={{ backgroundColor: iconAccent }}
                      >
                        <Check className="w-3 h-3" />
                        Done
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <h3
                      className="font-serif-editorial text-xl sm:text-2xl font-medium tracking-wide"
                      style={{ color: theme.textMain }}
                    >
                      <h3
  className="font-serif-editorial text-xl sm:text-2xl font-medium tracking-wide"
  style={{ color: theme.textMain }}
>
  {data.celebrationHeading || "CELEBRATING YOUR DAY"}
</h3>
                    </h3>
                    <div
                      className="w-12 h-px mx-auto my-3.5"
                      style={{ backgroundColor: theme.cardBorder }}
                    />
                    <p
                      className="font-serif-editorial italic text-sm sm:text-[15px] leading-relaxed whitespace-pre-line"
                      style={{ color: theme.textMuted }}
                    >
                      {data.celebrationMessage ||
                        `Happy Birthday, ${recipient} - wishing you a year filled with gentle mornings, laughter, and endless love. ♡`}
                    </p>
                  </>
                )}
              </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Timeline Section */}
        <section id="timeline" className="py-24 px-6" style={{ background: "linear-gradient(145deg, #1B0F16 0%, #321923 50%, #1B0F16 100%)" }}>
          <div className="max-w-xl mx-auto text-center mb-12">
            <p
              className="font-royal-myanmar text-sm font-semibold mb-3"
              style={{ color: "#D8B875" }}
            >
              ငါတို့ရဲ့ အချစ်ဇာတ်လမ်းလေး
            </p>
            <h2
              className="font-royal-myanmar text-3xl sm:text-5xl font-semibold mb-3"
              style={{ color: "#F0D99B" }}
            >
              ငါတို့နှစ်ယောက်ရဲ့ <em style={{ color: "#D8B875" }}>အမှတ်တရများ။</em>
            </h2>
            <p className="text-sm" style={{ color: "#E8DCCB" }}>
              အဆုံးမသတ်စေချင်တဲ့ ငါတို့ရဲ့ အချစ်ဇာတ်လမ်းလေးထဲက အမှတ်တရများ။
            </p>
          </div>

          <div className="max-w-[1100px] mx-auto grid grid-cols-1 md:grid-flow-col md:grid-cols-2 md:grid-rows-3 gap-x-12 gap-y-2">

            {data.timeline.map((item) => (
              <article key={item.id} className="flex gap-7 relative pb-9 last:pb-0">
                <span
             className="w-[42px] h-[42px] border rounded-full grid place-items-center shrink-0 z-10 text-xl shadow-sm"
                  style={{
                    borderColor: theme.cardBorder,
                    backgroundColor: bgCanvas,
                    color: iconAccent,
                  }}
                >
                  
<svg
  viewBox="0 0 40 40"
  className="w-8 h-8"
  fill="none"
  xmlns="http://www.w3.org/2000/svg"
>
  {/* Star */}
  <path
    d="M20 1 L22 6 L27 6 L23 10 L24 15 L20 12 L16 15 L17 10 L13 6 L18 6 Z"
    fill="#FDE68A"
  />

  {/* Christmas Tree */}
  <path d="M20 7 L10 20 H15 L7 29 H17 L14 34 H26 L23 29 H33 L25 20 H30 Z"
    fill="#176B55"
    stroke="#A7F3D0"
    strokeWidth="0.7"
    strokeLinejoin="round"
  />

  {/* Trunk */}
  <path d="M18 33 H22 V38 H18 Z" fill="#A87945"/>

  {/* Blue LED lights */}
  <circle cx="20" cy="12" r="1.5" fill="#38BDF8"/>
  <circle cx="14" cy="21" r="1.5" fill="#60A5FA"/>
  <circle cx="25" cy="22" r="1.5" fill="#38BDF8"/>
  <circle cx="17" cy="28" r="1.5" fill="#60A5FA"/>
  <circle cx="24" cy="30" r="1.5" fill="#38BDF8"/>

  {/* White LED lights */}
  <circle cx="23" cy="17" r="1.2" fill="#FFFFFF"/>
  <circle cx="12" cy="26" r="1.2" fill="#FFFFFF"/>
  <circle cx="29" cy="26" r="1.2" fill="#FFFFFF"/>
  <circle cx="20" cy="25" r="1.2" fill="#FFFFFF"/>
</svg>

                </span>
                <div>
                  <p
                    className="text-[10px] tracking-[0.2em] font-bold uppercase mt-0.5 mb-2"
                    style={{ color: "#D8B875" }}
                  >
                    {item.date}
                  </p>
                  <h3
                    className="font-serif-editorial text-2xl font-medium mb-1.5"
                    style={{ color: "#F0D99B" }}
                  >
                    {item.title}
                  </h3>
                  <p
                    className="font-royal-body text-lg sm:text-xl leading-[2] tracking-wide"
                    style={{ color: "#E8DCCB" }}
                  >
                    {item.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Closing Tribute */}
       
<section
  className="relative isolate overflow-hidden text-center py-28 px-6 transition-colors duration-300"
  style={{
    backgroundColor: "#06152B",
    backgroundImage: `
      radial-gradient(ellipse at 50% 0%, rgba(37,99,235,0.25), transparent 65%),
      radial-gradient(ellipse at 0% 100%, rgba(30,64,175,0.22), transparent 55%),
      linear-gradient(180deg, #06152B 0%, #0A1B35 50%, #06152B 100%)
    `,
  }}
>
  {/* Christmas LED Lights & Snowfall */}
  <div
    aria-hidden="true"
    className="absolute inset-0 pointer-events-none z-0 overflow-hidden"
  >
    {/* Glowing LED String */}
    <svg
      className="absolute top-0 left-0 w-full"
      viewBox="0 0 1200 100"
      preserveAspectRatio="none"
    >
      <path
        d="M0 5 Q300 85 600 30 Q900 -15 1200 55"
        fill="none"
        stroke="#93C5FD"
        strokeWidth="2"
        opacity="0.55"
      />
      {Array.from({ length: 25 }, (_, i) => (
        <circle
          key={i}
          cx={24 + i * 48}
          cy={5 + 35 * Math.sin(i * 0.4)}
          r="4"
          fill={["#60A5FA", "#FFFFFF", "#FDE68A"][i % 3]}
          className="animate-pulse"
          style={{
            filter: "drop-shadow(0 0 7px #60A5FA)",
            animationDelay: `${i * 0.15}s`,
          }}
        />
      ))}
    </svg>

    {/* Falling Snowflakes */}
    {Array.from({ length: 28 }, (_, i) => (
      <motion.div
        key={`snow-${i}`}
        className="absolute"
        style={{
          left: `${(i * 37) % 100}%`,
          top: `${-10 - (i * 13) % 80}%`,
        }}
        animate={{
          y: ["0vh", "115vh"],
          x: [0, 25, -15, 0],
          opacity: [0, 0.8, 0.8, 0],
          rotate: [0, 180, 360],
        }}
        transition={{
          duration: 12 + (i % 7) * 2,
          repeat: Infinity,
          delay: (i % 12) * 0.8,
          ease: "linear",
        }}
      >
        <svg
          width={10 + (i % 4) * 5}
          height={10 + (i % 4) * 5}
          viewBox="0 0 24 24"
          fill="none"
          stroke="#DBEAFE"
          strokeWidth="1.5"
          opacity="0.8"
        >
          <path d="M12 1V23 M1 12H23 M4 4L20 20 M20 4L4 20" />
        </svg>
      </motion.div>
    ))}
  </div>

  {/* Letter Content */}
  <div className="relative z-10">

          <div className="text-4xl mb-4" style={{ color: iconAccent }} aria-hidden="true">
            ♡
          </div>
          <p
            className="text-[11px] tracking-[0.25em] font-bold uppercase mb-4"
            style={{ color: iconAccent }}
          >
            ONE LAST THING
          </p>
          <h2
            className="font-serif-editorial text-4xl sm:text-6xl font-medium leading-tight"
            style={{ color: theme.textMain }}
          >
           🌙**မွေးနေ့မှာ ပျော်ရွှင်ပါစေ၊။** 🌙
            <br />
            <em style={{ color: iconAccent }}>ကျွန်တော်ရဲ့ လှပတဲ့ လမင်းလေးရေ .</em>
          </h2>
          <p
            className="font-serif-editorial italic text-base mt-6 max-w-md mx-auto"
            style={{ color: theme.textMuted }}
          >
            “မင်းက ငါ့ဘဝထဲကို အလင်းရောင်တွေ ယူဆောင်လာပေးသလို၊ မင်းရဲ့ကမ္ဘာလေးလည်း လှပမှုတွေနဲ့ ပြည့်နှက်နေပါစေ။”
          </p>
          <div
            className="font-serif-editorial italic text-base mt-8"
            style={{ color: iconAccent }}
          >
            With all my love <span style={{ color: iconSoft }}>💙</span>
          </div>
          {/* My Forever Promise */}
          <div
            className="max-w-2xl mx-auto mt-20 pt-12 border-t"
            style={{ borderColor: theme.cardBorder }}
          >
            <p
              className="font-serif-editorial text-sm sm:text-base font-semibold uppercase tracking-[0.18em] mb-5"
              style={{
                color: "#E8D5A9",
                textShadow: "0 0 14px rgba(232, 213, 169, 0.3)",
              }}
            >
              ထာဝရတည်မြဲမယ့် မောင့်ရဲ့ ကတိစကား
            </p>

            <h3
              className="font-serif-editorial italic text-2xl sm:text-3xl mb-8"
              style={{ color: "#E8D5A9" }}
            >
              ပထမဆုံး နှုတ်ဆက်ခဲ့တဲ့နေ့လေးကနေ အနာဂတ်ရဲ့ နေ့ရက်တိုင်းအထိ
            </h3>

           <div
  className="max-w-3xl mx-auto mt-20 pt-12 px-6 sm:px-12 pb-12 rounded-3xl border backdrop-blur-xl shadow-2xl"
  style={{
    borderColor: "rgba(147,197,253,0.3)",
    background: "rgba(8,25,52,0.72)",
    boxShadow: "0 0 50px rgba(37,99,235,0.15), inset 0 0 30px rgba(96,165,250,0.04)",
  }}
>
              <p>
                Happy birthday  🍀💙မ🍀ရေ
၃၅ နှစ်မှသည် နောက်နှစ်ပေါင်း များစွာ ချစ်ရတဲ့သူတွေနဲ့ ပျော်ရွှင်စရာ ဘဝကိုပိုင်ဆိုင်နိုင်ပါစေနော် 🍀မ🍀ဖြစ်ချင်တဲ့အရာတွေလည်း ပြည်စုံစွာဖြစ်ပါစေမရေ လူ့ဘဝက သိမ့်တိုတောင်းလွန်းလှတယ် အဲ့လို့ချိန်ခဏလေးမှာမှ အချိန် တစ်ခုထိရှိနေပေးခဲ့အတွက် ကျေးဇူးတင်ပါတယ်🍀မ🍀ရေ ဘဝဆိုတာ လွယ်ကူမနေတာသဘာဝမို့ အခက်ခဲတွေရှိရင် လည်း စိတ်ဓာတ်မကျပဲ ရှေ့ဆက်လျောက်ပါ🍀မ🍀ရေ  အချိန်ကာလတိုးတောင်း ခဲ့ပေမယ့် ပျော်ခဲ့ရတယ် ချစ်ခဲ့ရတယ် အဲ့အတွက် လည်း ကျေးဇူးထပ်တင်ပါရစေ တကယ်တော့ဆန်းကြယ် သား မဖြစ်နိုင်ဘူးထင်ခဲ့တာတွေလည်း ဖြစ်ခဲ့ပီးပီး လွမ်းရမယ်လို့ မထင်ခဲ့တဲ့ကျွန်တော်ဟာ ဒီဆောင်းရာသီမှာပဲ အလွမ်းတွေ နဲ့ ဖြတ်သန်းနေရပီ ဘာပဲဖြစ်ဖြစ် ကိုယ်ရင်မဆိုင်နိုင်ဘူး လို့တွေးခဲ့တဲ့အချိန်ကို လက်တွေ့ ရင်ဆိုင်လိုက်တဲ့အခါ လွယ်တော့မလွယ်ဘူးလေ သွားနေကျအချိန် ရှိနေကျ အချိန် စိတ်တွေထိန်းမရခဲ့ဘူး ဒါပေမဲ့လည်း မဖြစ်နိုင်ဘူးလေ ကိုယ်လုပ်ချင်တာ ကိုယ်ဖြစ်ချင်တာတွေ မဖြစ် ကြတာကလည်း ဘဝပဲမလား  သတိရတယ် သတိရတိုင်း လည်း စကားပြောချင်တယ် ကျွန်တော်ဟာ 🍀မ🍀ကို ဘယ်လောက်လွမ်းကြောင်း  ဘယ်လောက်သတိရ ကြောင်း အဆုံးအစမရှိ ဖက်ထားချင်ကြောင်း ချွဲ့နွဲ့ပြောချင် တာ ပြောဖို့လုပ်တိုင်းလည်း ကြောက်နေမိတယ်  အာကြောင့် အဝေးကပဲကြည့်နေမိတော့တယ်  တစ်ခုပဲ တောင်းဆိုပါရစေ 🍀မ🍀ရေ  ကိုယ့်ဘဝ အတွက် အရေး ကြီးတာ ဘာမှမရှိတာမို့ ကိုယ့်ရဲ့ပျော်ရွှင်ရမယ့် အရာတွေကို မေ့မထားပဲ ဦးစားပေးလုပ်ပါ ပျော်နေတာ ကို မြင်ရရင်ပဲ ကျွန်တော် ကျေနပ်နေပါပီ တစ်ချို့သော မပြောဖြစ်ခဲ့တဲ့စကားတွေ မရှိတော့မှ တစ်ယောက်တည်း တီးတိုးပြောနေမိတော့တယ် အော် သူကြိုက်တဲ့အရာလေး သူရယ်တဲ့အသံလေး သူပျော်တဲ့အခါလုပ်တဲ့အပြုအမူလေး အစစအရာရာလေးတွေကစ တွေးမိတိုင်း ယောင်ရမ်းပြုံးနေမိတော့တာ  ကျွန်တော်လည်း ခက်ခဲ့တဲ့ကာလ တစ်ခုဖြတ်သန်းနေရသူမို့  အဆင်ပြေမနေဘူးမရယ် ဘာပဲဖြစ်ဖြစ်ပါ ပီးခဲ့တာတွေလည်းပီးသွားပီမို့  မအဆင်ပြေအောင်နေပါ ပျော်အောင်နေပါ မက ပျော်ရွှင်မှုတွေနဲ့ ထိုက်တန်တယ် ကျွန်တော်နဲ့ပတ်သက်ခဲ့တာတွေလည်း သတိတရ ရှိပါစေလို့ပဲ မျော်လင့်မိပါတယ် မျှော်လင့်မိရုံ လေးပါ  ကျွန်တော်ပြောခဲ့တဲ့ စကားတွေအထဲ အမှားတွေ ပါခဲ့ရင် ခွင့်လွှတ်ပေးပါ ကျွန်တော် ချစ်စိတ်ကြောင့် မှားတာတွေ ပြောကောင်းပြောခဲ့မိပါလိမ့်မယ် ဘယ်သော်အခါ မှ စိတ်ပျက်တာတွေ မရှိခဲ့ပါဘူး ကျွန်တော်အရှေ့ 🍀မ🍀မကောင်းကြောင်း လာပြောရင်တောင် ကျွန်တော်က ရန်ပြန်တွေ့တဲ့သူမို့ 🍀မ🍀ကို ကျွန်တော်နဲ့ ပတ်သက်ပီး ဘာထိခိုက် နစ်နာ မခံစေရဘူး စိတ်ချပါ။
တကယ်ချစ်မိသွားရင် ဘာလုပ်နေလုပ်နေ အမှားလို့မမြင် တာ သဘာဝမို့ ကျွန်တော်အတွက် 🍀မ🍀ရွေးတဲ့လမ်း အမြဲမှန်နေမှာပါ  မသက်ဆိုင်တော့ပေမဲ့ နောက်ဆုံးအနေနဲ့  ပြောခွင့်ပြုပါနော် ရင်ထဲကလေးနက်စွာချစ်ရပါတဲ့ ကျွန်တော်ရဲ့ ပျော်ရွှင်မှုလေး 🍀မ🍀 မွေးနေ့အတွက် နောက်ဆုံး မွေးနေ့ဆုတောင်းစကားနဲ့အတူ မောင် အရမ်းချစ်ရပါကြောင်း လွမ်းရပါကြောင်း တစ်ဦးတည်းသေား Nickname Moon လေးရေ
                ငါတို့နှစ်ယောက်ရဲ့ လမ်းကြောင်းတွေ ဆုံဆည်းခွင့်ရခဲ့ပြီး မင်းဟာ ကိုယ့်ဘဝရဲ့ လှပတဲ့အစိတ်အပိုင်းလေးတစ်ခု ဖြစ်လာပေးခဲ့တဲ့အတွက် ကိုယ်အရမ်းကျေးဇူးတင်မိပါတယ်။ 💙
              </p>

              <p>
                ဘယ်လိုအခက်အခဲတွေ၊ စိန်ခေါ်မှုတွေနဲ့ပဲ ကြုံတွေ့ရပါစေ၊ ကိုယ့်နှလုံးသားကတော့ မင်းကိုပဲ ထပ်ခါထပ်ခါ ရွေးချယ်နေဦးမှာပါ။ 💙
              </p>

              <p>
                ရှေ့လာမယ့် နေ့ရက်တိုင်းမှာ မင်းရဲ့ အပြုံးလေးတွေ၊ အိပ်မက်တွေ၊ တိတ်ဆိတ်အေးချမ်းတဲ့ အချိန်လေးတွေနဲ့ မင်းဘဝရဲ့ အခန်းကဏ္ဍတိုင်းမှာ ကိုယ်အမြဲတမ်း အတူရှိနေပေးချင်ပါတယ်။ 💙
              </p>

              <p>
                ကိုယ်တို့ရဲ့ အချစ်ဇာတ်လမ်းလေးဟာ အတိတ်က လှပတဲ့ အမှတ်တရတစ်ခုအဖြစ်နဲ့ပဲ ကျန်ရစ်မနေစေချင်ဘူး။ ဒီထက်ပိုပြီး ရှင်သန်ကြီးထွားလာစေချင်တယ်။ အမှတ်တရအသစ်လေးတွေ ဖန်တီးရင်း၊ အိပ်မက်အသစ်လေးတွေ အတူတူမျှဝေရင်းနဲ့...နှစ်တွေ တစ်နှစ်ပြီးတစ်နှစ် ကုန်ဆုံးသွားတိုင်းလည်း ကိုယ်တို့ရဲ့ အချစ်ဟာ ပိုမိုနက်ရှိုင်းလာပြီး ပိုမိုအဓိပ္ပာယ်ပြည့်ဝလာစေချင်တယ်။ 

                          </p>

<p
              className="font-serif-editorial italic text-lg sm:text-xl leading-relaxed mt-10"
              style={{ color: "#E8D5A9" }}
            >
             “တို့နှစ်ယောက်ရဲ့ အတိတ်က အမှတ်တရတွေအတွက် ကျေးဇူးတင်တယ်။ လက်ရှိအချိန်မှာလည်း မကိုပဲ ရွေးချယ်တယ်။ နောင်လာမယ့် နေ့ရက်တိုင်းမှာလည်း မကိုပဲ အတူရှိစေချင်တယ်။”.
            </p>

            <p
              className="font-serif-editorial italic text-base sm:text-lg mt-7"
              style={{ color: theme.textMain }}
            >
              “မင်းဟာ ငါ့ရဲ့ မနေ့က အမှတ်တရတွေထဲမှာ အနှစ်သက်ဆုံးသူ၊ ဒီနေ့ရဲ့ ပျော်ရွှင်မှုလေးဖြစ်ပြီး နောင်လာမယ့် မနက်ဖြန်တိုင်းမှာလည်း အတူရှိနေစေချင်တဲ့သူပါ။” 
            </p>

            <div className="mt-12">
              <p
                className="font-serif-editorial text-xl sm:text-2xl font-semibold"
                style={{ color: "#E8D5A9" }}
              >
                Happy Birthday, My Moon.
              </p>
              <p
                className="font-serif-editorial italic text-lg mt-3"
                style={{ color: iconAccent }}
              >
                I will keep choosing you, always.
              </p>
              <div className="text-2xl mt-5" style={{ color: iconAccent }}>
                ♡
              </div>
            </div>
                   </div>
          </div>
        </div>
        </section>
      </main>

      {/* Footer with Personalize Trigger */}
      <footer
        className="py-7 px-6 border-t transition-colors duration-300"
        style={{
          borderColor: theme.cardBorder,
          backgroundColor: bgCanvas,
        }}
      >
        <div
          className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs"
          style={{ color: theme.textMuted }}
        >
          <span>
            Made with love, for {recipient} <span style={{ color: iconAccent }}>♡</span>
          </span>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setHasEntered(false);
                window.scrollTo({ top: 0, behavior: "auto" });
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border font-medium transition-colors"
              style={{
                borderColor: theme.cardBorder,
                backgroundColor: theme.bgTint,
                color: theme.textMuted,
              }}
            >
              <Heart className="w-3 h-3" />
              View Cover
            </button>
            <button
              type="button"
              onClick={() => setCustomizeOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border font-medium transition-colors"
              style={{
                borderColor: theme.cardBorder,
                backgroundColor: theme.cardBg,
                color: iconAccent,
              }}
            >
              <PenLine className="w-3.5 h-3.5" />
              Personalize &amp; Export ZIP
            </button>
          </div>
        </div>
        <div className="mt-5 pt-4 border-t text-center"
          style={{ borderColor: theme.cardBorder }}>
          <p
            className="font-serif-editorial text-xl sm:text-2xl font-bold tracking-[0.16em] uppercase"
            style={{
              color: "#D4AF6B",
              textShadow: "0 0 5px rgba(212, 175, 107, 0.45), 0 0 18px rgba(212, 175, 107, 0.25)",
              letterSpacing: "0.16em",
            }}
          >
            Developed by Baby ♡
          </p>
          <p
            className="text-[9px] tracking-[0.25em] uppercase mt-1"
            style={{ color: theme.textMuted }}
          >
            For My Moon, With Love
          </p>
        </div>
      </footer>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Photo Lightbox */}
      {lightboxMemory && lightboxMemory.imageDataUrl && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxMemory(null)}
          className="fixed inset-0 z-50 bg-[#3a202c]/80 backdrop-blur-xs flex items-center justify-center p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-2xl w-full p-4 rounded-xl shadow-2xl border"
            style={{
              backgroundColor: theme.cardBg,
              borderColor: theme.cardBorder,
            }}
          >
            <button
              type="button"
              onClick={() => setLightboxMemory(null)}
              aria-label="Close photo"
              className="absolute top-3 right-3 p-2 rounded-full shadow border transition-opacity hover:opacity-80"
              style={{
                backgroundColor: theme.cardBg,
                borderColor: theme.cardBorder,
                color: theme.textMain,
              }}
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={lightboxMemory.imageDataUrl}
              alt={lightboxMemory.caption}
              referrerPolicy="no-referrer"
              className="w-full max-h-[70vh] object-contain rounded-lg"
              style={{ backgroundColor: theme.bgTint }}
            />
            <p
              className="text-center font-serif-editorial italic text-base pt-3 pb-1"
              style={{ color: theme.textMuted }}
            >
              {lightboxMemory.caption}
            </p>
          </div>
        </div>
      )}

      {/* Personalize & Static Export Drawer */}
      <CustomizeDrawer
        open={customizeOpen}
        data={data}
        hasCustomSong={hasCustomSong}
        hasCakeVideo={Boolean(cakeVideoUrl)}
        cakeVideoName={cakeVideoName}
        onClose={() => setCustomizeOpen(false)}
        onChange={setData}
        onReset={() => setData(DEFAULT_MOON_DATA)}
        onUploadSong={handleUploadSong}
        onClearSong={handleClearSong}
        onUploadCakeVideo={(file) => void handleUploadCakeVideo(file)}
        onClearCakeVideo={() => void handleClearCakeVideo()}
      />
    </div>
  );
}






