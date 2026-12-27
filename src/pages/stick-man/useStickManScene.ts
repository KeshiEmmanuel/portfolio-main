import {
  useCallback,
  useEffect,
  useRef,
  type RefObject,
} from "react";
import { useAnimate } from "motion/react";
import {
  useStickManPlayback,
  type StickManSceneId,
} from "./stickManPlayback";

export type StickManControls = {
  pause: () => void;
  play: () => void;
  stop: () => void;
  finished: Promise<unknown>;
};

export type StickManAnimate = ReturnType<
  typeof useAnimate<HTMLElement>
>[1];

type ScenePhase = "none" | "sequence" | "idle";

type StickManSceneOptions = {
  id: StickManSceneId;
  reducedMotion: boolean;
  /** Optional element whose visibility starts the scene (defaults to paragraph). */
  triggerRef?: RefObject<HTMLElement | null>;
  reset: (root: HTMLElement) => void;
  createSequence: (animate: StickManAnimate) => StickManControls;
  createIdle: (animate: StickManAnimate) => StickManControls | null;
};

/**
 * Wires one scene into the shared playback coordinator:
 * - registers its timeline
 * - starts once its paragraph is at least 50% visible
 * - waits its turn in reading order
 * - pauses off-screen and resumes when seen again
 */
export const useStickManScene = <T extends HTMLElement>(
  paragraphRef: RefObject<HTMLElement | null>,
  options: StickManSceneOptions,
) => {
  const playback = useStickManPlayback();
  const [scope, animate] = useAnimate<T>();
  const definitionRef = useRef(options);

  useEffect(() => {
    definitionRef.current = options;
  });

  const controlsRef = useRef<StickManControls | null>(null);
  const phaseRef = useRef<ScenePhase>("none");
  const visibleRef = useRef(false);
  const runIdRef = useRef(0);

  const stopCurrent = useCallback(() => {
    runIdRef.current += 1;
    controlsRef.current?.stop();
    controlsRef.current = null;
    phaseRef.current = "none";
  }, []);

  const begin = useCallback(() => {
    const root = scope.current;
    if (!root) return;

    const { id, reset, createSequence, createIdle } = definitionRef.current;
    const runId = ++runIdRef.current;

    controlsRef.current?.stop();
    reset(root);

    const sequence = createSequence(animate);
    controlsRef.current = sequence;
    phaseRef.current = "sequence";
    if (!visibleRef.current) sequence.pause();

    sequence.finished.then(
      () => {
        if (runIdRef.current !== runId) return;

        const idle = createIdle(animate);
        controlsRef.current = idle;
        phaseRef.current = idle ? "idle" : "none";
        if (idle && !visibleRef.current) idle.pause();

        playback.complete(id);
      },
      () => undefined,
    );
  }, [animate, playback, scope]);

  const pause = useCallback(() => {
    controlsRef.current?.pause();
  }, []);

  const resume = useCallback(() => {
    controlsRef.current?.play();
  }, []);

  const { id, reducedMotion, triggerRef } = options;

  useEffect(() => {
    if (reducedMotion) return;
    return playback.register(id, { begin, pause, resume });
  }, [begin, id, pause, playback, reducedMotion, resume]);

  useEffect(() => {
    if (reducedMotion) return;

    const paragraph = paragraphRef.current;
    const trigger = triggerRef?.current ?? paragraph;
    if (!paragraph || !trigger) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;

        const isVisible =
          entry.isIntersecting && entry.intersectionRatio >= 0.5;
        const wasVisible = visibleRef.current;
        visibleRef.current = isVisible;

        if (phaseRef.current === "idle" && wasVisible !== isVisible) {
          if (isVisible) controlsRef.current?.play();
          else controlsRef.current?.pause();
        }

        playback.setVisible(definitionRef.current.id, isVisible);
      },
      { threshold: [0, 0.5] },
    );

    observer.observe(trigger);

    return () => {
      observer.disconnect();
      visibleRef.current = false;
      stopCurrent();
    };
  }, [triggerRef, paragraphRef, playback, reducedMotion, stopCurrent]);

  return { scope };
};
