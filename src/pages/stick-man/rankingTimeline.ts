import type { BodyKey, ArmKey, ScalarKey } from "./rigTimeline";
import { makeSceneTimeline, sampleRigKeys } from "./rigTimeline";
import { STICK_MAN_RIG_CONFIG } from "./stickManConfig";

type BodyPose = BodyKey["pose"];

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

const WRITE_1: [number, number, number, number] = [35, 6, -77, -129];
const WRITE_2: [number, number, number, number] = [35, 6, -57.3, -110.6];
const THINK_ARMS: [number, number, number, number] = [35, 6, -57.5, -217];

const BODY_KEYS: BodyKey[] = [
  { t: 0, pose: STAND },
  { t: 0.3, pose: STAND },
  { t: 0.52, pose: { ...STAND, torso: 1.6 } },
  { t: 0.74, pose: STAND },
  { t: 0.96, pose: { ...STAND, torso: 1.6 } },
  { t: 1.18, pose: STAND },
  { t: 1.4, pose: { ...STAND, torso: 1.6 } },
  { t: 1.62, pose: STAND },
  // Anticipation before raising the hand to the chin.
  { t: 1.78, pose: { ...STAND, torso: -2.2, hipX: 49.6 } },
  { t: 2.06, pose: { ...STAND, torso: 0.5 } },
  { t: 2.18, pose: STAND },
  { t: 2.9, pose: STAND },
];

const HEAD_KEYS: ScalarKey[] = [
  { t: 0, value: 0 },
  { t: 1.86, value: 0 },
  { t: 2.12, value: 16.5 },
  { t: 2.22, value: 14 },
  { t: 2.5, value: 12.4 },
  { t: 2.68, value: 14.5 },
  { t: 2.82, value: 14 },
  { t: 2.9, value: 14 },
];

const ARM_KEYS: ArmKey[] = [
  { t: 0, value: WRITE_1 },
  { t: 0.3, value: WRITE_1 },
  { t: 0.52, value: WRITE_2 },
  { t: 0.74, value: WRITE_1 },
  { t: 0.96, value: WRITE_2 },
  { t: 1.18, value: WRITE_1 },
  { t: 1.4, value: WRITE_2 },
  { t: 1.62, value: WRITE_1 },
  { t: 1.78, value: [35, 6, -80, -131] },
  { t: 2.1, value: THINK_ARMS },
  { t: 2.24, value: THINK_ARMS },
  { t: 2.9, value: THINK_ARMS },
];

export const RANKING_SCENE_DURATION =
  STICK_MAN_RIG_CONFIG.timings.rankingScene;

export const RANKING_TIMELINE = makeSceneTimeline(RANKING_SCENE_DURATION);

export const sampleRankingPose = (sceneTime: number) =>
  sampleRigKeys(BODY_KEYS, HEAD_KEYS, ARM_KEYS, sceneTime);
