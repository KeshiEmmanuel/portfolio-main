import type { BodyKey, ArmKey, ScalarKey } from "./rigTimeline";
import {
  channel,
  lerp,
  makeSceneTimeline,
  sampleRigKeys,
  smootherstep,
} from "./rigTimeline";
import { STICK_MAN_RIG_CONFIG } from "./stickManConfig";
import type { RigValues } from "./stickManRigModel";

type BodyPose = BodyKey["pose"];

const SCENE_DURATION = STICK_MAN_RIG_CONFIG.timings.buildingScene;

/** Typist sitting on the ground, facing the laptop on the right. */
const TYPIST_BODY: BodyPose = {
  hipX: 58,
  hipY: 124,
  torso: 0,
  ankleLX: 44,
  ankleLY: 141,
  ankleRX: 76,
  ankleRY: 141,
  footL: -90,
  footR: -90,
};

const TYPE_1: [number, number, number, number] = [-10.1, -55.3, -42.5, -56.3];
const TYPE_2: [number, number, number, number] = [-13.1, -70.3, -42.3, -40.2];

const TYPE_ARM_KEYS: ArmKey[] = [];
for (let i = 0; i < 10; i++) {
  TYPE_ARM_KEYS.push({ t: i * 0.16, value: i % 2 === 0 ? TYPE_1 : TYPE_2 });
}
// Pause and glance at the companion, then back to typing.
TYPE_ARM_KEYS.push({ t: 1.72, value: TYPE_2 });
TYPE_ARM_KEYS.push({ t: 2.64, value: TYPE_2 });
for (let i = 0; i < 4; i++) {
  TYPE_ARM_KEYS.push({ t: 2.8 + i * 0.18, value: i % 2 === 0 ? TYPE_1 : TYPE_2 });
}
TYPE_ARM_KEYS.push({ t: 3.5, value: TYPE_1 });

const TYPIST_HEAD_KEYS: ScalarKey[] = [
  { t: 0, value: 0 },
  { t: 1.5, value: 0 },
  { t: 1.84, value: -13 },
  { t: 2.3, value: -13 },
  { t: 2.64, value: 0 },
  { t: SCENE_DURATION, value: 0 },
];

const TYPIST_BODY_KEYS: BodyKey[] = [
  { t: 0, pose: TYPIST_BODY },
  { t: 1.5, pose: TYPIST_BODY },
  { t: 1.84, pose: { ...TYPIST_BODY, torso: -3 } },
  { t: 2.3, pose: { ...TYPIST_BODY, torso: -3 } },
  { t: 2.64, pose: TYPIST_BODY },
  { t: SCENE_DURATION, pose: TYPIST_BODY },
];

const HALF_STEP = 0.26;
const STRIDE = 13;
const WALK_SPEED = STRIDE / HALF_STEP;
const WALK_STEPS = 5;
const WALK_DURATION = WALK_STEPS * HALF_STEP;
const WALK_START = 0.25;
const WALK_END = WALK_START + WALK_DURATION;
const GROUND_Y = 142;
const WALK_HIP_Y = 99.5;
const WALK_BOB = 1;
const WALK_LIFT = 7.5;
const STANCE_FOOT = -90;
const COMPANION_START_X = -93;
const COMPANION_END_X = COMPANION_START_X + WALK_SPEED * WALK_DURATION;
const LEAN_ARMS: [number, number, number, number] = [12, -16, -52, -8];

