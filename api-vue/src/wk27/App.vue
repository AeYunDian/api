<script setup>
console.info("[wk27] be my lover");
let logCount = 0;
let logInterval = setInterval(() => {
  console.info(`[wk27] be my lover (${logCount++})`);
  if (logCount > 520) {
    clearInterval(logInterval);
  }
}, 1000);
import { computed, onMounted, onUnmounted, ref } from "vue";

import CoverPage from "./pages/CoverPage.vue";
import ProloguePage from "./pages/ProloguePage.vue";
import ProgramGuidePage from "./pages/ProgramGuidePage.vue";
import Program01Page from "./pages/Program01Page.vue";
import Program02Page from "./pages/Program02Page.vue";
import Program03Page from "./pages/Program03Page.vue";
import Program04Page from "./pages/Program04Page.vue";
import Program05Page from "./pages/Program05Page.vue";
import Program06Page from "./pages/Program06Page.vue";
import Program07Page from "./pages/Program07Page.vue";
import Program08Page from "./pages/Program08Page.vue";
import Program09Page from "./pages/Program09Page.vue";
import Program10Page from "./pages/Program10Page.vue";
import Program11Page from "./pages/Program11Page.vue";
import Program12Page from "./pages/Program12Page.vue";
import FinalePage from "./pages/FinalePage.vue";

import "./styles.css";

const slides = [
  { id: "cover", component: CoverPage },
  { id: "prologue", component: ProloguePage },
  { id: "guide", component: ProgramGuidePage },
  { id: "program-01", component: Program01Page },
  { id: "program-02", component: Program02Page },
  { id: "program-03", component: Program03Page },
  { id: "program-04", component: Program04Page },
  { id: "program-05", component: Program05Page },
  { id: "program-06", component: Program06Page },
  { id: "program-07", component: Program07Page },
  { id: "program-08", component: Program08Page },
  { id: "program-09", component: Program09Page },
  { id: "program-10", component: Program10Page },
  { id: "program-11", component: Program11Page },
  { id: "program-12", component: Program12Page },
  { id: "finale", component: FinalePage },
];

const transitionCycle = [
  "deck-from-right",
  "deck-from-left",
  "deck-from-bottom",
  "deck-from-top",
  "deck-bloom",
  "deck-zoom",
];

const currentIndex = ref(0);
const transitionName = ref("deck-bloom");
const isFullscreen = ref(false);
const fullscreenSupported = ref(false);

const currentSlide = computed(() => slides[currentIndex.value]);

const pageEls = new Map();

let lastWheelAt = 0;
let metaDescriptionEl = null;
let previousMetaDescription = null;

function pageRefSetter(id) {
  return (element) => {
    if (element) pageEls.set(id, element);
    else pageEls.delete(id);
  };
}

function getCurrentPageEl() {
  return pageEls.get(currentSlide.value.id) ?? null;
}

function isVideoOverlayOpen() {
  return document.documentElement.classList.contains("wk27-video-open");
}

function pauseAudio() {
  document
    .querySelectorAll(".wk-deck__page audio")
    .forEach((audio) => audio.pause());
}

function navigate(target) {
  if (isVideoOverlayOpen()) return;
  if (target < 0 || target >= slides.length) return;
  if (target === currentIndex.value) return;

  pauseAudio();

  const direction = target > currentIndex.value ? 1 : -1;
  const cycleOffset = direction < 0 ? 2 : 0;
  transitionName.value =
    transitionCycle[(target + cycleOffset) % transitionCycle.length];

  currentIndex.value = target;
}

function goNext() {
  navigate(currentIndex.value + 1);
}

function goPrevious() {
  navigate(currentIndex.value - 1);
}

async function toggleFullscreen() {
  if (!document.fullscreenEnabled) return;

  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else {
      await document.documentElement.requestFullscreen();
    }
  } catch (error) {
    console.warn("[wk27] 无法切换全屏：", error);
  }
}

function handleFullscreenChange() {
  isFullscreen.value = Boolean(document.fullscreenElement);
}

function handleKeydown(event) {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (isVideoOverlayOpen()) return;

  const target = event.target;
  if (
    target instanceof Element &&
    target.closest("input, textarea, select, [contenteditable='true']")
  ) {
    return;
  }

  let targetIndex = null;

  if (
    event.key === "ArrowDown" ||
    event.key === "ArrowRight" ||
    event.key === "PageDown"
  ) {
    targetIndex = currentIndex.value + 1;
  } else if (
    event.key === "ArrowUp" ||
    event.key === "ArrowLeft" ||
    event.key === "PageUp"
  ) {
    targetIndex = currentIndex.value - 1;
  } else if (event.key === "Home") {
    targetIndex = 0;
  } else if (event.key === "End") {
    targetIndex = slides.length - 1;
  }

  if (targetIndex === null) return;

  // 捕获阶段就拦住按键：即使焦点正停在音频控件上，
  // 上下左右键也优先用来翻页，而不是被媒体控件吃掉。
  event.preventDefault();
  event.stopPropagation();
  navigate(targetIndex);
}

