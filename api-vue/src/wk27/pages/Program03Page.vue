<script setup>
import { usePageGsap } from "../composables/usePageGsap.js";
import VideoStage from "../components/VideoStage.vue";

const video = "https://fastcdn.undz.cn/static/mp4/9e7e0f7e8a3f752c47bf759d7f1f606f.mp4";

const { rootEl } = usePageGsap(
  (tl) => {
    tl.from(".p03-head", { autoAlpha: 0, y: 14, duration: 0.4 })
      .from(
        ".p03-tag",
        { autoAlpha: 0, x: -24, duration: 0.45 },
        "-=0.2",
      )
      .from(
        ".p03-line > span",
        {
          autoAlpha: 0,
          xPercent: -115,
          skewX: 10,
          duration: 0.8,
          stagger: 0.12,
          ease: "expo.out",
        },
        "-=0.15",
      )
      .fromTo(
        ".p03-underline",
        { autoAlpha: 0, strokeDashoffset: 1 },
        { autoAlpha: 1, strokeDashoffset: 0, duration: 0.65, ease: "power2.inOut" },
        "-=0.35",
      )
      .from(
        ".p03-performer",
        { autoAlpha: 0, y: 14, duration: 0.4 },
        "-=0.25",
      )
      .from(
        ".p03-frame",
        {
          autoAlpha: 0,
          y: 52,
          scale: 0.9,
          rotate: -7,
          duration: 0.8,
          ease: "back.out(1.4)",
        },
        "-=0.6",
      )
      .from(
        ".p03-tape",
        {
          autoAlpha: 0,
          scaleX: 0,
          transformOrigin: "left center",
          duration: 0.3,
          stagger: 0.1,
        },
        "-=0.35",
      )
      .from(
        ".p03-bell",
        {
          autoAlpha: 0,
          y: -90,
          rotate: -55,
          duration: 0.75,
          ease: "back.out(1.7)",
        },
        "-=0.75",
      )
      .from(
        ".p03-doodle",
        { autoAlpha: 0, scale: 0.5, rotate: -25, duration: 0.45, stagger: 0.15 },
        "-=0.5",
      );

    tl.to(
      ".p03-bell",
      { rotate: "+=10", duration: 1.6, repeat: -1, yoyo: true, ease: "sine.inOut" },
      2.08,
    );
    tl.to(
      ".p03-doodle--a",
      { rotate: 8, duration: 4, repeat: -1, yoyo: true, ease: "sine.inOut" },
      2.32,
    );
    tl.to(
      ".p03-doodle--b",
      { rotate: -8, duration: 4.5, repeat: -1, yoyo: true, ease: "sine.inOut" },
      2.32,
    );
  },
  { threshold: 0.24 },
);
</script>

<template>
  <section
    ref="rootEl"
    id="program-03"
    class="wk-section p03"
    data-wk-section
    aria-labelledby="p03-title"
  >
    <span class="p03-doodle p03-doodle--a" aria-hidden="true">!</span>
    <span class="p03-doodle p03-doodle--b" aria-hidden="true">?</span>

    <div class="wk-container p03-stage">
      <header class="p03-head">
        <span>节目 03</span>
      </header>

      <div class="p03-grid">
        <div class="p03-copy">
          <p class="p03-tag"><span>小品</span></p>

          <h2 id="p03-title" class="p03-title" aria-label="上课请听话">
            <span class="p03-line" aria-hidden="true"><span>上课</span></span>
            <span class="p03-line p03-line--accent" aria-hidden="true"><span>请听话</span></span>
          </h2>

          <svg
            class="p03-underline"
            viewBox="0 0 400 18"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              pathLength="1"
              d="M4 11 C80 1 140 17 210 8 S330 2 396 10"
            />
          </svg>

          <p class="p03-performer">李××、王××、张×× 等</p>
        </div>

        <div class="p03-screen-wrap">
          <span class="p03-tape p03-tape--a" aria-hidden="true"></span>
          <span class="p03-tape p03-tape--b" aria-hidden="true"></span>
          <span class="p03-bell" aria-hidden="true">
            <my-icon icon="bell" size="30px" />
          </span>

          <div class="p03-frame" data-video-frame>
            <VideoStage
              :video="video"
              title="上课请听话"
            />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.p03 {
  --p03-board: #15342e;
  --p03-chalk: #f7f1de;
  --p03-yellow: #ffd65c;
  --p03-coral: #ff7466;
  --p03-wood: #b27b45;
  position: relative;
  display: flex;
  align-items: center;
  padding: clamp(104px, 13vh, 140px) 0 clamp(98px, 11vh, 124px);
  overflow: clip;
  color: var(--p03-chalk);
  background:
    radial-gradient(circle at 78% 25%, rgba(255, 255, 255, 0.06), transparent 28%),
    repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.025) 0 1px, transparent 1px 4px),
    var(--p03-board);
}

.p03::before {
  position: absolute;
  z-index: 0;
  inset: 2%;
  border: clamp(4px, 0.55vw, 8px) solid var(--p03-wood);
  border-radius: 8px;
  content: "";
  opacity: 0.66;
  pointer-events: none;
}

.p03::after {
  position: absolute;
  z-index: 0;
  inset: 0;
  pointer-events: none;
  background:
    radial-gradient(ellipse at 22% 72%, rgba(255, 255, 255, 0.06), transparent 24%),
    radial-gradient(ellipse at 88% 83%, rgba(255, 214, 92, 0.05), transparent 22%);
  content: "";
}

.p03-stage {
  position: relative;
  z-index: 1;
}

.p03-head {
  display: flex;
  align-items: center;
  gap: 12px;
  color: rgba(247, 241, 222, 0.64);
  font-size: 11px;
  font-weight: 700;
  line-height: 1.5;
  letter-spacing: 0.22em;
}

