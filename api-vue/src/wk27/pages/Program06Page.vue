<script setup>
import { usePageGsap } from "../composables/usePageGsap.js";
import VideoStage from "../components/VideoStage.vue";

const video = "https://fastcdn.undz.cn/static/mp4/9e7e0f7e8a3f752c47bf759d7f1f606f.mp4";

const { rootEl } = usePageGsap(
  (tl) => {
    tl.from(".p06-head", { autoAlpha: 0, y: 14, duration: 0.4 })
      .from(
        ".p06-tag",
        { autoAlpha: 0, x: -22, duration: 0.45 },
        "-=0.2",
      )
      .from(
        ".p06-box--a",
        {
          autoAlpha: 0,
          x: -120,
          rotate: -10,
          duration: 0.75,
          ease: "back.out(1.4)",
        },
        "-=0.1",
      )
      .from(
        ".p06-box--b",
        {
          autoAlpha: 0,
          x: 120,
          rotate: 10,
          duration: 0.75,
          ease: "back.out(1.4)",
        },
        "-=0.55",
      )
      .from(
        ".p06-bubble",
        {
          autoAlpha: 0,
          scale: 1.8,
          rotate: -28,
          duration: 0.8,
          ease: "power2.out",
        },
        "-=0.7",
      )
      .from(
        ".p06-performer",
        { autoAlpha: 0, y: 14, duration: 0.4 },
        "-=0.35",
      )
      .from(
        ".p06-rule",
        { autoAlpha: 0, y: 18, duration: 0.45 },
        "-=0.2",
      )
      .from(
        ".p06-screen-glow",
        { autoAlpha: 0, scale: 0.6, duration: 0.8 },
        "-=0.5",
      )
      .from(
        ".p06-monitor",
        {
          autoAlpha: 0,
          y: 56,
          scale: 0.88,
          rotate: 5,
          duration: 0.85,
          ease: "back.out(1.5)",
        },
        "-=0.6",
      )
      .from(
        ".p06-arrow",
        {
          autoAlpha: 0,
          scale: 0.3,
          rotate: (index) => (index % 2 ? 35 : -35),
          duration: 0.55,
          stagger: 0.06,
          ease: "back.out(1.7)",
        },
        "-=0.8",
      )
      .from(
        ".p06-stripe",
        { autoAlpha: 0, yPercent: 30, duration: 0.9 },
        "-=0.9",
      );

    tl.to(
      ".p06-arrow",
      {
        x: (index) => (index % 2 ? -9 : 9),
        y: (index) => (index % 2 ? -11 : 11),
        duration: 2.4,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        stagger: 0.12,
      },
      2.85,
    );
    tl.to(
      ".p06-screen-glow",
      {
        opacity: 0.4,
        scale: 1.08,
        duration: 2.8,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      },
      2.45,
    );
    tl.to(
      ".p06-bubble",
      { rotate: "+=8", duration: 5, repeat: -1, yoyo: true, ease: "sine.inOut" },
      1.55,
    );
  },
  { threshold: 0.24 },
);
</script>

