<script setup>
import { usePageGsap } from "../composables/usePageGsap.js";

const audio = "https://fastcdn.undz.cn/files/passing-memories.mp3";

const flutes = [
  { height: 170, holes: 4 },
  { height: 238, holes: 6 },
  { height: 204, holes: 5 },
  { height: 272, holes: 7 },
  { height: 186, holes: 4 },
];

const { rootEl } = usePageGsap(
  (tl) => {
    tl.from(".p04-mist", { autoAlpha: 0, scale: 1.08, duration: 0.9 })
      .fromTo(
        ".p04-dragon path",
        { strokeDashoffset: 1, autoAlpha: 0 },
        {
          strokeDashoffset: 0,
          autoAlpha: 1,
          duration: 1.25,
          ease: "power2.inOut",
        },
        "-=0.6",
      )
      .from(
        ".p04-flute",
        {
          autoAlpha: 0,
          scaleY: 0,
          transformOrigin: "50% 100%",
          duration: 0.8,
          stagger: 0.07,
          ease: "expo.out",
        },
        "-=0.95",
      )
      .from(
        ".p04-char",
        {
          autoAlpha: 0,
          y: -70,
          rotate: 8,
          duration: 0.8,
          stagger: 0.1,
          ease: "expo.out",
        },
        "-=0.7",
      )
      .from(
        ".p04-tag",
        { autoAlpha: 0, y: 16, duration: 0.4 },
        "-=0.55",
      )
      .from(
        ".p04-performer",
        { autoAlpha: 0, y: 14, duration: 0.4 },
        "-=0.3",
      )
      .from(
        ".p04-audio-card",
        { autoAlpha: 0, y: 24, duration: 0.5 },
        "-=0.2",
      )
      .from(
        ".p04-seal",
        {
          autoAlpha: 0,
          scale: 1.6,
          rotate: -18,
          duration: 0.55,
          ease: "back.out(2)",
        },
        "-=0.65",
      );

    tl.to(
      ".p04-flute",
      {
        rotate: (index) => (index % 2 === 0 ? 2 : -2),
        transformOrigin: "50% 100%",
        duration: (index) => 2.8 + index * 0.25,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        stagger: 0.12,
      },
      1.7,
    );
    tl.to(
      ".p04-dragon",
      { y: -7, duration: 4.2, repeat: -1, yoyo: true, ease: "sine.inOut" },
      0,
    );
    tl.to(
      ".p04-mist",
      { x: 24, duration: 8, repeat: -1, yoyo: true, ease: "sine.inOut" },
      0.9,
    );
  },
  { threshold: 0.24 },
);
</script>

<template>
  <section
    ref="rootEl"
    id="program-04"
    class="wk-section p04"
    data-wk-section
    aria-labelledby="p04-title"
  >
    <div class="p04-mist" aria-hidden="true"></div>

    <div class="wk-container p04-stage">
      <header class="p04-head">
        <span>节目 04</span>
      </header>

      <div class="p04-grid">
        <div class="p04-copy">
          <p class="p04-tag">
            <span>竖笛合奏</span>
          </p>

          <h2 id="p04-title" class="p04-title" aria-label="龙的传人">
            <span class="p04-char p04-char--big" aria-hidden="true">龙</span>
            <span class="p04-char p04-char--small" aria-hidden="true">的</span>
            <span class="p04-char" aria-hidden="true">传</span>
            <span class="p04-char" aria-hidden="true">人</span>
          </h2>

          <p class="p04-performer">竖笛兴趣小组</p>

          <div class="p04-audio-card">
            <div class="p04-audio-head">
              <span class="p04-audio-icon">
                <my-icon icon="music-note" size="22px" />
              </span>
              <div class="p04-audio-copy">
                <span>合奏音频</span>
                <strong>龙的传人</strong>
              </div>
            </div>
            <audio
              class="p04-audio"
              controls
              preload="metadata"
              :src="audio"
              aria-label="龙的传人 节目音频"
            >
              当前浏览器无法播放该音频。
            </audio>
          </div>
        </div>

        <div class="p04-art" aria-hidden="true">
          <svg
            class="p04-dragon"
            viewBox="0 0 720 340"
            preserveAspectRatio="xMidYMid meet"
          >
            <path
              pathLength="1"
              d="M20 270 C110 80 215 75 285 165 C335 230 400 260 460 180 C520 100 600 55 700 115"
            />
          </svg>

          <span class="p04-seal">笛</span>

          <div class="p04-flutes">
            <span
              v-for="(flute, index) in flutes"
              :key="index"
              class="p04-flute"
              :style="{ height: `${flute.height}px` }"
            >
              <i v-for="hole in flute.holes" :key="hole"></i>
            </span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.p04 {
  --p04-jade: #173f35;
  --p04-jade-deep: #061f1b;
  --p04-paper: #f3ebd4;
  --p04-mint: #b9d2b8;
  --p04-gold: #d8b15f;
  --p04-red: #a84533;
  position: relative;
  display: flex;
  align-items: center;
  padding: clamp(104px, 13vh, 140px) 0 clamp(98px, 11vh, 124px);
  overflow: clip;
  color: var(--p04-paper);
  background:
    radial-gradient(circle at 80% 15%, rgba(216, 177, 95, 0.16), transparent 27%),
    repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.018) 0 1px, transparent 1px 6px),
    linear-gradient(145deg, #173f35 0%, #0b2b25 56%, #061b18 100%);
}

