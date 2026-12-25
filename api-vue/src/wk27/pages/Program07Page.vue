<script setup>
import { usePageGsap } from "../composables/usePageGsap.js";

const audio = "https://fastcdn.undz.cn/files/passing-memories.mp3";
const blackKeys = [14, 28, 57, 71, 85];

const { rootEl } = usePageGsap(
  (tl) => {
    tl.from(".p07-staff i", {
      scaleX: 0,
      autoAlpha: 0,
      transformOrigin: "left center",
      duration: 0.9,
      stagger: 0.08,
      ease: "expo.out",
    })
      .from(
        ".p07-key",
        {
          autoAlpha: 0,
          yPercent: 110,
          duration: 0.8,
          stagger: 0.06,
          ease: "expo.out",
        },
        "-=0.65",
      )
      .from(
        ".p07-black",
        {
          autoAlpha: 0,
          yPercent: -110,
          duration: 0.55,
          stagger: 0.04,
        },
        "-=0.45",
      )
      .from(
        ".p07-kicker",
        { autoAlpha: 0, y: 16, duration: 0.45 },
        "-=0.4",
      )
      .from(
        ".p07-title-line > span",
        {
          autoAlpha: 0,
          yPercent: 115,
          duration: 0.9,
          stagger: 0.12,
          ease: "expo.out",
        },
        "-=0.25",
      )
      .from(
        ".p07-performer",
        { autoAlpha: 0, y: 14, duration: 0.4 },
        "-=0.45",
      )
      .from(
        ".p07-audio-card",
        { autoAlpha: 0, y: 24, duration: 0.55 },
        "-=0.2",
      )
      .from(
        ".p07-note",
        {
          autoAlpha: 0,
          y: 60,
          scale: 0.5,
          rotate: -20,
          duration: 0.6,
          stagger: 0.08,
          ease: "back.out(1.4)",
        },
        "-=0.7",
      );

    tl.to(
      ".p07-key",
      {
        yPercent: -1.3,
        duration: 2.8,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        stagger: { each: 0.15, from: "center" },
      },
      1.75,
    );
    tl.to(
      ".p07-note",
      {
        x: (index) => (index % 2 ? 8 : -8),
        y: -14,
        rotate: (index) => (index % 2 ? 14 : -12),
        duration: 3.4,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        stagger: 0.3,
      },
      3.3,
    );
    tl.to(
      ".p07-glow",
      {
        opacity: 0.35,
        scale: 1.08,
        duration: 5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      },
      0,
    );
  },
  { threshold: 0.24 },
);
</script>

<template>
  <section
    ref="rootEl"
    id="program-07"
    class="wk-section p07"
    data-wk-section
    aria-labelledby="p07-title"
  >
    <div class="p07-glow" aria-hidden="true"></div>

    <div class="p07-staff" aria-hidden="true">
      <i v-for="n in 5" :key="n"></i>
    </div>

    <div class="p07-keys" aria-hidden="true">
      <i v-for="n in 7" :key="`w${n}`" class="p07-key"></i>
      <i
        v-for="(left, index) in blackKeys"
        :key="`b${index}`"
        class="p07-black"
        :style="{ left: `${left}%` }"
      ></i>
    </div>

    <my-icon icon="music-note" size="25px" class="p07-note p07-note--a" aria-hidden="true" />
    <my-icon icon="music-note" size="18px" class="p07-note p07-note--b" aria-hidden="true" />
    <my-icon icon="music-note" size="21px" class="p07-note p07-note--c" aria-hidden="true" />
    <my-icon icon="music-note" size="15px" class="p07-note p07-note--d" aria-hidden="true" />

    <div class="wk-container p07-stage">
      <header class="p07-head">
        <span>节目 07</span>
      </header>

      <div class="p07-copy">
        <p class="p07-kicker"><span>钢琴独奏</span></p>

        <h2 id="p07-title" class="p07-title" aria-label="奏鸣曲">
          <span class="p07-title-line" aria-hidden="true">
            <span>奏</span><span>鸣</span><span class="p07-title-char--gold">曲</span>
          </span>
        </h2>

        <p class="p07-performer">赵××</p>

        <div class="p07-audio-card">
          <div class="p07-audio-head">
            <span class="p07-audio-icon">
              <my-icon icon="music-note" size="21px" />
            </span>
            <div class="p07-audio-copy">
              <span>独奏音频</span>
              <strong>奏鸣曲</strong>
            </div>
          </div>
          <audio
            class="p07-audio"
            controls
            preload="metadata"
            :src="audio"
            aria-label="奏鸣曲 节目音频"
          >
            当前浏览器无法播放该音频。
          </audio>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.p07 {
  --p07-ivory: #f7f1e3;
  --p07-gold: #d9b777;
  --p07-mist: #9eabc7;
  --p07-navy: #0b1324;
  position: relative;
  display: flex;
  align-items: center;
  padding: clamp(104px, 13vh, 140px) 0 clamp(98px, 11vh, 124px);
  overflow: clip;
  color: var(--p07-ivory);
  background:
    radial-gradient(ellipse at 28% 32%, rgba(70, 103, 160, 0.3), transparent 35%),
    linear-gradient(135deg, #0b1324 0%, #15203b 50%, #0a1020 100%);
}

.p07-glow {
  position: absolute;
  z-index: 0;
  top: 8%;
  right: 10%;
  width: 40vw;
  aspect-ratio: 1;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(217, 183, 119, 0.22), transparent 65%);
  pointer-events: none;
}

