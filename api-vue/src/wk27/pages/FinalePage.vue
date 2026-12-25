<script setup>
import { usePageGsap } from "../composables/usePageGsap.js";

const finaleStars = [
  { left: "8%", top: "16%", size: 13 },
  { left: "21%", top: "72%", size: 8 },
  { left: "38%", top: "19%", size: 9 },
  { left: "64%", top: "13%", size: 15 },
  { left: "80%", top: "24%", size: 9 },
  { left: "90%", top: "62%", size: 12 },
  { left: "73%", top: "83%", size: 7 },
  { left: "48%", top: "79%", size: 6 },
];

const { rootEl } = usePageGsap(
  (tl) => {
    tl.from(".wk-finale__star", {
      autoAlpha: 0,
      scale: 0,
      rotate: -120,
      duration: 0.55,
      stagger: { each: 0.08, from: "random" },
      ease: "back.out(2)",
    })
      .from(
        ".wk-finale__kicker",
        { autoAlpha: 0, y: 16, duration: 0.45 },
        "-=0.25",
      )
      .fromTo(
        ".wk-finale__title",
        { autoAlpha: 0, y: 40, clipPath: "inset(0 0 100% 0)" },
        {
          autoAlpha: 1,
          y: 0,
          clipPath: "inset(0 0 0% 0)",
          duration: 0.95,
          ease: "expo.out",
        },
        "-=0.1",
      )
      .from(
        ".wk-finale__lead",
        { autoAlpha: 0, y: 20, duration: 0.6 },
        "-=0.4",
      );

    // 星光不必等标题、正文全部演完才开始呼吸。
    tl.to(
      ".wk-finale__star",
      {
        scale: 1.25,
        rotate: 30,
        opacity: 0.78,
        duration: 2.8,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        stagger: { each: 0.22, from: "random" },
      },
      1.15,
    );
  },
  { threshold: 0.28 },
);
</script>

<template>
  <section
    ref="rootEl"
    id="finale"
    class="wk-section wk-finale"
    data-wk-section
    aria-labelledby="wk27-finale-title"
  >
    <span
      v-for="(star, index) in finaleStars"
      :key="index"
      class="wk-finale__star"
      :style="{
        left: star.left,
        top: star.top,
        width: `${star.size}px`,
        height: `${star.size}px`,
      }"
      aria-hidden="true"
    ></span>

    <div class="wk-container wk-finale__inner">
      <p class="wk-kicker wk-finale__kicker">
        <span>尾声</span>
      </p>

      <h2 id="wk27-finale-title" class="wk-finale__title">
        节目会落幕，<br />
        <em>少年不散场。</em>
      </h2>

      <p class="wk-finale__lead">
        愿每一次认真练习，都有掌声回应；<br />
        愿新的一年，我们继续并肩发光。
      </p>
    </div>
  </section>
</template>
