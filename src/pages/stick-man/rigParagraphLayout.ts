import {
  STICK_MAN_RIG_CONFIG,
  getStickManRigMetrics,
  type StickManRigSceneId,
} from "./stickManConfig";

/** Words after `afterIndex` that sit on the same line as the split word. */
export const getLineWords = (root: HTMLElement, afterIndex: number) => {
  const anchorWord = root.querySelector<HTMLElement>(
    `[data-word-index="${afterIndex}"]`,
  );
  if (!anchorWord) return [];

  const lineTop = anchorWord.getBoundingClientRect().top;
  const lineWords: HTMLElement[] = [];

  root.querySelectorAll<HTMLElement>(".stick-man__word").forEach((word) => {
    const index = Number(word.dataset.wordIndex);
    if (index <= afterIndex) return;
    const rect = word.getBoundingClientRect();
    if (Math.abs(rect.top - lineTop) < 3) lineWords.push(word);
  });

  return lineWords;
};

/** Free space left on the split word's line in the current wrapping. */
export const getMarkedLineSlack = (
  paragraph: HTMLElement,
  splitWordIndex: number,
) => {
  const anchorWord = paragraph.querySelector<HTMLElement>(
    `[data-word-index="${splitWordIndex}"]`,
  );
  if (!anchorWord) return Infinity;

  const lineTop = anchorWord.getBoundingClientRect().top;
  let maxRight = anchorWord.getBoundingClientRect().right;

  paragraph.querySelectorAll<HTMLElement>(".stick-man__word").forEach((word) => {
    const rect = word.getBoundingClientRect();
    if (Math.abs(rect.top - lineTop) < 3) {
      maxRight = Math.max(maxRight, rect.right);
    }
  });

  return paragraph.getBoundingClientRect().right - maxRight;
};

/**
 * Fits the temporary gap to the marked line: uses the full scene gap when the
 * line has room, and tightens it symmetrically when balance still leaves a
 * little less space than the window plus padding needs.
 */
export const fitSceneGap = (
  paragraph: HTMLElement,
  splitWordIndex: number,
  scene: StickManRigSceneId,
) => {
  const metrics = getStickManRigMetrics(scene);
  const spacePx = STICK_MAN_RIG_CONFIG.fontSizePx * STICK_MAN_RIG_CONFIG.spaceEm;
  const slack = getMarkedLineSlack(paragraph, splitWordIndex);
  // Below this the window would cover the neighbouring words.
  const minGap = metrics.windowWidth - spacePx + 0.5;
  const gapPx = Math.max(minGap, Math.min(metrics.gapPx, slack - 0.5));
  return {
    gapPx,
    windowLeftPx: (spacePx + gapPx - metrics.windowWidth) / 2,
  };
};
