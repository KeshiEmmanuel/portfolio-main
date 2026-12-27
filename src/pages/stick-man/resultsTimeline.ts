import type { ArmKey, BodyKey, ScalarKey } from "./rigTimeline";
import {
  clamp01,
  makeSceneTimeline,
  sampleRigKeys,
  sampleScalarKeys,
  smoothstep,
} from "./rigTimeline";
import { STICK_MAN_RIG_CONFIG } from "./stickManConfig";
import { getRigHandPoint } from "./stickManRigModel";

type BodyPose = BodyKey["pose"];

const SCENE_DURATION = STICK_MAN_RIG_CONFIG.timings.resultsScene;

const STAND: BodyPose = {
  hipX: 50,
  hipY: 100,
  torso: 0,
  ankleLX: 40,
  ankleLY: 142,
  ankleRX: 60,
  ankleRY: 142,
  footL: 83,
  footR: -83,
};

const BODY_KEYS: BodyKey[] = [
  { t: 0, pose: STAND },
  { t: 0.18, pose: { ...STAND, torso: 0.5 } },
  { t: 0.46, pose: { ...STAND, hipX: 50.6, torso: 1.6 } },
  { t: 0.52, pose: { ...STAND, hipX: 50.6, torso: 1.6 } },
  { t: 0.62, pose: { ...STAND, hipX: 50.6, hipY: 100.8, torso: 2.4 } },
  { t: 0.74, pose: { ...STAND, hipX: 50.6, torso: 1.6 } },
  { t: 1.02, pose: { ...STAND, hipX: 51.4, torso: 4 } },
  { t: 1.08, pose: { ...STAND, hipX: 51.4, torso: 4 } },
  { t: 1.2, pose: { ...STAND, hipX: 51.4, hipY: 101.2, torso: 4.8 } },
  { t: 1.32, pose: { ...STAND, hipX: 51.4, torso: 4 } },
  { t: 1.64, pose: { ...STAND, hipX: 49.2, hipY: 101, torso: -2.2 } },
  { t: 1.72, pose: { ...STAND, hipX: 49.2, hipY: 101, torso: -2.2 } },
  { t: 1.82, pose: { ...STAND, hipX: 49.2, hipY: 101.4, torso: -3 } },
  { t: 1.94, pose: { ...STAND, hipX: 49.2, hipY: 101, torso: -2.2 } },
  { t: 2.16, pose: { ...STAND, hipX: 49.2, hipY: 101, torso: -2.2 } },
  { t: 2.56, pose: STAND },
  { t: 2.92, pose: { ...STAND, hipX: 50.5, torso: 3.2 } },
  { t: 3.04, pose: { ...STAND, hipX: 50.5, torso: 3.2 } },
  { t: 3.12, pose: { ...STAND, hipX: 49.8, torso: 1.6 } },
  { t: 3.44, pose: { ...STAND, hipX: 51, torso: 4 } },
  { t: 3.54, pose: { ...STAND, hipX: 51.2, torso: 4.6 } },
  { t: 3.66, pose: { ...STAND, hipX: 51, torso: 4 } },
  { t: SCENE_DURATION, pose: { ...STAND, hipX: 51, torso: 4 } },
];

const CATCH1: [number, number, number, number] = [35, 6, -48, -138.8];
const CATCH2: [number, number, number, number] = [35, 6, -72, -112];
const CATCH3: [number, number, number, number] = [35, 6, -24, -142];

const ARM_KEYS: ArmKey[] = [
  { t: 0, value: [35, 6, -42, -136] },
  { t: 0.18, value: [35, 6, -42, -136] },
  { t: 0.46, value: CATCH1 },
  { t: 0.52, value: CATCH1 },
  { t: 0.62, value: [35, 6, -45, -143] },
  { t: 0.74, value: CATCH1 },
  { t: 1.06, value: CATCH2 },
  { t: 1.12, value: CATCH2 },
  { t: 1.22, value: [35, 6, -70, -116.5] },
  { t: 1.34, value: CATCH2 },
  { t: 1.64, value: CATCH3 },
  { t: 1.72, value: CATCH3 },
  { t: 1.82, value: [35, 6, -26, -146] },
  { t: 1.94, value: CATCH3 },
  { t: 2.16, value: CATCH3 },
  { t: 2.56, value: [35, 6, -38, -6] },
  { t: 3.02, value: [35, 6, -38, -6] },
  { t: 3.12, value: [35, 6, -60, -145] },
  { t: 3.44, value: [35, 6, -94, -98] },
  { t: 3.54, value: [35, 6, -96.5, -100] },
  { t: 3.66, value: [35, 6, -94, -98] },
  { t: SCENE_DURATION, value: [35, 6, -94, -98] },
];

