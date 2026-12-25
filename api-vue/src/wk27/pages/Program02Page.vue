<script setup>
import { usePageGsap } from "../composables/usePageGsap.js";

const audio = "https://fastcdn.undz.cn/files/passing-memories.mp3";

const planeOffsets = [
  { x: -260, y: 80, rotate: -30 },
  { x: 260, y: 50, rotate: 25 },
  { x: -160, y: 180, rotate: -15 },
];

const { rootEl } = usePageGsap(
  (tl) => {
    tl.from(".p02-ribbon", {
      scaleX: 0,
      autoAlpha: 0,
      transformOrigin: "left center",
      duration: 0.9,
      stagger: 0.12,
      ease: "expo.out",
    })
      .from(
        ".p02-clock",
        {
          autoAlpha: 0,
          scale: 0.58,
          rotate: -22,
          duration: 1,
          ease: "expo.out",
        },
        "-=0.65",
      )
      .from(
        ".p02-hand--hour",
        { rotate: -110, duration: 0.7, ease: "power2.out" },
        "-=0.6",
      )
      .from(
        ".p02-hand--minute",
        { rotate: -300, duration: 1.1, ease: "power2.out" },
        "-=0.7",
      )
      .from(
        ".p02-plane",
        {
          autoAlpha: 0,
          x: (index) => planeOffsets[index].x,
          y: (index) => planeOffsets[index].y,
          rotate: (index) => planeOffsets[index].rotate,
          duration: 0.85,
          stagger: 0.08,
          ease: "power2.out",
        },
        "-=0.7",
      )
      .from(".p02-head", { autoAlpha: 0, y: 14, duration: 0.4 }, "-=0.8")
      .from(
        ".p02-kicker",
        { autoAlpha: 0, x: 20, duration: 0.4 },
        "-=0.3",
      )
      .from(
        ".p02-title-line > span",
        {
          autoAlpha: 0,
          yPercent: 120,
          duration: 0.85,
          stagger: 0.12,
          ease: "expo.out",
        },
        "-=0.15",
      )
      .from(
        ".p02-performer",
        { autoAlpha: 0, y: 14, duration: 0.4 },
        "-=0.45",
      )
      .from(
        ".p02-audio-card",
        { autoAlpha: 0, y: 24, duration: 0.55 },
        "-=0.2",
      );

    tl.to(
      ".p02-clock",
      { rotate: 3, duration: 3.6, repeat: -1, yoyo: true, ease: "sine.inOut" },
      1.5,
    );
    tl.to(
      ".p02-plane--a",
      { y: -12, x: 10, rotate: "+=6", duration: 3.2, repeat: -1, yoyo: true, ease: "sine.inOut" },
      2.45,
    );
    tl.to(
      ".p02-plane--b",
      { y: 10, rotate: "-=8", duration: 2.7, repeat: -1, yoyo: true, ease: "sine.inOut" },
      2.45,
    );
    tl.to(
      ".p02-plane--c",
      { y: -10, rotate: "+=7", duration: 3.5, repeat: -1, yoyo: true, ease: "sine.inOut" },
      2.45,
    );
  },
  { threshold: 0.22 },
);
</script>

