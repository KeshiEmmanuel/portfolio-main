import { useCallback, useMemo, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { RigSceneParagraph } from "./RigSceneParagraph";
import { fitSceneGap, getLineWords } from "./rigParagraphLayout";
import { StickManRig } from "./StickManRig";
import { STICK_MAN_RIG_CONFIG, getStickManRigMetrics } from "./stickManConfig";
import { applyRigTransforms, createRigElementRefs } from "./stickManRigModel";
import { runNumericScene, sampleStageState } from "./rigTimeline";
import { RESULTS_TIMELINE, sampleResultsPose, sampleResultsProps } from "./resultsTimeline";
import {
  useStickManScene,
  type StickManControls,
} from "./useStickManScene";
import "./stick-man.css";

const TEXT =
  "I measure what it catches and how much time it saves, and then we decide whether to take on the next job.";
const SPLIT_WORD_INDEX = 1; // after "measure"
const SCENE = "results" as const;
const RIG = STICK_MAN_RIG_CONFIG;
const METRICS = getStickManRigMetrics(SCENE);
const COLLAPSED_BAR = "translate(0 142) scale(1 0) translate(0 -142)";

const fmt = (value: number) => Math.round(value * 1000) / 1000;

const netTransform = (x: number, y: number, angle: number) =>
  `translate(${fmt(x)} ${fmt(y)}) rotate(${fmt(angle)})`;

export const ResultsStep = () => {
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

    applyRigTransforms(rigRefs, sampleResultsPose(0), RIG.hiddenUnits);

    const props = sampleResultsProps(0);
    paragraph
      .querySelectorAll<SVGRectElement>(".stick-man__bar")
      .forEach((bar) => {
        bar.setAttribute("transform", COLLAPSED_BAR);
        bar.setAttribute("opacity", "0");
      });
    paragraph
      .querySelectorAll<SVGCircleElement>(".stick-man__dot")
      .forEach((dot) => {
        dot.setAttribute("opacity", "0");
      });
    const net = paragraph.querySelector<SVGGElement>(".stick-man__net");
    net?.setAttribute(
      "transform",
      netTransform(props.net.x, props.net.y, props.net.angle),
    );
    net?.setAttribute("opacity", `${props.net.opacity}`);
  }, [rigRefs]);

  const createSequence = useCallback((): StickManControls => {
    const paragraph = paragraphRef.current;
    const gapWords = paragraph ? getLineWords(paragraph, SPLIT_WORD_INDEX) : [];
    const bars = paragraph
      ? Array.from(
          paragraph.querySelectorAll<SVGRectElement>(".stick-man__bar"),
        )
      : [];
    const dots = paragraph
      ? Array.from(
          paragraph.querySelectorAll<SVGCircleElement>(".stick-man__dot"),
        )
      : [];
    const net = paragraph?.querySelector<SVGGElement>(".stick-man__net");
    const windowEl = paragraph?.querySelector<HTMLElement>(
      ".stick-man__rig-window",
    );
    const fit = paragraph
      ? fitSceneGap(paragraph, SPLIT_WORD_INDEX, SCENE)
      : { gapPx: METRICS.gapPx, windowLeftPx: METRICS.windowLeftPx };

    const renderAt = (elapsed: number) => {
      const frame = sampleStageState(
        elapsed,
        RESULTS_TIMELINE,
        fit.gapPx,
        RIG.hiddenUnits,
      );

      applyRigTransforms(
        rigRefs,
        sampleResultsPose(frame.sceneTime),
        frame.stageUnits,
      );

      const props = sampleResultsProps(frame.sceneTime);
      bars.forEach((bar, index) => {
        const scaleY = props.bars[index] ?? 0;
        bar.setAttribute("opacity", scaleY <= 0 ? "0" : "1");
        bar.setAttribute(
          "transform",
          `translate(0 142) scale(1 ${scaleY}) translate(0 -142)`,
        );
      });
      net?.setAttribute(
        "transform",
        netTransform(props.net.x, props.net.y, props.net.angle),
      );
      net?.setAttribute("opacity", `${props.net.opacity}`);
      dots.forEach((dot, index) => {
        const state = props.dots[index];
        if (!state) return;
        dot.setAttribute("cx", `${fmt(state.x)}`);
        dot.setAttribute("cy", `${fmt(state.y)}`);
        dot.setAttribute("opacity", `${state.opacity}`);
      });

      if (windowEl) windowEl.style.left = `${fit.windowLeftPx}px`;
      const transform = `translateX(${frame.gapShift}px)`;
      for (const word of gapWords) {
        word.style.transform = transform;
      }
    };

    return runNumericScene(RESULTS_TIMELINE.end, renderAt);
  }, [rigRefs]);

  const createIdle = useCallback(() => null, []);

  const { scope } = useStickManScene<HTMLSpanElement>(paragraphRef, {
    id: "results",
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
        <g className="stick-man__bars">
          <rect
            className="stick-man__bar"
            x="130"
            y="116"
            width="14"
            height="26"
            opacity="0"
            transform={COLLAPSED_BAR}
          />
          <rect
            className="stick-man__bar"
            x="152"
            y="96"
            width="14"
            height="46"
            opacity="0"
            transform={COLLAPSED_BAR}
          />
          <rect
            className="stick-man__bar"
            x="174"
            y="72"
            width="14"
            height="70"
            opacity="0"
            transform={COLLAPSED_BAR}
          />
        </g>
        <g className="stick-man__net" opacity="0">
          <path d="M-4 6 L16 -22" />
          <ellipse cx="26" cy="-30" rx="17" ry="8" />
          <path d="M9 -29 Q12 0 26 0 Q40 0 43 -29" />
        </g>
        <g className="stick-man__dots">
          <circle
            className="stick-man__dot"
            cx="0"
            cy="8"
            r="4"
            fill="currentColor"
            stroke="none"
            opacity="0"
          />
          <circle
            className="stick-man__dot"
            cx="0"
            cy="8"
            r="4"
            fill="currentColor"
            stroke="none"
            opacity="0"
          />
          <circle
            className="stick-man__dot"
            cx="0"
            cy="8"
            r="4"
            fill="currentColor"
            stroke="none"
            opacity="0"
          />
        </g>
      </StickManRig>
    </RigSceneParagraph>
  );
};
