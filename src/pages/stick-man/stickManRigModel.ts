import type { RefObject } from "react";

/**
 * One articulated stick figure. Bone lengths are fixed; every pose is a set of
 * joint angles and hip/ankle targets, so limbs can never stretch or shrink.
 */
export const RIG_SKELETON = {
  torso: 42,
  headOffset: 16,
  headRadius: 16,
  shoulderAboveHip: 32,
  upperArm: 23,
  forearm: 20.5,
  thigh: 20,
  shin: 24,
  foot: 8,
} as const;

export type RigValues = {
  hipX: number;
  hipY: number;
  /** Torso angle in degrees; 0 is upright, positive leans right. */
  torso: number;
  /** Head angle in viewBox degrees, independent of the torso. */
  head: number;
  armL1: number;
  armL2: number;
  armR1: number;
  armR2: number;
  ankleLX: number;
  ankleLY: number;
  ankleRX: number;
  ankleRY: number;
  footL: number;
  footR: number;
};

export type RigElementRefs = {
  stage: RefObject<SVGGElement | null>;
  root: RefObject<SVGGElement | null>;
  torso: RefObject<SVGGElement | null>;
  head: RefObject<SVGGElement | null>;
  armL: RefObject<SVGGElement | null>;
  armR: RefObject<SVGGElement | null>;
  foreL: RefObject<SVGGElement | null>;
  foreR: RefObject<SVGGElement | null>;
  legL: RefObject<SVGGElement | null>;
  legR: RefObject<SVGGElement | null>;
  shinL: RefObject<SVGGElement | null>;
  shinR: RefObject<SVGGElement | null>;
  footL: RefObject<SVGGElement | null>;
  footR: RefObject<SVGGElement | null>;
};

export const createRigElementRefs = (): RigElementRefs => ({
  stage: { current: null },
  root: { current: null },
  torso: { current: null },
  head: { current: null },
  armL: { current: null },
  armR: { current: null },
  foreL: { current: null },
  foreR: { current: null },
  legL: { current: null },
  legR: { current: null },
  shinL: { current: null },
  shinR: { current: null },
  footL: { current: null },
  footR: { current: null },
});

const RAD = Math.PI / 180;

/** World-space grip point of the figure's right hand. */
export const getRigHandPoint = (pose: RigValues) => {
  const { upperArm, forearm, shoulderAboveHip } = RIG_SKELETON;
  const torso = pose.torso * RAD;
  const shoulderX = pose.hipX + shoulderAboveHip * Math.sin(torso);
  const shoulderY = pose.hipY - shoulderAboveHip * Math.cos(torso);
  const arm = pose.armR1 * RAD;
  const elbowX = shoulderX - upperArm * Math.sin(arm);
  const elbowY = shoulderY + upperArm * Math.cos(arm);
  const fore = pose.armR2 * RAD;
  return {
    x: elbowX - forearm * Math.sin(fore),
    y: elbowY + forearm * Math.cos(fore),
  };
};

const fmt = (value: number) => {
  const rounded = Math.round(value * 1000) / 1000;
  return Object.is(rounded, -0) ? "0" : String(rounded);
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/**
 * Two-bone leg IK with fixed thigh/shin lengths. `bend` is +1 for the left leg
 * (knee bends to the left) and -1 for the right leg.
 */
const solveLeg = (
  hipX: number,
  hipY: number,
  ankleX: number,
  ankleY: number,
  bend: 1 | -1,
) => {
  const { thigh, shin } = RIG_SKELETON;
  const dx = ankleX - hipX;
  const dy = ankleY - hipY;
  const distance = Math.hypot(dx, dy);
  const ux = distance > 1e-4 ? dx / distance : 0;
  const uy = distance > 1e-4 ? dy / distance : 1;
  const reach = clamp(
    distance,
    Math.abs(shin - thigh) + 0.001,
    thigh + shin - 0.001,
  );
  const tx = hipX + ux * reach;
  const ty = hipY + uy * reach;

  // SVG rotate() turns a downward vector towards the left for +angle.
  const targetAngle = Math.atan2(-(tx - hipX), ty - hipY);
  const cosA = clamp(
    (thigh * thigh + reach * reach - shin * shin) / (2 * thigh * reach),
    -1,
    1,
  );
  const thighAngle = targetAngle + bend * Math.acos(cosA);
  const kneeX = hipX - thigh * Math.sin(thighAngle);
  const kneeY = hipY + thigh * Math.cos(thighAngle);
  const shinAngle = Math.atan2(-(tx - kneeX), ty - kneeY);

  return {
    thigh: thighAngle / RAD,
    shin: shinAngle / RAD,
  };
};

/** Write one frame's joint transforms straight to the SVG groups. */
export const applyRigTransforms = (
  refs: RigElementRefs,
  values: RigValues,
  stageUnits: number,
) => {
  const {
    stage,
    root,
    torso,
    head,
    armL,
    armR,
    foreL,
    foreR,
    legL,
    legR,
    shinL,
    shinR,
    footL,
    footR,
  } = refs;
  if (!stage.current || !root.current || !torso.current) return;

  const leftLeg = solveLeg(
    values.hipX,
    values.hipY,
    values.ankleLX,
    values.ankleLY,
    1,
  );
  const rightLeg = solveLeg(
    values.hipX,
    values.hipY,
    values.ankleRX,
    values.ankleRY,
    -1,
  );

  const set = (element: SVGGElement | null, transform: string) => {
    if (element) element.setAttribute("transform", transform);
  };

  set(stage.current, `translate(0 ${fmt(stageUnits)})`);
  set(root.current, `translate(${fmt(values.hipX)} ${fmt(values.hipY)})`);

  // Legs hang from the hip root.
  set(legL.current, `rotate(${fmt(leftLeg.thigh)})`);
  set(
    shinL.current,
    `translate(0 ${RIG_SKELETON.thigh}) rotate(${fmt(leftLeg.shin - leftLeg.thigh)})`,
  );
  set(
    footL.current,
    `translate(0 ${RIG_SKELETON.shin}) rotate(${fmt(values.footL - leftLeg.shin)})`,
  );

  set(legR.current, `rotate(${fmt(rightLeg.thigh)})`);
  set(
    shinR.current,
    `translate(0 ${RIG_SKELETON.thigh}) rotate(${fmt(rightLeg.shin - rightLeg.thigh)})`,
  );
  set(
    footR.current,
    `translate(0 ${RIG_SKELETON.shin}) rotate(${fmt(values.footR - rightLeg.shin)})`,
  );

  // Torso, head and arms share the torso group.
  set(torso.current, `rotate(${fmt(values.torso)})`);
  set(
    head.current,
    `translate(0 ${-RIG_SKELETON.torso}) rotate(${fmt(values.head - values.torso)})`,
  );
  set(
    armL.current,
    `translate(0 ${-RIG_SKELETON.shoulderAboveHip}) rotate(${fmt(values.armL1 - values.torso)})`,
  );
  set(
    foreL.current,
    `translate(0 ${RIG_SKELETON.upperArm}) rotate(${fmt(values.armL2 - values.armL1)})`,
  );
  set(
    armR.current,
    `translate(0 ${-RIG_SKELETON.shoulderAboveHip}) rotate(${fmt(values.armR1 - values.torso)})`,
  );
  set(
    foreR.current,
    `translate(0 ${RIG_SKELETON.upperArm}) rotate(${fmt(values.armR2 - values.armR1)})`,
  );
};
