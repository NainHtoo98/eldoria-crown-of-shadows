import React from "react";
import { Download, RotateCcw, Upload, X } from "lucide-react";
import { createZipBlob, ZipFileEntry } from "../../game/zipExport";
import { MOON_THEMES, THEME_LIST } from "./themes";
import { DEFAULT_MOON_DATA, MoonSiteData } from "./types";
import rawCss from "../../../public/assets/aistudio/style_1aaf44b9.css?raw";
import rawJs from "../../../public/assets/aistudio/script_233297ad.js?raw";
import rawReadme from "../../../public/assets/aistudio/README_12e6b6d4.txt?raw";

interface CustomizeDrawerProps {
  open: boolean;
  data: MoonSiteData;
  hasCustomSong: boolean;
  hasCakeVideo?: boolean;
  cakeVideoName?: string;
  onClose: () => void;
 onChange: React.Dispatch<React.SetStateAction<MoonSiteData>>;
  onReset: () => void;
  onUploadSong: (file: File) => void;
  onClearSong: () => void;
  onUploadCakeVideo?: (file: File) => void;
  onClearCakeVideo?: () => void;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildStaticHtml(data: MoonSiteData): string {
  const name = escapeHtml(data.recipientName || "Moon");
  const heroCopyHtml = escapeHtml(data.heroCopy).replace(/\n/g, "<br />");
  const paragraphsHtml = data.letterParagraphs
    .filter((p) => p.trim().length > 0)
    .map((p) => `        <p>${escapeHtml(p)}</p>`)
    .join("\n");

  const memoriesHtml = data.memories
    .map((m, idx) => {
      const fileRef = `assets/photo${idx + 1}.jpg`;
      return `        <figure class="memory-card"><img src="${fileRef}" alt="${escapeHtml(m.caption)}" onerror="this.style.display='none';this.nextElementSibling.style.display='grid'"><div class="photo-placeholder">♡<span>Add photo ${idx + 1}</span></div><figcaption>${escapeHtml(m.caption)}</figcaption></figure>`;
    })
    .join("\n");

  const timelineHtml = data.timeline
    .map(
      (item) =>
        `        <article class="timeline-item"><span class="timeline-dot">♡</span><div><p class="timeline-date">${escapeHtml(item.date)}</p><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.description)}</p></div></article>`
    )
    .join("\n");

  const theme = MOON_THEMES[data.themeId] ?? MOON_THEMES["rose-gold"];
  const activeBg = data.customBgColor || theme.bgCanvas;
  const activeIcon = data.customIconColor || theme.accent;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="theme-color" content="${activeBg}" />
  <title>Deeply Love for ${name}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Great+Vibes&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500;1,600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="style.css" />
  <style>
    body{background:${activeBg}!important;color:${theme.textMain}!important}
    .letter-section,.cake-section{background:${theme.bgTint}!important}
    .letter-card{background:${theme.cardBg}!important;border-color:${theme.cardBorder}!important;border-radius:30px!important;box-shadow:0 24px 64px rgba(142,82,96,0.12)!important}
    .primary-button{background:${activeIcon}!important}
    .brand,.eyebrow,.hero h1 em,.section-heading h2 em,.closing h2 em,.timeline-dot,.closing-heart,.floating-heart{color:${activeIcon}!important}
    .candle{background:repeating-linear-gradient(142deg,#ffffff 0 7px,${theme.goldAccent}85 7px 9px)!important;border-radius:6px 6px 2px 2px!important;box-shadow:inset 0 8px 8px rgba(255,255,255,0.9),0 2px 0 ${theme.goldAccent}!important}
    .candle:nth-child(2){height:52px!important;margin-top:-8px!important}
    .flame{width:13px!important;height:22px!important;top:-24px!important;border-radius:50% 50% 50% 50%/68% 68% 32% 32%!important;transform:none!important;background:radial-gradient(circle at 50% 62%,#ffffff 0%,#ffffff 72%,#e6eeff 100%)!important;box-shadow:0 0 12px #ffffff,0 0 28px rgba(255,255,255,0.92)!important}
    .memory-grid{display:grid!important;grid-template-columns:repeat(4,1fr)!important;gap:22px;max-width:1040px!important}
    .memory-card{border-radius:24px!important;padding:12px 12px 18px!important;border:1px solid ${theme.cardBorder}!important;background:${theme.cardBg}!important;box-shadow:0 16px 40px rgba(142,82,96,0.10)!important}
    .memory-card img,.memory-card .photo-placeholder{border-radius:16px!important}
    .memory-card:first-child{grid-column:span 2;grid-row:span 2;border-radius:30px!important;padding:18px 18px 22px!important}
    .memory-card:first-child img,.memory-card:first-child .photo-placeholder{height:420px!important;border-radius:140px 140px 22px 22px!important}
    .memory-card:nth-child(3) img,.memory-card:nth-child(4) img,.memory-card:nth-child(6) img,.memory-card:nth-child(8) img{border-radius:96px 96px 16px 16px!important}
    .memory-card:nth-child(even){transform:rotate(-1.5deg)}
    .memory-card:nth-child(odd):not(:first-child){transform:rotate(1.5deg)}
    @media(max-width:760px){.memory-grid{grid-template-columns:1fr!important}.memory-card:first-child{grid-column:span 1;grid-row:span 1}}
    @keyframes ageTopperRise{0%{opacity:0;transform:translate(-50%,26px) scale(0.65)}100%{opacity:1;transform:translate(-50%,0) scale(1)}}
    @keyframes ageTopperHover{0%,100%{transform:translate(-50%,0)}50%{transform:translate(-50%,-7px)}}
    .age-over-cake{display:none;position:absolute;top:-24px;left:50%;transform:translateX(-50%);z-index:20;width:300px;height:248px;text-align:center;pointer-events:none;filter:drop-shadow(0 16px 30px rgba(142,82,96,0.22))}
    .age-over-cake.is-visible{display:block;animation:ageTopperRise .55s cubic-bezier(.22,1,.36,1) forwards,ageTopperHover 2.8s ease-in-out .55s infinite}
    .welcome-gate{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:24px;background:${activeBg};transition:opacity .55s ease,visibility .55s ease}
    .welcome-gate.is-hidden{opacity:0;visibility:hidden;pointer-events:none}
    .welcome-card{position:relative;max-width:560px;width:100%;background:${theme.cardBg};border:1px solid ${theme.cardBorder};border-radius:32px;padding:44px 28px 36px;text-align:center;box-shadow:0 28px 72px rgba(142,82,96,0.18)}
  </style>
</head>
<body>
  <div class="welcome-gate" id="welcomeGate">
    <div class="welcome-card">
      <div style="position:absolute;top:-20px;left:50%;transform:translateX(-50%);width:40px;height:40px;border-radius:999px;background:${activeIcon};border:2px solid ${theme.cardBg};color:#fff;display:flex;align-items:center;justify-content:center;font-size:16px;">♥</div>
      <div style="max-width:380px;margin:0 auto 20px;border-radius:20px;overflow:hidden;border:1px solid ${theme.cardBorder};background:${theme.bgTint};padding:18px;">
        <svg viewBox="0 0 360 220" width="100%" style="display:block;height:auto;" xmlns="http://www.w3.org/2000/svg">
          <rect width="360" height="220" rx="14" fill="${theme.bgTint}"/>
          <circle cx="95" cy="82" r="24" fill="#F2C8B8"/><path d="M72 78 C74 52 116 52 118 78 C110 64 82 64 72 78 Z" fill="#5D3A34"/><path d="M62 190 C62 140 76 116 95 116 C114 116 128 140 128 190 Z" fill="#6B8361"/>
          <circle cx="265" cy="88" r="22" fill="#F5CFC0"/><path d="M242 94 C242 58 288 58 288 106 C284 82 246 82 242 94 Z" fill="#5D3A34"/><path d="M234 190 C234 142 246 118 265 118 C284 118 296 142 296 190 Z" fill="#E397A8"/>
          <rect x="148" y="122" width="64" height="32" rx="7" fill="#FFFDFD" stroke="${theme.cardBorder}"/><rect x="142" y="152" width="76" height="8" rx="4" fill="${theme.goldAccent}"/>
          <rect x="166" y="103" width="4" height="19" rx="2" fill="#F6DCE4"/><ellipse cx="168" cy="98" rx="3.5" ry="6" fill="#FFFFFF"/><rect x="178" y="99" width="4" height="23" rx="2" fill="#F6DCE4"/><ellipse cx="180" cy="94" rx="3.5" ry="6" fill="#FFFFFF"/><rect x="190" y="103" width="4" height="19" rx="2" fill="#F6DCE4"/><ellipse cx="192" cy="98" rx="3.5" ry="6" fill="#FFFFFF"/>
        </svg>
      </div>
      <p style="font-family:'Great Vibes','Playfair Display',serif;font-size:36px;font-weight:400;line-height:1.3;color:${theme.textMain};margin:0 0 18px;">Open the door of my heart with your love</p>
      <button type="button" id="openHeartBtn" class="primary-button" style="border:none;cursor:pointer;">♥ Open My Heart</button>
    </div>
  </div>
  <div class="ambient ambient-one"></div>
  <div class="ambient ambient-two"></div>
  <div id="hearts-layer" aria-hidden="true"></div>

  <header class="topbar">
    <a class="brand" href="#home">♡ <span>for ${name}</span></a>
    <button class="music-button" id="musicToggle" type="button" aria-pressed="false">
      <span class="music-icon">♫</span><span id="musicLabel">Play our song</span>
    </button>
    <audio id="backgroundMusic" loop preload="none">
      <source src="assets/our-song.mp3" type="audio/mpeg" />
    </audio>
  </header>

  <main>
    <section class="hero section" id="home">
      <div class="hero-kicker"><span></span> ${escapeHtml(data.heroKicker)} <span></span></div>
      <p class="eyebrow">${escapeHtml(data.heroEyebrow)}</p>
      <h1>Deeply Love<br><em>for ${name}</em></h1>
      <p class="hero-copy">${heroCopyHtml}</p>
      <a class="primary-button" href="#letter">Open your birthday surprise <span>♡</span></a>
      <div class="hero-note">${escapeHtml(data.heroNote)}</div>
      <figure style="position:relative;margin:28px auto 0;width:210px;padding:14px 14px 18px;border-radius:115px 115px 26px 26px;background:${theme.cardBg};border:1px solid ${theme.cardBorder};box-shadow:0 22px 50px rgba(142,82,96,0.16);transform:rotate(-3deg);">
        <div style="position:relative;aspect-ratio:4/5;width:100%;border-radius:102px 102px 18px 18px;overflow:hidden;border:1px solid ${theme.cardInnerBorder};background:${theme.bgTint};">
          <img src="assets/hero-photo.jpg" alt="${name}" style="width:100%;height:100%;object-fit:cover;display:block;" onerror="this.style.display='none';this.nextElementSibling.style.display='grid'" />
          <div style="display:none;place-items:center;width:100%;height:100%;background:${theme.bgTint};color:${activeIcon};font-family:'Playfair Display',serif;font-style:italic;font-size:13px;padding:12px;text-align:center;">Add ${name}'s Photo<br><span style="font-size:11px;opacity:0.7;">assets/hero-photo.jpg</span></div>
        </div>
        <figcaption style="font-family:'Playfair Display',serif;font-style:italic;font-size:13px;color:${theme.textMain};margin-top:10px;">My ${name} <span style="color:${activeIcon};">♥</span></figcaption>
      </figure>
      <div class="moon-orbit" aria-hidden="true" style="display:flex;align-items:center;justify-content:center;width:210px;height:255px;border:none;background:none;top:14%;right:5%;"><svg viewBox="0 0 280 340" width="210" height="255" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M54 128 C78 96 110 82 140 82 C170 82 204 98 226 128 L176 232 L104 232 Z" fill="${theme.bgTint}" stroke="${theme.cardBorder}" stroke-width="1.4"/><path d="M140 72 C132 42 132 22 140 10 C148 22 148 42 140 72 Z" fill="#5B8E62"/><path d="M112 80 C92 52 80 34 74 20 C90 32 104 52 118 76 Z" fill="#5B8E62"/><path d="M168 80 C188 52 200 34 206 20 C190 32 176 52 162 76 Z" fill="#5B8E62"/><path d="M84 108 C54 90 34 78 18 76 C34 94 56 108 82 116 Z" fill="#5B8E62"/><path d="M196 108 C226 90 246 78 262 76 C246 94 224 108 198 116 Z" fill="#5B8E62"/><g transform="translate(142, 62)"><circle cx="0" cy="0" r="24" fill="#FFFFFF" stroke="${activeIcon}" stroke-opacity="0.4"/><circle cx="0" cy="0" r="12" fill="#F59E0B"/><circle cx="0" cy="0" r="5" fill="#FDE047"/></g><g transform="translate(106, 112)"><circle cx="0" cy="0" r="26" fill="#FFFFFF" stroke="${activeIcon}" stroke-opacity="0.4"/><circle cx="0" cy="0" r="13" fill="#F59E0B"/><circle cx="0" cy="0" r="5.5" fill="#FDE047"/></g><g transform="translate(172, 114)"><circle cx="0" cy="0" r="25" fill="#FFFFFF" stroke="${activeIcon}" stroke-opacity="0.4"/><circle cx="0" cy="0" r="12.5" fill="#F59E0B"/><circle cx="0" cy="0" r="5" fill="#FDE047"/></g><g transform="translate(140, 144)"><circle cx="0" cy="0" r="23" fill="#FFFFFF" stroke="${activeIcon}" stroke-opacity="0.4"/><circle cx="0" cy="0" r="11" fill="#F59E0B"/><circle cx="0" cy="0" r="4.5" fill="#FDE047"/></g><path d="M72 162 Q140 198 208 162 L166 312 Q140 322 114 312 Z" fill="${theme.cardBg}" stroke="${theme.cardBorder}" stroke-width="1.4"/><path d="M134 242 C120 268 106 288 94 318 L118 320 Z" fill="${activeIcon}"/><path d="M146 242 C160 268 174 288 186 318 L162 320 Z" fill="${activeIcon}"/><path d="M136 238 C110 218 92 224 96 242 C100 256 122 252 136 242 Z" fill="${activeIcon}"/><path d="M144 238 C170 218 188 224 184 242 C180 256 158 252 144 242 Z" fill="${activeIcon}"/><ellipse cx="140" cy="240" rx="7.5" ry="6" fill="${theme.goldAccent}"/></svg></div>
      <div class="scroll-cue">SCROLL TO FEEL THE LOVE <span>↓</span></div>
    </section>

    <section class="section letter-section" id="letter">
      <div class="section-heading">
        <p class="eyebrow">A LETTER FROM MY HEART</p>
        <h2>For you, <em>${name}.</em></h2>
        <p>Some feelings are too big for a message, but I'll try.</p>
      </div>
      <article class="letter-card">
        <div class="letter-top">♡ <span>A little love letter</span> ♡</div>
        <p class="salutation">${escapeHtml(data.letterSalutation)}</p>
${paragraphsHtml}
        <p class="letter-final">${escapeHtml(data.letterClosingLine)}</p>
        <p class="signature">${escapeHtml(data.letterSignature)} <span>♡</span></p>
      </article>
    </section>

    <section class="section memories-section" id="memories">
      <div class="section-heading">
        <p class="eyebrow">LITTLE MOMENTS, BIG LOVE</p>
        <h2>Our <em>memories.</em></h2>
        <p>Every picture holds a piece of my favorite story.</p>
      </div>
      <div class="memory-grid">
${memoriesHtml}
      </div>
    </section>

    <section class="section cake-section" id="cake">
      <div class="section-heading">
        <p class="eyebrow">MAKE A WISH</p>
        <h2>A cake made <em>for you.</em></h2>
        <p>Close your eyes, make a wish, then tap the button.</p>
      </div>
      <div style="max-width:1040px;margin:0 auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:36px;align-items:center;">
        <div>
          <div class="cake-stage" style="position:relative;padding-top:138px;">
            <div id="birthdayAgeReveal" class="age-over-cake">
              <svg viewBox="0 0 320 265" width="300" height="248" style="display:block;">
                <path d="M 160 48 C 138 10, 56 8, 28 58 C 4 102, 26 168, 160 248 C 294 168, 316 102, 292 58 C 264 8, 182 10, 160 48 Z" fill="${theme.cardBg}" stroke="${theme.cardBorder}" stroke-width="2" />
                <path d="M 160 48 C 138 10, 56 8, 28 58 C 4 102, 26 168, 160 248 C 294 168, 316 102, 292 58 C 264 8, 182 10, 160 48 Z" transform="translate(160, 132) scale(0.91) translate(-160, -132)" fill="none" stroke="${theme.goldAccent}" stroke-opacity="0.72" stroke-width="1.2" stroke-dasharray="3 3" />
              </svg>
              <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:8px 20px 26px;">
                <p style="font-family:'Playfair Display',serif;font-size:44px;font-weight:700;color:${activeIcon};margin:0;line-height:1;">${escapeHtml(data.birthdayAge || "35")}</p>
                <p style="font-family:'Playfair Display',serif;font-style:italic;font-size:15px;color:${theme.textMain};margin:6px 0 0;white-space:nowrap;"><span style="color:${theme.isDark ? "#60A5FA" : "#1E3A8A"};">♥</span> Happy Birthday My ${name} <span style="color:${theme.isDark ? "#60A5FA" : "#1E3A8A"};">♥</span></p>
              </div>
            </div>
            <div class="cake-glow"></div>
            <div class="cake">
              <div class="candles"><i class="candle"><b class="flame"></b></i><i class="candle"><b class="flame"></b></i><i class="candle"><b class="flame"></b></i></div>
              <div class="cake-top"></div><div class="cake-middle"></div><div class="cake-bottom"></div><div class="cake-plate"></div>
            </div>
          </div>
          <button class="primary-button" id="wishButton" type="button">Blow the candles ✨</button>
          <p class="wish-message" id="wishMessage" aria-live="polite" style="display:none;">Wish made! May all your dreams come true, ${name}. ♡</p>
        </div>
        <div id="videoAfterWish" style="display:none;position:relative;max-width:440px;width:100%;margin:0 auto;background:${theme.cardBg};border:1px solid ${theme.cardBorder};border-radius:30px;padding:36px 22px 24px;box-shadow:0 22px 54px rgba(142,82,96,0.12);">
          <div style="position:absolute;top:-18px;left:50%;transform:translateX(-50%);width:36px;height:36px;border-radius:999px;background:${activeIcon};border:2px solid ${theme.cardBg};color:#fff;display:flex;align-items:center;justify-content:center;font-size:14px;">♥</div>
          <p style="font-size:10px;letter-spacing:0.22em;font-weight:700;color:${activeIcon};margin:0 0 6px;">A VIDEO MEMORY</p>
          <p style="font-family:'Playfair Display',serif;font-size:21px;color:${theme.textMain};margin:0 0 14px;">Our favorite <em style="color:${activeIcon};">moment</em></p>
          <video controls playsinline style="width:100%;aspect-ratio:4/3;border-radius:18px;background:#111;display:block;border:1px solid ${theme.cardBorder};">
            <source src="assets/our-memory.mp4" type="video/mp4" />
          </video>
          <p style="font-family:'Playfair Display',serif;font-style:italic;font-size:13px;color:${theme.textMuted};margin:14px 0 0;">${escapeHtml(data.cakeVideoCaption || "A moment worth replaying forever ♥")}</p>
        </div>
      </div>
      <div id="celebrationRevealCard" style="display:none;position:relative;max-width:440px;margin:34px auto 0;background:${theme.cardBg};border:1px solid ${theme.cardBorder};border-radius:28px;padding:34px 28px 26px;box-shadow:0 20px 52px rgba(142,82,96,0.12);">
        <div style="position:absolute;top:-18px;left:50%;transform:translateX(-50%);width:36px;height:36px;border-radius:999px;background:${activeIcon};border:2px solid ${theme.cardBg};color:#fff;display:flex;align-items:center;justify-content:center;font-size:14px;">♥</div>
        <p style="font-family:'Playfair Display',serif;font-size:20px;color:${theme.textMain};margin:0 0 10px;">✦ ${escapeHtml(data.celebrationHeading || "CELEBRATING YOUR DAY")} ✦</p>
        <p style="font-family:'Playfair Display',serif;font-style:italic;font-size:14px;color:${theme.textMuted};margin:0;">${escapeHtml(data.celebrationMessage || "")}</p>
      </div>
    </section>

    <section class="section timeline-section" id="timeline">
      <div class="section-heading">
        <p class="eyebrow">OUR STORY SO FAR</p>
        <h2>Little chapters of <em>us.</em></h2>
        <p>A few moments in a story I never want to end.</p>
      </div>
      <div class="timeline">
${timelineHtml}
      </div>
    </section>

    <section class="closing section">
      <div class="closing-heart">♡</div>
      <p class="eyebrow">ONE LAST THING</p>
      <h2>Happy Birthday,<br /><em>my beautiful ${name}.</em></h2>
      <p>May your world be as lovely as the light you bring into mine.</p>
      <div class="closing-sign">With all my love <span>♥</span></div>
    </section>
  </main>

  <footer>Made with love, for ${name} <span>♡</span></footer>
  <script src="script.js"></script>
  <script>
    document.getElementById("openHeartBtn")?.addEventListener("click",function(){var g=document.getElementById("welcomeGate");if(g)g.classList.add("is-hidden");});
    document.getElementById("wishButton")?.addEventListener("click",function(){var el=document.getElementById("birthdayAgeReveal");if(el)el.classList.add("is-visible");var wm=document.getElementById("wishMessage");if(wm)wm.style.display="block";var vw=document.getElementById("videoAfterWish");if(vw)vw.style.display="block";var cr=document.getElementById("celebrationRevealCard");if(cr)cr.style.display="block";});
    (function(){
      var layer=document.getElementById("hearts-layer");
      if(!layer)return;
      var flowerSvg='<svg viewBox="0 0 36 36" width="24" height="24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M11 24 C6 27 3 31 4 33 C8 32 12 29 14 25 Z" fill="#5B8E62"/><path d="M25 12 C29 7 32 4 34 3 C33 7 30 11 26 14 Z" fill="#5B8E62"/><path d="M18 18 C12 16 7 12 8 7.5 C9 5 12.5 5 15 7 C17 9 18 13 18 18 Z" fill="#FFFFFF" stroke="${activeIcon}" stroke-opacity="0.45"/><path d="M18 18 C19 12 22 7 26.5 7.5 C29 8 30.5 10.5 29.5 13.5 C28.5 16.5 23.5 18 18 18 Z" fill="#FFFDF7" stroke="${activeIcon}" stroke-opacity="0.45"/><path d="M18 18 C12 18.5 7.5 22 8 26.5 C8.5 29.5 12 31 15 29 C17.5 27 18 22.5 18 18 Z" fill="#FFFDF7" stroke="${activeIcon}" stroke-opacity="0.45"/><path d="M18 18 C19 23.5 21 29 25.5 29.5 C28.5 29.5 30.5 26.5 29.5 23 C28 19.5 23 18 18 18 Z" fill="#FFFFFF" stroke="${activeIcon}" stroke-opacity="0.45"/><circle cx="18.3" cy="18" r="5.6" fill="#F59E0B"/><circle cx="18.3" cy="17.8" r="3.2" fill="#FDE047"/></svg>';
      new MutationObserver(function(muts){muts.forEach(function(m){m.addedNodes.forEach(function(n){if(n.nodeType===1&&!n.dataset.gangaw){n.dataset.gangaw="1";n.innerHTML=flowerSvg;}});});}).observe(layer,{childList:true});
    })();
  </script>
</body>
</html>
`;
}

export const CustomizeDrawer: React.FC<CustomizeDrawerProps> = ({
  open,
  data,
  hasCustomSong,
  hasCakeVideo,
  cakeVideoName,
  onClose,
  onChange,
  onReset,
  onUploadSong,
  onClearSong,
  onUploadCakeVideo,
  onClearCakeVideo,
}) => {
  if (!open) return null;

 
const handlePhotoUpload = (index: number, file?: File) => {
  if (!file) return;

  const reader = new FileReader();

  reader.onload = () => {
    const originalUrl = String(reader.result);
    const image = new Image();

    image.onload = () => {
      const maxSize = 1400;
      const scale = Math.min(
        1,
        maxSize / Math.max(image.width, image.height)
      );

      const canvas = document.createElement("canvas");
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);

      const ctx = canvas.getContext("2d");

      if (!ctx) {
        console.error("Canvas context unavailable");
        return;
      }

      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

      const compressedUrl = canvas.toDataURL("image/jpeg", 0.82);

      onChange((prev) => ({
        ...prev,
        memories: prev.memories.map((m, i) =>
          i === index
            ? { ...m, imageDataUrl: compressedUrl }
            : m
        ),
      }));
    };

    image.onerror = () => {
      console.error("Image processing failed");
    };

    image.src = originalUrl;
  };

  reader.onerror = () => {
    console.error("File reading failed");
  };

  reader.readAsDataURL(file);
};

  const handleExportStaticZip = () => {
    const entries: ZipFileEntry[] = [
      { path: "deeply-love-for-moon/index.html", content: buildStaticHtml(data) },
      { path: "deeply-love-for-moon/style.css", content: rawCss },
      { path: "deeply-love-for-moon/script.js", content: rawJs },
      { path: "deeply-love-for-moon/README.txt", content: rawReadme },
    ];
    const blob = createZipBlob(entries);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "deeply-love-for-moon.zip";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#4e303d]/30 backdrop-blur-xs">
      <div className="w-full max-w-lg bg-[#fffdfd] h-full shadow-2xl border-l border-[#f3dfe5] flex flex-col">
        <div className="px-6 py-5 border-b border-[#f3dfe5] flex items-center justify-between">
          <div>
            <h2 className="font-serif-editorial text-xl font-semibold text-[#583747]">
              Personalize Birthday Page
            </h2>
            <p className="text-xs text-[#886c78] mt-0.5">
              Changes save automatically in your browser.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="p-2 rounded-lg text-[#886c78] hover:text-[#583747] hover:bg-[#fff1f4] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Background & Birthday Icon Colors */}
          <div className="space-y-3 pb-4 border-b border-[#f3dfe5]">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold tracking-widest uppercase text-[#b77890]">
                Background &amp; Icon Style
              </h3>
              {(data.customBgColor || data.customIconColor) && (
                <button
                  type="button"
                  onClick={() =>
                    onChange({ ...data, customBgColor: null, customIconColor: null })
                  }
                  className="text-xs text-[#9e5d75] hover:underline"
                >
                  Reset custom colors
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {THEME_LIST.map((t) => {
                const selected = data.themeId === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() =>
                      onChange({
                        ...data,
                        themeId: t.id,
                        customBgColor: null,
                        customIconColor: null,
                      })
                    }
                    className={`flex items-center gap-2.5 p-2.5 rounded-lg border text-left transition-colors ${
                      selected
                        ? "border-[#bd7892] bg-[#fff1f4]"
                        : "border-[#eedbe2] bg-[#fffafa] hover:border-[#d9a7b8]"
                    }`}
                  >
                    <span
                      className="w-6 h-6 rounded-full border border-black/10 shrink-0 flex items-center justify-center"
                      style={{ backgroundColor: t.bgCanvas }}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: t.accent }}
                      />
                    </span>
                    <span className="text-xs font-medium text-[#4e303d] truncate">
                      {t.name}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <label className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-[#e8c6d1] bg-[#fff9fb] cursor-pointer">
                <span className="text-xs font-medium text-[#684455]">Background</span>
                <input
                  type="color"
                  value={data.customBgColor || (MOON_THEMES[data.themeId] ?? MOON_THEMES["rose-gold"]).bgCanvas}
                  onChange={(e) => onChange({ ...data, customBgColor: e.target.value })}
                  className="w-7 h-6 border-0 bg-transparent cursor-pointer"
                />
              </label>
              <label className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-[#e8c6d1] bg-[#fff9fb] cursor-pointer">
                <span className="text-xs font-medium text-[#684455]">Birthday Icons</span>
                <input
                  type="color"
                  value={data.customIconColor || (MOON_THEMES[data.themeId] ?? MOON_THEMES["rose-gold"]).accent}
                  onChange={(e) => onChange({ ...data, customIconColor: e.target.value })}
                  className="w-7 h-6 border-0 bg-transparent cursor-pointer"
                />
              </label>
            </div>
          </div>

          {/* Recipient & Hero */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold tracking-widest uppercase text-[#b77890]">
              Recipient &amp; Greeting
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#684455] mb-1">
                  Recipient Name
                </label>
                <input
                  type="text"
                  value={data.recipientName}
                  onChange={(e) => onChange({ ...data, recipientName: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#e8c6d1] bg-[#fff9fb] text-[#4e303d] focus:outline-none focus:border-[#bd7892]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#684455] mb-1">
                  Birthday Age
                </label>
                <input
                  type="text"
                  value={data.birthdayAge}
                  onChange={(e) => onChange({ ...data, birthdayAge: e.target.value })}
                  placeholder="35"
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#e8c6d1] bg-[#fff9fb] text-[#4e303d] focus:outline-none focus:border-[#bd7892]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#684455] mb-1">
                  Birthday Date
                </label>
                <input
                  type="text"
                  value={data.birthdayDate}
                  onChange={(e) => onChange({ ...data, birthdayDate: e.target.value })}
                  placeholder="December 8, 2026"
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#e8c6d1] bg-[#fff9fb] text-[#4e303d] focus:outline-none focus:border-[#bd7892]"
                />
              </div>
            </div>
            <div className="flex items-center justify-between gap-3 p-3 rounded-lg border border-[#e8c6d1] bg-[#fff9fb]">
              <div className="flex items-center gap-3 min-w-0">
                {data.heroPhotoDataUrl ? (
                  <img
                    src={data.heroPhotoDataUrl}
                    alt={data.recipientName}
                    className="w-11 h-11 rounded-lg object-cover border border-[#e8c6d1] shrink-0"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-lg bg-[#fff1f4] border border-dashed border-[#d9a7b8] flex items-center justify-center text-xs text-[#9e5d75] shrink-0">
                    ♡
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#4e303d]">
                    Birthday Person Photo (Hero Left)
                  </p>
                  <p className="text-[11px] text-[#886c78] truncate">
                    {data.heroPhotoDataUrl ? "Photo uploaded" : "Appears beside Deeply Love for Moon"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <label className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#e8c6d1] bg-white hover:bg-[#fff1f4] text-xs font-medium text-[#9e5d75] cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  {data.heroPhotoDataUrl ? "Change" : "Upload"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () =>
                        onChange({ ...data, heroPhotoDataUrl: String(reader.result) });
                      reader.readAsDataURL(file);
                      e.target.value = "";
                    }}
                  />
                </label>
                {data.heroPhotoDataUrl && (
                  <button
                    type="button"
                    onClick={() => onChange({ ...data, heroPhotoDataUrl: null })}
                    className="text-xs text-[#886c78] hover:text-[#583747]"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#684455] mb-1">
                Top Eyebrow
              </label>
              <input
                type="text"
                value={data.heroEyebrow}
                onChange={(e) => onChange({ ...data, heroEyebrow: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#e8c6d1] bg-[#fff9fb] text-[#4e303d] focus:outline-none focus:border-[#bd7892]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#684455] mb-1">
                Intro Message
              </label>
              <textarea
                rows={2}
                value={data.heroCopy}
                onChange={(e) => onChange({ ...data, heroCopy: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#e8c6d1] bg-[#fff9fb] text-[#4e303d] focus:outline-none focus:border-[#bd7892]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#684455] mb-1">
                Celebration Card Title
              </label>
              <input
                type="text"
                value={data.celebrationHeading}
                onChange={(e) => onChange({ ...data, celebrationHeading: e.target.value })}
                placeholder="CELEBRATING YOUR DAY"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#e8c6d1] bg-[#fff9fb] text-[#4e303d] focus:outline-none focus:border-[#bd7892]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#684455] mb-1">
                Celebration Card Message
              </label>
              <textarea
                rows={2}
                value={data.celebrationMessage}
                onChange={(e) => onChange({ ...data, celebrationMessage: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#e8c6d1] bg-[#fff9fb] text-[#4e303d] focus:outline-none focus:border-[#bd7892]"
              />
            </div>
          </div>

          {/* Love Letter */}
          <div className="space-y-3 pt-4 border-t border-[#f3dfe5]">
            <h3 className="text-xs font-bold tracking-widest uppercase text-[#b77890]">
              Love Letter
            </h3>
            <div>
              <label className="block text-xs font-medium text-[#684455] mb-1">
                Salutation
              </label>
              <input
                type="text"
                value={data.letterSalutation}
                onChange={(e) => onChange({ ...data, letterSalutation: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#e8c6d1] bg-[#fff9fb] text-[#4e303d] focus:outline-none focus:border-[#bd7892]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#684455] mb-1">
                Letter Paragraphs (separate with blank line)
              </label>
              <textarea
                rows={6}
                value={data.letterParagraphs.join("\n\n")}
                onChange={(e) =>
                  onChange({
                    ...data,
                    letterParagraphs: e.target.value.split(/\n{2,}/),
                  })
                }
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#e8c6d1] bg-[#fff9fb] text-[#4e303d] focus:outline-none focus:border-[#bd7892]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#684455] mb-1">
                  Closing Line
                </label>
                <input
                  type="text"
                  value={data.letterClosingLine}
                  onChange={(e) => onChange({ ...data, letterClosingLine: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#e8c6d1] bg-[#fff9fb] text-[#4e303d] focus:outline-none focus:border-[#bd7892]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#684455] mb-1">
                  Signature
                </label>
                <input
                  type="text"
                  value={data.letterSignature}
                  onChange={(e) => onChange({ ...data, letterSignature: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#e8c6d1] bg-[#fff9fb] text-[#4e303d] focus:outline-none focus:border-[#bd7892]"
                />
              </div>
            </div>
          </div>

          {/* Memory Photos */}
          <div className="space-y-3 pt-4 border-t border-[#f3dfe5]">
            <h3 className="text-xs font-bold tracking-widest uppercase text-[#b77890]">
              Memory Photos & Captions
            </h3>
            {data.memories.map((mem, idx) => (
              <div
                key={mem.id}
                className="p-3.5 rounded-xl bg-[#fff8f8] border border-[#f3dfe5] space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#583747]">
                    Memory Photo {idx + 1}
                  </span>
                  <div className="flex items-center gap-2">
                    {mem.imageDataUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          const next = data.memories.map((m, i) =>
                            i === idx ? { ...m, imageDataUrl: null } : m
                          );
                          onChange({ ...data, memories: next });
                        }}
                        className="text-xs text-[#9e5d75] hover:underline"
                      >
                        Remove photo
                      </button>
                    )}
                    <label className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#bd7892] hover:bg-[#a96580] text-white text-xs font-medium cursor-pointer transition-colors">
                      <Upload className="w-3 h-3" />
                      Choose image
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handlePhotoUpload(idx, e.target.files?.[0])}
                      />
                    </label>
                  </div>
                </div>
                <input
                  type="text"
                  value={mem.caption}
                  onChange={(e) => {
                    const next = data.memories.map((m, i) =>
                      i === idx ? { ...m, caption: e.target.value } : m
                    );
                    onChange({ ...data, memories: next });
                  }}
                  placeholder="Photo caption"
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-[#e8c6d1] bg-white text-[#4e303d] focus:outline-none focus:border-[#bd7892]"
                />
              </div>
            ))}
          </div>

          {/* Background Song */}
          <div className="space-y-2.5 pt-4 border-t border-[#f3dfe5]">
            <h3 className="text-xs font-bold tracking-widest uppercase text-[#b77890]">
              Our Song (Optional MP3)
            </h3>
            <p className="text-xs text-[#886c78]">
              By default, clicking Play our song plays a gentle built-in music-box birthday melody. You can also upload your own audio file.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#e8c6d1] bg-[#fff9fb] hover:bg-[#fff1f4] text-[#9e5d75] text-xs font-semibold cursor-pointer transition-colors">
                <Upload className="w-3.5 h-3.5" />
                Upload MP3 / Audio
                <input
                  type="file"
                  accept="audio/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) onUploadSong(file);
                  }}
                />
              </label>
              {hasCustomSong && (
                <button
                  type="button"
                  onClick={onClearSong}
                  className="px-3 py-2 text-xs text-[#9e5d75] hover:underline"
                >
                  Use built-in music box
                </button>
              )}
            </div>
          </div>

          {/* Video Memory (Reveals After Blowing Candles) */}
          {onUploadCakeVideo && (
            <div className="space-y-2.5 pt-4 border-t border-[#f3dfe5]">
              <h3 className="text-xs font-bold tracking-widest uppercase text-[#b77890]">
                Video Memory (Appears After Blowing Candles)
              </h3>
              <p className="text-xs text-[#886c78]">
                Pre-upload your special video here so it reveals beside the cake right after she blows out the candles.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#e8c6d1] bg-[#fff9fb] hover:bg-[#fff1f4] text-[#9e5d75] text-xs font-semibold cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  {hasCakeVideo ? "Change Video" : "Upload Video"}
                  <input
                    type="file"
                    accept="video/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) onUploadCakeVideo(file);
                      e.target.value = "";
                    }}
                  />
                </label>
                {hasCakeVideo && onClearCakeVideo && (
                  <button
                    type="button"
                    onClick={onClearCakeVideo}
                    className="px-3 py-2 text-xs text-[#9e5d75] hover:underline"
                  >
                    Remove ({cakeVideoName || "video"})
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Timeline */}
          <div className="space-y-3 pt-4 border-t border-[#f3dfe5]">
            <h3 className="text-xs font-bold tracking-widest uppercase text-[#b77890]">
              Story Chapters
            </h3>
            {data.timeline.map((item, idx) => (
              <div
                key={item.id}
                className="p-3.5 rounded-xl bg-[#fff8f8] border border-[#f3dfe5] space-y-2"
              >
                <input
                  type="text"
                  value={item.date}
                  onChange={(e) => {
                    const next = data.timeline.map((t, i) =>
                      i === idx ? { ...t, date: e.target.value } : t
                    );
                    onChange({ ...data, timeline: next });
                  }}
                  className="w-full px-3 py-1.5 text-xs font-semibold uppercase tracking-wider rounded-lg border border-[#e8c6d1] bg-white text-[#b77890]"
                />
                <input
                  type="text"
                  value={item.title}
                  onChange={(e) => {
                    const next = data.timeline.map((t, i) =>
                      i === idx ? { ...t, title: e.target.value } : t
                    );
                    onChange({ ...data, timeline: next });
                  }}
                  className="w-full px-3 py-1.5 text-sm font-serif-editorial rounded-lg border border-[#e8c6d1] bg-white text-[#583747]"
                />
                <textarea
                  rows={2}
                  value={item.description}
                  onChange={(e) => {
                    const next = data.timeline.map((t, i) =>
                      i === idx ? { ...t, description: e.target.value } : t
                    );
                    onChange({ ...data, timeline: next });
                  }}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-[#e8c6d1] bg-white text-[#684455]"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-[#f3dfe5] bg-[#fff9fb] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              onReset();
              if (hasCustomSong) onClearSong();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#886c78] hover:text-[#583747] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Defaults ({DEFAULT_MOON_DATA.recipientName})
          </button>

          <button
            type="button"
            onClick={handleExportStaticZip}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#bd7892] hover:bg-[#a96580] text-white text-xs font-semibold transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Download Static ZIP
          </button>
        </div>
      </div>
    </div>
  );
};