function sampleCompanionWalk(tw: number): RigValues {
  const t = Math.min(Math.max(tw, 0), WALK_DURATION);
  const hipX = COMPANION_START_X + WALK_SPEED * t;
  const hipY =
    WALK_HIP_Y + WALK_BOB * Math.cos((2 * Math.PI * t) / HALF_STEP);
  const stepIndex = Math.min(WALK_STEPS - 1, Math.floor(t / HALF_STEP));
  const u = Math.min(1, t / HALF_STEP - stepIndex);

  let ankleLX: number;
  let ankleLY: number;
  let ankleRX: number;
  let ankleRY: number;
  let footL: number;
  let footR: number;

  if (stepIndex % 2 === 0) {
    // Left foot planted; right foot swings through.
    ankleLX = COMPANION_START_X + STRIDE / 2 + stepIndex * STRIDE;
    ankleLY = GROUND_Y;
    footL = STANCE_FOOT;
    const from = COMPANION_START_X - STRIDE / 2 + stepIndex * STRIDE;
    ankleRX = lerp(from, from + 2 * STRIDE, smootherstep(u));
    ankleRY = GROUND_Y - WALK_LIFT * Math.sin(Math.PI * u) ** 2;
    footR = STANCE_FOOT - 14 * Math.sin(2 * Math.PI * u);
  } else {
    // Right foot planted; left foot swings through.
    ankleRX =
      COMPANION_START_X + 1.5 * STRIDE + (stepIndex - 1) * STRIDE;
    ankleRY = GROUND_Y;
    footR = STANCE_FOOT;
    const from = COMPANION_START_X + STRIDE / 2 + (stepIndex - 1) * STRIDE;
    ankleLX = lerp(from, from + 2 * STRIDE, smootherstep(u));
    ankleLY = GROUND_Y - WALK_LIFT * Math.sin(Math.PI * u) ** 2;
    footL = STANCE_FOOT - 14 * Math.sin(2 * Math.PI * u);
  }

  const swing = Math.cos((2 * Math.PI * t) / HALF_STEP);
  const armL1 = 8 + 24 * swing;
  const armR1 = -8 - 24 * swing;
  return {
    hipX,
    hipY,
    torso: 4 + 1.2 * swing,
    head: 2.5 + 1 * swing,
    armL1,
    armL2: armL1 * 0.62 - 1,
    armR1,
    armR2: armR1 * 0.62 + 1,
    ankleLX,
    ankleLY,
    ankleRX,
    ankleRY,
    footL,
    footR,
  };
}

const WALK_END_POSE = sampleCompanionWalk(WALK_DURATION);
const LEAN_ANKLE_L = COMPANION_END_X - STRIDE / 2;
const LEAN_ANKLE_R = COMPANION_END_X + STRIDE / 2;

export const sampleCompanionPose = (sceneTime: number): RigValues => {
  if (sceneTime <= WALK_START) return sampleCompanionWalk(0);
  if (sceneTime < WALK_END) return sampleCompanionWalk(sceneTime - WALK_START);

  const w = WALK_END_POSE;
  // Body leans in first, then the head, then the hands.
  const bodyK = channel(sceneTime, WALK_END, 0.38);
  const bodySettle = channel(sceneTime, WALK_END + 0.34, 0.18);
  const headK = channel(sceneTime, WALK_END + 0.07, 0.33);
  const headSettle = channel(sceneTime, WALK_END + 0.36, 0.18);
  const armK = channel(sceneTime, WALK_END + 0.13, 0.35);
  const nod = 3 * Math.sin(Math.PI * channel(sceneTime, 2.25, 0.5));

  return {
    hipX: lerp(w.hipX, COMPANION_END_X, bodyK),
    hipY: lerp(lerp(w.hipY, 102.8, bodyK), 102, bodySettle),
    torso: lerp(lerp(w.torso, 35.2, bodyK), 34, bodySettle),
    head: lerp(lerp(w.head, 49, headK), 48, headSettle) + nod,
    armL1: lerp(w.armL1, LEAN_ARMS[0], armK),
    armL2: lerp(w.armL2, LEAN_ARMS[1], armK),
    armR1: lerp(w.armR1, LEAN_ARMS[2], armK),
    armR2: lerp(w.armR2, LEAN_ARMS[3], armK),
    ankleLX: lerp(w.ankleLX, LEAN_ANKLE_L, bodyK),
    ankleLY: GROUND_Y,
    ankleRX: lerp(w.ankleRX, LEAN_ANKLE_R, bodyK),
    ankleRY: GROUND_Y,
    footL: STANCE_FOOT,
    footR: STANCE_FOOT,
  };
};

export const BUILDING_SCENE_DURATION = SCENE_DURATION;

export const BUILDING_TIMELINE = makeSceneTimeline(SCENE_DURATION);

export const sampleTypistPose = (sceneTime: number) =>
  sampleRigKeys(
    TYPIST_BODY_KEYS,
    TYPIST_HEAD_KEYS,
    TYPE_ARM_KEYS,
    sceneTime,
  );
