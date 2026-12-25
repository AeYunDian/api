<script setup>
import { usePageGsap } from "../composables/usePageGsap.js";

const audio = "https://fastcdn.undz.cn/files/passing-memories.mp3";

const blossoms = [
  { left: "29%", top: "35%", size: 26 },
  { left: "46%", top: "20%", size: 18 },
  { left: "67%", top: "42%", size: 30 },
  { left: "24%", top: "63%", size: 18 },
  { left: "82%", top: "17%", size: 19 },
  { left: "55%", top: "66%", size: 24 },
  { left: "80%", top: "65%", size: 17 },
];

const petals = [
  { left: "9%", top: "26%", size: 16, color: "#f2aab9", rotate: 24 },
  { left: "22%", top: "12%", size: 11, color: "#fff7df", rotate: -18 },
  { left: "39%", top: "72%", size: 14, color: "#9ac9a8", rotate: 35 },
  { left: "55%", top: "18%", size: 12, color: "#f2aab9", rotate: -30 },
  { left: "64%", top: "81%", size: 17, color: "#f8d98e", rotate: 15 },
  { left: "86%", top: "30%", size: 13, color: "#fff7df", rotate: -20 },
  { left: "93%", top: "75%", size: 10, color: "#9ac9a8", rotate: 28 },
  { left: "5%", top: "70%", size: 12, color: "#f8d98e", rotate: 40 },
];

const { rootEl } = usePageGsap(
  (tl) => {
    tl.from(".p11-halo", {
      autoAlpha: 0,
      scale: 0.5,
      duration: 1.1,
      ease: "expo.out",
    })
      .fromTo(
        ".p11-branch path",
        { strokeDashoffset: 1, autoAlpha: 0 },
        {
          strokeDashoffset: 0,
          autoAlpha: 0.72,
          duration: 1.2,
          ease: "power2.inOut",
          stagger: 0.12,
        },
        "-=0.7",
      )
      .from(
        ".p11-blossom",
        {
          autoAlpha: 0,
          scale: 0,
          duration: 0.5,
          stagger: 0.08,
          ease: "back.out(2)",
        },
        "-=0.6",
      )
      .from(
        ".p11-petal",
        {
          autoAlpha: 0,
          y: -40,
          x: (index) => (index % 2 ? 30 : -30),
          scale: 0,
          rotate: -60,
          duration: 0.75,
          stagger: 0.06,
          ease: "back.out(1.5)",
        },
        "-=0.55",
      )
      .from(
        ".p11-char",
        {
          autoAlpha: 0,
          y: (index) => (index === 0 ? -45 : 40),
          scale: (index) => (index === 0 ? 0.85 : 0.65),
          rotate: (index) => (index === 0 ? -12 : 12),
          duration: 0.9,
          stagger: 0.14,
          ease: "back.out(1.5)",
        },
        "-=0.5",
      )
      .from(
        ".p11-tag",
        { autoAlpha: 0, y: 14, duration: 0.4 },
        "-=0.35",
      )
      .from(
        ".p11-performer",
        { autoAlpha: 0, y: 14, duration: 0.4 },
        "-=0.35",
      )
      .from(
        ".p11-audio-card",
        { autoAlpha: 0, y: 24, duration: 0.55 },
        "-=0.2",
      );

    tl.to(
      ".p11-petal",
      {
        x: (index) => (index % 2 ? -22 : 22),
        y: (index) => (index % 3 === 0 ? -18 : -26),
        duration: (index) => 3.2 + (index % 4) * 0.35,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        stagger: 0.18,
      },
      3.1,
    );
    tl.to(
      ".p11-halo",
      { scale: 1.05, duration: 6, repeat: -1, yoyo: true, ease: "sine.inOut" },
      1.1,
    );
    tl.to(
      ".p11-branches",
      {
        rotate: 1.5,
        transformOrigin: "80% 100%",
        duration: 5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      },
      2.0,
    );
    tl.to(
      ".p11-blossom",
      {
        scale: 1.15,
        duration: 2.6,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        stagger: { each: 0.2, from: "random" },
      },
      2.46,
    );
  },
  { threshold: 0.24 },
);
</script>