<template>
  <section
    ref="rootEl"
    id="program-06"
    class="wk-section p06"
    data-wk-section
    aria-labelledby="p06-title"
  >
    <span class="p06-stripe" aria-hidden="true"></span>

    <my-icon icon="arrow-left" size="58px" class="p06-arrow p06-arrow--a" aria-hidden="true" />
    <my-icon icon="arrow-right" size="52px" class="p06-arrow p06-arrow--b" aria-hidden="true" />
    <my-icon icon="arrow-up" size="42px" class="p06-arrow p06-arrow--c" aria-hidden="true" />
    <my-icon icon="arrow-down" size="46px" class="p06-arrow p06-arrow--d" aria-hidden="true" />
    <my-icon icon="arrow-left" size="38px" class="p06-arrow p06-arrow--e" aria-hidden="true" />
    <my-icon icon="arrow-right" size="36px" class="p06-arrow p06-arrow--f" aria-hidden="true" />

    <div class="wk-container p06-stage">
      <header class="p06-head">
        <span>节目 06</span>
      </header>

      <div class="p06-grid">
        <div class="p06-copy">
          <span class="p06-bubble" aria-hidden="true">反</span>
          <p class="p06-tag"><span>互动游戏</span></p>

          <h2 id="p06-title" class="p06-title" aria-label="反口令大挑战">
            <span class="p06-box p06-box--a" aria-hidden="true">反口令</span>
            <span class="p06-box p06-box--b" aria-hidden="true">大挑战</span>
          </h2>

          <p class="p06-performer">全体同学</p>

          <div class="p06-rule">
            <span class="p06-rule-mark" aria-hidden="true">!</span>
            <p>全员参与，现场互动。</p>
          </div>
        </div>

        <div class="p06-screen">
          <span class="p06-screen-glow" aria-hidden="true"></span>
          <div class="p06-monitor" data-video-frame>
            <div class="p06-monitor-top" aria-hidden="true">
              <i></i><i></i><i></i>
            </div>
            <VideoStage
              :video="video"
              title="反口令大挑战"
            />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.p06 {
  --p06-blue: #2563eb;
  --p06-cyan: #7ce9f4;
  --p06-lemon: #ffe45e;
  --p06-ink: #0e1324;
  --p06-paper: #f2f5ff;
  position: relative;
  display: flex;
  align-items: center;
  padding: clamp(104px, 13vh, 140px) 0 clamp(98px, 11vh, 124px);
  overflow: clip;
  color: var(--p06-ink);
  background:
    radial-gradient(circle at 85% 12%, rgba(124, 233, 244, 0.35), transparent 23%),
    linear-gradient(118deg, #f6f7ff 0 58%, #dbe8ff 58% 100%);
}

.p06::before {
  position: absolute;
  z-index: 0;
  bottom: 2%;
  left: 1%;
  width: 30vw;
  height: 32vh;
  background-image: radial-gradient(circle, rgba(37, 99, 235, 0.22) 1.5px, transparent 1.8px);
  background-size: 18px 18px;
  content: "";
  pointer-events: none;
  -webkit-mask-image: linear-gradient(45deg, #000, transparent 85%);
  mask-image: linear-gradient(45deg, #000, transparent 85%);
}

.p06-stripe {
  position: absolute;
  z-index: 0;
  top: -25%;
  right: -16%;
  display: block;
  width: 34vw;
  height: 150%;
  background: linear-gradient(180deg, rgba(37, 99, 235, 0.14), rgba(124, 233, 244, 0.4));
  rotate: 12deg;
}

.p06-stage {
  position: relative;
  z-index: 1;
}

.p06-head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  color: rgba(14, 19, 36, 0.62);
  font-size: 11px;
  font-weight: 700;
  line-height: 1.5;
  letter-spacing: 0.18em;
}

.p06-head i {
  width: 34px;
  height: 2px;
  background: var(--p06-blue);
  opacity: 0.7;
}

.p06-arrow {
  position: absolute;
  z-index: 0;
  color: var(--p06-blue);
  opacity: 0.25;
  pointer-events: none;
}

.p06-arrow--a {
  top: 19%;
  left: 2%;
}

.p06-arrow--b {
  top: 27%;
  right: 3%;
}

.p06-arrow--c {
  bottom: 16%;
  left: 28%;
  color: var(--p06-ink);
  opacity: 0.2;
}

.p06-arrow--d {
  top: 9%;
  left: 45%;
  opacity: 0.3;
}

.p06-arrow--e {
  top: 64%;
  right: 7%;
  color: #fff;
  opacity: 0.8;
}

.p06-arrow--f {
  right: 30%;
  bottom: 10%;
  color: var(--p06-ink);
  opacity: 0.22;
}

.p06-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.03fr) minmax(0, 0.97fr);
  gap: clamp(26px, 5vw, 72px);
  align-items: center;
  margin-top: clamp(22px, 4vh, 40px);
}

.p06-copy {
  position: relative;
  z-index: 1;
  min-width: 0;
  isolation: isolate;
}

.p06-bubble {
  position: absolute;
  z-index: -1;
  top: -16%;
  right: -3%;
  color: rgba(37, 99, 235, 0.07);
  font-family: var(--wk-serif);
  font-size: clamp(8rem, 15vw, 14rem);
  font-weight: 700;
  line-height: 1;
  pointer-events: none;
  user-select: none;
  -webkit-text-stroke: 2px rgba(37, 99, 235, 0.16);
  rotate: 10deg;
}

.p06-tag {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  color: var(--p06-blue);
  font-size: 10px;
  font-weight: 700;
  line-height: 1.5;
  letter-spacing: 0.16em;
}

.p06-tag span:first-child {
  padding: 5px 13px;
  border: 2px solid var(--p06-ink);
  border-radius: 999px;
  color: var(--p06-ink);
  font-family: var(--wk-serif);
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.1em;
  background: var(--p06-cyan);
}

.p06-title {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.12em;
  margin-top: clamp(18px, 2.8vh, 28px);
  font-family: var(--wk-serif);
  font-size: clamp(3rem, 6.6vw, 6.4rem);
  font-weight: 700;
  line-height: 1.03;
  letter-spacing: -0.02em;
}

.p06-box {
  display: inline-block;
  padding: 0.05em 0.25em 0.12em;
  border: clamp(2px, 0.22vw, 3px) solid var(--p06-ink);
  border-radius: 18px;
  box-shadow: 7px 7px 0 var(--p06-ink);
}

