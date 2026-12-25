<script setup>
import { usePageGsap } from "../composables/usePageGsap.js";

const audio = "https://fastcdn.undz.cn/files/passing-memories.mp3";

const { rootEl } = usePageGsap(
  (tl) => {
    tl.from(".p10-field", {
      autoAlpha: 0,
      yPercent: 40,
      duration: 1,
      ease: "power3.out",
    })
      .from(
        ".p10-disc",
        {
          autoAlpha: 0,
          scale: 0.3,
          rotate: -45,
          duration: 0.95,
          ease: "back.out(1.6)",
        },
        "-=0.8",
      )
      .from(
        ".p10-disc-char",
        {
          autoAlpha: 0,
          scale: 1.6,
          rotate: 20,
          duration: 0.55,
          ease: "back.out(1.8)",
        },
        "-=0.4",
      )
      .from(
        ".p10-string",
        {
          autoAlpha: 0,
          scaleX: 0,
          transformOrigin: "left center",
          duration: 0.8,
          stagger: 0.06,
          ease: "expo.out",
        },
        "-=0.45",
      )
      .from(
        ".p10-tag",
        { autoAlpha: 0, y: 14, duration: 0.4 },
        "-=0.45",
      )
      .from(
        ".p10-title-line > span",
        {
          autoAlpha: 0,
          yPercent: 115,
          duration: 0.85,
          stagger: 0.12,
          ease: "expo.out",
        },
        "-=0.2",
      )
      .from(
        ".p10-performer",
        { autoAlpha: 0, y: 14, duration: 0.4 },
        "-=0.45",
      )
      .from(
        ".p10-audio-card",
        { autoAlpha: 0, y: 24, duration: 0.5 },
        "-=0.2",
      );

    tl.to(
      ".p10-string",
      {
        x: 2.5,
        duration: 0.08,
        repeat: 7,
        yoyo: true,
        ease: "sine.inOut",
        stagger: 0.03,
      },
      2.55,
    );
    tl.to(
      ".p10-disc",
      { rotate: "+=6", duration: 6, repeat: -1, yoyo: true, ease: "sine.inOut" },
      1.2,
    );
    tl.to(
      ".p10-field",
      { y: -6, duration: 5, repeat: -1, yoyo: true, ease: "sine.inOut" },
      1.0,
    );
  },
  { threshold: 0.24 },
);
</script>

