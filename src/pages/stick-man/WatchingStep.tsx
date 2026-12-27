import { useCallback, useMemo, useRef, type RefObject } from "react";
import { useReducedMotion } from "motion/react";
import { RigSceneParagraph } from "./RigSceneParagraph";
import { fitSceneGap, getLineWords } from "./rigParagraphLayout";
import { StickManRig } from "./StickManRig";
import { STICK_MAN_RIG_CONFIG, getStickManRigMetrics } from "./stickManConfig";
import { applyRigTransforms, createRigElementRefs } from "./stickManRigModel";
import { runNumericScene, sampleStageState } from "./rigTimeline";
import {
  WATCHING_TIMELINE,
  sampleWatchingPose,
  sampleWatchingProps,
} from "./watchingTimeline";
import {
  useStickManScene,
  type StickManControls,
} from "./useStickManScene";
import "./stick-man.css";

const TEXT =
  "I spend time with your team and note what gets retyped, rechecked or chased.";
const SPLIT_WORD_INDEX = 2; // after "time"
const SCENE = "watching" as const;
const RIG = STICK_MAN_RIG_CONFIG;
const METRICS = getStickManRigMetrics(SCENE);

const fmt = (value: number) => Math.round(value * 1000) / 1000;

const chairTransform = (offset: number) => `translate(0 ${fmt(offset)})`;
const magnifierTransform = (x: number, y: number, angle: number) =>
  `translate(${fmt(x)} ${fmt(y)}) rotate(${fmt(angle)})`;

type WatchingStepProps = {
  triggerRef?: RefObject<HTMLElement | null>;
};

export const WatchingStep = ({ triggerRef }: WatchingStepProps) => {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const paragraphRef = useRef<HTMLParagraphElement>(null);
  const rigRefs = useMemo(createRigElementRefs, []);
  const chairRef = useRef<SVGGElement>(null);
  const magnifierRef = useRef<SVGGElement>(null);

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

    applyRigTransforms(rigRefs, sampleWatchingPose(0), RIG.hiddenUnits);

    const initial = sampleWatchingProps(0);
    chairRef.current?.setAttribute(
      "transform",
      chairTransform(initial.chairOffset),
    );
    magnifierRef.current?.setAttribute(
      "transform",
      magnifierTransform(
        initial.magnifierX,
        initial.magnifierY,
        initial.magnifierAngle,
      ),
    );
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
        WATCHING_TIMELINE,
        fit.gapPx,
        RIG.hiddenUnits,
      );

      applyRigTransforms(
        rigRefs,
        sampleWatchingPose(frame.sceneTime),
        frame.stageUnits,
      );

      const props = sampleWatchingProps(frame.sceneTime);
      chairRef.current?.setAttribute(
        "transform",
        chairTransform(props.chairOffset),
      );
      magnifierRef.current?.setAttribute(
        "transform",
        magnifierTransform(
          props.magnifierX,
          props.magnifierY,
          props.magnifierAngle,
        ),
      );

      if (windowEl) windowEl.style.left = `${fit.windowLeftPx}px`;
      const transform = `translateX(${frame.gapShift}px)`;
      for (const word of gapWords) {
        word.style.transform = transform;
      }
    };

    return runNumericScene(WATCHING_TIMELINE.end, renderAt);
  }, [rigRefs]);

  const createIdle = useCallback(() => null, []);

  const { scope } = useStickManScene<HTMLSpanElement>(paragraphRef, {
    id: "watching",
    reducedMotion: prefersReducedMotion,
    triggerRef,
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
      <StickManRig
        refs={rigRefs}
        viewBox={METRICS.viewBox}
        backdrop={
          <g ref={chairRef} className="stick-man__prop">
            <path d="M38 112 V76 H78 V112 M32 112 H84 M36 112 L33 142 M80 112 L83 142" />
          </g>
        }
      >
        <g ref={magnifierRef} className="stick-man__prop">
          <circle cx="0" cy="26" r="11" />
          <path d="M0 15 L0 0" />
        </g>
      </StickManRig>
    </RigSceneParagraph>
  );
};
