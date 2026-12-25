<script setup>
import { onUnmounted } from "vue";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { usePageGsap } from "../composables/usePageGsap.js";

let titleSplit = null;

const { rootEl } = usePageGsap(
  (tl) => {
    gsap.registerPlugin(SplitText);
    titleSplit = SplitText.create(rootEl.value.querySelector(".wk-prologue__title"), {
      type: "lines,chars",
      linesClass: "wk-split-line",
      charsClass: "wk-split-char",
      mask: "lines",
      aria: "auto",
    });

    tl.from(
      ".wk-prologue__year span:first-child",
      { yPercent: -75, autoAlpha: 0, rotate: -4, duration: 0.9, ease: "expo.out" },
    )
      .from(
        ".wk-prologue__year span:last-child",
        { yPercent: 75, autoAlpha: 0, rotate: 4, duration: 0.9, ease: "expo.out" },
        "<0.1",
      )
      .from(
        ".wk-prologue__art-note",
        { autoAlpha: 0, x: -22, duration: 0.45 },
        "-=0.4",
      )
      .from(
        ".wk-prologue__copy .wk-kicker",
        { autoAlpha: 0, y: 16, duration: 0.45 },
        "-=0.35",
      )
      .from(
        titleSplit.chars,
        {
          autoAlpha: 0,
          yPercent: 110,
          duration: 0.5,
          stagger: 0.02,
          ease: "power3.out",
        },
        "-=0.2",
      )
      .from(
        ".wk-prologue__lead",
        { autoAlpha: 0, y: 20, duration: 0.55 },
        "-=0.35",
      )
      .from(
        ".wk-marquee",
        { autoAlpha: 0, y: 18, duration: 0.5 },
        "-=0.2",
      );

    tl.to(
      ".wk-prologue__year span:last-child",
      {
        x: 8,
        duration: 3.2,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      },
      1.8,
    );
    tl.to(
      ".wk-prologue__art-note i",
      {
        scaleX: 1.4,
        transformOrigin: "left center",
        duration: 2.4,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      },
      "<",
    );
  },
  { threshold: 0.25 },
);

onUnmounted(() => {
  titleSplit?.revert();
  titleSplit = null;
});
</script>

<template>
  <section ref="rootEl" id="prologue" class="wk-section wk-prologue" data-wk-section
    aria-labelledby="wk27-prologue-title">
    <div class="wk-container wk-prologue__inner">
      <div class="wk-prologue__art">
        <p class="wk-prologue__year" aria-hidden="true">
          <span>20</span>
          <span>27</span>
        </p>
        <p class="wk-prologue__art-note">
          <span>新岁</span>
          <i aria-hidden="true"></i>
          <span>序章</span>
        </p>
      </div>

      <div class="wk-prologue__copy">
        <p class="wk-kicker">演出即将开始</p>

        <h2 id="wk27-prologue-title" class="wk-prologue__title">
          灯光已经亮起，<br />
          <em>演出马上开始。</em>
        </h2>
        <p class="wk-prologue__lead">
          十二个节目已经准备好，接下来请欣赏今天的演出。
        </p>

      </div>
    </div>

    <div class="wk-marquee" aria-hidden="true">
      <div class="wk-marquee__track">
        <span v-for="copy in 3" :key="copy" class="wk-marquee__copy">
          合唱、舞蹈、小品、竖笛合奏、非洲鼓、互动游戏、钢琴独奏、歌伴舞、模仿秀、古筝独奏、立春、朗诵。
          把掌声留给每一次认真，把期待留给新的一年，新年快乐，你好2027。
          <i>✦</i>
        </span>
      </div>
    </div>
  </section>
</template>
