<script setup>
import { usePageGsap } from "../composables/usePageGsap.js";
import VideoStage from "../components/VideoStage.vue";

const video = "https://fastcdn.undz.cn/static/mp4/9e7e0f7e8a3f752c47bf759d7f1f606f.mp4";

const { rootEl } = usePageGsap(
  (tl) => {
    tl.from(".p09-beam", {
      autoAlpha: 0,
      scaleY: 0,
      transformOrigin: "50% 0%",
      duration: 1,
      stagger: 0.12,
      ease: "expo.out",
    })
      .from(
        ".p09-spark",
        {
          autoAlpha: 0,
          scale: 0,
          rotate: -120,
          duration: 0.55,
          stagger: 0.08,
          ease: "back.out(2)",
        },
        "-=0.7",
      )
      .from(
        ".p09-head",
        { autoAlpha: 0, y: 14, duration: 0.4 },
        "-=0.4",
      )
      .from(
        ".p09-tag",
        { autoAlpha: 0, y: 12, duration: 0.4 },
        "-=0.2",
      )
      .from(
        ".p09-char",
        {
          autoAlpha: 0,
          y: 40,
          rotateX: -75,
          transformOrigin: "50% 50%",
          duration: 0.8,
          stagger: 0.08,
          ease: "back.out(1.4)",
        },
        "-=0.15",
      )
      .from(
        ".p09-performer",
        { autoAlpha: 0, y: 12, duration: 0.4 },
        "-=0.35",
      )
      .from(
        ".p09-frame",
        {
          autoAlpha: 0,
          y: 60,
          scale: 0.9,
          duration: 0.85,
          ease: "back.out(1.4)",
        },
        "-=0.25",
      );

    tl.to(
      ".p09-beam",
      {
        rotate: (index) => [-24, 6, 25][index],
        opacity: 0.5,
        duration: (index) => 4.2 + index,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        stagger: 0.25,
      },
      1.25,
    );
    tl.to(
      ".p09-spark",
      {
        scale: 1.3,
        rotate: 45,
        opacity: 0.75,
        duration: 2.6,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        stagger: { each: 0.25, from: "random" },
      },
      1.45,
    );
    tl.to(
      ".p09-frame",
      {
        boxShadow: "0 0 0 8px rgba(240, 207, 129, 0.1), 0 30px 90px -24px rgba(239, 103, 161, 0.32)",
        duration: 3,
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
    id="program-09"
    class="wk-section p09"
    data-wk-section
    aria-labelledby="p09-title"
  >
    <div class="p09-spotlights" aria-hidden="true">
      <i class="p09-beam p09-beam--a"></i>
      <i class="p09-beam p09-beam--b"></i>
      <i class="p09-beam p09-beam--c"></i>
    </div>

    <my-icon icon="star-four-points" size="24px" class="p09-spark p09-spark--a" aria-hidden="true" />
    <my-icon icon="star-four-points" size="18px" class="p09-spark p09-spark--b" aria-hidden="true" />
    <my-icon icon="star-four-points" size="14px" class="p09-spark p09-spark--c" aria-hidden="true" />
    <my-icon icon="star-four-points" size="20px" class="p09-spark p09-spark--d" aria-hidden="true" />
    <my-icon icon="star-four-points" size="12px" class="p09-spark p09-spark--e" aria-hidden="true" />

    <div class="wk-container p09-stage">
      <header class="p09-head">
        <span>节目 09</span>
      </header>

      <div class="p09-copy">
        <p class="p09-tag"><span>模仿秀</span></p>
        <h2 id="p09-title" class="p09-title" aria-label="超级明星秀">
          <span class="p09-char" aria-hidden="true">超</span>
          <span class="p09-char" aria-hidden="true">级</span>
          <span class="p09-char" aria-hidden="true">明</span>
          <span class="p09-char" aria-hidden="true">星</span>
          <span class="p09-char" aria-hidden="true">秀</span>
        </h2>
        <p class="p09-performer">孙××、郑××</p>
      </div>

      <div class="p09-screen">
        <div class="p09-frame" data-video-frame>
          <VideoStage
            :video="video"
            title="超级明星秀"
          />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.p09 {
  --p09-black: #0b0810;
  --p09-plum: #2b162b;
  --p09-gold: #f0cf81;
  --p09-pink: #ef67a1;
  --p09-ivory: #fff5e6;
  position: relative;
  display: flex;
  align-items: center;
  padding: clamp(104px, 13vh, 140px) 0 clamp(98px, 11vh, 124px);
  overflow: clip;
  color: var(--p09-ivory);
  background:
    radial-gradient(ellipse at 50% 110%, rgba(239, 103, 161, 0.25), transparent 42%),
    linear-gradient(160deg, #08060d 0%, #1a101c 52%, #2c1228 100%);
}

.p09-spotlights {
  position: absolute;
  z-index: 0;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

.p09-beam {
  position: absolute;
  top: -10%;
  display: block;
  width: 28vw;
  height: 112%;
  background: linear-gradient(180deg, rgba(255, 232, 170, 0.36), rgba(255, 232, 170, 0.04) 70%, transparent);
  clip-path: polygon(48% 0, 52% 0, 100% 100%, 0 100%);
  filter: blur(2px);
  opacity: 0.64;
  transform-origin: 50% 0%;
}

.p09-beam--a {
  left: 8%;
  rotate: -16deg;
}

.p09-beam--b {
  left: 38%;
  rotate: 2deg;
  opacity: 0.5;
}

.p09-beam--c {
  right: 5%;
  rotate: 17deg;
}

.p09-spark {
  position: absolute;
  z-index: 1;
  color: var(--p09-gold);
  pointer-events: none;
}

.p09-spark--a {
  top: 20%;
  left: 7%;
  opacity: 0.8;
}

.p09-spark--b {
  top: 26%;
  right: 8%;
  opacity: 0.65;
}

.p09-spark--c {
  top: 67%;
  left: 15%;
  opacity: 0.5;
}

.p09-spark--d {
  top: 63%;
  right: 14%;
  opacity: 0.7;
}

.p09-spark--e {
  top: 8%;
  left: 30%;
  opacity: 0.45;
}

.p09-stage {
  position: relative;
  z-index: 2;
}

.p09-head {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 12px;
  color: rgba(255, 245, 230, 0.56);
  font-size: 11px;
  font-weight: 700;
  line-height: 1.5;
  letter-spacing: 0.2em;
  text-align: center;
}

.p09-head i {
  width: 34px;
  height: 1px;
  background: var(--p09-gold);
  opacity: 0.65;
}

.p09-copy {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-top: clamp(14px, 2.2vh, 20px);
  text-align: center;
}

.p09-tag {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  color: var(--p09-gold);
  font-size: 10px;
  font-weight: 700;
  line-height: 1.5;
  letter-spacing: 0.18em;
}

.p09-tag span:first-child {
  padding: 5px 13px;
  border: 1px solid rgba(240, 207, 129, 0.5);
  border-radius: 999px;
  color: var(--p09-ivory);
  font-family: var(--wk-serif);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.12em;
}

.p09-title {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  margin-top: clamp(8px, 1.4vh, 14px);
  color: transparent;
  font-family: var(--wk-serif);
  font-size: clamp(2.8rem, 6.6vw, 6.6rem);
  font-weight: 700;
  line-height: 1.08;
  letter-spacing: -0.02em;
  background: linear-gradient(180deg, #fff2ce 0%, #e8bb69 55%, #b57b35 100%);
  background-clip: text;
  -webkit-background-clip: text;
  filter: drop-shadow(0 8px 20px rgba(240, 207, 129, 0.2));
  perspective: 700px;
}

.p09-char {
  display: inline-block;
}

.p09-performer {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  margin-top: clamp(6px, 1.2vh, 10px);
  color: rgba(255, 245, 230, 0.82);
  font-family: var(--wk-serif);
  font-size: clamp(0.98rem, 1.2vw, 1.1rem);
  font-weight: 600;
  line-height: 1.7;
  letter-spacing: 0.03em;
}

.p09-performer::before,
.p09-performer::after {
  display: block;
  width: 24px;
  height: 1px;
  background: var(--p09-gold);
  content: "";
  opacity: 0.75;
}

.p09-screen {
  width: min(660px, 100%);
  margin: clamp(18px, 2.8vh, 25px) auto 0;
}

.p09-frame {
  position: relative;
  padding: clamp(8px, 0.9vw, 12px);
  border: 1px solid rgba(240, 207, 129, 0.65);
  border-radius: 24px;
  background: linear-gradient(145deg, #221523, #0e0a12);
  box-shadow:
    0 0 0 8px rgba(240, 207, 129, 0.06),
    0 30px 80px -24px rgba(0, 0, 0, 0.7);
}

.p09-frame::before,
.p09-frame::after {
  position: absolute;
  right: 6%;
  left: 6%;
  height: 8px;
  background: radial-gradient(circle, var(--p09-gold) 1.8px, transparent 2.3px) 0 50% / 18px 8px repeat-x;
  content: "";
  opacity: 0.75;
  pointer-events: none;
}

.p09-frame::before {
  top: -5px;
}

.p09-frame::after {
  bottom: -5px;
}

.p09-video {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  max-width: 100%;
  border-radius: 16px;
  object-fit: contain;
  background: #030304;
  color-scheme: light;
}

.p09-frame :deep(.video-stage__poster) {
  border-radius: 16px;
  background:
    radial-gradient(circle at 78% 28%, rgba(239, 103, 161, 0.36), transparent 32%),
    linear-gradient(135deg, #34203a, #0c0810);
}

.p09-caption {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 15px;
  color: rgba(255, 245, 230, 0.62);
  font-size: 12px;
  line-height: 1.6;
  letter-spacing: 0.08em;
}

@media (max-width: 900px) {
  .p09-title {
    font-size: clamp(2.7rem, 9.5vw, 5rem);
  }
}

@media (max-width: 720px) {
  .p09 {
    padding-top: 94px;
    padding-bottom: 100px;
  }

  .p09-title {
    font-size: clamp(2.45rem, 12vw, 3.6rem);
  }

  .p09-beam {
    width: 44vw;
  }

  .p09-spark--c,
  .p09-spark--d,
  .p09-spark--e {
    display: none;
  }

  .p09-spark--a {
    top: 16%;
    left: 4%;
  }

  .p09-spark--b {
    top: 20%;
    right: 4%;
  }
}
</style>
