import React, { useState } from "react";
import { Heart } from "lucide-react";
import { motion } from "motion/react";
import cakeOfferingImg from "../../assets/images/romantic_cake_offering_1796799128376.jpg";
import { MiniGangawFlower } from "./BurmeseOrchidIcon";
import { MoonTheme } from "./themes";

interface WelcomeEntranceProps {
  recipientName: string;
  theme: MoonTheme;
  iconAccent: string;
  onEnter: () => void;
}

export const WelcomeEntrance: React.FC<WelcomeEntranceProps> = ({
  recipientName,
  theme,
  iconAccent,
  onEnter,
}) => {
  const [imgError, setImgError] = useState(false);

  return (
    <motion.div
      key="welcome-entrance"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.03, y: -10 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-10 min-h-screen flex items-center justify-center px-4 py-10 sm:py-14"
    >
      <motion.section
        aria-label="Birthday Invitation Entrance"
        initial={{ opacity: 0, y: 22, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-[620px] rounded-[34px] border px-6 pt-11 pb-9 sm:px-10 sm:pt-12 sm:pb-11 shadow-[0_30px_80px_rgba(142,82,96,0.18)] text-center"
        style={{
          backgroundColor: theme.cardBg,
          borderColor: theme.cardBorder,
        }}
      >
        {/* Top Heart Wax-Seal Crest */}
        <div
          aria-hidden="true"
          className="absolute -top-5 left-1/2 -translate-x-1/2 w-11 h-11 rounded-full flex items-center justify-center shadow-md border-2"
          style={{
            backgroundColor: iconAccent,
            borderColor: theme.cardBg,
          }}
        >
          <Heart className="w-4 h-4 text-white fill-current" />
        </div>

        {/* Double Invitation Inner Borders */}
        <div
          aria-hidden="true"
          className="absolute inset-2.5 rounded-[26px] border pointer-events-none"
          style={{ borderColor: theme.cardInnerBorder }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-4 rounded-[20px] border border-dashed pointer-events-none opacity-65"
          style={{ borderColor: theme.goldAccent }}
        />

        {/* Subtle Corner Flourishes */}
        <span
          aria-hidden="true"
          className="absolute top-6 left-7 text-xs opacity-50 pointer-events-none"
          style={{ color: theme.goldAccent }}
        >
          ♡
        </span>
        <span
          aria-hidden="true"
          className="absolute top-6 right-7 text-xs opacity-50 pointer-events-none"
          style={{ color: theme.goldAccent }}
        >
          ♡
        </span>
        <span
          aria-hidden="true"
          className="absolute bottom-6 left-7 text-xs opacity-50 pointer-events-none"
          style={{ color: theme.goldAccent }}
        >
          ♡
        </span>
        <span
          aria-hidden="true"
          className="absolute bottom-6 right-7 text-xs opacity-50 pointer-events-none"
          style={{ color: theme.goldAccent }}
        >
          ♡
        </span>

        {/* Quiet Header Eyebrow */}
        <div className="relative flex items-center justify-center gap-2.5 mb-5">
          <span
            className="w-6 h-px"
            style={{ backgroundColor: theme.goldAccent }}
          />
          <p
            className="text-[11px] tracking-[0.24em] font-semibold uppercase"
            style={{ color: iconAccent }}
          >
            For My Beloved {recipientName}
          </p>
          <span
            className="w-6 h-px"
            style={{ backgroundColor: theme.goldAccent }}
          />
        </div>

        {/* Framed Romantic Illustration */}
        <div className="relative mx-auto max-w-[470px]">
          <div
            aria-hidden="true"
            className="hidden sm:block absolute -top-3.5 -left-3.5 z-20 pointer-events-none -rotate-12"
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
            className="hidden sm:block absolute -bottom-3 -right-3.5 z-20 pointer-events-none rotate-12"
          >
            <MiniGangawFlower
              accentColor={iconAccent}
              goldColor={theme.goldAccent}
              leafColor={theme.isDark ? "#76B67D" : "#5B8E62"}
              className="w-8 h-8 drop-shadow-sm"
            />
          </div>

          <figure
            className="relative aspect-[4/3] w-full rounded-[22px] overflow-hidden border shadow-[0_14px_38px_rgba(142,82,96,0.14)]"
            style={{
              borderColor: theme.cardBorder,
              backgroundColor: theme.bgTint,
            }}
          >
            {!imgError ? (
              <img
                src={cakeOfferingImg}
                alt={`A boy holding a glowing birthday cake and offering it warmly to ${recipientName}`}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div
                className="w-full h-full flex flex-col items-center justify-center p-6 text-center"
                style={{
                  background: `radial-gradient(circle at 50% 40%, ${theme.ambientOne}, ${theme.bgTint})`,
                }}
              >
                <Heart
                  className="w-12 h-12 mb-3 fill-current opacity-80"
                  style={{ color: iconAccent }}
                />
                <p
                  className="font-serif-editorial italic text-lg"
                  style={{ color: theme.textMain }}
                >
                  A Birthday Cake Offered With Love
                </p>
              </div>
            )}

            {/* Soft Edge Vignette for Painterly Integration */}
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none rounded-[22px]"
              style={{
                boxShadow: "inset 0 0 28px rgba(78, 46, 59, 0.14)",
              }}
            />
          </figure>
        </div>

        {/* Ornamental Heart Divider */}
        <div
          aria-hidden="true"
          className="relative flex items-center justify-center gap-3 mt-7 mb-5"
        >
          <span
            className="w-12 h-px"
            style={{ backgroundColor: theme.cardBorder }}
          />
          <Heart
            className="w-3.5 h-3.5 fill-current"
            style={{ color: iconAccent }}
          />
          <span
            className="w-12 h-px"
            style={{ backgroundColor: theme.cardBorder }}
          />
        </div>

        {/* English Romantic Calligraphy Message */}
        <h1
          className="relative font-serif-editorial text-[25px] sm:text-[34px] font-normal leading-[1.32] tracking-wide max-w-lg mx-auto px-2 text-balance"
          style={{ color: theme.textMain }}
        >
          Open the door of my heart with your love
        </h1>

        <p
          className="relative font-serif-editorial italic text-xs sm:text-sm mt-2.5 mb-7"
          style={{ color: theme.textMuted }}
        >
          A birthday surprise is waiting inside, made only for you
        </p>

        {/* Primary Romantic Entrance Button */}
        <div className="relative">
          <button
            type="button"
            onClick={onEnter}
            className="group inline-flex items-center justify-center gap-2.5 rounded-full px-8 py-3.5 text-white text-sm font-semibold tracking-wide shadow-[0_14px_30px_rgba(194,109,139,0.34)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_rgba(194,109,139,0.42)] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-4 whitespace-nowrap cursor-pointer"
            style={{
              backgroundColor: iconAccent,
              outlineColor: iconAccent,
            }}
          >
            <Heart className="w-4 h-4 fill-current transition-transform duration-200 group-hover:scale-110" />
            <span>Open My Heart</span>
          </button>
        </div>
      </motion.section>
    </motion.div>
  );
};
