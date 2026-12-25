<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref } from "vue";
import { gsap } from "gsap";
import { Flip } from "gsap/Flip";

const props = defineProps({
  video: {
    type: String,
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  poster: {
    type: String,
    default: "",
  },
});

const emit = defineEmits(["open", "close"]);

const triggerEl = ref(null);
const overlayEl = ref(null);
const frameEl = ref(null);
const videoEl = ref(null);
const closeButton = ref(null);

const isOpen = ref(false);
const isPrepared = ref(false);
const isExpanded = ref(false);
const isClosing = ref(false);
const isPlaying = ref(false);
const isMuted = ref(false);
const currentTime = ref(0);
const duration = ref(0);
const posterFailed = ref(false);

const posterSrc = computed(() => {
  if (posterFailed.value) return "";
  if (props.poster) return props.poster;
  if (!props.video || !props.video.includes("fastcdn.undz.cn")) return "";
  // Cloudflare Media Transformations：取第 0 秒的一帧作为封面图。
  return `https://fastcdn.undz.cn/cdn-cgi/media/mode=frame,time=0s,width=1280,format=jpg/${props.video}`;
});

let rafOne = 0;
let rafTwo = 0;
let closeTimer = 0;
let originEl = null;

function clearRafs() {
  if (rafOne) cancelAnimationFrame(rafOne);
  if (rafTwo) cancelAnimationFrame(rafTwo);
  rafOne = 0;
  rafTwo = 0;
}

function clearCloseTimer() {
  if (closeTimer) clearTimeout(closeTimer);
  closeTimer = 0;
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  const totalSeconds = Math.floor(seconds);
  const minutes = Math.floor(totalSeconds / 60);
  const rest = String(totalSeconds % 60).padStart(2, "0");
  return `${String(minutes).padStart(2, "0")}:${rest}`;
}

function syncTime() {
  const player = videoEl.value;
  if (!player) return;
  currentTime.value = player.currentTime || 0;
  duration.value = Number.isFinite(player.duration) ? player.duration : 0;
}

function startPlayback() {
  const player = videoEl.value;
  if (!player || isClosing.value) return;
  player.currentTime = 0;
  player.play().catch(() => {
    // 如果浏览器拒绝自动开始，用户点中间播放键即可。
  });
}

function open() {
  if (isOpen.value) return;
  const trigger = triggerEl.value;
  if (!trigger) return;
  originEl = trigger.closest("[data-video-frame]") ?? trigger;

  isOpen.value = true;
  isPrepared.value = false;
  isExpanded.value = false;
  isClosing.value = false;
  isPlaying.value = false;
  currentTime.value = 0;
  duration.value = 0;

  emit("open");
  document.documentElement.classList.add("wk27-video-open");

  nextTick(() => {
    const frame = frameEl.value;
    const overlay = overlayEl.value;
    if (!frame || !overlay) return;

    clearRafs();
    Flip.killFlipsOf(frame, false);
    gsap.killTweensOf(frame);
    gsap.set(frame, { transformOrigin: "0 0", borderRadius: "22px" });
    Flip.fit(frame, originEl, { duration: 0, scale: true });
    isPrepared.value = true;

    rafOne = requestAnimationFrame(() => {
      rafTwo = requestAnimationFrame(() => {
        Flip.killFlipsOf(frame, false);
        Flip.fit(frame, overlay, {
          duration: 0.58,
          scale: true,
          ease: "power3.inOut",
          onComplete: () => {
            if (isClosing.value) return;
            isExpanded.value = true;
            startPlayback();
            nextTick(() => closeButton.value?.focus({ preventScroll: true }));
          },
        });
        gsap.to(frame, {
          borderRadius: 0,
          duration: 0.58,
          ease: "power3.inOut",
          overwrite: "auto",
        });
      });
    });
  });
}

function finishClose() {
  if (!isOpen.value) return;
  clearCloseTimer();
  clearRafs();
  isOpen.value = false;
  isPrepared.value = false;
  isExpanded.value = false;
  isClosing.value = false;
  document.documentElement.classList.remove("wk27-video-open");
  emit("close");
  nextTick(() => triggerEl.value?.focus({ preventScroll: true }));
}

function close() {
  if (!isOpen.value || isClosing.value) return;

  isClosing.value = true;
  isExpanded.value = false;
  clearRafs();
  videoEl.value?.pause();

  const frame = frameEl.value;
  const trigger = originEl ?? triggerEl.value;

  clearCloseTimer();
  if (!frame || !trigger) {
    finishClose();
    return;
  }

  Flip.killFlipsOf(frame, false);
  gsap.killTweensOf(frame);
  Flip.fit(frame, trigger, {
    duration: 0.48,
    scale: true,
    ease: "power3.inOut",
    onComplete: finishClose,
  });
  gsap.to(frame, {
    borderRadius: "22px",
    duration: 0.48,
    ease: "power3.inOut",
    overwrite: "auto",
  });
  closeTimer = window.setTimeout(finishClose, 560);
}

function togglePlay() {
  if (!isExpanded.value || isClosing.value) return;
  const player = videoEl.value;
  if (!player) return;

  if (player.paused) {
    if (player.ended) player.currentTime = 0;
    player.play().catch(() => {});
  } else {
    player.pause();
  }
}

function toggleMute() {
  const player = videoEl.value;
  if (!player) return;
  player.muted = !player.muted;
  isMuted.value = player.muted;
}

function syncMuted() {
  isMuted.value = Boolean(videoEl.value?.muted);
}

function seek(event) {
  const player = videoEl.value;
  if (!player) return;
  const nextTime = Number(event.target.value);
  if (!Number.isFinite(nextTime)) return;
  player.currentTime = nextTime;
  currentTime.value = nextTime;
}

function seekBy(seconds) {
  const player = videoEl.value;
  if (!player) return;
  const max = Number.isFinite(player.duration) ? player.duration : 0;
  player.currentTime = Math.min(max, Math.max(0, player.currentTime + seconds));
  syncTime();
}

function handleWindowKeydown(event) {
  if (!isOpen.value) return;

  const target = event.target;
  const onControl =
    target instanceof Element &&
    Boolean(
      target.closest(
        "button, input, textarea, select, [contenteditable='true']",
      ),
    );

  if (event.key === "Escape") {
    event.preventDefault();
    event.stopPropagation();
    close();
    return;
  }

  if (event.key === " " || event.key === "k") {
    if (onControl) return;
    event.preventDefault();
    event.stopPropagation();
    togglePlay();
    return;
  }

  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    if (onControl) return;
    event.preventDefault();
    event.stopPropagation();
    seekBy(event.key === "ArrowRight" ? 5 : -5);
  }
}

