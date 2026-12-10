const music = document.getElementById("backgroundMusic");
const musicToggle = document.getElementById("musicToggle");
const musicLabel = document.getElementById("musicLabel");
const wishButton = document.getElementById("wishButton");
const wishMessage = document.getElementById("wishMessage");

musicToggle.addEventListener("click", async () => {
  if (music.paused) {
    try {
      await music.play();
      musicToggle.setAttribute("aria-pressed", "true");
      musicLabel.textContent = "Pause our song";
    } catch (error) {
      musicLabel.textContent = "Add assets/our-song.mp3";
      alert("Please add your music file as assets/our-song.mp3, then try again.");
    }
  } else {
    music.pause();
    musicToggle.setAttribute("aria-pressed", "false");
    musicLabel.textContent = "Play our song";
  }
});

wishButton.addEventListener("click", () => {
  document.querySelectorAll(".flame").forEach(flame => flame.classList.add("out"));
  wishMessage.textContent = "Wish made! May all your dreams come true, Moon. ♡";
  wishButton.textContent = "A wish just for you ♡";
  burstHearts(24);
});

function createHeart() {
  const layer = document.getElementById("hearts-layer");
  const heart = document.createElement("span");
  heart.className = "floating-heart";
  heart.textContent = Math.random() > 0.5 ? "♡" : "♥";
  heart.style.left = `${Math.random() * 100}%`;
  heart.style.fontSize = `${12 + Math.random() * 18}px`;
  heart.style.animationDuration = `${6 + Math.random() * 5}s`;
  layer.appendChild(heart);
  setTimeout(() => heart.remove(), 11500);
}
function burstHearts(amount) {
  for (let i = 0; i < amount; i++) setTimeout(createHeart, i * 75);
}
setInterval(() => { if (Math.random() > 0.25) createHeart(); }, 1800);
