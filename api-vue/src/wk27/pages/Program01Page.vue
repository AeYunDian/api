<script setup>
import { usePageGsap } from "../composables/usePageGsap.js";

const audio = "https://fastcdn.undz.cn/files/passing-memories.mp3";

const specks = [
  { left: "8%", top: "27%" },
  { left: "18%", top: "69%" },
  { left: "31%", top: "13%" },
  { left: "46%", top: "82%" },
  { left: "62%", top: "9%" },
  { left: "73%", top: "72%" },
  { left: "87%", top: "42%" },
  { left: "93%", top: "16%" },
  { left: "54%", top: "38%" },
];

const { rootEl } = usePageGsap(
  (tl) => {
    tl.from(".p01-ray", {
      scaleY: 0,
      autoAlpha: 0,
      transformOrigin: "50% 0%",
      duration: 0.65,
      stagger: 0.035,
      ease: "expo.out",
    })
      .from(
        ".p01-star",
        {
          autoAlpha: 0,
          scale: 0.2,
          rotate: -55,
          duration: 1.05,
          ease: "expo.out",
        },
        "-=0.75",
      )
      .from(
        ".p01-kicker",
        { autoAlpha: 0, x: -22, duration: 0.45 },
        "-=0.55",
      )
      .from(
        ".p01-title-line > span",
        {
          autoAlpha: 0,
          yPercent: 125,
          duration: 0.9,
          stagger: 0.1,
          ease: "expo.out",
        },
        "-=0.25",
      )
      .from(
        ".p01-performer",
        { autoAlpha: 0, y: 14, duration: 0.45 },
        "-=0.45",
      )
      .from(
        ".p01-audio-card",
        { autoAlpha: 0, x: 36, y: 10, duration: 0.55 },
        "-=0.3",
      )
      .from(
        ".p01-speck",
        { autoAlpha: 0, scale: 0, duration: 0.35, stagger: 0.035 },
        "-=0.5",
      );

    const introEnd = tl.duration();

    tl.to(
      ".p01-rays",
      { rotate: 10, duration: 14, repeat: -1, yoyo: true, ease: "sine.inOut" },
      0,
    );
    tl.to(
      ".p01-star",
      { y: -8, rotate: "+=4", duration: 4.5, repeat: -1, yoyo: true, ease: "sine.inOut" },
      1.55,
    );
    tl.to(
      ".p01-speck",
      {
        opacity: 0.3,
        duration: 1.8,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        stagger: { each: 0.2, from: "random" },
      },
      introEnd - 0.15,
    );
  },
  { threshold: 0.24 },
);
</script>

<template>
  <section
    ref="rootEl"
    id="program-01"
    class="wk-section p01"
    data-wk-section
    aria-labelledby="p01-title"
  >
    <div class="wk-container p01-stage">
      <div class="p01-sky" aria-hidden="true">
        <span class="p01-rays">
          <i
            v-for="n in 18"
            :key="n"
            class="p01-ray"
            :style="{ '--r': `${n * 20}deg` }"
          ></i>
        </span>
        <span class="p01-star"></span>
        <i
          v-for="(dot, index) in specks"
          :key="index"
          class="p01-speck"
          :style="{ left: dot.left, top: dot.top }"
        ></i>
      </div>

      <header class="p01-head">
        <span>节目 01</span>
      </header>

      <div class="p01-copy">
        <p class="p01-kicker"><span>合唱</span></p>
        <h2 id="p01-title" class="p01-title" aria-label="我仰望五星红旗">
          <span class="p01-title-line" aria-hidden="true"><span>我仰望</span></span>
          <span class="p01-title-line p01-title-line--gold" aria-hidden="true">
            <span>五星红旗</span>
          </span>
        </h2>
        <p class="p01-performer">全体同学</p>
      </div>

      <footer class="p01-bottom">
        <div class="p01-audio-card">
          <div class="p01-audio-head">
            <span class="p01-audio-icon">
              <my-icon icon="music-note" size="22px" />
            </span>
            <div class="p01-audio-copy">
              <span>合唱音频</span>
              <strong>我仰望五星红旗</strong>
            </div>
          </div>
          <audio
            class="p01-audio"
            controls
            preload="metadata"
            :src="audio"
            aria-label="我仰望五星红旗 节目音频"
          >
            当前浏览器无法播放该音频。
          </audio>
        </div>
      </footer>
    </div>
  </section>
</template>