.p04-mist {
  position: absolute;
  z-index: 0;
  inset: -5%;
  pointer-events: none;
  background:
    radial-gradient(ellipse at 15% 85%, rgba(185, 210, 184, 0.18), transparent 38%),
    radial-gradient(ellipse at 72% 12%, rgba(185, 210, 184, 0.1), transparent 32%);
}

.p04-stage {
  position: relative;
  z-index: 1;
}

.p04-head {
  display: flex;
  align-items: center;
  gap: 12px;
  color: rgba(243, 235, 212, 0.58);
  font-size: 11px;
  font-weight: 700;
  line-height: 1.5;
  letter-spacing: 0.22em;
}

.p04-head i {
  width: 34px;
  height: 1px;
  background: var(--p04-gold);
  opacity: 0.65;
}

.p04-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.06fr) minmax(0, 0.94fr);
  gap: clamp(28px, 5vw, 76px);
  align-items: center;
  margin-top: clamp(26px, 4.4vh, 44px);
}

.p04-copy {
  min-width: 0;
}

.p04-tag {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  color: var(--p04-gold);
  font-size: 10px;
  font-weight: 700;
  line-height: 1.5;
  letter-spacing: 0.18em;
}

.p04-tag span:first-child {
  padding: 5px 13px;
  border: 1px solid rgba(216, 177, 95, 0.45);
  border-radius: 999px;
  color: var(--p04-paper);
  font-family: var(--wk-serif);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.12em;
}

.p04-title {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  margin-top: clamp(16px, 2.6vh, 26px);
  color: var(--p04-paper);
  font-family: var(--wk-serif);
  font-size: clamp(3.1rem, 7.3vw, 7rem);
  font-weight: 700;
  line-height: 1.08;
  letter-spacing: -0.04em;
}

.p04-char {
  display: inline-block;
}

.p04-char--big {
  color: var(--p04-gold);
  font-size: 1.16em;
}

.p04-char--small {
  margin: 0 0.1em 0 0.04em;
  color: var(--p04-mint);
  font-size: 0.56em;
}

.p04-performer {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  margin-top: clamp(12px, 2vh, 19px);
  color: var(--p04-paper);
  font-family: var(--wk-serif);
  font-size: clamp(1rem, 1.32vw, 1.2rem);
  font-weight: 600;
  line-height: 1.7;
  letter-spacing: 0.03em;
}

.p04-performer::before {
  display: block;
  width: 26px;
  height: 1px;
  background: var(--p04-gold);
  content: "";
}

.p04-lead {
  margin-top: clamp(16px, 2.6vh, 24px);
  color: rgba(243, 235, 212, 0.65);
  font-family: var(--wk-serif);
  font-size: clamp(0.95rem, 1.12vw, 1.04rem);
  line-height: 1.95;
  letter-spacing: 0.04em;
}

