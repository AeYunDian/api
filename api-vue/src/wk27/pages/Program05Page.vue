<script setup>
import { usePageGsap } from "../composables/usePageGsap.js";

const audio = "https://fastcdn.undz.cn/files/passing-memories.mp3";

const waveSizes = [210, 340, 470, 600, 740];

const dots = [
  { left: "6%", top: "24%" },
  { left: "14%", top: "58%" },
  { left: "27%", top: "17%" },
  { left: "36%", top: "79%" },
  { left: "48%", top: "31%" },
  { left: "55%", top: "64%" },
  { left: "67%", top: "19%" },
  { left: "76%", top: "79%" },
  { left: "86%", top: "34%" },
  { left: "93%", top: "70%" },
  { left: "72%", top: "52%" },
  { left: "22%", top: "88%" },
];

const { rootEl } = usePageGsap(
  (tl) => {
    tl.from(".p05-band", {
      xPercent: 35,
      autoAlpha: 0,
      duration: 1,
      ease: "power3.out",
    })
      .from(
        ".p05-dot",
        {
          scale: 0,
          autoAlpha: 0,
          duration: 0.35,
          stagger: { each: 0.035, from: "random" },
          ease: "back.out(1.6)",
        },
        "-=0.75",
      )
      .from(
        ".p05-wave",
        {
          scale: 0.15,
          autoAlpha: 0,
          duration: 0.7,
          stagger: 0.08,
          ease: "back.out(1.3)",
        },
        "-=0.55",
      )
      .from(
        ".p05-drum-head",
        {
          scale: 0.3,
          autoAlpha: 0,
          rotate: -25,
          duration: 0.75,
          ease: "back.out(1.8)",
        },
        "-=0.4",
      )
      .from(
        ".p05-letter",
        {
          yPercent: 85,
          rotate: -14,
          autoAlpha: 0,
          duration: 0.85,
          stagger: 0.13,
          ease: "back.out(1.5)",
        },
        "-=0.55",
      )
      .from(
        ".p05-tag",
        { autoAlpha: 0, y: 14, duration: 0.4 },
        "-=0.35",
      )
      .from(
        ".p05-performer",
        { autoAlpha: 0, y: 14, duration: 0.4 },
        "-=0.2",
      )
      .from(
        ".p05-audio-card",
        { autoAlpha: 0, y: 24, duration: 0.5 },
        "-=0.25",
      );

    tl.to(
      ".p05-wave",
      {
        scale: 1.08,
        duration: 1.6,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        stagger: { each: 0.15, from: "end" },
      },
      1.75,
    );
    tl.to(
      ".p05-drum-head",
      { y: -7, rotate: 2, duration: 2.2, repeat: -1, yoyo: true, ease: "sine.inOut" },
      2.05,
    );
    tl.to(
      ".p05-dot",
      {
        y: -10,
        duration: 2,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        stagger: { each: 0.12, from: "random" },
      },
      1.0,
    );
  },
  { threshold: 0.24 },
);
</script>

<template>
  <section
    ref="rootEl"
    id="program-05"
    class="wk-section p05"
    data-wk-section
    aria-labelledby="p05-title"
  >
    <span class="p05-band" aria-hidden="true"></span>
    <i
      v-for="(dot, index) in dots"
      :key="index"
      class="p05-dot"
      :style="{ left: dot.left, top: dot.top }"
      aria-hidden="true"
    ></i>

    <div class="wk-container p05-stage">
      <header class="p05-head">
        <span>节目 05</span>
      </header>

      <div class="p05-grid">
        <div class="p05-titlewrap">
          <p class="p05-tag"><span>非洲鼓</span></p>
          <h2 id="p05-title" class="p05-title" aria-label="少年">
            <span class="p05-letter" aria-hidden="true">少</span>
            <span class="p05-letter p05-letter--second" aria-hidden="true">年</span>
          </h2>
          <p class="p05-performer">陈××、刘××</p>
        </div>

        <div class="p05-drum" aria-hidden="true">
          <i
            v-for="size in waveSizes"
            :key="size"
            class="p05-wave"
            :style="{ width: `${size}px`, height: `${size}px` }"
          ></i>
          <div class="p05-drum-head">
            <my-icon icon="music-note" size="40px" />
          </div>
        </div>
      </div>

      <footer class="p05-bottom">
        <div class="p05-audio-card">
          <div class="p05-audio-head">
            <span class="p05-audio-icon">
              <my-icon icon="music-note" size="22px" />
            </span>
            <div class="p05-audio-copy">
              <span>非洲鼓音频</span>
              <strong>少年</strong>
            </div>
          </div>
          <audio
            class="p05-audio"
            controls
            preload="metadata"
            :src="audio"
            aria-label="少年 节目音频"
          >
            当前浏览器无法播放该音频。
          </audio>
        </div>
      </footer>
    </div>
  </section>
