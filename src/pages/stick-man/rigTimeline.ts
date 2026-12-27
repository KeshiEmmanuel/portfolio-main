import { animate } from "motion/react";
import { STICK_MAN_RIG_CONFIG } from "./stickManConfig";
import type { RigValues } from "./stickManRigModel";
import type { StickManControls } from "./useStickManScene";

export type BodyPose = Pick<
  RigValues,
  | "hipX"
  | "hipY"
  | "torso"
  | "ankleLX"
  | "ankleLY"
  | "ankleRX"
  | "ankleRY"
  | "footL"
  | "footR"
>;
export type BodyKey = { t: number; pose: BodyPose };
export type ScalarKey = { t: number; value: number };
export type ArmKey = { t: number; value: [number, number, number, number] };

export const clamp01 = (value: number) =>
  Math.min(1, Math.max(0, value));

export const smoothstep = (value: number) => {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
};

export const smootherstep = (value: number) => {
  const t = clamp01(value);
  return t * t * t * (t * (t * 6 - 15) + 10);
};

export const lerp = (from: number, to: number, k: number) =>
  from + (to - from) * k;

/** Smooth 0→1 progress for a channel that starts at `start` and lasts `span`. */
export const channel = (time: number, start: number, span: number) =>
  smoothstep((time - start) / span);

export const sampleScalarKeys = (keys: ScalarKey[], time: number) => {
  if (time <= keys[0].t) return keys[0].value;
  for (let i = 1; i < keys.length; i++) {
    const next = keys[i];
    if (time <= next.t) {
      const prev = keys[i - 1];
      const span = next.t - prev.t;
      const k = span <= 0 ? 1 : smoothstep((time - prev.t) / span);
      return prev.value + (next.value - prev.value) * k;
    }
  }
  return keys[keys.length - 1].value;
};

export const sampleArmKeys = (keys: ArmKey[], time: number) => {
  if (time <= keys[0].t) return keys[0].value;
  for (let i = 1; i < keys.length; i++) {
    const next = keys[i];
    if (time <= next.t) {
      const prev = keys[i - 1];
      const span = next.t - prev.t;
      const k = span <= 0 ? 1 : smoothstep((time - prev.t) / span);
      return prev.value.map((value, index) =>
        lerp(value, next.value[index], k),
      ) as [number, number, number, number];
    }
  }
  return keys[keys.length - 1].value;
};

export const sampleBodyKeys = (keys: BodyKey[], time: number): BodyPose => {
  if (time <= keys[0].t) return keys[0].pose;
  for (let i = 1; i < keys.length; i++) {
    const next = keys[i];
    if (time <= next.t) {
      const prev = keys[i - 1];
      const span = next.t - prev.t;
      const k = span <= 0 ? 1 : smoothstep((time - prev.t) / span);
      const out = { ...prev.pose };
      for (const field of Object.keys(out) as (keyof BodyPose)[]) {
        out[field] = lerp(prev.pose[field], next.pose[field], k);
      }
      return out;
    }
  }
  return keys[keys.length - 1].pose;
};

export const sampleRigKeys = (
  bodyKeys: BodyKey[],
  headKeys: ScalarKey[],
  armKeys: ArmKey[],
  time: number,
): RigValues => {
  const [armL1, armL2, armR1, armR2] = sampleArmKeys(armKeys, time);
  return {
    ...sampleBodyKeys(bodyKeys, time),
    head: sampleScalarKeys(headKeys, time),
    armL1,
    armL2,
    armR1,
    armR2,
  };
};

export type SceneTimeline = {
  gapOpen: number;
  rise: number;
  sink: number;
  gapClose: number;
  scene: number;
  riseStart: number;
  sceneStart: number;
  sceneEnd: number;
  sinkEnd: number;
  end: number;
};

export const makeSceneTimeline = (sceneDuration: number): SceneTimeline => {
  const { gapOpen, rise, sink, gapClose } = STICK_MAN_RIG_CONFIG.timings;
  const riseStart = gapOpen;
  const sceneStart = riseStart + rise;
  const sceneEnd = sceneStart + sceneDuration;
  const sinkEnd = sceneEnd + sink;
  return {
    gapOpen,
    rise,
    sink,
    gapClose,
    scene: sceneDuration,
    riseStart,
    sceneStart,
    sceneEnd,
    sinkEnd,
    end: sinkEnd + gapClose,
  };
};

/**
 * Shared envelope for every scene: words open → figure rises → scene plays →
 * figure sinks → words close.
 */
export const sampleStageState = (
  elapsed: number,
  timeline: SceneTimeline,
  gapPx: number,
  hiddenUnits: number,
) => {
  const t = Math.min(timeline.end, Math.max(0, elapsed));

  if (t < timeline.gapOpen) {
    return {
      sceneTime: 0,
      stageUnits: hiddenUnits,
      gapShift: gapPx * smoothstep(t / timeline.gapOpen),
    };
  }

  if (t < timeline.sceneStart) {
    const k = smoothstep((t - timeline.riseStart) / timeline.rise);
    return {
      sceneTime: 0,
      stageUnits: hiddenUnits * (1 - k),
      gapShift: gapPx,
    };
  }

  if (t < timeline.sceneEnd) {
    return {
      sceneTime: t - timeline.sceneStart,
      stageUnits: 0,
      gapShift: gapPx,
    };
  }

  if (t < timeline.sinkEnd) {
    const k = smoothstep((t - timeline.sceneEnd) / timeline.sink);
    return {
      sceneTime: timeline.scene,
      stageUnits: hiddenUnits * k,
      gapShift: gapPx,
    };
  }

  const k = smoothstep((t - timeline.sinkEnd) / timeline.gapClose);
  return {
    sceneTime: timeline.scene,
    stageUnits: hiddenUnits,
    gapShift: gapPx * (1 - k),
  };
};

/** Drives a scene's render function with one numeric Motion animation. */
export const runNumericScene = (
  duration: number,
  renderAt: (elapsed: number) => void,
): StickManControls => {
  renderAt(0);

  let resolveFinished: () => void = () => undefined;
  const finished = new Promise<void>((resolve) => {
    resolveFinished = resolve;
  });

  const controls = animate(0, duration, {
    duration,
    ease: "linear",
    onUpdate: (value: number) => renderAt(value),
    onComplete: () => resolveFinished(),
  });

  return {
    pause: () => controls.pause(),
    play: () => controls.play(),
    stop: () => controls.stop(),
    finished,
  };
};