function handleWheel(event) {
  if (event.ctrlKey || event.altKey || event.metaKey) return;
  if (isVideoOverlayOpen()) return;

  const delta =
    Math.abs(event.deltaY) >= Math.abs(event.deltaX)
      ? event.deltaY
      : event.deltaX;

  if (Math.abs(delta) < 8) return;

  // 内容比视口高的页面先滚内容，滚到边缘再翻页。
  const pageEl = getCurrentPageEl();
  if (pageEl && pageEl.scrollHeight > pageEl.clientHeight + 2) {
    const atTop = pageEl.scrollTop <= 0;
    const atBottom =
      pageEl.scrollTop + pageEl.clientHeight >= pageEl.scrollHeight - 2;
    if ((delta < 0 && !atTop) || (delta > 0 && !atBottom)) return;
  }

  event.preventDefault();
  const now = performance.now();
  const isQuietGap = now - lastWheelAt > 160;
  lastWheelAt = now;
  if (!isQuietGap) return;

  if (delta > 0) goNext();
  else goPrevious();
}

onMounted(() => {
  document.documentElement.classList.add("wk27-document");
  document.documentElement.classList.remove("wk27-video-open");
  fullscreenSupported.value = Boolean(document.fullscreenEnabled);
  isFullscreen.value = Boolean(document.fullscreenElement);

  metaDescriptionEl = document.querySelector('meta[name="description"]');
  if (metaDescriptionEl) {
    previousMetaDescription = metaDescriptionEl.getAttribute("content");
    metaDescriptionEl.setAttribute(
      "content",
      "安陆市涢东学校七年级（4）班喜迎2027班级节目展演。",
    );
  }

  window.addEventListener("keydown", handleKeydown, true);
  window.addEventListener("wheel", handleWheel, { passive: false });
  document.addEventListener("fullscreenchange", handleFullscreenChange);
});

onUnmounted(() => {
  window.removeEventListener("keydown", handleKeydown, true);
  window.removeEventListener("wheel", handleWheel);
  document.removeEventListener("fullscreenchange", handleFullscreenChange);

  document.documentElement.classList.remove("wk27-video-open");
  document.documentElement.classList.remove("wk27-document");

  if (metaDescriptionEl) {
    if (previousMetaDescription === null) {
      metaDescriptionEl.removeAttribute("content");
    } else {
      metaDescriptionEl.setAttribute("content", previousMetaDescription);
    }
  }

  if (document.fullscreenElement) {
    const exitFullscreen = document.exitFullscreen?.();
    exitFullscreen?.catch(() => { });
  }
});


</script>

<template>
  <div class="wk-app wk-deck-app">
    <div class="wk-deck">
      <Transition :name="transitionName">
        <div :key="currentSlide.id" :ref="pageRefSetter(currentSlide.id)" class="wk-deck__page">
          <component :is="currentSlide.component" @start="goNext" />
        </div>
      </Transition>
    </div>

    <div v-if="fullscreenSupported" class="wk-deck-dock wk-deck-dock--left" role="group" aria-label="演示窗口">
      <button type="button" class="wk-dock__btn wk-dock__btn--single"
        :aria-label="isFullscreen ? '退出全屏并最小化演示' : '进入全屏演示'" @click="toggleFullscreen">
        <my-icon :icon="isFullscreen ? 'fullscreen-exit' : 'fullscreen'" size="19px" />
        <span>{{ isFullscreen ? "最小化" : "全屏" }}</span>
      </button>
    </div>

    <div class="wk-deck-dock wk-deck-dock--right" role="group" aria-label="翻页">
      <button type="button" class="wk-dock__btn wk-dock__btn--nav" :disabled="currentIndex === 0" aria-label="上一页"
        @click="goPrevious">
        <my-icon icon="chevron-left" size="20px" />
        <span>上一页</span>
      </button>

      <div class="wk-dock__count" aria-live="polite" aria-atomic="true">
        <span class="wk-dock__numbers">
          <strong>{{ String(currentIndex + 1).padStart(2, "0") }}</strong>
          <span>/ {{ String(slides.length).padStart(2, "0") }}</span>
        </span>
        <small>页码</small>
      </div>

      <button type="button" class="wk-dock__btn wk-dock__btn--nav" :disabled="currentIndex === slides.length - 1"
        aria-label="下一页" @click="goNext">
        <my-icon icon="chevron-right" size="20px" />
        <span>下一页</span>
      </button>
    </div>
  </div>
</template>