<template>
  <section
    ref="rootEl"
    id="program-11"
    class="wk-section p11"
    data-wk-section
    aria-labelledby="p11-title"
  >
    <div class="p11-halo" aria-hidden="true"></div>

    <i
      v-for="(petal, index) in petals"
      :key="index"
      class="p11-petal"
      :style="{
        left: petal.left,
        top: petal.top,
        width: `${petal.size}px`,
        height: `${petal.size * 0.66}px`,
        background: petal.color,
        rotate: `${petal.rotate}deg`,
      }"
      aria-hidden="true"
    ></i>

    <div class="p11-art" aria-hidden="true">
      <svg class="p11-branches" viewBox="0 0 640 640">
        <path
          class="p11-branch"
          pathLength="1"
          d="M610 620 C540 450 520 270 400 90"
        />
        <path
          class="p11-branch"
          pathLength="1"
          d="M590 560 C490 500 420 480 320 430"
        />
        <path
          class="p11-branch"
          pathLength="1"
          d="M560 400 C470 350 500 280 520 220"
        />
        <path
          class="p11-branch"
          pathLength="1"
          d="M500 270 C560 240 580 190 590 150"
        />
      </svg>

      <i
        v-for="(blossom, index) in blossoms"
        :key="index"
        class="p11-blossom"
        :style="{
          left: blossom.left,
          top: blossom.top,
          width: `${blossom.size}px`,
          height: `${blossom.size}px`,
        }"
      ></i>
    </div>

    <div class="wk-container p11-stage">
      <header class="p11-head">
        <span>节目 11</span>
      </header>

      <div class="p11-copy">
        <p class="p11-tag"><span>歌伴舞</span></p>

        <h2 id="p11-title" class="p11-title" aria-label="立春">
          <span class="p11-char" aria-hidden="true">立</span>
          <span class="p11-char p11-char--spring" aria-hidden="true">春</span>
        </h2>

        <p class="p11-performer">冯××、褚×× 等</p>

        <div class="p11-audio-card">
          <div class="p11-audio-head">
            <span class="p11-audio-icon">
              <my-icon icon="music-note" size="21px" />
            </span>
            <div class="p11-audio-copy">
              <span>歌伴舞音频</span>
              <strong>立春</strong>
            </div>
          </div>
          <audio
            class="p11-audio"
            controls
            preload="metadata"
            :src="audio"
            aria-label="立春 节目音频"
          >
            当前浏览器无法播放该音频。
          </audio>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.p11 {
  --p11-leaf: #3f7f65;
  --p11-ink: #203f35;
  --p11-mint: #d3ebd9;
  --p11-sky: #d8eef2;
  --p11-butter: #ffe8a6;
  --p11-pink: #f2aab9;
  position: relative;
  display: flex;
  align-items: center;
  padding: clamp(104px, 13vh, 140px) 0 clamp(98px, 11vh, 124px);
  overflow: clip;
  color: var(--p11-ink);
  background:
    radial-gradient(circle at 18% 24%, rgba(255, 237, 167, 0.72), transparent 26%),
    radial-gradient(circle at 84% 10%, rgba(213, 239, 245, 0.9), transparent 33%),
    linear-gradient(150deg, #fbf5e6 0%, #e0f0f0 48%, #d7ebd9 100%);
}

.p11::before {
  position: absolute;
  z-index: 0;
  inset: 0;
  pointer-events: none;
  background-image: radial-gradient(circle, rgba(63, 127, 101, 0.15) 1px, transparent 1.5px);
  background-size: 28px 28px;
  content: "";
  -webkit-mask-image: linear-gradient(30deg, #000, transparent 55%);
  mask-image: linear-gradient(30deg, #000, transparent 55%);
}

.p11-halo {
  position: absolute;
  z-index: 0;
  top: 4%;
  right: 4%;
  width: clamp(270px, 37vw, 540px);
  aspect-ratio: 1;
  border: 1px solid rgba(255, 247, 221, 0.72);
  border-radius: 50%;
  background: radial-gradient(circle at 40% 35%, rgba(255, 242, 193, 0.85), rgba(255, 232, 166, 0.34) 50%, transparent 70%);
  pointer-events: none;
}

.p11-petal {
  position: absolute;
  z-index: 1;
  display: block;
  border-radius: 80% 0 80% 0;
  opacity: 0.76;
  pointer-events: none;
}

.p11-art {
  position: absolute;
  z-index: 0;
  top: 7%;
  right: -1%;
  width: min(48vw, 660px);
  aspect-ratio: 1;
  pointer-events: none;
}

.p11-branches {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}

.p11-branch {
  fill: none;
  stroke: var(--p11-leaf);
  stroke-width: 2.8;
  stroke-linecap: round;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  vector-effect: non-scaling-stroke;
  opacity: 0.72;
}

.p11-blossom {
  position: absolute;
  display: block;
  border: 2px solid rgba(63, 127, 101, 0.28);
  border-radius: 50%;
  background: radial-gradient(circle at 36% 34%, #fffaf0 0%, #f7c0cc 45%, #e684a0 100%);
  box-shadow: 0 0 0 5px rgba(255, 249, 238, 0.55);
}

.p11-blossom:nth-of-type(2n) {
  background: radial-gradient(circle at 36% 34%, #fffdf2 0%, #ffe4a5 48%, #edbb66 100%);
}

.p11-stage {
  position: relative;
  z-index: 2;
}

.p11-head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  color: rgba(32, 63, 53, 0.6);
  font-size: 11px;
  font-weight: 700;
  line-height: 1.5;
  letter-spacing: 0.2em;
}

.p11-head i {
  width: 34px;
  height: 1px;
  background: var(--p11-leaf);
  opacity: 0.65;
}

.p11-copy {
  max-width: 57%;
  margin-top: clamp(22px, 4vh, 38px);
}

.p11-tag {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  color: var(--p11-leaf);
  font-size: 10px;
  font-weight: 700;
  line-height: 1.5;
  letter-spacing: 0.18em;
}

.p11-tag span:first-child {
  padding: 5px 13px;
  border: 1px solid rgba(63, 127, 101, 0.45);
  border-radius: 999px;
  color: var(--p11-ink);
  font-family: var(--wk-serif);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.12em;
  background: rgba(255, 250, 238, 0.64);
}

.p11-title {
  display: flex;
  align-items: baseline;
  margin-top: clamp(12px, 2.2vh, 22px);
  color: var(--p11-ink);
  font-family: var(--wk-serif);
  font-size: clamp(7rem, 17vw, 16rem);
  font-weight: 700;
  line-height: 0.9;
  letter-spacing: -0.05em;
}

.p11-char {
  display: inline-block;
}

.p11-char--spring {
  margin-left: 0.04em;
  color: var(--p11-leaf);
  text-shadow: 0 10px 0 rgba(255, 255, 255, 0.32);
}

.p11-performer {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  margin-top: clamp(18px, 2.8vh, 28px);
  color: var(--p11-ink);
  font-family: var(--wk-serif);
  font-size: clamp(1rem, 1.32vw, 1.2rem);
  font-weight: 600;
  line-height: 1.7;
  letter-spacing: 0.03em;
}

.p11-performer::before {
  display: block;
  width: 26px;
  height: 1px;
  background: var(--p11-pink);
  content: "";
}

.p11-quote {
  margin-top: clamp(14px, 2.2vh, 20px);
  color: rgba(32, 63, 53, 0.68);
  font-family: var(--wk-serif);
  font-size: clamp(0.95rem, 1.12vw, 1.04rem);
  line-height: 1.9;
  letter-spacing: 0.04em;
}

.p11-audio-card {
  max-width: 420px;
  margin-top: clamp(20px, 3vh, 28px);
  padding: 15px 17px 13px;
  border: 1px solid rgba(63, 127, 101, 0.19);
  border-radius: 22px;
  background: rgba(255, 251, 241, 0.68);
  box-shadow: 0 24px 50px -30px rgba(53, 94, 76, 0.34);
  -webkit-backdrop-filter: blur(14px);
  backdrop-filter: blur(14px);
}

.p11-audio-head {
  display: flex;
  align-items: center;
  gap: 11px;
}

.p11-audio-icon {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  color: var(--p11-leaf);
  background: rgba(242, 170, 185, 0.26);
}

.p11-audio-copy {
  display: flex;
  flex-direction: column;
  min-width: 0;
  line-height: 1.4;
}

.p11-audio-copy span {
  color: var(--p11-leaf);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.16em;
}

.p11-audio-copy strong {
  overflow: hidden;
  color: var(--p11-ink);
  font-family: var(--wk-serif);
  font-size: 0.98rem;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.p11-audio {
  display: block;
  width: 100%;
  height: 40px;
  margin-top: 10px;
  accent-color: var(--p11-leaf);
  color-scheme: light;
}

@media (max-width: 900px) {
  .p11-copy {
    max-width: 68%;
  }

  .p11-art {
    top: 6%;
    right: -8%;
    width: 54vw;
  }
}

@media (max-width: 720px) {
  .p11 {
    padding-top: 94px;
    padding-bottom: 100px;
  }

  .p11-art {
    top: 4%;
    right: -18%;
    width: 306px;
    opacity: 0.82;
  }

  .p11-halo {
    top: 4%;
    right: -12%;
    width: 260px;
  }

  .p11-copy {
    max-width: 100%;
    margin-top: 248px;
  }

  .p11-title {
    font-size: clamp(6rem, 31vw, 9.5rem);
  }

  .p11-petal {
    scale: 0.8;
  }

  .p11-audio-card {
    max-width: none;
  }
}

@media (max-width: 420px) {
  .p11-petal:nth-of-type(2n) {
    display: none;
  }
}
</style>