const HEAD_KEYS: ScalarKey[] = [
  { t: 0, value: 0 },
  { t: 0.1, value: 2 },
  { t: 0.3, value: 8 },
  { t: 0.48, value: 11 },
  { t: 0.6, value: 9 },
  { t: 0.8, value: 12 },
  { t: 1.04, value: 15 },
  { t: 1.2, value: 11 },
  { t: 1.38, value: 6 },
  { t: 1.64, value: 6 },
  { t: 1.84, value: 8 },
  { t: 2.16, value: 8 },
  { t: 2.5, value: 4 },
  { t: 2.84, value: 14 },
  { t: 3.02, value: 15 },
  { t: 3.12, value: 12 },
  { t: 3.44, value: 13 },
  { t: 3.66, value: 12 },
  { t: SCENE_DURATION, value: 12 },
];

/** Wrist tilt of the net; 0 matches the reference catch pose. */
const TILT_KEYS: ScalarKey[] = [
  { t: 0, value: -3 },
  { t: 0.18, value: -4 },
  { t: 0.46, value: 0 },
  { t: 0.52, value: 0 },
  { t: 0.62, value: -6 },
  { t: 0.74, value: 0 },
  { t: 0.92, value: 5 },
  { t: 1.12, value: 0 },
  { t: 1.22, value: -5 },
  { t: 1.34, value: 0 },
  { t: 1.5, value: -4 },
  { t: 1.72, value: 0 },
  { t: 1.82, value: -6 },
  { t: 1.94, value: 0 },
  { t: 2.16, value: 0 },
  { t: 2.4, value: -8 },
  { t: 2.56, value: -4 },
  { t: SCENE_DURATION, value: -4 },
];

/** Net coordinates in the reference are drawn around hand point (84, 70). */
const NET_MOUTH_LOCAL = { x: 26, y: -30 } as const;
const DOT_START_Y = 8;
const DOT_FALL = 0.4;
const DOT_START = [0.12, 0.72, 1.32] as const;
const DOT_CATCH = [0.52, 1.12, 1.72] as const;
const NET_FADE_START = 2.34;
const NET_FADE = 0.2;

const BAR_START = [0.56, 1.16, 1.76] as const;
const BAR_GROW = 0.34;

const RAD = Math.PI / 180;

export const RESULTS_SCENE_DURATION = SCENE_DURATION;

export const RESULTS_TIMELINE = makeSceneTimeline(SCENE_DURATION);

export const sampleResultsPose = (sceneTime: number) =>
  sampleRigKeys(BODY_KEYS, HEAD_KEYS, ARM_KEYS, sceneTime);

const sampleNetMouth = (sceneTime: number) => {
  const pose = sampleResultsPose(sceneTime);
  const hand = getRigHandPoint(pose);
  const tilt = sampleScalarKeys(TILT_KEYS, sceneTime) * RAD;
  return {
    x:
      hand.x +
      NET_MOUTH_LOCAL.x * Math.cos(tilt) -
      NET_MOUTH_LOCAL.y * Math.sin(tilt),
    y:
      hand.y +
      NET_MOUTH_LOCAL.x * Math.sin(tilt) +
      NET_MOUTH_LOCAL.y * Math.cos(tilt),
  };
};

const DOT_TARGETS = DOT_CATCH.map((catchTime) => sampleNetMouth(catchTime));

export const sampleResultsProps = (sceneTime: number) => {
  const pose = sampleResultsPose(sceneTime);
  const hand = getRigHandPoint(pose);

  return {
    net: {
      x: hand.x,
      y: hand.y,
      angle: sampleScalarKeys(TILT_KEYS, sceneTime),
      opacity: 1 - smoothstep(clamp01((sceneTime - NET_FADE_START) / NET_FADE)),
    },
    dots: DOT_TARGETS.map((target, index) => {
      const start = DOT_START[index];
      const catchTime = DOT_CATCH[index];
      if (sceneTime < start) {
        return { x: target.x, y: DOT_START_Y, opacity: 0 };
      }
      if (sceneTime <= catchTime) {
        const k = (sceneTime - start) / DOT_FALL;
        return {
          x: target.x,
          y: DOT_START_Y + (target.y - DOT_START_Y) * k * k,
          opacity: 1,
        };
      }
      const drop = (sceneTime - catchTime) / 0.1;
      if (drop < 1) {
        return {
          x: target.x,
          y: target.y + 6 * drop,
          opacity: 1 - drop,
        };
      }
      return { x: target.x, y: target.y, opacity: 0 };
    }),
    bars: BAR_START.map((start) =>
      smoothstep(clamp01((sceneTime - start) / BAR_GROW)),
    ) as [number, number, number],
  };
};