<template>
  <section
    ref="rootEl"
    id="program-02"
    class="wk-section p02"
    data-wk-section
    aria-labelledby="p02-title"
  >
    <div class="p02-ribbons" aria-hidden="true">
      <i class="p02-ribbon p02-ribbon--a"></i>
      <i class="p02-ribbon p02-ribbon--b"></i>
      <i class="p02-ribbon p02-ribbon--c"></i>
    </div>

    <my-icon icon="send" size="30px" class="p02-plane p02-plane--a" aria-hidden="true" />
    <my-icon icon="send" size="24px" class="p02-plane p02-plane--b" aria-hidden="true" />
    <my-icon icon="heart" size="22px" class="p02-plane p02-plane--c" aria-hidden="true" />

    <div class="wk-container p02-stage">
      <header class="p02-head">
        <span>节目 02</span>
      </header>

      <div class="p02-grid">
        <div class="p02-art" aria-hidden="true">
          <div class="p02-clock">
            <span class="p02-clock-mark p02-clock-mark--12">12</span>
            <span class="p02-clock-mark p02-clock-mark--3">3</span>
            <span class="p02-clock-mark p02-clock-mark--6">6</span>
            <span class="p02-clock-mark p02-clock-mark--9">9</span>
            <span class="p02-hand p02-hand--hour"></span>
            <span class="p02-hand p02-hand--minute"></span>
          </div>
          <p class="p02-clock-tag">5 分钟</p>
        </div>

        <div class="p02-copy">
          <p class="p02-kicker"><span>舞蹈</span></p>
          <h2 id="p02-title" class="p02-title" aria-label="假如给我5分钟童年">
            <span class="p02-title-line" aria-hidden="true"><span>假如给我</span></span>
            <span class="p02-title-line p02-title-line--main" aria-hidden="true">
              <span><b class="p02-five">5</b>分钟童年</span>
            </span>
          </h2>

          <p class="p02-performer">舞蹈小组</p>

          <div class="p02-audio-card">
            <div class="p02-audio-head">
              <span class="p02-audio-icon">
                <my-icon icon="music-note" size="21px" />
              </span>
              <div class="p02-audio-copy">
                <span>舞蹈伴奏</span>
                <strong>假如给我5分钟童年</strong>
              </div>
            </div>
            <audio
              class="p02-audio"
              controls
              preload="metadata"
              :src="audio"
              aria-label="假如给我5分钟童年 节目音频"
            >
              当前浏览器无法播放该音频。
            </audio>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.p02 {
  --p02-ink: #2c304d;
  --p02-plum: #714568;
  --p02-coral: #d26554;
  --p02-leaf: #438d89;
  --p02-paper: #fff9ef;
  position: relative;
  display: flex;
  align-items: center;
  padding: clamp(104px, 13vh, 140px) 0 clamp(98px, 11vh, 124px);
  overflow: clip;
  color: var(--p02-ink);
  background:
    radial-gradient(circle at 13% 23%, rgba(255, 226, 172, 0.95), transparent 30%),
    radial-gradient(circle at 88% 12%, rgba(177, 224, 220, 0.84), transparent 34%),
    linear-gradient(140deg, #fff8e9 0%, #f8e3cf 46%, #d3e9e3 100%);
}

.p02::before {
  position: absolute;
  z-index: 0;
  inset: 0;
  pointer-events: none;
  background-image: radial-gradient(circle, rgba(91, 105, 127, 0.15) 1px, transparent 1.4px);
  background-size: 25px 25px;
  content: "";
  -webkit-mask-image: linear-gradient(155deg, rgba(0, 0, 0, 0.7), transparent 62%);
  mask-image: linear-gradient(155deg, rgba(0, 0, 0, 0.7), transparent 62%);
}

.p02-stage {
  position: relative;
  z-index: 1;
}

.p02-ribbons {
  position: absolute;
  z-index: 0;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

.p02-ribbon {
  position: absolute;
  display: block;
  width: 66vw;
  max-width: 940px;
  aspect-ratio: 2 / 1;
  border: clamp(22px, 4vw, 56px) solid transparent;
  border-radius: 50%;
}

.p02-ribbon--a {
  top: 6%;
  left: -22%;
  border-top-color: rgba(241, 174, 154, 0.32);
  rotate: -18deg;
}

.p02-ribbon--b {
  right: -24%;
  bottom: 8%;
  border-bottom-color: rgba(94, 165, 162, 0.24);
  rotate: 22deg;
}

.p02-ribbon--c {
  bottom: -31%;
  left: 27%;
  width: 52vw;
  border-top-color: rgba(255, 221, 148, 0.38);
  rotate: 8deg;
}

.p02-head {
  display: flex;
  align-items: center;
  gap: 12px;
  color: rgba(50, 48, 77, 0.62);
  font-size: 11px;
  font-weight: 700;
  line-height: 1.5;
  letter-spacing: 0.22em;
}

.p02-head i {
  width: 34px;
  height: 1px;
  background: var(--p02-plum);
  opacity: 0.55;
}

.p02-grid {
  display: grid;
  grid-template-columns: minmax(0, 0.86fr) minmax(0, 1.14fr);
  gap: clamp(28px, 5vw, 84px);
  align-items: center;
  margin-top: clamp(24px, 4vh, 40px);
}

.p02-art {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
  min-width: 0;
}

.p02-clock {
  position: relative;
  display: flex;
  flex-shrink: 0;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: clamp(268px, 28vw, 388px);
  aspect-ratio: 1;
  overflow: hidden;
  border: clamp(10px, 1.3vw, 18px) solid var(--p02-plum);
  border-radius: 50%;
  color: var(--p02-plum);
  background: var(--p02-paper);
  box-shadow:
    0 30px 60px -26px rgba(80, 49, 72, 0.38),
    inset 0 0 0 2px rgba(255, 255, 255, 0.8);
}

.p02-clock::before {
  position: absolute;
  z-index: 0;
  inset: 5%;
  border-radius: 50%;
  background: repeating-conic-gradient(from -1deg, rgba(113, 69, 104, 0.78) 0 1.2deg, transparent 1.2deg 30deg);
  content: "";
  -webkit-mask: radial-gradient(circle, transparent 0 82%, #000 82.5% 88%, transparent 88.5%);
  mask: radial-gradient(circle, transparent 0 82%, #000 82.5% 88%, transparent 88.5%);
}

.p02-clock::after {
  position: absolute;
  z-index: 0;
  inset: 15%;
  border: 1px dashed rgba(113, 69, 104, 0.28);
  border-radius: 50%;
  content: "";
}

.p02-clock-mark {
  position: absolute;
  z-index: 1;
  color: rgba(113, 69, 104, 0.72);
  font-family: var(--wk-latin);
  font-size: clamp(1.2rem, 2vw, 1.65rem);
  font-weight: 700;
  line-height: 1;
}

.p02-clock-mark--12 {
  top: 11%;
  left: 50%;
  translate: -50% 0;
}

.p02-clock-mark--3 {
  top: 50%;
  right: 13%;
  translate: 0 -50%;
}

.p02-clock-mark--6 {
  bottom: 11%;
  left: 50%;
  translate: -50% 0;
}

.p02-clock-mark--9 {
  top: 50%;
  left: 13%;
  translate: 0 -50%;
}

.p02-clock-tag {
  padding: 4px 15px;
  border-radius: 999px;
  color: #fff9ef;
  font-family: var(--wk-sans);
  font-size: 12px;
  font-weight: 700;
  line-height: 1.6;
  letter-spacing: 0.12em;
  background: var(--p02-coral);
  box-shadow: 0 10px 22px -12px rgba(126, 69, 61, 0.55);
}

.p02-hand {
  position: absolute;
  z-index: 2;
  bottom: 50%;
  left: 50%;
  display: block;
  width: 5px;
  margin-left: -2.5px;
  border-radius: 999px;
  background: var(--p02-coral);
  transform-origin: 50% 100%;
}

.p02-hand--hour {
  height: 21%;
  rotate: 2.5deg;
}

.p02-hand--minute {
  width: 3px;
  height: 33%;
  margin-left: -1.5px;
  background: var(--p02-plum);
  rotate: 30deg;
}

.p02-hand::after {
  position: absolute;
  bottom: -5px;
  left: 50%;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: currentColor;
  content: "";
  translate: -50% 0;
}

.p02-art-caption {
  color: rgba(52, 48, 77, 0.68);
  font-family: var(--wk-serif);
  font-size: 0.95rem;
  line-height: 1.7;
  letter-spacing: 0.1em;
}

.p02-plane {
  position: absolute;
  z-index: 2;
  pointer-events: none;
}

.p02-plane--a {
  top: 16%;
  left: 4%;
  color: var(--p02-coral);
}

.p02-plane--b {
  top: 30%;
  right: 5%;
  color: var(--p02-leaf);
}

.p02-plane--c {
  bottom: 13%;
  left: 41%;
  color: var(--p02-plum);
}

.p02-copy {
  min-width: 0;
}

.p02-kicker {
  display: flex;
  align-items: center;
  gap: 12px;
  color: var(--p02-coral);
  font-size: 12px;
  font-weight: 700;
  line-height: 1.5;
  letter-spacing: 0.2em;
}

.p02-kicker span:first-child {
  padding: 5px 12px;
  border: 1px solid rgba(210, 101, 84, 0.45);
  border-radius: 999px;
  font-family: var(--wk-serif);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.14em;
}

.p02-kicker span + span {
  color: rgba(46, 48, 77, 0.5);
  font-size: 10px;
}

.p02-title {
  margin-top: clamp(18px, 2.8vh, 28px);
  color: var(--p02-ink);
  font-family: var(--wk-serif);
  font-size: clamp(2.9rem, 5.5vw, 5.6rem);
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.035em;
}

.p02-title-line {
  display: block;
  padding-bottom: 0.1em;
  overflow: hidden;
}

.p02-title-line > span {
  display: inline-block;
}

.p02-title-line--main > span {
  color: var(--p02-plum);
}

.p02-five {
  display: inline-block;
  margin: 0 0.08em 0 0.03em;
  color: var(--p02-coral);
  font-family: var(--wk-latin);
  font-size: 1.24em;
  font-weight: 700;
  line-height: 0.8;
}

.p02-performer {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  margin-top: clamp(12px, 2vh, 18px);
  color: var(--p02-ink);
  font-family: var(--wk-serif);
  font-size: clamp(1rem, 1.3vw, 1.18rem);
  font-weight: 600;
  line-height: 1.7;
  letter-spacing: 0.04em;
}

.p02-performer::before {
  display: block;
  width: 28px;
  height: 1px;
  background: var(--p02-coral);
  content: "";
}

.p02-lead {
  margin-top: 12px;
  color: rgba(46, 48, 77, 0.64);
  font-family: var(--wk-serif);
  font-size: 0.98rem;
  line-height: 1.8;
}

.p02-audio-card {
  max-width: 460px;
  margin-top: clamp(20px, 3vh, 28px);
  padding: 16px 18px 14px;
  border: 1px solid rgba(73, 50, 80, 0.14);
  border-radius: 22px;
  background: rgba(255, 250, 241, 0.68);
  box-shadow: 0 24px 50px -30px rgba(71, 52, 77, 0.35);
  -webkit-backdrop-filter: blur(14px);
  backdrop-filter: blur(14px);
}

.p02-audio-head {
  display: flex;
  align-items: center;
  gap: 12px;
}

.p02-audio-icon {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  color: var(--p02-plum);
  background: #ffe4ad;
}

.p02-audio-copy {
  display: flex;
  flex-direction: column;
  min-width: 0;
  line-height: 1.4;
}

.p02-audio-copy span {
  color: var(--p02-coral);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.16em;
}

.p02-audio-copy strong {
  margin-top: 2px;
  overflow: hidden;
  color: var(--p02-ink);
  font-family: var(--wk-serif);
  font-size: 0.98rem;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.p02-audio {
  display: block;
  width: 100%;
  height: 42px;
  margin-top: 12px;
  accent-color: var(--p02-plum);
  color-scheme: light;
}

@media (max-width: 900px) {
  .p02-grid {
    grid-template-columns: 1fr;
    gap: 30px;
  }

  .p02-clock {
    width: min(62vw, 320px);
  }

  .p02-plane--c {
    bottom: 42%;
    left: 8%;
  }
}

@media (max-width: 720px) {
  .p02 {
    padding-top: 96px;
    padding-bottom: 100px;
  }

  .p02-grid {
    margin-top: 28px;
  }

  .p02-plane--a {
    top: 10%;
    left: 3%;
  }

  .p02-plane--b {
    top: 22%;
    right: 4%;
  }

  .p02-plane--c {
    display: none;
  }

  .p02-title {
    font-size: clamp(2.65rem, 10.4vw, 4rem);
  }

  .p02-audio-card {
    max-width: none;
  }
}

@media (max-width: 420px) {
  .p02-clock {
    width: 246px;
  }

  .p02-plane--a,
  .p02-plane--b {
    display: none;
  }
}
</style>
