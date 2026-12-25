<script setup>
import { computed, onUnmounted, ref } from "vue";
import { usePageGsap } from "../composables/usePageGsap.js";

const guideItems = [
  { number: "01", type: "合唱", title: "我仰望五星红旗", performer: "全体同学", tone: "red" },
  { number: "02", type: "舞蹈", title: "假如给我5分钟童年", performer: "舞蹈小组", tone: "gold" },
  { number: "03", type: "小品", title: "上课请听话", performer: "李××、王××、张×× 等", tone: "ink" },
  { number: "04", type: "竖笛合奏", title: "龙的传人", performer: "竖笛兴趣小组", tone: "green" },
  { number: "05", type: "非洲鼓", title: "少年", performer: "陈××、刘××", tone: "gold" },
  { number: "06", type: "互动游戏", title: "反口令大挑战", performer: "全体同学", tone: "blue" },
  { number: "07", type: "钢琴独奏", title: "奏鸣曲", performer: "赵××", tone: "ink" },
  { number: "08", type: "歌伴舞", title: "万疆", performer: "周××、吴×× 等", tone: "red" },
  { number: "09", type: "模仿秀", title: "超级明星秀", performer: "孙××、郑××", tone: "gold" },
  { number: "10", type: "古筝独奏", title: "丰收锣鼓", performer: "钱××", tone: "green" },
  { number: "11", type: "歌伴舞", title: "立春", performer: "冯××、褚×× 等", tone: "plum" },
  { number: "12", type: "朗诵", title: "少年中国说", performer: "全体同学", tone: "ink" },
];

const total = guideItems.length;
const half = total / 2;

const activeIndex = ref(0);
const dragOffset = ref(0);
const isDragging = ref(false);

let pointerId = null;
let startX = 0;
let startY = 0;
let startOffset = 0;
let stepPx = 190;

const focusIndex = computed(() =>
  wrap(Math.round(isDragging.value ? dragOffset.value : activeIndex.value)),
);

const { rootEl } = usePageGsap(
  (tl) => {
    tl.from(".guide-aura", {
      autoAlpha: 0,
      scale: 0.75,
      duration: 0.9,
      ease: "expo.out",
    })
      .from(
        ".guide-title",
        { autoAlpha: 0, y: 22, duration: 0.55 },
        "-=0.55",
      )
      .from(
        ".guide-carousel",
        { autoAlpha: 0, y: 34, scale: 0.94, duration: 0.68, ease: "expo.out" },
        "-=0.25",
      )
      .from(
        ".guide-controls",
        { autoAlpha: 0, y: 12, duration: 0.4 },
        "-=0.3",
      );

    const introEnd = tl.duration();
    tl.to(
      ".guide-aura",
      {
        rotate: 16,
        scale: 1.06,
        duration: 12,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      },
      0,
    );
    tl.to(
      ".guide-carousel",
      { y: -5, duration: 4, repeat: -1, yoyo: true, ease: "sine.inOut" },
      introEnd - 0.2,
    );
  },
  { threshold: 0.18 },
);

function wrap(value) {
  return ((value % total) + total) % total;
}

function circularOffset(value) {
  return ((((value + half) % total) + total) % total) - half;
}

function pad(number) {
  return String(number).padStart(2, "0");
}

function cardStyle(index) {
  const offset = isDragging.value ? dragOffset.value : activeIndex.value;
  const relative = circularOffset(index - offset);
  const distance = Math.abs(relative);

  if (distance > 3.8) {
    return {
      opacity: 0,
      pointerEvents: "none",
      transform: "translate3d(-50%, -50%, 0) scale(0.55)",
      zIndex: 0,
    };
  }

  const x = relative * stepPx;
  const y = distance * 11;
  const scale = 1 - Math.min(distance, 3.8) * 0.118;
  const rotateY = -relative * 17;
  const isFocus = Math.abs(relative) < 0.5;

  return {
    opacity: Math.max(0, 1 - distance * 0.24),
    zIndex: 50 - Math.round(distance * 10),
    filter:
      distance < 0.06
        ? "none"
        : `blur(${Math.min(distance * 0.65, 2.2)}px) saturate(0.9)`,
    pointerEvents: "none",
    boxShadow: isFocus
      ? "0 0 0 3px rgba(255, 251, 242, 0.96), 0 0 0 8px rgba(74, 61, 43, 0.24), 0 36px 80px -30px rgba(26, 22, 34, 0.8)"
      : undefined,
    transform: `translate3d(calc(-50% + ${x}px), calc(-50% + ${y}px), 0) perspective(1500px) rotateY(${rotateY}deg) scale(${scale})`,
  };
}

