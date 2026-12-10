export type ThemeId =
  | "rose-gold"
  | "lavender-moon"
  | "peach-blossom"
  | "sage-ivory"
  | "midnight-starlight";

export interface MoonTheme {
  id: ThemeId;
  name: string;
  isDark: boolean;
  bgCanvas: string;
  bgTint: string;
  ambientOne: string;
  ambientTwo: string;
  headerBg: string;
  cardBg: string;
  cardBorder: string;
  cardInnerBorder: string;
  textMain: string;
  textMuted: string;
  accent: string;
  accentHover: string;
  iconSoft: string;
  goldAccent: string;
  cakeTop: string;
  cakeMid: string;
  cakeBase: string;
  cakeIcing: string;
}

export const MOON_THEMES: Record<ThemeId, MoonTheme> = {
  "rose-gold": {
    id: "rose-gold",
    name: "Rose & Champagne",
    isDark: false,
    bgCanvas: "#FFF6F8",
    bgTint: "#FFEFF4",
    ambientOne: "#FFD9E4",
    ambientTwo: "#FDE7D8",
    headerBg: "rgba(255, 246, 248, 0.88)",
    cardBg: "#FFFDFE",
    cardBorder: "#F2DCE3",
    cardInnerBorder: "#F7E7EC",
    textMain: "#4E2E3B",
    textMuted: "#846270",
    accent: "#C26D8B",
    accentHover: "#A85673",
    iconSoft: "#E6A2B9",
    goldAccent: "#E9AF63",
    cakeTop: "linear-gradient(90deg, #F9D8E2, #FFF2F5 50%, #F2C3D2)",
    cakeMid: "linear-gradient(90deg, #F2B5C7, #FFE3EA 48%, #E9A6BA)",
    cakeBase: "linear-gradient(90deg, #DA8BA5, #F5C3D2 48%, #DA8BA5)",
    cakeIcing: "#FFF5F7",
  },
  "lavender-moon": {
    id: "lavender-moon",
    name: "Moonlight Lavender",
    isDark: false,
    bgCanvas: "#F8F5FD",
    bgTint: "#EFE9FA",
    ambientOne: "#E3D4F7",
    ambientTwo: "#F7DFF0",
    headerBg: "rgba(248, 245, 253, 0.88)",
    cardBg: "#FFFFFF",
    cardBorder: "#E5DBF4",
    cardInnerBorder: "#EFE8FA",
    textMain: "#36294D",
    textMuted: "#6B5B85",
    accent: "#8862B8",
    accentHover: "#714DA1",
    iconSoft: "#BDA1E0",
    goldAccent: "#E6B267",
    cakeTop: "linear-gradient(90deg, #E5D6F7, #F9F5FF 50%, #D9C4F2)",
    cakeMid: "linear-gradient(90deg, #CEB5ED, #EFE5FC 48%, #C3A3E8)",
    cakeBase: "linear-gradient(90deg, #A986D6, #D8C2F4 48%, #A986D6)",
    cakeIcing: "#FAF7FF",
  },
  "peach-blossom": {
    id: "peach-blossom",
    name: "Peach Blossom",
    isDark: false,
    bgCanvas: "#FFF7F3",
    bgTint: "#FFEDE4",
    ambientOne: "#FFD9C8",
    ambientTwo: "#FCE1EB",
    headerBg: "rgba(255, 247, 243, 0.88)",
    cardBg: "#FFFCFA",
    cardBorder: "#F4DDD2",
    cardInnerBorder: "#F9EAE2",
    textMain: "#4D3027",
    textMuted: "#866257",
    accent: "#D06F5E",
    accentHover: "#B85948",
    iconSoft: "#EEAA9B",
    goldAccent: "#E8A94E",
    cakeTop: "linear-gradient(90deg, #FBDCD0, #FFF4EF 50%, #F5C9B9)",
    cakeMid: "linear-gradient(90deg, #F5BEA9, #FFE8DF 48%, #EEAF97)",
    cakeBase: "linear-gradient(90deg, #DF957D, #F7CBB9 48%, #DF957D)",
    cakeIcing: "#FFF7F2",
  },
  "sage-ivory": {
    id: "sage-ivory",
    name: "Botanical Sage",
    isDark: false,
    bgCanvas: "#F6FAF8",
    bgTint: "#EAF3EE",
    ambientOne: "#D4EBDD",
    ambientTwo: "#F5DFE7",
    headerBg: "rgba(246, 250, 248, 0.88)",
    cardBg: "#FFFFFF",
    cardBorder: "#D9EAE0",
    cardInnerBorder: "#E8F3EC",
    textMain: "#243930",
    textMuted: "#5A7368",
    accent: "#4D8871",
    accentHover: "#3B705B",
    iconSoft: "#D589A1",
    goldAccent: "#E5AC55",
    cakeTop: "linear-gradient(90deg, #DCEFE4, #F5FBF8 50%, #CBE5D6)",
    cakeMid: "linear-gradient(90deg, #BFE0CD, #E9F7EF 48%, #ADD6BF)",
    cakeBase: "linear-gradient(90deg, #87B89E, #C4E4D2 48%, #87B89E)",
    cakeIcing: "#F8FCFA",
  },
  "midnight-starlight": {
    id: "midnight-starlight",
    name: "Midnight Starlight",
    isDark: true,
    bgCanvas: "#120F1B",
    bgTint: "#1B1628",
    ambientOne: "#4A274A",
    ambientTwo: "#272A58",
    headerBg: "rgba(18, 15, 27, 0.88)",
    cardBg: "#211C30",
    cardBorder: "#3E3357",
    cardInnerBorder: "#322848",
    textMain: "#F7EFF5",
    textMuted: "#C2B2C7",
    accent: "#E38AA8",
    accentHover: "#EC9EB8",
    iconSoft: "#F1B0C6",
    goldAccent: "#F4C772",
    cakeTop: "linear-gradient(90deg, #E8B4C7, #F9DCE6 50%, #DC9BB4)",
    cakeMid: "linear-gradient(90deg, #D58CA8, #F2C4D5 48%, #C97A98)",
    cakeBase: "linear-gradient(90deg, #A95C7B, #D894AF 48%, #A95C7B)",
    cakeIcing: "#FFF1F6",
  },
};

export const THEME_LIST: MoonTheme[] = Object.values(MOON_THEMES);