<style scoped>
.p01 {
  --p01-cream: #fff2d7;
  --p01-gold: #f5cf7b;
  position: relative;
  display: flex;
  align-items: center;
  padding: clamp(108px, 14vh, 148px) 0 clamp(102px, 12vh, 132px);
  overflow: clip;
  color: var(--p01-cream);
  background:
    radial-gradient(circle at 76% 31%, rgba(245, 207, 123, 0.22), transparent 21%),
    linear-gradient(158deg, #0a1122 0%, #25213b 30%, #6f2432 57%, #bb3a2f 78%, #e89952 100%);
}

.p01::after {
  position: absolute;
  z-index: 0;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(180deg, rgba(6, 10, 20, 0.28), transparent 28%, rgba(6, 10, 20, 0.18));
  content: "";
}

.p01-stage {
  position: relative;
  z-index: 1;
}

.p01-head {
  display: flex;
  align-items: center;
  gap: 12px;
  color: rgba(255, 242, 215, 0.7);
  font-size: 11px;
  font-weight: 700;
  line-height: 1.5;
  letter-spacing: 0.22em;
}

.p01-head i {
  width: 34px;
  height: 1px;
  background: var(--p01-gold);
  opacity: 0.6;
}

.p01-sky {
  position: absolute;
  top: -4%;
  right: -1%;
  width: min(38vw, 520px);
  aspect-ratio: 1;
  pointer-events: none;
}

.p01-rays {
  position: absolute;
  inset: 0;
}

.p01-ray {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 1px;
  height: 58%;
  margin-left: -0.5px;
  background: linear-gradient(180deg, rgba(245, 207, 123, 0.7), transparent);
  rotate: var(--r);
}

.p01-star {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 46%;
  aspect-ratio: 1;
  translate: -50% -50%;
  background: linear-gradient(145deg, #fff5db 0%, #f5cf7b 48%, #d79c42 100%);
  clip-path: polygon(50% 0, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%);
  filter: drop-shadow(0 0 38px rgba(245, 207, 123, 0.5));
}

.p01-speck {
  position: absolute;
  display: block;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--p01-gold);
  box-shadow: 0 0 10px var(--p01-gold);
  opacity: 0.55;
}

.p01-copy {
  position: relative;
  z-index: 2;
  max-width: min(880px, 76%);
  margin-top: clamp(82px, 13vh, 128px);
}

.p01-kicker {
  display: flex;
  align-items: center;
  gap: 12px;
  color: var(--p01-gold);
  font-size: 12px;
  font-weight: 700;
  line-height: 1.5;
  letter-spacing: 0.2em;
}

.p01-kicker span:first-child {
  padding: 5px 12px;
  border: 1px solid rgba(245, 207, 123, 0.5);
  border-radius: 999px;
  font-family: var(--wk-serif);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.14em;
}

.p01-kicker span + span {
  color: rgba(255, 242, 215, 0.62);
  font-size: 10px;
}

.p01-title {
  margin-top: clamp(18px, 3vh, 30px);
  color: var(--p01-cream);
  font-family: var(--wk-serif);
  font-size: clamp(3.1rem, 7.8vw, 7.2rem);
  font-weight: 700;
  line-height: 1.08;
  letter-spacing: -0.04em;
}

.p01-title-line {
  display: block;
  padding-bottom: 0.08em;
  overflow: hidden;
}

.p01-title-line > span {
  display: inline-block;
}

.p01-title-line--gold > span {
  color: var(--p01-gold);
}

.p01-performer {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  margin-top: clamp(14px, 2.4vh, 22px);
  color: rgba(255, 242, 215, 0.82);
  font-family: var(--wk-serif);
  font-size: clamp(1rem, 1.35vw, 1.22rem);
  font-weight: 600;
  line-height: 1.7;
  letter-spacing: 0.04em;
}

.p01-performer::before {
  display: block;
  width: 28px;
  height: 1px;
  background: var(--p01-gold);
  content: "";
}

.p01-bottom {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  margin-top: clamp(36px, 6vh, 64px);
}

.p01-quote {
  max-width: 22em;
  color: rgba(255, 242, 215, 0.68);
  font-family: var(--wk-serif);
  font-size: clamp(0.95rem, 1.15vw, 1.06rem);
  line-height: 1.9;
  letter-spacing: 0.04em;
}

.p01-audio-card {
  flex: 0 1 390px;
  width: min(390px, 100%);
  padding: 16px 18px 14px;
  border: 1px solid rgba(255, 242, 215, 0.2);
  border-radius: 20px;
  background: rgba(10, 17, 34, 0.46);
  box-shadow: 0 24px 60px -28px rgba(0, 0, 0, 0.55);
  -webkit-backdrop-filter: blur(16px);
  backdrop-filter: blur(16px);
}

.p01-audio-head {
  display: flex;
  align-items: center;
  gap: 12px;
}

.p01-audio-icon {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 40px;
  height: 40px;
  border: 1px solid rgba(245, 207, 123, 0.42);
  border-radius: 50%;
  color: var(--p01-gold);
}

.p01-audio-copy {
  display: flex;
  flex-direction: column;
  min-width: 0;
  line-height: 1.4;
}

.p01-audio-copy span {
  color: var(--p01-gold);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.16em;
}

.p01-audio-copy strong {
  margin-top: 2px;
  overflow: hidden;
  color: var(--p01-cream);
  font-family: var(--wk-serif);
  font-size: 0.98rem;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.p01-audio {
  display: block;
  width: 100%;
  height: 42px;
  margin-top: 12px;
  accent-color: var(--p01-gold);
  color-scheme: light;
}

@media (max-width: 900px) {
  .p01-copy {
    max-width: 100%;
    margin-top: clamp(220px, 34vh, 300px);
  }

  .p01-sky {
    right: -4%;
    width: min(42vw, 350px);
  }
}

@media (max-width: 720px) {
  .p01 {
    padding-top: 96px;
    padding-bottom: 100px;
  }

  .p01-sky {
    top: 5%;
    right: -13%;
    width: 244px;
  }

  .p01-copy {
    margin-top: 218px;
  }

  .p01-title {
    font-size: clamp(3rem, 11.4vw, 4.8rem);
  }

  .p01-bottom {
    flex-direction: column;
    align-items: stretch;
    gap: 20px;
    margin-top: 36px;
  }

  .p01-audio-card {
    flex-basis: auto;
    width: 100%;
  }
}

@media (max-width: 420px) {
  .p01-sky {
    width: 220px;
  }

  .p01-copy {
    margin-top: 204px;
  }

  .p01-title {
    font-size: clamp(2.9rem, 12vw, 3.6rem);
  }
}
</style>