</template>

<style scoped>
.p05 {
  --p05-sun: #f4c45c;
  --p05-pumpkin: #e3672f;
  --p05-clay: #7b2d1e;
  --p05-ink: #251812;
  --p05-sand: #ffe2a8;
  --p05-cream: #fff2d9;
  position: relative;
  display: flex;
  align-items: center;
  padding: clamp(104px, 13vh, 140px) 0 clamp(98px, 11vh, 124px);
  overflow: clip;
  color: var(--p05-ink);
  background:
    radial-gradient(circle at 12% 14%, rgba(255, 240, 198, 0.58), transparent 27%),
    linear-gradient(135deg, #f9d77e 0%, var(--p05-sun) 46%, #ec9e43 100%);
}

.p05-band {
  position: absolute;
  z-index: 0;
  top: 13%;
  right: -12%;
  display: block;
  width: 52%;
  height: 118%;
  background: var(--p05-ink);
  rotate: 6deg;
}

.p05-dot {
  position: absolute;
  z-index: 0;
  display: block;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: rgba(37, 24, 18, 0.28);
}

.p05-stage {
  position: relative;
  z-index: 1;
}

.p05-head {
  display: flex;
  align-items: center;
  gap: 12px;
  color: rgba(37, 24, 18, 0.6);
  font-size: 11px;
  font-weight: 700;
  line-height: 1.5;
  letter-spacing: 0.22em;
}

.p05-head i {
  width: 34px;
  height: 1px;
  background: var(--p05-clay);
  opacity: 0.65;
}

.p05-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.03fr) minmax(0, 0.97fr);
  gap: clamp(22px, 4vw, 64px);
  align-items: center;
  margin-top: clamp(12px, 2vh, 22px);
}

.p05-titlewrap {
  min-width: 0;
}

.p05-tag {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  color: var(--p05-clay);
  font-size: 10px;
  font-weight: 700;
  line-height: 1.5;
  letter-spacing: 0.18em;
}

.p05-tag span:first-child {
  padding: 5px 13px;
  border: 2px solid var(--p05-ink);
  border-radius: 999px;
  color: var(--p05-ink);
  font-family: var(--wk-serif);
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.12em;
  background: var(--p05-sand);
  box-shadow: 4px 4px 0 var(--p05-ink);
}

.p05-title {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  margin-top: clamp(14px, 2.2vh, 24px);
  color: var(--p05-ink);
  font-family: var(--wk-serif);
  font-size: clamp(6.6rem, 15vw, 15rem);
  font-weight: 700;
  line-height: 0.9;
  letter-spacing: -0.08em;
}

.p05-letter {
  display: inline-block;
  text-shadow: clamp(5px, 0.7vw, 10px) clamp(5px, 0.7vw, 10px) 0 var(--p05-pumpkin);
}

.p05-letter--second {
  margin-left: 0.16em;
  color: var(--p05-clay);
  text-shadow: clamp(5px, 0.7vw, 10px) clamp(5px, 0.7vw, 10px) 0 var(--p05-sand);
  rotate: 4deg;
}

.p05-performer {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  margin-top: clamp(18px, 2.8vh, 28px);
  color: var(--p05-ink);
  font-family: var(--wk-serif);
  font-size: clamp(1rem, 1.32vw, 1.2rem);
  font-weight: 600;
  line-height: 1.7;
  letter-spacing: 0.03em;
}

