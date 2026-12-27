import type { ArmKey, BodyKey, ScalarKey } from "./rigTimeline";
import { makeSceneTimeline, sampleRigKeys, sampleScalarKeys } from "./rigTimeline";
import { STICK_MAN_RIG_CONFIG } from "./stickManConfig";
import { getRigHandPoint } from "./stickManRigModel";

type BodyPose = BodyKey["pose"];

const SCENE_DURATION = STICK_MAN_RIG_CONFIG.timings.watchingScene;

const STAND: BodyPose = {
  hipX: 57,
  hipY: 100,
  torso: 0,
  ankleLX: 47,
  ankleLY: 142,
  ankleRX: 69,
  ankleRY: 142,
  footL: 83,
  footR: -83,
};

const REACH: BodyPose = { ...STAND, torso: 2 };

const LOOK_LEFT_BODY: BodyPose = { ...STAND, hipX: 56, torso: -6 };
const LOOK_RIGHT_BODY: BodyPose = { ...STAND, hipX: 58, torso: 6 };
const ANTIC_BODY: BodyPose = { ...STAND, hipX: 56, torso: -3 };

const LEAN_BODY: BodyPose = {
  ...STAND,
  hipX: 54,
  hipY: 101,
  torso: 22,
};

const LEAN_OVER_BODY: BodyPose = {
  ...LEAN_BODY,
  hipY: 100.4,
  torso: 23.6,
};

const SIT_BODY: BodyPose = {
  hipX: 58,
  hipY: 112,
  torso: 0,
  ankleLX: 47,
  ankleLY: 142,
  ankleRX: 69,
  ankleRY: 142,
  footL: 90,
  footR: -90,
};

const SIT_SETTLE_BODY: BodyPose = {
  ...SIT_BODY,
  hipY: 112.4,
  torso: -1.6,
};

const BODY_KEYS: BodyKey[] = [
  { t: 0, pose: STAND },
  { t: 0.08, pose: STAND },
  { t: 0.32, pose: REACH },
  { t: 0.5, pose: STAND },
  { t: 0.64, pose: STAND },
  { t: 0.96, pose: LOOK_LEFT_BODY },
  { t: 1.1, pose: LOOK_LEFT_BODY },
  { t: 1.42, pose: LOOK_RIGHT_BODY },
  { t: 1.58, pose: LOOK_RIGHT_BODY },
  { t: 1.76, pose: ANTIC_BODY },
  { t: 2.12, pose: LEAN_BODY },
  { t: 2.2, pose: LEAN_OVER_BODY },
  { t: 2.32, pose: LEAN_BODY },
  { t: 2.82, pose: LEAN_BODY },
  { t: 3.26, pose: STAND },
  { t: 3.34, pose: { ...STAND, torso: -1.4 } },
  { t: 3.44, pose: STAND },
  { t: 3.92, pose: STAND },
  { t: 4.14, pose: SIT_BODY },
  { t: 4.22, pose: SIT_SETTLE_BODY },
  { t: 4.34, pose: SIT_BODY },
  { t: SCENE_DURATION, pose: SIT_BODY },
];

const LOW_ARMS: [number, number, number, number] = [34, 5, -20, -10];
const RAISE_ARMS: [number, number, number, number] = [35, 6, -48, -144.5];
const RAISE_OVER_ARMS: [number, number, number, number] = [35, 6, -50, -148];
const LOOK_LEFT_ARMS: [number, number, number, number] = [37, 8, -44, -140];
const LOOK_RIGHT_ARMS: [number, number, number, number] = [32, 3, -54, -148];
const ANTIC_ARMS: [number, number, number, number] = [35, 6, -43, -137];
const LEAN_ARMS: [number, number, number, number] = [25, 15, -40, -128];
const LEAN_OVER_ARMS: [number, number, number, number] = [24, 14, -41, -130];
const PEER_ARMS: [number, number, number, number] = [25, 15, -38.5, -125];
const SIT_ARMS: [number, number, number, number] = [40, -6, -40, 6];