onMounted(() => {
  gsap.registerPlugin(Flip);
  window.addEventListener("keydown", handleWindowKeydown);
});

onUnmounted(() => {
  window.removeEventListener("keydown", handleWindowKeydown);
  clearRafs();
  clearCloseTimer();
  if (frameEl.value) Flip.killFlipsOf(frameEl.value, false);
  gsap.killTweensOf(frameEl.value);
  videoEl.value?.pause();
  document.documentElement.classList.remove("wk27-video-open");
});

defineExpose({ open, close });
</script>

<template>
  <div class="video-stage-root">
    <button
      ref="triggerEl"
      type="button"
      class="video-stage__poster"
      :aria-label="`全屏播放视频：${title}`"
      @click="open"
    >
      <img
        v-if="posterSrc"
        class="video-stage__poster-image"
        :src="posterSrc"
        alt=""
        loading="lazy"
        decoding="async"
        @error="posterFailed = true"
      />
      <span class="video-stage__shade" aria-hidden="true"></span>
      <span class="video-stage__orb" aria-hidden="true">
        <my-icon icon="play" size="32px" />
      </span>
      <span class="video-stage__copy">
        <strong>{{ title }}</strong>
        <span>点击封面展开全屏播放</span>
      </span>
    </button>

    <Teleport to="body">
      <div
        v-if="isOpen"
        ref="overlayEl"
        class="video-stage"
        :class="{
          'is-preparing': !isPrepared,
          'is-expanded': isExpanded,
        }"
        role="dialog"
        aria-modal="true"
        :aria-label="`${title} 视频播放`"
      >
        <div ref="frameEl" class="video-stage__frame">
          <video
            ref="videoEl"
            class="video-stage__video"
            playsinline
            preload="auto"
            :poster="posterSrc || undefined"
            :aria-label="`${title} 节目视频`"
            @click="togglePlay"
            @loadedmetadata="syncTime"
            @timeupdate="syncTime"
            @play="isPlaying = true"
            @pause="isPlaying = false"
            @ended="isPlaying = false"
            @volumechange="syncMuted"
          >
            <source :src="video" type="video/mp4" />
            当前浏览器无法播放该视频。
          </video>

          <button
            v-if="isExpanded && !isPlaying"
            type="button"
            class="video-stage__center-play"
            aria-label="播放视频"
            @click="togglePlay"
          >
            <my-icon icon="play" size="46px" />
          </button>

          <div class="video-stage__controls" @click.stop>
            <button
              type="button"
              class="video-stage__icon-btn"
              :aria-label="isPlaying ? '暂停' : '播放'"
              @click="togglePlay"
            >
              <my-icon :icon="isPlaying ? 'pause' : 'play'" size="21px" />
            </button>

            <span class="video-stage__time">
              {{ formatTime(currentTime) }} / {{ formatTime(duration) }}
            </span>

            <input
              class="video-stage__seek"
              type="range"
              min="0"
              :max="duration || 0"
              step="0.05"
              :value="currentTime"
              aria-label="播放进度"
              @input="seek"
            />

            <button
              type="button"
              class="video-stage__icon-btn video-stage__icon-btn--mute"
              :aria-label="isMuted ? '取消静音' : '静音'"
              @click="toggleMute"
            >
              <my-icon
                :icon="isMuted ? 'volume-off' : 'volume-high'"
                size="21px"
              />
            </button>

            <button
              ref="closeButton"
              type="button"
              class="video-stage__close"
              @click="close"
            >
              <my-icon icon="close" size="17px" />
              <span>返回演示</span>
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.video-stage-root {
  display: block;
  width: 100%;
}

