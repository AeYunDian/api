import { onMounted, onUnmounted, ref } from "vue";
import { gsap } from "gsap";

/**
 * 每个 PPT 页面在这里创建自己的 GSAP 时间线。
 *
 * - `buildScene` 在 onMounted 中执行，页面组件只负责描述自己的动画。
 * - 时间线先暂停，元素进入视口后播放一次。
 * - onUnmounted 中断观察器并 revert 整个 gsap.context。
 * - 用户偏好减少动态效果时不创建任何动画。
 *
 * @param {(timeline: gsap.core.Timeline) => void} buildScene
 * @param {{ threshold?: number, timeScale?: number }} [options]
 */
export function usePageGsap(buildScene, options = {}) {
  const rootEl = ref(null);
  let context = null;
  let observer = null;

  onMounted(() => {
    const root = rootEl.value;
    if (!root) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    context = gsap.context(() => {
      const timeline = gsap.timeline({
        paused: true,
        defaults: { ease: "power3.out" },
      });
      buildScene(timeline);
      timeline.timeScale(options.timeScale ?? 1.15);

      if (typeof IntersectionObserver === "undefined") {
        timeline.play();
        return;
      }

      observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          timeline.play();
          observer?.disconnect();
          observer = null;
        },
        { threshold: options.threshold ?? 0.22 },
      );
      observer.observe(root);
    }, root);
  });

  onUnmounted(() => {
    observer?.disconnect();
    observer = null;
    context?.revert();
    context = null;
  });

  return { rootEl };
}
