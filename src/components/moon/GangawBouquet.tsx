import React, { useId } from "react";

interface GangawBouquetProps {
  accentColor: string;
  goldColor: string;
  cardBg: string;
  cardBorder: string;
  isDark?: boolean;
  className?: string;
}

interface BloomSpec {
  x: number;
  y: number;
  scale: number;
  rotate: number;
}

const BOUQUET_BLOOMS: BloomSpec[] = [
  { x: 102, y: 74, scale: 0.72, rotate: -22 },
  { x: 184, y: 76, scale: 0.74, rotate: 20 },
  { x: 74, y: 118, scale: 0.82, rotate: -28 },
  { x: 208, y: 120, scale: 0.8, rotate: 26 },
  { x: 142, y: 58, scale: 0.92, rotate: 4 },
  { x: 112, y: 112, scale: 1.0, rotate: -10 },
  { x: 168, y: 116, scale: 0.96, rotate: 12 },
  { x: 140, y: 146, scale: 0.88, rotate: 2 },
];

/**
 * Large, lush botanical illustration of a luxury florist bouquet of Gangaw flowers
 * (Mesua ferrea): creamy-white ruffled 4-petal blooms, glowing golden-orange stamen domes,
 * slender pointed deep-green leaves, round buds, soft linen paper wrap, and a satin ribbon bow.
 */