.p06-box--a {
  color: var(--p06-ink);
  background: var(--p06-lemon);
  rotate: -2deg;
}

.p06-box--b {
  margin-left: 0.36em;
  color: #fff;
  background: var(--p06-blue);
  box-shadow: 7px 7px 0 var(--p06-lemon);
  rotate: 1.2deg;
}

.p06-performer {
  display: inline-flex;
  align-items: center;
  gap: 11px;
  margin-top: clamp(17px, 2.6vh, 24px);
  color: var(--p06-ink);
  font-family: var(--wk-serif);
  font-size: clamp(1rem, 1.32vw, 1.2rem);
  font-weight: 600;
  line-height: 1.7;
}

.p06-performer::before {
  display: block;
  width: 10px;
  height: 10px;
  border-radius: 3px;
  background: var(--p06-blue);
  content: "";
  rotate: -8deg;
}

.p06-rule {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  max-width: 390px;
  margin-top: clamp(20px, 3vh, 28px);
  padding: 14px 16px;
  border: 2px dashed rgba(37, 99, 235, 0.45);
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.56);
}

.p06-rule-mark {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  color: var(--p06-lemon);
  font-family: var(--wk-latin);
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 1;
  background: var(--p06-ink);
  rotate: -6deg;
}

.p06-rule p {
  color: rgba(14, 19, 36, 0.76);
  font-family: var(--wk-serif);
  font-size: 0.98rem;
  line-height: 1.8;
}

.p06-screen {
  position: relative;
  justify-self: end;
  width: 100%;
  max-width: 560px;
}

.p06-screen-glow {
  position: absolute;
  z-index: 0;
  inset: 12% -4% -2% 9%;
  border-radius: 32px;
  background: var(--p06-cyan);
  filter: blur(28px);
  opacity: 0.58;
  pointer-events: none;
}

.p06-monitor {
  position: relative;
  z-index: 1;
  padding: 10px;
  border: 4px solid var(--p06-ink);
  border-radius: 26px;
  background: #fff;
  box-shadow: 12px 12px 0 var(--p06-blue);
  rotate: -1.5deg;
}

.p06-monitor-top {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 2px 4px 10px;
  color: var(--p06-ink);
  font-family: var(--wk-latin);
  font-size: 10px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: 0.12em;
}

.p06-monitor-top i {
  display: block;
  width: 8px;
  height: 8px;
  border: 1px solid var(--p06-ink);
  border-radius: 50%;
  background: var(--p06-cyan);
}

.p06-monitor-top i:nth-child(2) {
  background: var(--p06-lemon);
}

.p06-monitor-top i:nth-child(3) {
  background: var(--p06-blue);
}

.p06-monitor-top span {
  margin-left: auto;
}

.p06-video {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  max-width: 100%;
  border-radius: 16px;
  object-fit: contain;
  background: #080c18;
  color-scheme: light;
}

.p06-monitor :deep(.video-stage__poster) {
  border-radius: 16px;
  background:
    radial-gradient(circle at 78% 30%, rgba(124, 233, 244, 0.42), transparent 32%),
    linear-gradient(135deg, #132858, #0e1324);
}

.p06-monitor :deep(.video-stage__orb) {
  color: #1c2b4a;
  background: linear-gradient(145deg, #fff2a8, var(--p06-lemon));
}

.p06-caption {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 22px;
  color: var(--p06-ink);
  font-size: 12px;
  font-weight: 600;
  line-height: 1.6;
  letter-spacing: 0.06em;
}

@media (max-width: 900px) {
  .p06-grid {
    grid-template-columns: 1fr;
    gap: 30px;
  }

  .p06-screen {
    justify-self: stretch;
    max-width: none;
  }

  .p06-title {
    font-size: clamp(3rem, 10vw, 4.8rem);
  }

  .p06-arrow--d,
  .p06-arrow--e {
    display: none;
  }
}

@media (max-width: 720px) {
  .p06 {
    padding-top: 96px;
    padding-bottom: 100px;
  }

  .p06-title {
    font-size: clamp(2.75rem, 12vw, 4rem);
  }

  .p06-box {
    box-shadow: 5px 5px 0 var(--p06-ink);
  }

  .p06-box--b {
    box-shadow: 5px 5px 0 var(--p06-lemon);
  }

  .p06-arrow--a,
  .p06-arrow--b,
  .p06-arrow--c,
  .p06-arrow--f {
    scale: 0.72;
  }

  .p06-arrow--a {
    top: 8%;
    left: 0;
  }

  .p06-arrow--b {
    top: 12%;
    right: 0;
  }
}
</style>
