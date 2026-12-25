<script setup>
import { usePageGsap } from "../composables/usePageGsap.js";

const audio = "https://fastcdn.undz.cn/files/passing-memories.mp3";

const { rootEl } = usePageGsap(
  (tl) => {
    tl.from(".p08-sun", {
      autoAlpha: 0,
      scale: 0.4,
      rotate: -35,
      duration: 1.05,
      ease: "expo.out",
    })
      .fromTo(
        ".p08-ribbon path",
        { strokeDashoffset: 1, autoAlpha: 0 },
        {
          strokeDashoffset: 0,
          autoAlpha: 1,
          duration: 1.2,
          ease: "power2.inOut",
        },
        "-=0.65",
      )
      .from(
        ".p08-mountain--far",
        { autoAlpha: 0, y: 60, duration: 0.9, ease: "power2.out" },
        "-=0.8",
      )
      .from(
        ".p08-mountain--mid",
        { autoAlpha: 0, y: 70, duration: 0.9 },
        "-=0.6",
      )
      .from(
        ".p08-mountain--near",
        { autoAlpha: 0, y: 80, duration: 0.9 },
        "-=0.6",
      )
      .from(
        ".p08-cloud",
        {
          autoAlpha: 0,
          x: (index) => (index % 2 ? 80 : -80),
          duration: 0.9,
          stagger: 0.1,
        },
        "-=0.7",
      )
      .from(
        ".p08-tag",
        { autoAlpha: 0, y: 14, duration: 0.4 },
        "-=0.6",
      )
      .from(
        ".p08-char",
        {
          autoAlpha: 0,
          yPercent: 85,
          rotate: 6,
          duration: 0.9,
          stagger: 0.12,
          ease: "expo.out",
        },
        "-=0.25",
      )
      .from(
        ".p08-performer",
        { autoAlpha: 0, y: 14, duration: 0.4 },
        "-=0.45",
      )
      .from(
        ".p08-audio-card",
        { autoAlpha: 0, y: 24, duration: 0.55 },
        "-=0.2",
      );

    tl.to(
      ".p08-cloud",
      {
        x: (index) => (index % 2 ? -28 : 28),
        duration: (index) => 8 + index * 2,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        stagger: 0.6,
      },
      2.7,
    );
    tl.to(
      ".p08-sun",
      { scale: 1.04, duration: 6, repeat: -1, yoyo: true, ease: "sine.inOut" },
      1.05,
    );
    tl.to(
      ".p08-mountains",
      { y: -6, duration: 5, repeat: -1, yoyo: true, ease: "sine.inOut" },
      0,
    );
  },
  { threshold: 0.24 },
);
</script>

