import React, { useId } from "react";

interface MiniGangawFlowerProps {
  accentColor?: string;
  goldColor?: string;
  leafColor?: string;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Lightweight, crisp mini Gangaw (Mesua ferrea) blossom for floating particles & accents:
 * 4 creamy-white petals, fluffy golden-orange stamen center, and slender pointed green leaves.
 */
export const MiniGangawFlower: React.FC<MiniGangawFlowerProps> = ({
  accentColor = "#C26D8B",
  goldColor = "#F59E0B",
  leafColor = "#5B8E62",
  className = "w-6 h-6",
  style,
}) => (
  <svg
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={style}
    aria-hidden="true"
  >
    {/* Tiny slender pointed Gangaw leaves */}
    <path
      d="M11 24 C6 27 3 31 4 33 C8 32 12 29 14 25 Z"
      fill={leafColor}
      fillOpacity="0.88"
    />
    <path
      d="M25 12 C29 7 32 4 34 3 C33 7 30 11 26 14 Z"
      fill={leafColor}
      fillOpacity="0.88"
    />

    {/* 4 Creamy-White Petals */}
    <path
      d="M18 18 C12 16 7 12 8 7.5 C9 5 12.5 5 15 7 C17 9 18 13 18 18 Z"
      fill="#FFFFFF"
      stroke={accentColor}
      strokeOpacity="0.45"
      strokeWidth="0.9"
    />
    <path
      d="M18 18 C19 12 22 7 26.5 7.5 C29 8 30.5 10.5 29.5 13.5 C28.5 16.5 23.5 18 18 18 Z"
      fill="#FFFDF7"
      stroke={accentColor}
      strokeOpacity="0.45"
      strokeWidth="0.9"
    />
    <path
      d="M18 18 C12 18.5 7.5 22 8 26.5 C8.5 29.5 12 31 15 29 C17.5 27 18 22.5 18 18 Z"
      fill="#FFFDF7"
      stroke={accentColor}
      strokeOpacity="0.45"
      strokeWidth="0.9"
    />
    <path
      d="M18 18 C19 23.5 21 29 25.5 29.5 C28.5 29.5 30.5 26.5 29.5 23 C28 19.5 23 18 18 18 Z"
      fill="#FFFFFF"
      stroke={accentColor}
      strokeOpacity="0.45"
      strokeWidth="0.9"
    />

    {/* Golden-Orange Stamen Center */}
    <circle cx="18.3" cy="18" r="5.6" fill={goldColor} />
    <circle cx="18.3" cy="17.8" r="3.2" fill="#FDE047" />
    <circle cx="15.2" cy="15.2" r="0.9" fill="#EA580C" />
    <circle cx="21.4" cy="15.4" r="0.9" fill="#EA580C" />
    <circle cx="15.4" cy="20.8" r="0.9" fill="#EA580C" />
    <circle cx="21.2" cy="20.6" r="0.9" fill="#EA580C" />
  </svg>
);

interface BurmeseOrchidIconProps {
  accentColor: string;
  softColor: string;
  goldColor: string;
  leafColor?: string;
  className?: string;
  variant?: "full" | "emblem";
}

/**
 * Botanical illustration SVG inspired directly by the user's Gangaw (Mesua ferrea / Burmese Ironwood) photo:
 * 4 broad, softly ruffled creamy-white petals, a lush dome of golden-orange stamens,
 * slender pointed deep-green lanceolate leaves, and round pale-green buds.
 */
export const BurmeseOrchidIcon: React.FC<BurmeseOrchidIconProps> = ({
  accentColor,
  goldColor,
  leafColor = "#5B8E62",
  className = "w-28 h-28",
  variant = "full",
}) => {
  const uid = useId().replace(/:/g, "");

  // Stamen rays for a lush, fluffy golden-orange dome
  const stamenAngles = Array.from({ length: 24 }, (_, i) => (i * 360) / 24);
  const innerAngles = Array.from({ length: 14 }, (_, i) => (i * 360) / 14 + 12);

  if (variant === "emblem") {
    return (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`petal-em-${uid}`} cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#FFFDF5" />
            <stop offset="68%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#EFE8DA" />
          </radialGradient>
          <radialGradient id={`stamen-em-${uid}`} cx="45%" cy="40%" r="58%">
            <stop offset="0%" stopColor="#FFE169" />
            <stop offset="55%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#EA580C" />
          </radialGradient>
        </defs>

        {/* Slender pointed Gangaw leaves behind the flower */}
        <path
          d="M19 42 C10 47 5 54 6 58 C12 56 20 51 25 44 Z"
          fill={leafColor}
          fillOpacity="0.88"
          stroke="#3E6B46"
          strokeWidth="0.9"
        />
        <path
          d="M44 21 C50 13 55 8 59 7 C57 14 52 21 45 26 Z"
          fill={leafColor}
          fillOpacity="0.88"
          stroke="#3E6B46"
          strokeWidth="0.9"
        />
        <path
          d="M45 43 C52 49 56 54 57 58 C51 56 44 50 40 44 Z"
          fill={leafColor}
          fillOpacity="0.72"
          stroke="#3E6B46"
          strokeWidth="0.9"
        />

        {/* 4 Broad Creamy-White Ruffled Petals */}
        {/* Top-left petal */}
        <path
          d="M32 31 C22 28 14 21 15 14 C16 10 21 9 25 11 C29 13 31 19 32 31 Z"
          fill={`url(#petal-em-${uid})`}
          stroke={accentColor}
          strokeOpacity="0.45"
          strokeWidth="1"
        />
        {/* Top-right petal */}
        <path
          d="M32 31 C34 19 38 11 45 11 C50 11 53 15 52 20 C51 26 42 30 32 31 Z"
          fill={`url(#petal-em-${uid})`}
          stroke={accentColor}
          strokeOpacity="0.45"
          strokeWidth="1"
        />
        {/* Bottom-left petal */}
        <path
          d="M32 32 C22 33 13 38 14 45 C15 50 21 53 26 50 C31 47 32 39 32 32 Z"
          fill={`url(#petal-em-${uid})`}
          stroke={accentColor}
          strokeOpacity="0.45"
          strokeWidth="1"
        />
        {/* Bottom-right petal */}
        <path
          d="M32 32 C34 40 37 50 44 51 C49 51 53 46 51 40 C49 34 41 32 32 32 Z"
          fill={`url(#petal-em-${uid})`}
          stroke={accentColor}
          strokeOpacity="0.45"
          strokeWidth="1"
        />

        {/* Fluffy Golden-Orange Stamen Dome */}
        <circle cx="33" cy="31.5" r="10.2" fill={`url(#stamen-em-${uid})`} />
        {stamenAngles.map((deg, idx) => {
          const rad = (deg * Math.PI) / 180;
          const r1 = 5.5;
          const r2 = idx % 2 === 0 ? 11.4 : 9.8;
          const x1 = 33 + Math.cos(rad) * r1;
          const y1 = 31.5 + Math.sin(rad) * r1;
          const x2 = 33 + Math.cos(rad) * r2;
          const y2 = 31.5 + Math.sin(rad) * r2;
          return (
            <g key={deg}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={idx % 3 === 0 ? "#FDE047" : "#F97316"}
                strokeWidth="0.9"
                strokeLinecap="round"
              />
              <circle
                cx={x2}
                cy={y2}
                r="0.85"
                fill={idx % 2 === 0 ? "#EA580C" : goldColor}
              />
            </g>
          );
        })}
        <circle cx="33" cy="30.5" r="4.2" fill="#FDE047" fillOpacity="0.85" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 140 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`petal-main-${uid}`} cx="50%" cy="50%" r="58%">
          <stop offset="0%" stopColor="#FAF6E8" />
          <stop offset="55%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#EDE6D8" />
        </radialGradient>
        <radialGradient id={`stamen-dome-${uid}`} cx="46%" cy="38%" r="58%">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="48%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#EA580C" />
        </radialGradient>
        <linearGradient id={`leaf-grad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#77AD79" />
          <stop offset="100%" stopColor="#42734B" />
        </linearGradient>
      </defs>

      {/* Background Slender Pointed Gangaw Leaves & Round Buds (matching photo) */}
      <g>
        {/* Top-left bud & stem */}
        <path
          d="M42 40 L28 24"
          stroke="#5A8E5F"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle
          cx="26"
          cy="22"
          r="5"
          fill="#CFE0AA"
          stroke="#6A9B6B"
          strokeWidth="1"
        />

        {/* Upper-right round bud */}
        <circle
          cx="114"
          cy="43"
          r="4.5"
          fill="#C9DBA2"
          stroke="#6A9B6B"
          strokeWidth="1"
        />

        {/* Upper-left drooping narrow leaves */}
        <path
          d="M46 42 C34 26 24 16 14 14 C19 26 29 38 44 45 Z"
          fill={`url(#leaf-grad-${uid})`}
          stroke="#3A6442"
          strokeWidth="0.9"
        />
        <path
          d="M44 44 L17 16"
          stroke="#9ECF99"
          strokeOpacity="0.65"
          strokeWidth="0.8"
          strokeLinecap="round"
        />

        {/* Lower-left slender Gangaw leaves */}
        <path
          d="M46 90 C32 102 22 114 17 127 C29 120 40 107 49 92 Z"
          fill={`url(#leaf-grad-${uid})`}
          stroke="#3A6442"
          strokeWidth="0.9"
        />
        <path
          d="M57 98 C50 112 46 123 47 134 C56 125 62 112 62 98 Z"
          fill={`url(#leaf-grad-${uid})`}
          stroke="#3A6442"
          strokeWidth="0.9"
        />
        <path
          d="M84 96 C94 111 103 121 114 128 C110 115 100 102 88 92 Z"
          fill={`url(#leaf-grad-${uid})`}
          stroke="#3A6442"
          strokeWidth="0.9"
        />
        <path
          d="M86 94 L111 124"
          stroke="#A8D6A2"
          strokeOpacity="0.6"
          strokeWidth="0.8"
        />

        {/* Signature drooping leaf cutting softly in from top-right (just like the photo!) */}
        <path
          d="M111 10 C100 22 93 38 92 56 C103 44 112 28 117 12 Z"
          fill={`url(#leaf-grad-${uid})`}
          stroke="#3A6442"
          strokeWidth="0.95"
        />
        <path
          d="M114 12 C105 26 98 40 93 53"
          stroke="#A8D6A2"
          strokeOpacity="0.65"
          strokeWidth="0.85"
          strokeLinecap="round"
        />
      </g>

      {/* Companion Left Blossom (angled profile like the photo) */}
      <g transform="translate(36, 70) rotate(-8)">
        {/* Side petals */}
        <path
          d="M0 0 C-14 -8 -20 -23 -12 -30 C-5 -35 5 -26 7 -11 Z"
          fill={`url(#petal-main-${uid})`}
          stroke={accentColor}
          strokeOpacity="0.45"
          strokeWidth="1"
        />
        <path
          d="M1 3 C-16 6 -23 18 -14 27 C-6 33 6 25 8 10 Z"
          fill={`url(#petal-main-${uid})`}
          stroke={accentColor}
          strokeOpacity="0.45"
          strokeWidth="1"
        />
        <path
          d="M4 7 C-4 21 2 33 11 33 C18 32 22 20 14 7 Z"
          fill={`url(#petal-main-${uid})`}
          stroke={accentColor}
          strokeOpacity="0.45"
          strokeWidth="1"
        />
        {/* Left blossom golden-orange stamen dome */}
        <ellipse cx="-2" cy="1" rx="9" ry="13.5" fill={`url(#stamen-dome-${uid})`} />
        {innerAngles.map((deg, idx) => {
          const rad = (deg * Math.PI) / 180;
          const x2 = -2 + Math.cos(rad) * 10;
          const y2 = 1 + Math.sin(rad) * 14.5;
          return (
            <circle
              key={deg}
              cx={x2}
              cy={y2}
              r="1"
              fill={idx % 2 === 0 ? "#EA580C" : "#FDE047"}
            />
          );
        })}
      </g>

      {/* Primary Front-Facing Gangaw Blossom (right center of photo) */}
      <g transform="translate(80, 72)">
        {/* Top-left ruffled creamy petal */}
        <path
          d="M-2 -2 C-16 -6 -24 -18 -20 -29 C-17 -35 -10 -34 -6 -29 C-2 -31 3 -23 2 -4 Z"
          fill={`url(#petal-main-${uid})`}
          stroke={accentColor}
          strokeOpacity="0.48"
          strokeWidth="1.05"
        />
        {/* Top-right broad ruffled creamy petal */}
        <path
          d="M1 -2 C4 -19 14 -30 25 -29 C32 -28 36 -21 33 -15 C37 -11 35 -4 28 0 C20 4 9 3 1 -2 Z"
          fill={`url(#petal-main-${uid})`}
          stroke={accentColor}
          strokeOpacity="0.48"
          strokeWidth="1.05"
        />
        {/* Bottom-left ruffled creamy petal */}
        <path
          d="M-3 1 C-19 3 -29 14 -25 25 C-22 33 -14 35 -8 30 C-2 32 3 22 1 3 Z"
          fill={`url(#petal-main-${uid})`}
          stroke={accentColor}
          strokeOpacity="0.48"
          strokeWidth="1.05"
        />
        {/* Bottom-right ruffled creamy petal */}
        <path
          d="M1 2 C4 18 11 31 22 31 C29 31 34 24 31 17 C34 11 29 4 21 1 C14 -1 6 0 1 2 Z"
          fill={`url(#petal-main-${uid})`}
          stroke={accentColor}
          strokeOpacity="0.48"
          strokeWidth="1.05"
        />

        {/* Delicate petal shading folds */}
        <path
          d="M2 1 Q17 -12 27 -20 M-2 2 Q-14 14 -19 24 M3 3 Q15 16 23 24"
          stroke="#E5DEC9"
          strokeWidth="0.9"
          strokeLinecap="round"
        />

        {/* Lush Fluffy Golden-Orange Stamen Dome */}
        <circle cx="2" cy="1" r="15.5" fill={`url(#stamen-dome-${uid})`} />

        {/* Radial golden/orange stamen filaments */}
        {stamenAngles.map((deg, idx) => {
          const rad = (deg * Math.PI) / 180;
          const rStart = 7;
          const rEnd = idx % 2 === 0 ? 17.5 : 15;
          const x1 = 2 + Math.cos(rad) * rStart;
          const y1 = 1 + Math.sin(rad) * rStart;
          const x2 = 2 + Math.cos(rad) * rEnd;
          const y2 = 1 + Math.sin(rad) * rEnd;
          return (
            <g key={deg}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={idx % 3 === 0 ? "#FDE047" : "#F97316"}
                strokeWidth="1.1"
                strokeLinecap="round"
              />
              <circle
                cx={x2}
                cy={y2}
                r="1.15"
                fill={idx % 2 === 0 ? "#EA580C" : "#FACC15"}
              />
            </g>
          );
        })}

        {/* Inner sunlit pollen center */}
        {innerAngles.map((deg, idx) => {
          const rad = (deg * Math.PI) / 180;
          const x = 2 + Math.cos(rad) * (idx % 2 === 0 ? 7.5 : 5);
          const y = 0 + Math.sin(rad) * (idx % 2 === 0 ? 7.5 : 5);
          return (
            <circle
              key={`in-${deg}`}
              cx={x}
              cy={y}
              r="1.25"
              fill={idx % 2 === 0 ? "#FDE047" : "#F59E0B"}
            />
          );
        })}
        <circle cx="2.5" cy="-1" r="4.5" fill="#FEF08A" fillOpacity="0.9" />
      </g>
    </svg>
  );
};