<template>
  <section
    ref="rootEl"
    id="program-10"
    class="wk-section p10"
    data-wk-section
    aria-labelledby="p10-title"
  >
    <div class="p10-disc" aria-hidden="true">
      <span class="p10-disc-char">丰</span>
    </div>

    <div class="p10-strings" aria-hidden="true">
      <i v-for="n in 8" :key="n" class="p10-string"></i>
    </div>

    <svg
      class="p10-field"
      viewBox="0 0 1440 280"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        class="p10-hill p10-hill--far"
        d="M0 150 C180 94 310 188 500 130 C690 72 850 160 1040 110 C1210 66 1340 100 1440 78 L1440 280 L0 280 Z"
      />
      <path
        class="p10-hill p10-hill--mid"
        d="M0 202 C210 162 350 216 560 184 C760 152 910 220 1110 178 C1260 146 1350 164 1440 156 L1440 280 L0 280 Z"
      />
      <path
        class="p10-hill p10-hill--near"
        d="M0 244 C220 214 380 252 600 232 C830 210 1010 256 1220 228 C1330 214 1400 232 1440 224 L1440 280 L0 280 Z"
      />
    </svg>

    <div class="wk-container p10-stage">
      <header class="p10-head">
        <span>节目 10</span>
      </header>

      <div class="p10-copy">
        <p class="p10-tag"><span>古筝独奏</span></p>

        <h2 id="p10-title" class="p10-title" aria-label="丰收锣鼓">
          <span class="p10-title-line" aria-hidden="true"><span>丰收</span></span>
          <span class="p10-title-line p10-title-line--accent" aria-hidden="true">
            <span>锣鼓</span>
          </span>
        </h2>

        <p class="p10-performer">钱××</p>

        <div class="p10-audio-card">
          <div class="p10-audio-head">
            <span class="p10-audio-icon">
              <my-icon icon="music-note" size="21px" />
            </span>
            <div class="p10-audio-copy">
              <span>古筝音频</span>
              <strong>丰收锣鼓</strong>
            </div>
          </div>
          <audio
            class="p10-audio"
            controls
            preload="metadata"
            :src="audio"
            aria-label="丰收锣鼓 节目音频"
          >
            当前浏览器无法播放该音频。
          </audio>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.p10 {
  --p10-cream: #f7edd4;
  --p10-wheat: #e5b54b;
  --p10-amber: #b87829;
  --p10-olive: #415334;
  --p10-ink: #2e291b;
  position: relative;
  display: flex;
  align-items: center;
  padding: clamp(104px, 13vh, 140px) 0 clamp(98px, 11vh, 124px);
  overflow: clip;
  color: var(--p10-ink);
  background:
    radial-gradient(circle at 80% 21%, rgba(255, 239, 184, 0.9), transparent 25%),
    linear-gradient(155deg, #fbf2da 0%, #f0e0b9 50%, #d5d09f 100%);
}

.p10-field {
  position: absolute;
  z-index: 0;
  right: 0;
  bottom: 0;
  left: 0;
  width: 100%;
  height: clamp(200px, 30vh, 300px);
  pointer-events: none;
}

.p10-hill--far {
  fill: rgba(129, 128, 75, 0.3);
}

.p10-hill--mid {
  fill: rgba(92, 103, 59, 0.42);
}

.p10-hill--near {
  fill: rgba(62, 78, 47, 0.58);
}

.p10-disc {
  position: absolute;
  z-index: 1;
  top: 13%;
  right: 10%;
  display: grid;
  place-items: center;
  width: clamp(230px, 25vw, 360px);
  aspect-ratio: 1;
  border-radius: 50%;
  color: #47351f;
  background: radial-gradient(circle at 38% 30%, #ffe8a2, #e8b450 55%, #c17a2c);
  box-shadow:
    0 0 0 14px rgba(231, 181, 78, 0.18),
    0 0 0 30px rgba(231, 181, 78, 0.08),
    0 30px 60px -26px rgba(94, 69, 28, 0.45);
  opacity: 0.96;
  pointer-events: none;
}

.p10-disc::before {
  position: absolute;
  inset: 8%;
  border: 2px dashed rgba(63, 45, 24, 0.3);
  border-radius: 50%;
  content: "";
}

.p10-disc-char {
  position: relative;
  z-index: 1;
  font-family: var(--wk-serif);
  font-size: clamp(6.8rem, 13.5vw, 12.5rem);
  font-weight: 700;
  line-height: 1;
  text-shadow: 0 4px 0 rgba(255, 247, 214, 0.28);
}

.p10-strings {
  position: absolute;
  z-index: 1;
  top: 24%;
  right: -10%;
  left: 42%;
  display: flex;
  flex-direction: column;
  gap: 18px;
  height: 280px;
  pointer-events: none;
}

.p10-string {
  display: block;
  height: 1px;
  background: linear-gradient(90deg, rgba(116, 84, 34, 0.36), rgba(198, 154, 80, 0.74));
}

.p10-stage {
  position: relative;
  z-index: 2;
}

.p10-head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  color: rgba(46, 41, 27, 0.62);
  font-size: 11px;
  font-weight: 700;
  line-height: 1.5;
  letter-spacing: 0.2em;
}

.p10-head i {
  width: 34px;
  height: 1px;
  background: var(--p10-olive);
  opacity: 0.65;
}

.p10-copy {
  max-width: 58%;
  margin-top: clamp(22px, 4vh, 38px);
}

.p10-tag {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  color: var(--p10-amber);
  font-size: 10px;
  font-weight: 700;
  line-height: 1.5;
  letter-spacing: 0.18em;
}

.p10-tag span:first-child {
  padding: 5px 13px;
  border: 1px solid rgba(184, 120, 41, 0.5);
  border-radius: 999px;
  color: var(--p10-ink);
  font-family: var(--wk-serif);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.12em;
  background: rgba(255, 247, 221, 0.5);
}

.p10-title {
  margin-top: clamp(16px, 2.6vh, 24px);
  color: var(--p10-olive);
  font-family: var(--wk-serif);
  font-size: clamp(4.2rem, 8vw, 8rem);
  font-weight: 700;
  line-height: 1.04;
  letter-spacing: -0.04em;
}

.p10-title-line {
  display: block;
  padding-bottom: 0.08em;
  overflow: hidden;
}

.p10-title-line > span {
  display: inline-block;
}

.p10-title-line--accent > span {
  color: var(--p10-amber);
}

.p10-performer {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  margin-top: clamp(12px, 2vh, 18px);
  color: var(--p10-ink);
  font-family: var(--wk-serif);
  font-size: clamp(1rem, 1.32vw, 1.2rem);
  font-weight: 600;
  line-height: 1.7;
  letter-spacing: 0.03em;
}

.p10-performer::before {
  display: block;
  width: 26px;
  height: 1px;
  background: var(--p10-amber);
  content: "";
}

.p10-quote {
  margin-top: clamp(14px, 2.2vh, 20px);
  color: rgba(46, 41, 27, 0.68);
  font-family: var(--wk-serif);
  font-size: clamp(0.95rem, 1.12vw, 1.04rem);
  line-height: 1.9;
  letter-spacing: 0.04em;
}

.p10-audio-card {
  max-width: 420px;
  margin-top: clamp(20px, 3vh, 28px);
  padding: 15px 17px 13px;
  border: 1px solid rgba(65, 83, 52, 0.18);
  border-radius: 22px;
  background: rgba(255, 250, 235, 0.68);
  box-shadow: 0 24px 50px -30px rgba(83, 71, 36, 0.38);
  -webkit-backdrop-filter: blur(14px);
  backdrop-filter: blur(14px);
}

.p10-audio-head {
  display: flex;
  align-items: center;
  gap: 11px;
}

.p10-audio-icon {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  color: #6e4b1e;
  background: rgba(229, 181, 75, 0.35);
}

.p10-audio-copy {
  display: flex;
  flex-direction: column;
  min-width: 0;
  line-height: 1.4;
}

.p10-audio-copy span {
  color: var(--p10-amber);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.16em;
}

.p10-audio-copy strong {
  overflow: hidden;
  color: var(--p10-ink);
  font-family: var(--wk-serif);
  font-size: 0.98rem;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.p10-audio {
  display: block;
  width: 100%;
  height: 40px;
  margin-top: 10px;
  accent-color: var(--p10-amber);
  color-scheme: light;
}

@media (max-width: 900px) {
  .p10-copy {
    max-width: 66%;
  }

  .p10-disc {
    top: 10%;
    right: 5%;
    width: clamp(210px, 29vw, 300px);
  }

  .p10-disc-char {
    font-size: clamp(6rem, 15vw, 9rem);
  }
}

@media (max-width: 720px) {
  .p10 {
    padding-top: 94px;
    padding-bottom: 100px;
  }

  .p10-disc {
    top: 6%;
    right: -9%;
    width: 214px;
    opacity: 0.86;
  }

  .p10-disc-char {
    font-size: 6.4rem;
  }

  .p10-strings {
    top: 10%;
    right: -48%;
    left: -6%;
    gap: 13px;
    height: 154px;
    opacity: 0.6;
  }

  .p10-copy {
    max-width: 100%;
    margin-top: 190px;
  }

  .p10-title {
    font-size: clamp(3.6rem, 15vw, 5rem);
  }

  .p10-audio-card {
    max-width: none;
  }
}
</style>