function removeDragListeners() {
  window.removeEventListener("pointermove", handleWindowPointerMove);
  window.removeEventListener("pointerup", handleWindowPointerUp);
  window.removeEventListener("pointercancel", handleWindowPointerCancel);
}

function handlePointerDown(event) {
  if (pointerId !== null) return;
  if (event.pointerType === "mouse" && event.button !== 0) return;

  pointerId = event.pointerId;
  startX = event.clientX;
  startY = event.clientY;
  startOffset = activeIndex.value;
  dragOffset.value = activeIndex.value;
  isDragging.value = false;
  stepPx = Math.max(150, Math.min(210, window.innerWidth * 0.113));
  event.currentTarget?.setPointerCapture?.(event.pointerId);

  window.addEventListener("pointermove", handleWindowPointerMove, {
    passive: false,
  });
  window.addEventListener("pointerup", handleWindowPointerUp);
  window.addEventListener("pointercancel", handleWindowPointerCancel);
}

function handleWindowPointerMove(event) {
  if (event.pointerId !== pointerId) return;

  const dx = event.clientX - startX;
  const dy = event.clientY - startY;

  if (!isDragging.value) {
    if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
    isDragging.value = true;
  }

  event.preventDefault();
  dragOffset.value = startOffset - dx / stepPx;
}

function finishDrag(shouldCommit) {
  if (pointerId === null) return;

  if (shouldCommit && isDragging.value) {
    activeIndex.value = wrap(Math.round(dragOffset.value));
  }

  isDragging.value = false;
  dragOffset.value = activeIndex.value;
  pointerId = null;
  removeDragListeners();
}

function handleWindowPointerUp(event) {
  if (event.pointerId !== pointerId) return;
  finishDrag(true);
}

function handleWindowPointerCancel(event) {
  if (event.pointerId !== pointerId) return;
  finishDrag(false);
}

function stepCarousel(direction) {
  if (isDragging.value) return;
  activeIndex.value = wrap(activeIndex.value + direction);
}

onUnmounted(() => {
  removeDragListeners();
  pointerId = null;
});
</script>

<template>
  <section
    ref="rootEl"
    id="guide"
    class="wk-section guide-page"
    data-wk-section
    aria-labelledby="guide-title"
  >
    <div class="guide-aura" aria-hidden="true"></div>

    <div class="guide-head">
      <h2 id="guide-title" class="guide-title">节目单</h2>
    </div>

    <div
      class="guide-carousel"
      :class="{ 'is-dragging': isDragging }"
      role="region"
      aria-roledescription="循环卡片轮播"
      aria-label="节目单卡片，左右拖动切换"
      @pointerdown="handlePointerDown"
    >
      <div
        v-for="(program, index) in guideItems"
        :key="program.number"
        class="guide-card"
        :class="[
          `guide-card--${program.tone}`,
          { 'is-active': index === focusIndex },
        ]"
        :style="cardStyle(index)"
        role="group"
        :aria-label="`第 ${program.number} 个节目：${program.title}，${program.type}`"
      >
        <span class="guide-card__top">
          <span class="guide-card__no">{{ program.number }}</span>
          <span class="guide-card__type">{{ program.type }}</span>
        </span>

        <span class="guide-card__copy">
          <strong class="guide-card__title">{{ program.title }}</strong>
          <span class="guide-card__performer">{{ program.performer }}</span>
        </span>
      </div>
    </div>

    <div class="guide-controls">
      <button
        type="button"
        class="guide-step"
        aria-label="上一个节目卡片"
        @click="stepCarousel(-1)"
      >
        <my-icon icon="chevron-left" size="22px" />
      </button>
      <span class="guide-count" aria-live="polite">
        <strong>{{ pad(focusIndex + 1) }}</strong>
        <i>/ {{ pad(total) }}</i>
      </span>
      <button
        type="button"
        class="guide-step"
        aria-label="下一个节目卡片"
        @click="stepCarousel(1)"
      >
        <my-icon icon="chevron-right" size="22px" />
      </button>
    </div>
  </section>