<template>
  <section
    ref="rootEl"
    id="program-08"
    class="wk-section p08"
    data-wk-section
    aria-labelledby="p08-title"
  >
    <div class="p08-sun" aria-hidden="true"></div>
    <div class="p08-clouds" aria-hidden="true">
      <i class="p08-cloud p08-cloud--a"></i>
      <i class="p08-cloud p08-cloud--b"></i>
      <i class="p08-cloud p08-cloud--c"></i>
    </div>

    <svg
      class="p08-ribbon"
      viewBox="0 0 1440 500"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        pathLength="1"
        d="M-40 180 C 240 40 420 300 690 190 S 1120 60 1480 180"
      />
    </svg>

    <svg
      class="p08-mountains"
      viewBox="0 0 1440 430"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        class="p08-mountain p08-mountain--far"
        d="M0 320 L130 230 L240 280 L380 160 L510 285 L650 215 L770 310 L930 170 L1060 280 L1190 220 L1310 300 L1440 210 L1440 430 L0 430 Z"
      />
      <path
        class="p08-mountain p08-mountain--mid"
        d="M0 365 L160 285 L300 345 L450 245 L600 355 L760 280 L920 370 L1080 300 L1240 370 L1440 280 L1440 430 L0 430 Z"
      />
      <path
        class="p08-mountain p08-mountain--near"
        d="M0 398 L170 350 L320 392 L520 325 L700 400 L900 350 L1080 405 L1260 350 L1440 392 L1440 430 L0 430 Z"
      />
    </svg>

    <div class="wk-container p08-stage">
      <header class="p08-head">
        <span>节目 08</span>
      </header>

      <div class="p08-copy">
        <p class="p08-tag"><span>歌伴舞</span></p>

        <h2 id="p08-title" class="p08-title" aria-label="万疆">
          <span class="p08-char" aria-hidden="true">万</span>
          <span class="p08-char p08-char--accent" aria-hidden="true">疆</span>
        </h2>

        <p class="p08-performer">周××、吴×× 等</p>

        <div class="p08-audio-card">
          <div class="p08-audio-head">
            <span class="p08-audio-icon">
              <my-icon icon="music-note" size="21px" />
            </span>
            <div class="p08-audio-copy">
              <span>歌伴舞音频</span>
              <strong>万疆</strong>
            </div>
          </div>
          <audio
            class="p08-audio"
            controls
            preload="metadata"
            :src="audio"
            aria-label="万疆 节目音频"
          >
            当前浏览器无法播放该音频。
          </audio>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.p08 {
  --p08-paper: #f2e4c8;
  --p08-ink: #1e302e;
  --p08-teal: #2c625c;
  --p08-mist: #81a9a0;
  --p08-sun: #c8432d;
  --p08-gold: #b48643;
  position: relative;
  display: flex;
  align-items: center;
  padding: clamp(104px, 13vh, 140px) 0 clamp(154px, 25vh, 240px);
  overflow: clip;
  color: var(--p08-ink);
  background:
    radial-gradient(circle at 78% 27%, rgba(255, 224, 164, 0.55), transparent 28%),
    linear-gradient(160deg, #f8eed9 0%, #f1e2c8 55%, #d4ddd3 100%);
}

.p08-sun {
  position: absolute;
  z-index: 0;
  top: 13%;
  right: 13%;
  width: clamp(160px, 21vw, 300px);
  aspect-ratio: 1;
  border-radius: 50%;
  background: radial-gradient(circle at 40% 35%, #e46441, #c8432d 65%, #a62e22);
  box-shadow: 0 0 90px rgba(200, 67, 45, 0.22);
  opacity: 0.93;
  pointer-events: none;
}

.p08-clouds {
  position: absolute;
  z-index: 0;
  inset: 0;
  pointer-events: none;
}

.p08-cloud {
  position: absolute;
  display: block;
  width: clamp(130px, 20vw, 300px);
  height: clamp(18px, 2.3vw, 30px);
  border-radius: 999px;
  background: rgba(255, 249, 236, 0.55);
  filter: blur(1px);
}

.p08-cloud--a {
  top: 20%;
  left: 5%;
}

.p08-cloud--b {
  top: 35%;
  right: 28%;
  width: clamp(100px, 15vw, 220px);
  opacity: 0.75;
}

.p08-cloud--c {
  top: 12%;
  right: 34%;
  width: clamp(80px, 11vw, 160px);
  opacity: 0.6;
}

.p08-ribbon {
  position: absolute;
  z-index: 0;
  top: 7%;
  left: 0;
  width: 100%;
  height: 64%;
  overflow: visible;
  pointer-events: none;
}

.p08-ribbon path {
  fill: none;
  stroke: rgba(180, 134, 67, 0.56);
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  vector-effect: non-scaling-stroke;
}

.p08-mountains {
  position: absolute;
  z-index: 0;
  right: 0;
  bottom: 0;
  left: 0;
  width: 100%;
  height: clamp(230px, 36vh, 380px);
  pointer-events: none;
}

.p08-mountain--far {
  fill: rgba(111, 158, 147, 0.42);
}

.p08-mountain--mid {
  fill: rgba(44, 98, 92, 0.58);
}

.p08-mountain--near {
  fill: rgba(24, 61, 57, 0.82);
}

.p08-stage {
  position: relative;
  z-index: 1;
}

.p08-head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  color: rgba(30, 48, 46, 0.6);
  font-size: 11px;
  font-weight: 700;
  line-height: 1.5;
  letter-spacing: 0.2em;
}

.p08-head i {
  width: 34px;
  height: 1px;
  background: var(--p08-teal);
  opacity: 0.65;
}

.p08-copy {
  max-width: min(900px, 78%);
  margin-top: clamp(24px, 4.4vh, 48px);
}

.p08-tag {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  color: var(--p08-teal);
  font-size: 10px;
  font-weight: 700;
  line-height: 1.5;
  letter-spacing: 0.18em;
}

.p08-tag span:first-child {
  padding: 5px 13px;
  border: 1px solid rgba(44, 98, 92, 0.45);
  border-radius: 999px;
  color: var(--p08-ink);
  font-family: var(--wk-serif);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.12em;
  background: rgba(255, 249, 236, 0.5);
}

.p08-title {
  display: flex;
  align-items: baseline;
  padding-bottom: 0.08em;
  overflow: hidden;
  margin-top: clamp(8px, 1.6vh, 16px);
  color: var(--p08-ink);
  font-family: var(--wk-serif);
  font-size: clamp(7rem, 18vw, 17rem);
  font-weight: 700;
  line-height: 0.95;
  letter-spacing: -0.06em;
}

.p08-char {
  display: inline-block;
}

.p08-char--accent {
  margin-left: 0.05em;
  color: var(--p08-sun);
}

.p08-performer {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  margin-top: clamp(4px, 1.2vh, 12px);
  color: var(--p08-ink);
  font-family: var(--wk-serif);
  font-size: clamp(1rem, 1.32vw, 1.2rem);
  font-weight: 600;
  line-height: 1.7;
  letter-spacing: 0.03em;
}

.p08-performer::before {
  display: block;
  width: 26px;
  height: 1px;
  background: var(--p08-sun);
  content: "";
}

.p08-quote {
  margin-top: clamp(14px, 2.2vh, 20px);
  color: rgba(30, 48, 46, 0.66);
  font-family: var(--wk-serif);
  font-size: clamp(1rem, 1.22vw, 1.12rem);
  line-height: 1.8;
  letter-spacing: 0.04em;
}

.p08-audio-card {
  max-width: 430px;
  margin-top: clamp(20px, 3vh, 28px);
  padding: 15px 17px 13px;
  border: 1px solid rgba(30, 48, 46, 0.16);
  border-radius: 22px;
  background: rgba(255, 250, 237, 0.66);
  box-shadow: 0 24px 50px -30px rgba(41, 61, 50, 0.4);
  -webkit-backdrop-filter: blur(14px);
  backdrop-filter: blur(14px);
}

.p08-audio-head {
  display: flex;
  align-items: center;
  gap: 11px;
}

.p08-audio-icon {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  color: var(--p08-teal);
  background: rgba(44, 98, 92, 0.12);
}

.p08-audio-copy {
  display: flex;
  flex-direction: column;
  min-width: 0;
  line-height: 1.4;
}

.p08-audio-copy span {
  color: var(--p08-teal);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.16em;
}

.p08-audio-copy strong {
  overflow: hidden;
  color: var(--p08-ink);
  font-family: var(--wk-serif);
  font-size: 0.98rem;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.p08-audio {
  display: block;
  width: 100%;
  height: 40px;
  margin-top: 10px;
  accent-color: var(--p08-teal);
  color-scheme: light;
}

@media (max-width: 900px) {
  .p08-copy {
    max-width: 90%;
  }

  .p08-cloud--b {
    display: none;
  }
}

@media (max-width: 720px) {
  .p08 {
    align-items: flex-end;
    padding-top: 96px;
    padding-bottom: 132px;
  }

  .p08-sun {
    top: 10%;
    right: -6%;
    width: 160px;
  }

  .p08-copy {
    max-width: 100%;
    margin-top: 28px;
  }

  .p08-title {
    font-size: clamp(6.2rem, 30vw, 9rem);
  }

  .p08-mountains {
    height: 210px;
  }

  .p08-ribbon {
    height: 54%;
  }

  .p08-cloud--c {
    display: none;
  }

  .p08-audio-card {
    max-width: none;
  }
}
</style>
