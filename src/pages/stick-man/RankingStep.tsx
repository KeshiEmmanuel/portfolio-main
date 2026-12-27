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
  RANKING_TIMELINE,
  sampleRankingPose,
} from "./rankingTimeline";
import {
  useStickManScene,
  type StickManControls,
} from "./useStickManScene";
import "./stick-man.css";

const TEXT =
  "We rank the manual jobs by hours lost a week and choose where to start.";
const SPLIT_WORD_INDEX = 1; // after "rank"
const SCENE = "ranking" as const;
const RIG = STICK_MAN_RIG_CONFIG;
const METRICS = getStickManRigMetrics(SCENE);

export const RankingStep = () => {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const paragraphRef = useRef<HTMLParagraphElement>(null);
  const rigRefs = useMemo(createRigElementRefs, []);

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

    applyRigTransforms(rigRefs, sampleRankingPose(0), RIG.hiddenUnits);
  }, [rigRefs]);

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
        RANKING_TIMELINE,
        fit.gapPx,
        RIG.hiddenUnits,
      );

      applyRigTransforms(
        rigRefs,
        sampleRankingPose(frame.sceneTime),
        frame.stageUnits,
      );

      if (windowEl) windowEl.style.left = `${fit.windowLeftPx}px`;
      const transform = `translateX(${frame.gapShift}px)`;
      for (const word of gapWords) {
        word.style.transform = transform;
      }
    };

    return runNumericScene(RANKING_TIMELINE.end, renderAt);
  }, [rigRefs]);

  const createIdle = useCallback(() => null, []);

  const { scope } = useStickManScene<HTMLSpanElement>(paragraphRef, {
    id: "ranking",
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
      <StickManRig refs={rigRefs} viewBox={METRICS.viewBox}>
        <g className="stick-man__prop">
          <rect x="92" y="40" width="96" height="70" rx="3" fill="#fff" />
          <path d="M104 110 L96 142 M176 110 L184 142" />
          <path d="M104 56 H148 M104 72 H166 M104 88 H136" />
        </g>
      </StickManRig>
    </RigSceneParagraph>
  );
};