.video-stage__poster {
  position: relative;
  display: flex;
  align-items: center;
  gap: clamp(14px, 2vw, 24px);
  width: 100%;
  aspect-ratio: 16 / 9;
  padding: clamp(20px, 3vw, 36px);
  overflow: hidden;
  border: 0;
  border-radius: 20px;
  color: #fff6e5;
  font-family: "Segoe UI", "Microsoft YaHei", sans-serif;
  text-align: left;
  background:
    radial-gradient(circle at 80% 30%, rgba(242, 188, 100, 0.35), transparent 30%),
    linear-gradient(135deg, #202631 0%, #0a0f17 100%);
  cursor: pointer;
  isolation: isolate;
}

.video-stage__poster::before {
  position: absolute;
  z-index: -1;
  inset: 0;
  background: repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.03) 0 1px, transparent 1px 4px);
  content: "";
  opacity: 0.5;
  pointer-events: none;
}

.video-stage__poster::after {
  position: absolute;
  z-index: -1;
  right: -8%;
  bottom: -35%;
  width: 55%;
  aspect-ratio: 1;
  border: 1px solid rgba(245, 207, 123, 0.25);
  border-radius: 50%;
  box-shadow: 0 0 0 22px rgba(245, 207, 123, 0.055);
  content: "";
  pointer-events: none;
}

.video-stage__poster-image {
  position: absolute;
  z-index: -2;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.7;
  pointer-events: none;
}

.video-stage__shade {
  position: absolute;
  z-index: 0;
  inset: 0;
  background:
    linear-gradient(90deg, rgba(7, 10, 16, 0.92) 0%, rgba(7, 10, 16, 0.64) 46%, rgba(7, 10, 16, 0.25) 100%),
    linear-gradient(0deg, rgba(7, 10, 16, 0.5), transparent 58%);
  pointer-events: none;
}

