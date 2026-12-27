import { useCallback, useMemo, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { RigSceneParagraph } from "./RigSceneParagraph";
import { fitSceneGap, getLineWords } from "./rigParagraphLayout";
import { StickManRig } from "./StickManRig";
import { STICK_MAN_RIG_CONFIG, getStickManRigMetrics } from "./stickManConfig";
import { applyRigTransforms, createRigElementRefs } from "./stickManRigModel";
import {
  runNumericScene,
  sampleStageState,
} from "./rigTimeline";
import {
  BUILDING_TIMELINE,
  sampleCompanionPose,
  sampleTypistPose,
} from "./buildingTimeline";
import {
  useStickManScene,
  type StickManControls,
} from "./useStickManScene";
import "./stick-man.css";

const TEXT =
  "I build it around your tools. I use the documents, inbox and systems you already have, and a person approves each result.";
const SPLIT_WORD_INDEX = 1; // after "build"
const SCENE = "building" as const;
const RIG = STICK_MAN_RIG_CONFIG;
const METRICS = getStickManRigMetrics(SCENE);

export const BuildingStep = () => {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const paragraphRef = useRef<HTMLParagraphElement>(null);
  const typistRefs = useMemo(createRigElementRefs, []);
  const companionRefs = useMemo(createRigElementRefs, []);

  const reset = useCallback(() => {
    const paragraph = paragraphRef.current;
    if (!paragraph) return;

    paragraph
      .querySelectorAll<HTMLElement>(".stick-man__word")
      .forEach((word) => {
        word.style.transform = "translateX(0px)";
      });
    const windowEl = paragraph.querySelector<HTMLElement>(
      ".stick-man__rig-window",
    );
    if (windowEl) windowEl.style.left = "";

    applyRigTransforms(typistRefs, sampleTypistPose(0), RIG.hiddenUnits);
    applyRigTransforms(
      companionRefs,
      sampleCompanionPose(0),
      RIG.hiddenUnits,
    );
  }, [companionRefs, typistRefs]);

  const createSequence = useCallback((): StickManControls => {
    const paragraph = paragraphRef.current;
    const gapWords = paragraph ? getLineWords(paragraph, SPLIT_WORD_INDEX) : [];
    const windowEl = paragraph?.querySelector<HTMLElement>(
      ".stick-man__rig-window",
    );
    const fit = paragraph
      ? fitSceneGap(paragraph, SPLIT_WORD_INDEX, SCENE)
      : { gapPx: METRICS.gapPx, windowLeftPx: METRICS.windowLeftPx };

    const renderAt = (elapsed: number) => {
      const frame = sampleStageState(
        elapsed,
        BUILDING_TIMELINE,
        fit.gapPx,
        RIG.hiddenUnits,
      );

      applyRigTransforms(
        typistRefs,
        sampleTypistPose(frame.sceneTime),
        frame.stageUnits,
      );
      applyRigTransforms(
        companionRefs,
        sampleCompanionPose(frame.sceneTime),
        frame.stageUnits,
      );

      if (windowEl) windowEl.style.left = `${fit.windowLeftPx}px`;
      const transform = `translateX(${frame.gapShift}px)`;
      for (const word of gapWords) {
        word.style.transform = transform;
      }
    };

    return runNumericScene(BUILDING_TIMELINE.end, renderAt);
  }, [companionRefs, typistRefs]);

  const createIdle = useCallback(() => null, []);

  const { scope } = useStickManScene<HTMLSpanElement>(paragraphRef, {
    id: "building",
    reducedMotion: prefersReducedMotion,
    reset,
    createSequence,
    createIdle,
  });

  return (
    <RigSceneParagraph
      text={TEXT}
      splitWordIndex={SPLIT_WORD_INDEX}
      scene={SCENE}
      paragraphRef={paragraphRef}
      scopeRef={scope}
      reducedMotion={prefersReducedMotion}
      onLayout={reset}
    >
      <StickManRig refs={typistRefs} viewBox={METRICS.viewBox}>
        <path
          className="stick-man__prop"
          d="M74 140 H128 L142 104 H94 L82 140"
        />
      </StickManRig>
      <StickManRig refs={companionRefs} viewBox={METRICS.viewBox} />
    </RigSceneParagraph>
  );
};
