<script setup>
import { usePageGsap } from "../composables/usePageGsap.js";
import VideoStage from "../components/VideoStage.vue";

const video = "https://fastcdn.undz.cn/static/mp4/9e7e0f7e8a3f752c47bf759d7f1f606f.mp4";

const { rootEl } = usePageGsap(
  (tl) => {
    tl.from(".p12-masthead", { autoAlpha: 0, y: 14, duration: 0.45 })
      .from(
        ".p12-title-line > span",
        {
          autoAlpha: 0,
          xPercent: -115,
          skewX: 8,
          duration: 0.85,
          stagger: 0.12,
          ease: "expo.out",
        },
        "-=0.2",
      )
      .from(
        ".p12-rule",
        {
          scaleX: 0,
          transformOrigin: "left center",
          duration: 0.7,
          ease: "power2.out",
        },
        "-=0.45",
      )
      .from(
        ".p12-quote-line",
        { autoAlpha: 0, y: 16, duration: 0.5, stagger: 0.08 },
        "-=0.35",
      )
      .from(
        ".p12-performer",
        { autoAlpha: 0, y: 14, duration: 0.4 },
        "-=0.2",
      )
      .from(
        ".p12-photo",
        {
          autoAlpha: 0,
          y: 50,
          rotate: 6,
          duration: 0.85,
          ease: "back.out(1.4)",
        },
        "-=0.7",
      )
      .from(
        ".p12-seal",
        {
          autoAlpha: 0,
          scale: 2,
          rotate: -25,
          duration: 0.55,
          ease: "back.out(2)",
        },
        "-=0.6",
      )
      .from(
        ".p12-ghost",
        { autoAlpha: 0, y: 40, duration: 0.9 },
        "-=0.7",
      );

    tl.to(
      ".p12-seal",
      { rotate: "+=4", duration: 4, repeat: -1, yoyo: true, ease: "sine.inOut" },
      3.36,
    );
    tl.to(
      ".p12-ghost",
      { y: -10, duration: 6, repeat: -1, yoyo: true, ease: "sine.inOut" },
      3.56,
    );
  },
  { threshold: 0.24 },
);
</script>

<template>
  <section
    ref="rootEl"
    id="program-12"
    class="wk-section p12"
    data-wk-section
    aria-labelledby="p12-title"
  >
    <div class="p12-ghost" aria-hidden="true">少年</div>

    <div class="wk-container p12-stage">
      <header class="p12-masthead">
        <span>第 12 个节目</span>
        <i aria-hidden="true"></i>
        <span>2027</span>
      </header>

      <div class="p12-grid">
        <div class="p12-copy">
          <p class="p12-tag"><span>朗诵</span></p>

          <h2 id="p12-title" class="p12-title" aria-label="少年中国说">
            <span class="p12-title-line" aria-hidden="true"><span>少年</span></span>
            <span class="p12-title-line p12-title-line--accent" aria-hidden="true">
              <span>中国说</span>
            </span>
          </h2>

          <div class="p12-rule" aria-hidden="true"></div>

          <p class="p12-quote">
            <span class="p12-quote-line">美哉我少年中国，与天不老；</span>
            <span class="p12-quote-line">壮哉我中国少年，与国无疆。</span>
          </p>

          <p class="p12-performer">全体同学</p>
        </div>

        <div class="p12-media">
          <span class="p12-seal" aria-hidden="true">诵</span>
          <div class="p12-photo" data-video-frame>
            <VideoStage
              :video="video"
              title="少年中国说"
            />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.p12 {
  --p12-paper: #f0eadb;
  --p12-ink: #1b1b1b;
  --p12-muted: #6a655c;
  --p12-red: #b23327;
  --p12-blue: #314e63;
  position: relative;
  display: flex;
  align-items: center;
  padding: clamp(104px, 13vh, 140px) 0 clamp(98px, 11vh, 124px);
  overflow: clip;
  color: var(--p12-ink);
  background:
    radial-gradient(ellipse at 85% 20%, rgba(255, 255, 255, 0.6), transparent 35%),
    repeating-linear-gradient(0deg, rgba(27, 27, 27, 0.024) 0 1px, transparent 1px 5px),
    var(--p12-paper);
}

.p12::before {
  position: absolute;
  z-index: 0;
  inset: 2.2% 2%;
  border-top: 3px solid var(--p12-ink);
  border-bottom: 1px solid rgba(27, 27, 27, 0.35);
  content: "";
  opacity: 0.7;
  pointer-events: none;
}

.p12-ghost {
  position: absolute;
  z-index: 0;
  bottom: -5%;
  left: 34%;
  color: rgba(27, 27, 27, 0.045);
  font-family: var(--wk-serif);
  font-size: clamp(10rem, 24vw, 22rem);
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.08em;
  white-space: nowrap;
  pointer-events: none;
  user-select: none;
}

.p12-stage {
  position: relative;
  z-index: 2;
}

.p12-masthead {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(27, 27, 27, 0.35);
  color: var(--p12-ink);
  font-family: var(--wk-sans);
  font-size: 11px;
  font-weight: 700;
  line-height: 1.5;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.p12-masthead i {
  flex: 1;
  height: 1px;
  min-width: 24px;
  background: rgba(27, 27, 27, 0.28);
}

.p12-masthead span:last-child {
  color: var(--p12-red);
  font-family: var(--wk-latin);
  font-size: 15px;
  letter-spacing: 0.06em;
}

.p12-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
  gap: clamp(28px, 5vw, 68px);
  align-items: start;
  margin-top: clamp(24px, 4vh, 40px);
}