.p05-performer::before {
  display: block;
  width: 26px;
  height: 2px;
  background: var(--p05-clay);
  content: "";
}

.p05-drum {
  position: relative;
  display: grid;
  place-items: center;
  width: 100%;
  min-height: clamp(320px, 33vw, 460px);
  overflow: hidden;
}

.p05-wave {
  position: absolute;
  top: 50%;
  left: 50%;
  display: block;
  border: 2px solid rgba(255, 191, 97, 0.6);
  border-radius: 50%;
  pointer-events: none;
  translate: -50% -50%;
}

.p05-wave:nth-child(2) {
  border-color: rgba(255, 191, 97, 0.44);
}

.p05-wave:nth-child(3) {
  border-color: rgba(255, 191, 97, 0.32);
}

.p05-wave:nth-child(4) {
  border-color: rgba(255, 191, 97, 0.2);
}

.p05-wave:nth-child(5) {
  border-color: rgba(255, 191, 97, 0.11);
}

.p05-drum-head {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: clamp(122px, 12vw, 170px);
  aspect-ratio: 1;
  border-radius: 50%;
  color: var(--p05-ink);
  background: radial-gradient(circle at 38% 30%, #ffe6a1, #ffb540 56%, #d86b2e 100%);
  box-shadow:
    0 0 0 10px rgba(37, 24, 18, 0.66),
    0 0 0 12px rgba(255, 211, 124, 0.6),
    0 28px 50px -20px rgba(0, 0, 0, 0.6);
}

.p05-drum-head span {
  margin-top: 4px;
  font-family: var(--wk-latin);
  font-size: 12px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: 0.18em;
}

.p05-bottom {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  margin-top: clamp(26px, 4vh, 46px);
}

.p05-tagline {
  color: var(--p05-ink);
  font-family: var(--wk-serif);
  font-size: clamp(1.15rem, 1.6vw, 1.45rem);
  font-weight: 700;
  line-height: 1.7;
  letter-spacing: 0.04em;
}

.p05-audio-card {
  flex: 0 1 380px;
  width: min(380px, 100%);
  padding: 14px 16px 12px;
  border: 2px solid var(--p05-ink);
  border-radius: 18px;
  background: var(--p05-cream);
  box-shadow: 6px 6px 0 var(--p05-clay);
}

.p05-audio-head {
  display: flex;
  align-items: center;
  gap: 10px;
}

.p05-audio-icon {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 38px;
  height: 38px;
  border: 1px solid var(--p05-clay);
  border-radius: 50%;
  color: var(--p05-clay);
}

.p05-audio-copy {
  display: flex;
  flex-direction: column;
  min-width: 0;
  line-height: 1.4;
}

.p05-audio-copy span {
  color: var(--p05-clay);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.14em;
}

.p05-audio-copy strong {
  overflow: hidden;
  color: var(--p05-ink);
  font-family: var(--wk-serif);
  font-size: 0.98rem;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.p05-audio {
  display: block;
  width: 100%;
  height: 40px;
  margin-top: 10px;
  accent-color: var(--p05-pumpkin);
  color-scheme: light;
}

@media (max-width: 900px) {
  .p05-grid {
    grid-template-columns: 1fr;
    gap: 6px;
  }

  .p05-title {
    font-size: clamp(6.4rem, 21vw, 11rem);
  }

  .p05-drum {
    min-height: 280px;
  }

  .p05-bottom {
    margin-top: 30px;
  }
}

@media (max-width: 720px) {
  .p05 {
    padding-top: 96px;
    padding-bottom: 100px;
  }

  .p05-band {
    display: none;
  }

  .p05-title {
    font-size: clamp(5.8rem, 25vw, 8.2rem);
  }

  .p05-drum {
    min-height: 240px;
  }

  .p05-wave {
    scale: 0.82;
  }

  .p05-bottom {
    flex-direction: column;
    align-items: stretch;
    gap: 20px;
  }

  .p05-audio-card {
    flex-basis: auto;
    width: 100%;
  }
}
</style>