.p03-head i {
  width: 34px;
  height: 1px;
  background: var(--p03-yellow);
  opacity: 0.65;
}

.p03-doodle {
  position: absolute;
  z-index: 0;
  color: rgba(247, 241, 222, 0.09);
  font-family: var(--wk-latin);
  font-size: clamp(9rem, 24vw, 22rem);
  font-weight: 700;
  line-height: 1;
  pointer-events: none;
  user-select: none;
}

.p03-doodle--a {
  right: 4%;
  bottom: 4%;
  rotate: 12deg;
}

.p03-doodle--b {
  top: 13%;
  left: 4%;
  rotate: -14deg;
}

.p03-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 0.95fr);
  gap: clamp(32px, 5vw, 80px);
  align-items: center;
  margin-top: clamp(28px, 4.5vh, 50px);
}

.p03-copy {
  min-width: 0;
}

.p03-tag {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  color: var(--p03-yellow);
  font-size: 11px;
  font-weight: 700;
  line-height: 1.5;
  letter-spacing: 0.18em;
}

.p03-tag span:first-child {
  padding: 6px 14px;
  border-radius: 4px;
  color: var(--p03-board);
  font-family: var(--wk-serif);
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.12em;
  background: var(--p03-yellow);
  box-shadow: 4px 4px 0 rgba(0, 0, 0, 0.2);
  rotate: -2deg;
}

.p03-tag span + span {
  color: rgba(247, 241, 222, 0.5);
}

.p03-title {
  margin-top: clamp(18px, 2.8vh, 28px);
  color: var(--p03-chalk);
  font-family: var(--wk-serif);
  font-size: clamp(3.3rem, 7.2vw, 7rem);
  font-weight: 700;
  line-height: 1.08;
  letter-spacing: -0.025em;
}

.p03-line {
  display: block;
  padding-bottom: 0.08em;
  overflow: hidden;
}

.p03-line > span {
  display: inline-block;
}

.p03-line--accent > span {
  color: var(--p03-yellow);
}

.p03-underline {
  display: block;
  width: min(350px, 74%);
  height: 16px;
  margin-top: 2px;
  overflow: visible;
}

.p03-underline path {
  fill: none;
  stroke: var(--p03-coral);
  stroke-width: 5;
  stroke-linecap: round;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
}

.p03-performer {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  margin-top: clamp(18px, 2.8vh, 26px);
  color: rgba(247, 241, 222, 0.86);
  font-family: var(--wk-serif);
  font-size: clamp(1rem, 1.32vw, 1.2rem);
  font-weight: 600;
  line-height: 1.7;
  letter-spacing: 0.03em;
}

.p03-performer::before {
  display: block;
  flex-shrink: 0;
  width: 26px;
  height: 1px;
  background: var(--p03-yellow);
  content: "";
}

.p03-note {
  margin-top: 16px;
  color: rgba(247, 241, 222, 0.64);
  font-family: var(--wk-serif);
  font-size: 0.98rem;
  line-height: 1.9;
  letter-spacing: 0.04em;
}

.p03-screen-wrap {
  position: relative;
  justify-self: end;
  width: 100%;
  max-width: 580px;
  padding: 16px 10px 0;
}

.p03-frame {
  position: relative;
  overflow: hidden;
  border: clamp(6px, 0.8vw, 10px) solid #eee4ca;
  border-radius: 16px;
  background: #0b1110;
  box-shadow: 14px 16px 0 rgba(0, 0, 0, 0.24);
  rotate: 1.5deg;
}

.p03-frame :deep(.video-stage__poster) {
  border-radius: 7px;
  background:
    radial-gradient(circle at 80% 30%, rgba(255, 214, 92, 0.3), transparent 30%),
    linear-gradient(135deg, #20342e, #0a1110);
}

.p03-frame :deep(.video-stage__orb) {
  color: var(--p03-board);
}

.p03-video {
  display: block;
  width: 100%;
  height: 100%;
  max-width: 100%;
  object-fit: contain;
  background: #0b1110;
  color-scheme: light;
}

.p03-tape {
  position: absolute;
  z-index: 2;
  display: block;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.18);
}

.p03-tape--a {
  top: 2px;
  left: 8%;
  width: 88px;
  height: 25px;
  background: rgba(255, 214, 92, 0.84);
  rotate: -8deg;
}

.p03-tape--b {
  right: 5%;
  bottom: 39px;
  width: 66px;
  height: 21px;
  background: rgba(255, 116, 102, 0.8);
  rotate: 5deg;
}

.p03-caption {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 18px;
  padding-left: 16px;
  color: rgba(247, 241, 222, 0.64);
  font-size: 12px;
  line-height: 1.6;
  letter-spacing: 0.08em;
}

.p03-bell {
  position: absolute;
  z-index: 3;
  top: -24px;
  right: -22px;
  display: grid;
  place-items: center;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  color: var(--p03-board);
  background: var(--p03-yellow);
  box-shadow: 0 8px 0 rgba(0, 0, 0, 0.18);
  rotate: 10deg;
}

@media (max-width: 900px) {
  .p03-grid {
    grid-template-columns: 1fr;
    gap: 36px;
  }

  .p03-screen-wrap {
    justify-self: stretch;
    max-width: none;
  }

  .p03-copy {
    max-width: 680px;
  }
}

@media (max-width: 720px) {
  .p03 {
    padding-top: 96px;
    padding-bottom: 100px;
  }

  .p03-title {
    font-size: clamp(3rem, 11.6vw, 4.6rem);
  }

  .p03-bell {
    top: -16px;
    right: 2px;
    width: 52px;
    height: 52px;
  }

  .p03-doodle {
    font-size: 9rem;
  }
}
</style>