const ARM_KEYS: ArmKey[] = [
  { t: 0, value: LOW_ARMS },
  { t: 0.04, value: LOW_ARMS },
  { t: 0.38, value: RAISE_ARMS },
  { t: 0.48, value: RAISE_OVER_ARMS },
  { t: 0.58, value: RAISE_ARMS },
  { t: 0.64, value: RAISE_ARMS },
  { t: 0.96, value: LOOK_LEFT_ARMS },
  { t: 1.1, value: LOOK_LEFT_ARMS },
  { t: 1.42, value: LOOK_RIGHT_ARMS },
  { t: 1.58, value: LOOK_RIGHT_ARMS },
  { t: 1.76, value: ANTIC_ARMS },
  { t: 2.12, value: LEAN_ARMS },
  { t: 2.2, value: LEAN_OVER_ARMS },
  { t: 2.32, value: LEAN_ARMS },
  { t: 2.5, value: LEAN_ARMS },
  { t: 2.64, value: PEER_ARMS },
  { t: 2.78, value: LEAN_ARMS },
  { t: 2.84, value: LEAN_ARMS },
  { t: 3.3, value: LOW_ARMS },
  { t: 3.92, value: LOW_ARMS },
  { t: 4.14, value: SIT_ARMS },
  { t: SCENE_DURATION, value: SIT_ARMS },
];

const HEAD_KEYS: ScalarKey[] = [
  { t: 0, value: 0 },
  { t: 0.1, value: 0 },
  { t: 0.32, value: -2 },
  { t: 0.5, value: 0 },
  { t: 0.64, value: 0 },
  { t: 0.94, value: -16 },
  { t: 1.1, value: -16 },
  { t: 1.4, value: 17 },
  { t: 1.58, value: 17 },
  { t: 1.76, value: -3 },
  { t: 2.12, value: 18 },
  { t: 2.2, value: 20.5 },
  { t: 2.32, value: 18 },
  { t: 2.56, value: 18 },
  { t: 2.68, value: 21 },
  { t: 2.8, value: 18 },
  { t: 2.84, value: 18 },
  { t: 3.22, value: 0 },
  { t: 3.92, value: 0 },
  { t: 4.14, value: -3 },
  { t: 4.22, value: 1 },
  { t: 4.34, value: 0 },
  { t: SCENE_DURATION, value: 0 },
];

/**
 * Wrist angle for the magnifier, relative to the hand. 0 points the lens down,
 * 90 points it left and ~157 points it up-left (the peering pose). Keeping the
 * wrist on this path lets the glass roll inward instead of swinging past the
 * right edge of the window.
 */
const GLASS_KEYS: ScalarKey[] = [
  { t: 0, value: -60 },
  { t: 0.04, value: -60 },
  { t: 0.38, value: 157.4 },
  { t: 0.48, value: 162 },
  { t: 0.58, value: 157.4 },
  { t: 0.64, value: 157.4 },
  { t: 0.96, value: 161.9 },
  { t: 1.1, value: 161.9 },
  { t: 1.42, value: 153.9 },
  { t: 1.58, value: 153.9 },
  { t: 1.76, value: 164.9 },
  { t: 2.12, value: 173.9 },
  { t: 2.2, value: 171.9 },
  { t: 2.32, value: 173.9 },
  { t: 2.5, value: 173.9 },
  { t: 2.64, value: 176.9 },
  { t: 2.78, value: 173.9 },
  { t: 2.84, value: 173.9 },
  { t: 3.3, value: -60 },
  { t: SCENE_DURATION, value: -60 },
];

const CHAIR_KEYS: ScalarKey[] = [
  { t: 0, value: 78 },
  { t: 3.16, value: 78 },
  { t: 3.58, value: 0 },
  { t: 3.68, value: 1.2 },
  { t: 3.8, value: 0 },
  { t: SCENE_DURATION, value: 0 },
];

export const WATCHING_SCENE_DURATION = SCENE_DURATION;

export const WATCHING_TIMELINE = makeSceneTimeline(SCENE_DURATION);

export const sampleWatchingPose = (sceneTime: number) =>
  sampleRigKeys(BODY_KEYS, HEAD_KEYS, ARM_KEYS, sceneTime);

export const sampleWatchingProps = (sceneTime: number) => {
  const pose = sampleWatchingPose(sceneTime);
  const hand = getRigHandPoint(pose);
  return {
    chairOffset: sampleScalarKeys(CHAIR_KEYS, sceneTime),
    magnifierX: hand.x,
    magnifierY: hand.y,
    magnifierAngle: sampleScalarKeys(GLASS_KEYS, sceneTime),
  };
};