</template>

<style scoped>
.guide-page {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  min-height: 100svh;
  padding: clamp(18px, 3vh, 36px) 0 clamp(78px, 9vh, 96px);
  overflow: clip;
  color: #2c2a2e;
  background:
    radial-gradient(circle at 10% 16%, rgba(255, 223, 170, 0.62), transparent 27%),
    radial-gradient(circle at 92% 13%, rgba(168, 208, 238, 0.55), transparent 29%),
    linear-gradient(138deg, #faf7f0 0%, #edf1f3 48%, #f3e8d9 100%);
}

.guide-page::before {
  position: absolute;
  z-index: 0;
  inset: 0;
  background-image: radial-gradient(circle, rgba(100, 112, 126, 0.15) 1px, transparent 1.4px);
  background-size: 24px 24px;
  content: "";
  pointer-events: none;
  -webkit-mask-image: linear-gradient(30deg, #000, transparent 60%);
  mask-image: linear-gradient(30deg, #000, transparent 60%);
}

.guide-aura {
  position: absolute;
  z-index: 0;
  top: 12%;
  left: 50%;
  width: min(78vw, 1080px);
  aspect-ratio: 1.9;
  border-radius: 50%;
  background: radial-gradient(ellipse at center, rgba(255, 250, 240, 0.72), transparent 66%);
  filter: blur(6px);
  pointer-events: none;
  translate: -50% 0;
}

.guide-head {
  position: relative;
  z-index: 3;
  text-align: center;
}

.guide-title {
  color: #2d2a2c;
  font-family: var(--wk-serif);
  font-size: clamp(2.2rem, 4vw, 3.7rem);
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: -0.03em;
}

.guide-title::after {
  display: block;
  width: 42px;
  height: 3px;
  margin: 10px auto 0;
  border-radius: 999px;
  background: #b17a42;
  content: "";
  opacity: 0.8;
}

.guide-carousel {
  position: relative;
  z-index: 2;
  flex-shrink: 0;
  width: 100%;
  height: clamp(400px, 56vh, 548px);
  margin-top: clamp(2px, 1vh, 10px);
  overflow: clip;
  cursor: grab;
  touch-action: pan-y;
  user-select: none;
}

.guide-carousel.is-dragging {
  cursor: grabbing;
}

.guide-card {
  --guide-fg: #fff4e4;
  --guide-accent: #f3cc80;
  --guide-bg:
    radial-gradient(circle at 83% 18%, rgba(255, 198, 126, 0.32), transparent 29%),
    linear-gradient(155deg, #8f2522 0%, #4c1118 100%);
  position: absolute;
  top: 50%;
  left: 50%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: clamp(250px, min(370px, 42vh), 370px);
  aspect-ratio: 4 / 5;
  padding: clamp(22px, 2.6vw, 32px);
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.22);
  border-radius: 24px;
  color: var(--guide-fg);
  background: var(--guide-bg);
  box-shadow: 0 32px 70px -30px rgba(28, 24, 34, 0.7);
  text-align: left;
  transform-origin: center;
  transition:
    transform 0.58s cubic-bezier(0.16, 1, 0.3, 1),
    opacity 0.4s ease,
    filter 0.4s ease,
    box-shadow 0.3s ease;
  backface-visibility: hidden;
  pointer-events: none;
}

.guide-carousel.is-dragging .guide-card {
  transition: none;
}

.guide-card::before {
  position: absolute;
  z-index: 0;
  right: -18%;
  bottom: -30%;
  width: 68%;
  aspect-ratio: 1;
  border: 1px solid currentColor;
  border-radius: 50%;
  box-shadow: 0 0 0 26px rgba(255, 255, 255, 0.07);
  content: "";
  opacity: 0.22;
  pointer-events: none;
}

.guide-card::after {
  position: absolute;
  z-index: 0;
  top: 0;
  right: 0;
  left: 0;
  height: 42%;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.1), transparent);
  content: "";
  pointer-events: none;
}

.guide-card--gold {
  --guide-fg: #2c2217;
  --guide-accent: #9e2c24;
  --guide-bg:
    radial-gradient(circle at 83% 18%, rgba(255, 250, 226, 0.68), transparent 30%),
    linear-gradient(155deg, #f0dfbb 0%, #d8b77a 100%);
}

.guide-card--ink {
  --guide-fg: #f5ecdc;
  --guide-accent: #e3b15a;
  --guide-bg:
    radial-gradient(circle at 82% 18%, rgba(227, 177, 90, 0.19), transparent 30%),
    linear-gradient(155deg, #283844 0%, #0e161e 100%);
}

.guide-card--green {
  --guide-fg: #f6eedc;
  --guide-accent: #e8bd6b;
  --guide-bg:
    radial-gradient(circle at 83% 18%, rgba(232, 189, 107, 0.2), transparent 29%),
    linear-gradient(155deg, #285848 0%, #0c2b25 100%);
}

.guide-card--blue {
  --guide-fg: #f5f1e7;
  --guide-accent: #ffdf6e;
  --guide-bg:
    radial-gradient(circle at 82% 18%, rgba(124, 233, 244, 0.26), transparent 30%),
    linear-gradient(155deg, #3a4f7a 0%, #1c2b4a 100%);
}

.guide-card--plum {
  --guide-fg: #fbece1;
  --guide-accent: #ffd1af;
  --guide-bg:
    radial-gradient(circle at 83% 18%, rgba(255, 209, 175, 0.24), transparent 30%),
    linear-gradient(155deg, #60374f 0%, #2d1c34 100%);
}

.guide-card > span {
  position: relative;
  z-index: 1;
}

.guide-card__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.guide-card__no {
  color: var(--guide-accent);
  font-family: var(--wk-latin);
  font-size: clamp(3rem, 4.6vw, 4.4rem);
  font-weight: 700;
  line-height: 0.9;
  letter-spacing: -0.04em;
}

.guide-card__type {
  padding: 5px 13px;
  border: 1px solid rgba(255, 255, 255, 0.28);
  border-radius: 999px;
  color: var(--guide-accent);
  font-family: var(--wk-serif);
  font-size: 14px;
  font-weight: 600;
  line-height: 1.5;
  letter-spacing: 0.1em;
  white-space: nowrap;
}

.guide-card__copy {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: auto;
}

.guide-card__title {
  overflow-wrap: anywhere;
  font-family: var(--wk-serif);
  font-size: clamp(1.8rem, 2.9vw, 2.5rem);
  font-weight: 700;
  line-height: 1.24;
  letter-spacing: -0.025em;
  text-wrap: balance;
}

.guide-card__performer {
  color: rgba(255, 255, 255, 0.2);
  color: color-mix(in srgb, var(--guide-fg) 78%, transparent);
  font-family: var(--wk-serif);
  font-size: clamp(1rem, 1.2vw, 1.15rem);
  line-height: 1.6;
  letter-spacing: 0.03em;
}

.guide-controls {
  position: relative;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  min-height: 40px;
  padding: 0 24px;
}

.guide-step {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border: 1px solid rgba(74, 66, 58, 0.22);
  border-radius: 50%;
  color: #4a4034;
  background: rgba(255, 252, 245, 0.62);
  transition:
    background-color 0.2s,
    transform 0.2s;
}

.guide-step:hover {
  background: #fff9ef;
  transform: translateY(-1px);
}

.guide-count {
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
  color: #403a33;
  font-family: var(--wk-latin);
  line-height: 1;
  white-space: nowrap;
}

.guide-count strong {
  font-size: 24px;
  font-weight: 700;
}

.guide-count i {
  color: #766e62;
  font-size: 15px;
  font-style: normal;
}

@media (max-width: 800px) {
  .guide-title {
    font-size: clamp(1.9rem, 7vw, 2.8rem);
  }

  .guide-carousel {
    height: clamp(370px, 55vh, 480px);
  }
}
</style>