.p12-copy {
  min-width: 0;
}

.p12-tag {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  color: var(--p12-red);
  font-size: 10px;
  font-weight: 700;
  line-height: 1.5;
  letter-spacing: 0.18em;
}

.p12-tag span:first-child {
  padding: 5px 13px;
  border-radius: 2px;
  color: var(--p12-paper);
  font-family: var(--wk-serif);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.12em;
  background: var(--p12-red);
  rotate: -1.5deg;
}

.p12-title {
  margin-top: clamp(10px, 1.8vh, 16px);
  color: var(--p12-ink);
  font-family: var(--wk-serif);
  font-size: clamp(3.8rem, 8.2vw, 8.2rem);
  font-weight: 700;
  line-height: 1.03;
  letter-spacing: -0.045em;
}

.p12-title-line {
  display: block;
  padding-bottom: 0.08em;
  overflow: hidden;
}

.p12-title-line > span {
  display: inline-block;
}

.p12-title-line--accent > span {
  color: var(--p12-red);
}

.p12-rule {
  width: min(360px, 72%);
  height: 4px;
  margin-top: 12px;
  background: var(--p12-ink);
  transform-origin: left center;
}

.p12-quote {
  margin-top: clamp(20px, 3vh, 28px);
  padding-left: 18px;
  border-left: 3px solid var(--p12-red);
  color: rgba(27, 27, 27, 0.82);
  font-family: var(--wk-serif);
  font-size: clamp(1rem, 1.3vw, 1.2rem);
  line-height: 1.95;
  letter-spacing: 0.03em;
}

.p12-quote-line {
  display: block;
}

.p12-performer {
  display: inline-flex;
  align-items: center;
  gap: 11px;
  margin-top: clamp(20px, 3vh, 28px);
  color: var(--p12-ink);
  font-family: var(--wk-serif);
  font-size: clamp(1rem, 1.32vw, 1.2rem);
  font-weight: 600;
  line-height: 1.7;
  letter-spacing: 0.03em;
}

.p12-performer::before {
  display: block;
  width: 10px;
  height: 10px;
  background: var(--p12-red);
  content: "";
  rotate: 3deg;
}

.p12-media {
  position: relative;
  justify-self: end;
  width: 100%;
  max-width: 560px;
}

.p12-photo {
  position: relative;
  padding: clamp(8px, 0.8vw, 12px);
  border: 1px solid var(--p12-ink);
  background: #f8f2e5;
  box-shadow: 12px 12px 0 rgba(27, 27, 27, 0.14);
  rotate: 1.2deg;
}

.p12-video {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  max-width: 100%;
  border: 1px solid var(--p12-ink);
  object-fit: contain;
  background: #090909;
  color-scheme: light;
}

.p12-photo :deep(.video-stage__poster) {
  border: 1px solid var(--p12-ink);
  border-radius: 0;
  background:
    radial-gradient(circle at 80% 28%, rgba(178, 51, 39, 0.36), transparent 30%),
    linear-gradient(135deg, #2a2621, #121110);
}

.p12-photo :deep(.video-stage__orb) {
  color: var(--p12-paper);
  background: linear-gradient(145deg, #d85b4e, var(--p12-red));
}

.p12-seal {
  position: absolute;
  z-index: 3;
  top: -24px;
  right: -18px;
  display: grid;
  place-items: center;
  width: 76px;
  height: 76px;
  border: 2px solid var(--p12-red);
  border-radius: 8px;
  color: var(--p12-red);
  font-family: var(--wk-serif);
  font-size: 2.2rem;
  font-weight: 700;
  line-height: 1;
  background: rgba(240, 234, 219, 0.86);
  box-shadow: 0 0 0 4px rgba(178, 51, 39, 0.14);
  rotate: 6deg;
}

.p12-caption {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px 10px;
  margin-top: 16px;
  padding: 0 5px;
  color: var(--p12-muted);
  font-size: 11.5px;
  line-height: 1.6;
  letter-spacing: 0.07em;
}

.p12-caption span:first-child {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.p12-caption span:last-child {
  color: var(--p12-red);
  font-weight: 700;
}

@media (max-width: 900px) {
  .p12-grid {
    grid-template-columns: 1fr;
    gap: 34px;
  }

  .p12-media {
    justify-self: stretch;
    max-width: 620px;
  }

  .p12-copy {
    max-width: 720px;
  }

  .p12-ghost {
    left: 50%;
    bottom: 24%;
  }
}

@media (max-width: 720px) {
  .p12 {
    padding-top: 94px;
    padding-bottom: 100px;
  }

  .p12-title {
    font-size: clamp(3.3rem, 15vw, 5rem);
  }

  .p12-masthead span:last-child {
    margin-left: auto;
  }

  .p12-quote {
    padding-left: 14px;
    font-size: 0.98rem;
  }

  .p12-seal {
    top: -17px;
    right: 4px;
    width: 56px;
    height: 56px;
    font-size: 1.65rem;
  }

  .p12-caption span:last-child {
    display: none;
  }
}
</style>