.p07-staff {
  position: absolute;
  z-index: 0;
  bottom: 9%;
  left: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
  width: 58%;
  pointer-events: none;
}

.p07-staff i {
  display: block;
  width: 100%;
  height: 1px;
  background: linear-gradient(90deg, rgba(247, 241, 227, 0.25), transparent);
  transform-origin: left center;
}

.p07-keys {
  position: absolute;
  z-index: 0;
  top: 0;
  right: 0;
  bottom: 0;
  display: flex;
  gap: 3px;
  width: clamp(185px, 23vw, 310px);
  overflow: hidden;
  pointer-events: none;
}

.p07-key {
  display: block;
  flex: 1;
  height: 100%;
  border-radius: 0 0 10px 10px;
  background: linear-gradient(180deg, #e5dfd4 0%, #fffdf7 10%, #dcd5c8 100%);
  box-shadow:
    inset -2px 0 3px rgba(0, 0, 0, 0.15),
    inset 0 0 0 1px rgba(0, 0, 0, 0.06);
}

.p07-black {
  position: absolute;
  z-index: 2;
  top: 0;
  display: block;
  width: 9%;
  height: 58%;
  border-radius: 0 0 6px 6px;
  background: linear-gradient(180deg, #05070c 0%, #1d2433 78%, #090c14 100%);
  box-shadow:
    0 8px 12px rgba(0, 0, 0, 0.42),
    inset 0 -2px 2px rgba(255, 255, 255, 0.08);
}

.p07-stage {
  position: relative;
  z-index: 2;
  padding-right: clamp(170px, 25vw, 330px);
}

.p07-head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  color: rgba(247, 241, 227, 0.55);
  font-size: 11px;
  font-weight: 700;
  line-height: 1.5;
  letter-spacing: 0.22em;
}

.p07-head i {
  width: 34px;
  height: 1px;
  background: var(--p07-gold);
  opacity: 0.65;
}

.p07-copy {
  max-width: 760px;
  margin-top: clamp(24px, 4vh, 40px);
}

.p07-kicker {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  color: var(--p07-gold);
  font-size: 10px;
  font-weight: 700;
  line-height: 1.5;
  letter-spacing: 0.18em;
}

.p07-kicker span:first-child {
  padding: 5px 13px;
  border: 1px solid rgba(217, 183, 119, 0.45);
  border-radius: 999px;
  color: var(--p07-ivory);
  font-family: var(--wk-serif);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.12em;
}

.p07-title {
  margin-top: clamp(14px, 2.4vh, 22px);
  color: var(--p07-ivory);
  font-family: var(--wk-serif);
  font-size: clamp(3.8rem, 6.3vw, 6.4rem);
  font-weight: 700;
  line-height: 0.98;
  letter-spacing: -0.03em;
}

.p07-title-line {
  display: block;
  padding-bottom: 0.06em;
  overflow: hidden;
}

.p07-title-line > span {
  display: inline-block;
}

.p07-title-char--gold {
  color: var(--p07-gold);
}

.p07-performer {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  margin-top: clamp(14px, 2.2vh, 20px);
  color: rgba(247, 241, 227, 0.86);
  font-family: var(--wk-serif);
  font-size: clamp(1rem, 1.32vw, 1.2rem);
  font-weight: 600;
  line-height: 1.7;
  letter-spacing: 0.03em;
}

.p07-performer::before {
  display: block;
  width: 26px;
  height: 1px;
  background: var(--p07-gold);
  content: "";
}

.p07-quote {
  margin-top: clamp(14px, 2.2vh, 20px);
  color: rgba(247, 241, 227, 0.56);
  font-family: var(--wk-serif);
  font-size: clamp(0.95rem, 1.1vw, 1.03rem);
  line-height: 1.9;
  letter-spacing: 0.04em;
}

.p07-audio-card {
  max-width: 420px;
  margin-top: clamp(20px, 3vh, 28px);
  padding: 15px 17px 13px;
  border: 1px solid rgba(217, 183, 119, 0.25);
  border-radius: 20px;
  background: rgba(9, 15, 30, 0.62);
  box-shadow: 0 24px 50px -30px rgba(0, 0, 0, 0.6);
  -webkit-backdrop-filter: blur(14px);
  backdrop-filter: blur(14px);
}

.p07-audio-head {
  display: flex;
  align-items: center;
  gap: 11px;
}

.p07-audio-icon {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 38px;
  height: 38px;
  border: 1px solid rgba(217, 183, 119, 0.4);
  border-radius: 50%;
  color: var(--p07-gold);
}

.p07-audio-copy {
  display: flex;
  flex-direction: column;
  min-width: 0;
  line-height: 1.4;
}

.p07-audio-copy span {
  color: var(--p07-gold);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.16em;
}

.p07-audio-copy strong {
  overflow: hidden;
  color: var(--p07-ivory);
  font-family: var(--wk-serif);
  font-size: 0.98rem;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.p07-audio {
  display: block;
  width: 100%;
  height: 40px;
  margin-top: 10px;
  accent-color: var(--p07-gold);
  color-scheme: light;
}

.p07-note {
  position: absolute;
  z-index: 1;
  pointer-events: none;
}

.p07-note--a {
  top: 19%;
  left: 41%;
  color: var(--p07-gold);
}

.p07-note--b {
  top: 37%;
  left: 51%;
  color: var(--p07-mist);
  opacity: 0.8;
}

.p07-note--c {
  bottom: 17%;
  left: 35%;
  color: var(--p07-gold);
  opacity: 0.7;
}

.p07-note--d {
  top: 16%;
  left: 62%;
  color: var(--p07-ivory);
  opacity: 0.62;
}

@media (max-width: 900px) {
  .p07 {
    padding-top: 96px;
  }

  .p07-keys {
    top: 80px;
    right: 50%;
    bottom: auto;
    width: 260px;
    height: 128px;
    border-radius: 0 0 12px 12px;
    box-shadow: 0 16px 36px -18px rgba(0, 0, 0, 0.6);
    translate: 50% 0;
  }

  .p07-stage {
    padding-top: 142px;
    padding-right: 0;
  }

  .p07-copy {
    max-width: 720px;
  }

  .p07-note--a {
    top: 16%;
    left: 8%;
  }

  .p07-note--b {
    top: 20%;
    left: 86%;
  }

  .p07-note--c,
  .p07-note--d {
    display: none;
  }
}

@media (max-width: 720px) {
  .p07 {
    padding-bottom: 100px;
  }

  .p07-keys {
    top: 76px;
    width: 224px;
    height: 112px;
  }

  .p07-stage {
    padding-top: 126px;
  }

  .p07-copy {
    margin-top: 26px;
  }

  .p07-title {
    font-size: clamp(3.5rem, 15vw, 4.7rem);
  }

  .p07-note {
    display: none;
  }

  .p07-audio-card {
    max-width: none;
  }
}
</style>
