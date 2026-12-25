<script setup>
import { usePageGsap } from "../composables/usePageGsap.js";

const emit = defineEmits(["start"]);

const { rootEl } = usePageGsap((intro) => {
  intro
    .from(".wk-hero__sun", {
      autoAlpha: 0,
      scale: 0.72,
      duration: 1.25,
      ease: "expo.out",
    })
    .from(
      ".wk-hero__kicker",
      { autoAlpha: 0, y: 18, duration: 0.55 },
      "-=0.95",
    )
    .from(
      ".wk-hero__wish",
      { autoAlpha: 0, yPercent: 70, duration: 0.7 },
      "-=0.3",
    )
    .from(
      ".wk-hero__digit",
      {
        autoAlpha: 0,
        yPercent: 48,
        rotateX: -24,
        transformOrigin: "50% 100%",
        duration: 0.95,
        stagger: 0.075,
        ease: "expo.out",
      },
      "-=0.4",
    )
    .from(
      ".wk-hero__sub",
      { autoAlpha: 0, y: 18, duration: 0.55 },
      "-=0.35",
    )
    .from(
      ".wk-hero__meta > *",
      { autoAlpha: 0, y: 14, duration: 0.5, stagger: 0.07 },
      "-=0.25",
    )
    .from(
      ".wk-hero__footer > *",
      { autoAlpha: 0, y: 12, duration: 0.5, stagger: 0.08 },
      "-=0.25",
    )
    .from(
      ".wk-hero__glint",
      {
        autoAlpha: 0,
        scale: 0,
        rotate: -45,
        duration: 0.55,
        stagger: 0.06,
        ease: "back.out(2)",
      },
      "-=0.65",
    )
    .from(
      ".wk-hero__ring",
      {
        autoAlpha: 0,
        scale: 0.66,
        duration: 1.1,
        stagger: 0.1,
        ease: "expo.out",
      },
      "-=1.1",
    );

  const glintAmbientAt = 3.2;

  intro.to(
    ".wk-hero__orbit",
    {
      y: -10,
      duration: 5.5,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
    },
    0,
  );
  intro.to(
    ".wk-hero__glint--a, .wk-hero__glint--c",
    {
      rotate: 28,
      scale: 1.18,
      duration: 2.9,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
      stagger: 0.35,
    },
    glintAmbientAt,
  );
  intro.to(
    ".wk-hero__glint--b, .wk-hero__glint--d",
    {
      rotate: -20,
      scale: 0.8,
      opacity: 0.55,
      duration: 3.4,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
      stagger: 0.3,
    },
    glintAmbientAt,
  );
});
</script>

<template>
  <section
    ref="rootEl"
    id="cover"
    class="wk-section wk-hero"
    data-wk-section
    aria-labelledby="wk27-hero-title"
  >
    <div class="wk-hero__sun" aria-hidden="true"></div>

    <div class="wk-hero__orbit" aria-hidden="true">
      <i class="wk-hero__ring wk-hero__ring--one"></i>
      <i class="wk-hero__ring wk-hero__ring--two"></i>
      <i class="wk-hero__ring wk-hero__ring--three"></i>
      <my-icon icon="star-four-points" size="26px" class="wk-hero__glint wk-hero__glint--a" />
      <my-icon icon="star-four-points" size="15px" class="wk-hero__glint wk-hero__glint--b" />
      <my-icon icon="star-four-points" size="13px" class="wk-hero__glint wk-hero__glint--c" />
      <my-icon icon="star-four-points" size="11px" class="wk-hero__glint wk-hero__glint--d" />
    </div>

    <div class="wk-container wk-hero__inner">
      <div class="wk-hero__top">
        <p class="wk-hero__kicker">
          <span>HAPPY NEW YEAR</span>
          <i aria-hidden="true"></i>
          <span>2027</span>
        </p>

        <div class="wk-hero__headline">
          <span class="wk-hero__wish">喜迎</span>
          <h1 id="wk27-hero-title" class="wk-hero__title" aria-label="喜迎2027">
            <span class="wk-hero__year" aria-hidden="true">
              <span class="wk-hero__digit">2</span>
              <span class="wk-hero__digit">0</span>
              <span class="wk-hero__digit">2</span>
              <span class="wk-hero__digit">7</span>
            </span>
          </h1>
          <p class="wk-hero__sub">把热爱写进新的一年</p>
        </div>

        <div class="wk-hero__meta">
          <span>安陆市涢东学校</span>
          <i aria-hidden="true"></i>
          <span>七年级（4）班</span>
        </div>
      </div>

      <div class="wk-hero__footer">
        <button
          type="button"
          class="wk-scroll-cue"
          aria-label="进入序章"
          @click="emit('start')"
        >
          <span>启幕</span>
          <i aria-hidden="true"><my-icon icon="arrow-right" size="16px" /></i>
        </button>

        <p class="wk-hero__side-note">新年快乐，少年正当时</p>
      </div>
    </div>
  </section>
</template>