.video-stage__orb {
  position: relative;
  z-index: 1;
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: clamp(60px, 6.3vw, 86px);
  aspect-ratio: 1;
  border-radius: 50%;
  color: #2a1c08;
  background: linear-gradient(145deg, #fff0c4, #e6b558);
  box-shadow:
    0 0 0 10px rgba(246, 209, 128, 0.12),
    0 18px 36px -14px rgba(0, 0, 0, 0.45);
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease;
}

.video-stage__poster:hover .video-stage__orb,
.video-stage__poster:focus-visible .video-stage__orb {
  box-shadow:
    0 0 0 15px rgba(246, 209, 128, 0.13),
    0 22px 40px -14px rgba(0, 0, 0, 0.5);
  transform: scale(1.06);
}

.video-stage__copy {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.video-stage__copy strong {
  overflow: hidden;
  font-family: "Noto Serif SC", "Songti SC", serif;
  font-size: clamp(1.35rem, 2.2vw, 2rem);
  font-weight: 700;
  line-height: 1.3;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.video-stage__copy span {
  color: rgba(255, 244, 228, 0.74);
  font-size: clamp(0.95rem, 1.2vw, 1.08rem);
  letter-spacing: 0.03em;
}

.video-stage {
  position: fixed;
  z-index: 5000;
  inset: 0;
  overflow: hidden;
  color: #fff6e5;
  font-family: "Segoe UI", "Microsoft YaHei", sans-serif;
  color-scheme: light;
  background: transparent;
}

.video-stage.is-preparing {
  visibility: hidden;
}

.video-stage__frame {
  position: fixed;
  z-index: 1;
  inset: 0;
  overflow: hidden;
  background: #000;
  transform-origin: 0 0;
  will-change: transform;
}

.video-stage__video {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: #000;
  color-scheme: light;
  cursor: pointer;
}

.video-stage__center-play {
  position: absolute;
  top: 50%;
  left: 50%;
  display: grid;
  place-items: center;
  width: clamp(68px, 7.5vw, 96px);
  aspect-ratio: 1;
  border: 1px solid rgba(255, 255, 255, 0.34);
  border-radius: 50%;
  color: #2b1e0b;
  background: rgba(247, 218, 160, 0.94);
  box-shadow: 0 16px 48px -16px rgba(0, 0, 0, 0.6);
  cursor: pointer;
  translate: -50% -50%;
  transition:
    opacity 0.25s,
    transform 0.25s;
}

.video-stage__center-play:hover {
  transform: scale(1.05);
}

.video-stage__controls {
  position: absolute;
  right: 0;
  bottom: clamp(14px, 2.6vh, 26px);
  left: 50%;
  display: flex;
  align-items: center;
  gap: 10px;
  width: min(840px, calc(100% - 28px));
  padding: 8px 10px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 18px;
  color: #fff4df;
  background: rgba(13, 15, 20, 0.82);
  box-shadow: 0 18px 48px -20px #000;
  opacity: 0;
  pointer-events: none;
  translate: -50% 0;
  -webkit-backdrop-filter: blur(18px);
  backdrop-filter: blur(18px);
  transition: opacity 0.28s ease;
}

.video-stage.is-expanded .video-stage__controls {
  opacity: 1;
  pointer-events: auto;
}

.video-stage__icon-btn {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 38px;
  height: 38px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  color: #fff4df;
  background: transparent;
  cursor: pointer;
  transition: background-color 0.2s;
}

.video-stage__icon-btn:hover {
  background: rgba(255, 255, 255, 0.14);
}

.video-stage__time {
  flex-shrink: 0;
  color: rgba(255, 244, 223, 0.76);
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.02em;
  white-space: nowrap;
}

.video-stage__seek {
  flex: 1;
  min-width: 80px;
  height: 4px;
  margin: 0 2px;
  accent-color: #f5d89d;
  cursor: pointer;
}

.video-stage__close {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: 7px;
  height: 38px;
  padding: 0 15px;
  border: 0;
  border-radius: 999px;
  color: #2a2115;
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  background: #f5d89d;
  cursor: pointer;
  transition:
    background-color 0.2s,
    transform 0.2s;
}

.video-stage__close:hover {
  background: #fff1cf;
  transform: translateY(-1px);
}

.video-stage__close:focus-visible,
.video-stage__poster:focus-visible,
.video-stage__icon-btn:focus-visible,
.video-stage__center-play:focus-visible,
.video-stage__seek:focus-visible {
  outline: 2px solid #f5d89d;
  outline-offset: 3px;
}

@media (max-width: 640px) {
  .video-stage__time,
  .video-stage__icon-btn--mute {
    display: none;
  }

  .video-stage__controls {
    gap: 6px;
    padding: 6px 8px;
    border-radius: 15px;
  }

  .video-stage__close {
    padding: 0 11px;
    font-size: 12px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .video-stage__poster,
  .video-stage__orb,
  .video-stage__controls,
  .video-stage__close,
  .video-stage__center-play {
    transition-duration: 0.01ms;
  }
}
</style>
