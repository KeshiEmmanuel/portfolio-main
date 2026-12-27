import type { CSSProperties } from "react";

const FONT_SIZE_PX = 16;
/** Space advance in Onest at 16px; the rig window sits in the gap. */
const SPACE_EM = 0.27;
/** Standing figure height in CSS px (legacy 1.2 × font size). */
const STANDING_HEIGHT_PX = FONT_SIZE_PX * 1.2;
/** Baseline (143) minus the standing head top (26), in rig units. */
const STANDING_GEOMETRY_UNITS = 117;
/** Shared viewBox band: 129 units tall, ending 5 units below the baseline. */
const WINDOW = { y: 19, height: 129, baseline: 143 } as const;
const RIG_SCALE = STANDING_HEIGHT_PX / STANDING_GEOMETRY_UNITS;
/** Room for strokes and every pose below the window bottom. */
const HIDDEN_UNITS = 130;

const SCENES = {
  watching: { x: 26, width: 84 },
  ranking: { x: 26, width: 166 },
  building: { x: -44, width: 192 },
  results: { x: 22, width: 200 },
} as const;

export type StickManRigSceneId = keyof typeof SCENES;

export const STICK_MAN_RIG_CONFIG = {
  fontSizePx: FONT_SIZE_PX,
  spaceEm: SPACE_EM,
  baselineUnits: WINDOW.baseline,
  windowY: WINDOW.y,
  windowHeightUnits: WINDOW.height,
  scale: RIG_SCALE,
  strokeWidthPx: 1.25,
  gapPaddingPx: 2,
  hiddenUnits: HIDDEN_UNITS,
  scenes: SCENES,
  timings: {
    gapOpen: 0.3,
    rise: 0.4,
    sink: 0.3,
    gapClose: 0.3,
    watchingScene: 4.45,
    rankingScene: 2.9,
    buildingScene: 3.5,
    resultsScene: 4.2,
  },
} as const;

export const getStickManRigMetrics = (scene: StickManRigSceneId) => {
  const rig = STICK_MAN_RIG_CONFIG;
  const { x, width } = rig.scenes[scene];
  const windowWidth = width * rig.scale;
  const windowHeight = rig.windowHeightUnits * rig.scale;
  const spacePx = rig.fontSizePx * rig.spaceEm;
  return {
    windowWidth,
    windowHeight,
    gapPx: windowWidth + rig.gapPaddingPx * 2,
    windowLeftPx: rig.gapPaddingPx + spacePx / 2,
    windowBottomOffsetPx:
      (rig.windowY + rig.windowHeightUnits - rig.baselineUnits) * rig.scale,
    viewBox: `${x} ${rig.windowY} ${width} ${rig.windowHeightUnits}`,
  };
};

export const getRigSceneStyle = (scene: StickManRigSceneId): CSSProperties => {
  const metrics = getStickManRigMetrics(scene);
  return {
    "--stick-man-window-left": `${metrics.windowLeftPx}px`,
    "--stick-man-window-width": `${metrics.windowWidth}px`,
    "--stick-man-window-height": `${metrics.windowHeight}px`,
    "--stick-man-window-bottom": `-${metrics.windowBottomOffsetPx}px`,
  } as CSSProperties;
};