export const GangawBouquet: React.FC<GangawBouquetProps> = ({
  accentColor,
  goldColor,
  cardBg,
  cardBorder,
  isDark = false,
  className = "w-[220px] xl:w-[254px] h-auto",
}) => {
  const uid = useId().replace(/:/g, "");
  const stamenAngles = Array.from({ length: 16 }, (_, i) => (i * 360) / 16);

  return (
    <svg
      viewBox="0 0 280 340"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`petal-bq-${uid}`} cx="48%" cy="48%" r="58%">
          <stop offset="0%" stopColor="#FAF6E8" />
          <stop offset="56%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#EBE3D3" />
        </radialGradient>

        <radialGradient id={`stamen-bq-${uid}`} cx="44%" cy="38%" r="58%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="48%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#EA580C" />
        </radialGradient>

        <linearGradient id={`leaf-dark-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={isDark ? "#84C589" : "#6FA673"} />
          <stop offset="100%" stopColor={isDark ? "#43774B" : "#386640"} />
        </linearGradient>

        <linearGradient id={`wrap-front-${uid}`} x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor={isDark ? "#332B47" : "#FFFDFB"} />
          <stop offset="55%" stopColor={cardBg} />
          <stop offset="100%" stopColor={isDark ? "#231D34" : "#F3E5EA"} />
        </linearGradient>

        <linearGradient id={`wrap-back-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={isDark ? "#2A233C" : "#F9EFF2"} />
          <stop offset="100%" stopColor={isDark ? "#1E192D" : "#EBD5DD"} />
        </linearGradient>
      </defs>

      {/* Back Layer of Florist Tissue Paper Wrap */}
      <path
        d="M54 128 C78 96 110 82 140 82 C170 82 204 98 226 128 L176 232 L104 232 Z"
        fill={`url(#wrap-back-${uid})`}
        stroke={cardBorder}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M72 114 C96 92 120 84 140 84 C162 84 186 92 208 114"
        stroke={goldColor}
        strokeOpacity="0.45"
        strokeWidth="1.1"
        strokeDasharray="3 4"
      />

      {/* Fan of Slender Pointed Gangaw Foliage Leaves */}
      <g>
        {/* Top crown leaves */}
        <path
          d="M140 72 C132 42 132 22 140 10 C148 22 148 42 140 72 Z"
          fill={`url(#leaf-dark-${uid})`}
          stroke="#2F5936"
          strokeWidth="0.9"
        />
        <path
          d="M112 80 C92 52 80 34 74 20 C90 32 104 52 118 76 Z"
          fill={`url(#leaf-dark-${uid})`}
          stroke="#2F5936"
          strokeWidth="0.9"
        />
        <path
          d="M168 80 C188 52 200 34 206 20 C190 32 176 52 162 76 Z"
          fill={`url(#leaf-dark-${uid})`}
          stroke="#2F5936"
          strokeWidth="0.9"
        />

        {/* Wide sweeping side leaves */}
        <path
          d="M84 108 C54 90 34 78 18 76 C34 94 56 108 82 116 Z"
          fill={`url(#leaf-dark-${uid})`}
          stroke="#2F5936"
          strokeWidth="0.9"
        />
        <path
          d="M196 108 C226 90 246 78 262 76 C246 94 224 108 198 116 Z"
          fill={`url(#leaf-dark-${uid})`}
          stroke="#2F5936"
          strokeWidth="0.9"
        />

        {/* Mid drooping leaves */}
        <path
          d="M72 142 C46 136 26 138 14 146 C30 152 52 152 76 148 Z"
          fill={`url(#leaf-dark-${uid})`}
          stroke="#2F5936"
          strokeWidth="0.9"
        />
        <path
          d="M208 142 C234 136 254 138 266 146 C250 152 228 152 204 148 Z"
          fill={`url(#leaf-dark-${uid})`}
          stroke="#2F5936"
          strokeWidth="0.9"
        />

        {/* Lower framing leaves resting on wrap */}
        <path
          d="M86 164 C62 174 44 188 34 202 C54 194 74 180 94 168 Z"
          fill={`url(#leaf-dark-${uid})`}
          stroke="#2F5936"
          strokeWidth="0.9"
        />
        <path
          d="M194 164 C218 174 236 188 246 202 C226 194 206 180 186 168 Z"
          fill={`url(#leaf-dark-${uid})`}
          stroke="#2F5936"
          strokeWidth="0.9"
        />

        {/* Delicate Round Pale-Green Gangaw Flower Buds */}
        <circle cx="94" cy="48" r="5" fill="#CFE0AA" stroke="#629464" strokeWidth="1" />
        <circle cx="186" cy="48" r="5" fill="#CFE0AA" stroke="#629464" strokeWidth="1" />
        <circle cx="52" cy="112" r="4.5" fill="#CFE0AA" stroke="#629464" strokeWidth="1" />
        <circle cx="228" cy="112" r="4.5" fill="#CFE0AA" stroke="#629464" strokeWidth="1" />
      </g>

      {/* Lush Cluster of 8 Blooming Gangaw Flowers */}
      {BOUQUET_BLOOMS.map((b, bIdx) => (
        <g
          key={bIdx}
          transform={`translate(${b.x}, ${b.y}) rotate(${b.rotate}) scale(${b.scale})`}
        >
          {/* 4 Broad Creamy-White Ruffled Petals */}
          <path
            d="M-1 -2 C-15 -6 -22 -18 -18 -27 C-15 -33 -8 -32 -4 -27 C0 -29 4 -21 2 -4 Z"
            fill={`url(#petal-bq-${uid})`}
            stroke={accentColor}
            strokeOpacity="0.45"
            strokeWidth="1"
          />
          <path
            d="M1 -2 C4 -18 13 -28 24 -27 C30 -26 34 -20 31 -14 C34 -10 32 -4 25 0 C17 4 8 3 1 -2 Z"
            fill={`url(#petal-bq-${uid})`}
            stroke={accentColor}
            strokeOpacity="0.45"
            strokeWidth="1"
          />
          <path
            d="M-2 1 C-18 3 -27 13 -23 24 C-20 31 -13 33 -7 28 C-1 30 3 21 1 3 Z"
            fill={`url(#petal-bq-${uid})`}
            stroke={accentColor}
            strokeOpacity="0.45"
            strokeWidth="1"
          />
          <path
            d="M1 2 C4 17 11 29 21 29 C28 29 32 23 29 16 C32 10 27 4 19 1 C12 -1 5 0 1 2 Z"
            fill={`url(#petal-bq-${uid})`}
            stroke={accentColor}
            strokeOpacity="0.45"
            strokeWidth="1"
          />

          {/* Soft Petal Creases */}
          <path
            d="M2 1 Q15 -11 24 -19 M-2 2 Q-12 13 -17 22 M3 3 Q14 15 21 22"
            stroke="#E5DEC9"
            strokeWidth="0.85"
            strokeLinecap="round"
          />

          {/* Golden-Orange Stamen Dome */}
          <circle cx="2" cy="1" r="13.5" fill={`url(#stamen-bq-${uid})`} />
          {stamenAngles.map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            const r1 = 6;
            const r2 = idx % 2 === 0 ? 15.2 : 13;
            const x1 = 2 + Math.cos(rad) * r1;
            const y1 = 1 + Math.sin(rad) * r1;
            const x2 = 2 + Math.cos(rad) * r2;
            const y2 = 1 + Math.sin(rad) * r2;
            return (
              <g key={deg}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={idx % 2 === 0 ? "#FDE047" : "#F97316"}
                  strokeWidth="1"
                  strokeLinecap="round"
                />
                <circle
                  cx={x2}
                  cy={y2}
                  r="1.05"
                  fill={idx % 2 === 0 ? "#EA580C" : "#FACC15"}
                />
              </g>
            );
          })}
          <circle cx="2.5" cy="-0.5" r="4.2" fill="#FEF08A" fillOpacity="0.9" />
        </g>
      ))}

      {/* Front Layered Florist Paper Wrap Cone */}
      <g>
        {/* Left fold */}
        <path
          d="M54 148 L128 240 L108 308 L78 216 Z"
          fill={`url(#wrap-front-${uid})`}
          stroke={cardBorder}
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        {/* Right fold */}
        <path
          d="M226 148 L152 240 L172 308 L202 216 Z"
          fill={`url(#wrap-front-${uid})`}
          stroke={cardBorder}
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        {/* Center sculpted wrap body */}
        <path
          d="M72 162 Q140 198 208 162 L166 312 Q140 322 114 312 Z"
          fill={`url(#wrap-front-${uid})`}
          stroke={cardBorder}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        {/* Delicate gold edge highlight */}
        <path
          d="M78 167 Q140 201 202 167"
          stroke={goldColor}
          strokeOpacity="0.65"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </g>

      {/* Flowing Satin Ribbon & Bow */}
      <g>
        {/* Trailing silk ribbon tails */}
        <path
          d="M134 242 C120 268 106 288 94 318 C104 314 112 310 118 320 C125 294 132 268 138 244 Z"
          fill={accentColor}
          fillOpacity="0.88"
          stroke={accentColor}
          strokeWidth="1"
        />
        <path
          d="M146 242 C160 268 174 288 186 318 C176 314 168 310 162 320 C155 294 148 268 142 244 Z"
          fill={accentColor}
          fillOpacity="0.88"
          stroke={accentColor}
          strokeWidth="1"
        />

        {/* Waist band */}
        <path
          d="M114 234 Q140 245 166 234 L164 244 Q140 254 116 244 Z"
          fill={accentColor}
        />

        {/* Left & Right Satin Bow Loops */}
        <path
          d="M136 238 C110 218 92 224 96 242 C100 256 122 252 136 242 Z"
          fill={accentColor}
          stroke="#FFFFFF"
          strokeOpacity="0.35"
          strokeWidth="1"
        />
        <path
          d="M144 238 C170 218 188 224 184 242 C180 256 158 252 144 242 Z"
          fill={accentColor}
          stroke="#FFFFFF"
          strokeOpacity="0.35"
          strokeWidth="1"
        />

        {/* Golden Bow Knot Jewel */}
        <ellipse
          cx="140"
          cy="240"
          rx="7.5"
          ry="6"
          fill={goldColor}
          stroke="#FFFFFF"
          strokeOpacity="0.6"
          strokeWidth="1"
        />
      </g>

      {/* Subtle Floating Sparkles Around Bouquet */}
      <text
        x="34"
        y="52"
        fill={goldColor}
        fontSize="16"
        fontFamily="serif"
      >
        ✦
      </text>
      <text
        x="244"
        y="58"
        fill={accentColor}
        fontSize="14"
        fontFamily="serif"
      >
        ✧
      </text>
      <text
        x="246"
        y="196"
        fill={goldColor}
        fontSize="12"
        fontFamily="serif"
      >
        ✦
      </text>
    </svg>
  );
};
