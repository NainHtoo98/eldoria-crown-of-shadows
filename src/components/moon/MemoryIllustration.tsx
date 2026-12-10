import React from "react";

interface MemoryIllustrationProps {
  index: number;
  iconColor?: string;
  softColor?: string;
  bgTint?: string;
}

const FRAME_PROMPTS = [
  "Click to upload photo 1",
  "Click to upload photo 2",
  "Click to upload photo 3",
  "Click to upload photo 4",
  "Click to upload photo 5",
  "Click to upload photo 6",
  "Click to upload photo 7",
  "Click to upload photo 8",
  "Click to upload photo 9",
];

export const MemoryIllustration: React.FC<MemoryIllustrationProps> = ({
  index,
  iconColor = "#BD7892",
  softColor = "#E6A2B9",
  bgTint = "#F9E6EC",
}) => {
  const variant = index % 3;
  const label = FRAME_PROMPTS[index] ?? `Click to upload photo ${index + 1}`;

  if (variant === 0) {
    return (
      <div
        className="w-full h-full flex flex-col items-center justify-center p-5 relative overflow-hidden"
        style={{
          background: `radial-gradient(circle at 50% 35%, #FFFFFF, ${bgTint} 85%)`,
        }}
      >
        <svg viewBox="0 0 220 200" className="w-28 h-24" aria-hidden="true">
          <circle
            cx="110"
            cy="96"
            r="72"
            fill="none"
            stroke={softColor}
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
          <path
            d="M124 44c-28 4-48 28-44 58 4 28 28 48 56 44-20 14-48 12-66-8-18-20-18-52 0-72 15-17 36-24 54-22z"
            fill={iconColor}
          />
          <path
            d="M148 56l2.5 6.5 6.5 2.5-6.5 2.5-2.5 6.5-2.5-6.5-6.5-2.5 6.5-2.5z"
            fill="#E9AF63"
          />
          <circle cx="164" cy="106" r="3" fill={softColor} />
          <circle cx="68" cy="60" r="2.5" fill={softColor} />
        </svg>
        <span
          className="font-serif-editorial italic text-xs tracking-wide mt-1"
          style={{ color: iconColor }}
        >
          {label}
        </span>
      </div>
    );
  }

  if (variant === 1) {
    return (
      <div
        className="w-full h-full flex flex-col items-center justify-center p-5 relative overflow-hidden"
        style={{
          background: `radial-gradient(circle at 50% 40%, #FFFFFF, ${bgTint} 88%)`,
        }}
      >
        <svg viewBox="0 0 220 190" className="w-28 h-24" aria-hidden="true">
          <path
            d="M52 130 C64 150 86 164 110 164 C134 164 156 150 168 130"
            fill="none"
            stroke={softColor}
            strokeWidth="1.3"
            strokeDasharray="3 3"
          />
          <path
            d="M110 144s-48-30-48-68c0-18 14-33 32-33 10 0 19 5 24 13 5-8 14-13 24-13 18 0 32 15 32 33 0 38-48 68-64 68z"
            fill="none"
            stroke={iconColor}
            strokeWidth="2.2"
          />
          <path
            d="M110 128s-34-21-34-49c0-13 10-23 22-23 7 0 13 4 17 9 4-5 10-9 17-9 12 0 22 10 22 23 0 28-34 49-44 49z"
            fill={softColor}
            opacity="0.5"
          />
          <circle cx="110" cy="40" r="3" fill="#E9AF63" />
        </svg>
        <span
          className="font-serif-editorial italic text-xs tracking-wide mt-1"
          style={{ color: iconColor }}
        >
          {label}
        </span>
      </div>
    );
  }

  return (
    <div
      className="w-full h-full flex flex-col items-center justify-center p-5 relative overflow-hidden"
      style={{
        background: `linear-gradient(155deg, ${bgTint}, #FFFFFF 55%, ${bgTint})`,
      }}
    >
      <svg viewBox="0 0 220 190" className="w-28 h-24" aria-hidden="true">
        <g transform="translate(110, 92)">
          <path
            d="M0 0 C-18 -8 -32 -22 -28 -36 C-25 -44 -14 -44 -6 -36 C0 -30 0 -16 0 0 Z"
            fill="#FFFFFF"
            stroke={iconColor}
            strokeOpacity="0.55"
            strokeWidth="1.3"
          />
          <path
            d="M0 0 C2 -18 14 -34 28 -32 C38 -30 42 -20 36 -10 C30 0 14 2 0 0 Z"
            fill="#FFFDF7"
            stroke={iconColor}
            strokeOpacity="0.55"
            strokeWidth="1.3"
          />
          <path
            d="M0 0 C-18 2 -32 14 -30 28 C-28 38 -16 42 -6 34 C0 26 2 14 0 0 Z"
            fill="#FFFDF7"
            stroke={iconColor}
            strokeOpacity="0.55"
            strokeWidth="1.3"
          />
          <path
            d="M0 0 C4 16 10 34 24 36 C34 36 40 26 36 16 C32 4 14 0 0 0 Z"
            fill="#FFFFFF"
            stroke={iconColor}
            strokeOpacity="0.55"
            strokeWidth="1.3"
          />
          <circle cx="0" cy="0" r="10" fill="#F59E0B" />
          <circle cx="0" cy="0" r="5" fill="#FDE047" />
        </g>
        <path
          d="M72 132 Q110 150 148 132"
          fill="none"
          stroke={softColor}
          strokeWidth="1.2"
          strokeDasharray="3 3"
        />
      </svg>
      <span
        className="font-serif-editorial italic text-xs tracking-wide mt-1"
        style={{ color: iconColor }}
      >
        {label}
      </span>
    </div>
  );
};