.p04-audio-card {
  max-width: 430px;
  margin-top: clamp(22px, 3.4vh, 32px);
  padding: 16px 18px 14px;
  border: 1px solid rgba(243, 235, 212, 0.18);
  border-radius: 20px;
  background: rgba(6, 31, 27, 0.5);
  box-shadow: 0 24px 50px -30px rgba(0, 0, 0, 0.55);
  -webkit-backdrop-filter: blur(14px);
  backdrop-filter: blur(14px);
}

.p04-audio-head {
  display: flex;
  align-items: center;
  gap: 12px;
}

.p04-audio-icon {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 40px;
  height: 40px;
  border: 1px solid rgba(216, 177, 95, 0.42);
  border-radius: 50%;
  color: var(--p04-gold);
}

.p04-audio-copy {
  display: flex;
  flex-direction: column;
  min-width: 0;
  line-height: 1.4;
}

.p04-audio-copy span {
  color: var(--p04-gold);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.16em;
}

.p04-audio-copy strong {
  margin-top: 2px;
  overflow: hidden;
  color: var(--p04-paper);
  font-family: var(--wk-serif);
  font-size: 0.98rem;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.p04-audio {
  display: block;
  width: 100%;
  height: 42px;
  margin-top: 12px;
  accent-color: var(--p04-gold);
  color-scheme: light;
}

.p04-art {
  position: relative;
  width: 100%;
  min-height: clamp(320px, 33vw, 450px);
}

.p04-dragon {
  position: absolute;
  top: 0%;
  left: -5%;
  width: 108%;
  height: 100%;
  overflow: visible;
}

.p04-dragon path {
  fill: none;
  stroke: var(--p04-gold);
  stroke-width: 2.2;
  stroke-linecap: round;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  opacity: 0.82;
  vector-effect: non-scaling-stroke;
}

.p04-flutes {
  position: absolute;
  right: 3%;
  bottom: 1%;
  display: flex;
  align-items: flex-end;
  gap: clamp(8px, 1.1vw, 15px);
  height: 285px;
}

.p04-flute {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-evenly;
  width: clamp(22px, 2.1vw, 31px);
  padding: 20px 0;
  border: 1px solid rgba(255, 255, 255, 0.28);
  border-radius: 999px;
  background: linear-gradient(90deg, #d7d4a6 0%, #f6ebc8 45%, #c9cc9c 100%);
  box-shadow:
    8px 10px 0 rgba(0, 0, 0, 0.18),
    inset -3px 0 6px rgba(74, 57, 26, 0.18);
  transform-origin: 50% 100%;
}

.p04-flute i {
  display: block;
  width: clamp(7px, 0.68vw, 10px);
  height: clamp(7px, 0.68vw, 10px);
  border-radius: 50%;
  background: #1d4037;
  box-shadow: inset 0 1px 1px rgba(0, 0, 0, 0.45);
}

.p04-seal {
  position: absolute;
  z-index: 2;
  top: 1%;
  right: 5%;
  display: grid;
  place-items: center;
  width: 74px;
  height: 74px;
  border-radius: 10px;
  color: #f5e6cb;
  font-family: var(--wk-serif);
  font-size: 2.2rem;
  font-weight: 700;
  line-height: 1;
  background: var(--p04-red);
  box-shadow:
    0 0 0 3px rgba(168, 69, 51, 0.2),
    0 16px 26px -14px rgba(0, 0, 0, 0.45);
  rotate: 5deg;
}

@media (max-width: 900px) {
  .p04-grid {
    grid-template-columns: 1fr;
    gap: 26px;
  }

  .p04-art {
    min-height: 300px;
    max-width: 580px;
    justify-self: end;
  }

  .p04-flutes {
    height: 250px;
    scale: 0.9;
    transform-origin: right bottom;
  }
}

@media (max-width: 720px) {
  .p04 {
    padding-top: 96px;
    padding-bottom: 100px;
  }

  .p04-title {
    font-size: clamp(3rem, 14vw, 5rem);
  }

  .p04-art {
    min-height: 250px;
  }

  .p04-flutes {
    right: 1%;
    height: 220px;
    scale: 0.8;
  }

  .p04-seal {
    top: 0;
    right: 2%;
    width: 58px;
    height: 58px;
    font-size: 1.75rem;
  }

  .p04-audio-card {
    max-width: none;
  }
}
</style>
