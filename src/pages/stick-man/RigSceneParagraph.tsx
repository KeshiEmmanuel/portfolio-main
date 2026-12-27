import {
  Fragment,
  useCallback,
  useLayoutEffect,
  useRef,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";
import { getMarkedLineSlack } from "./rigParagraphLayout";
import {
  getRigSceneStyle,
  getStickManRigMetrics,
  type StickManRigSceneId,
} from "./stickManConfig";

type RigSceneParagraphProps = {
  text: string;
  /** Index of the word the gap opens after. */
  splitWordIndex: number;
  scene: StickManRigSceneId;
  paragraphRef: RefObject<HTMLParagraphElement | null>;
  scopeRef: Ref<HTMLSpanElement>;
  reducedMotion: boolean;
  /** Parks the figure/props at rest before the scene starts. */
  onLayout?: () => void;
  children: ReactNode;
};

export const RigSceneParagraph = ({
  text,
  splitWordIndex,
  scene,
  paragraphRef,
  scopeRef,
  reducedMotion,
  onLayout,
  children,
}: RigSceneParagraphProps) => {
  const words = text.split(" ");
  const metrics = getStickManRigMetrics(scene);
  const onLayoutRef = useRef(onLayout);
  onLayoutRef.current = onLayout;

  const adjustWrapping = useCallback(() => {
    const paragraph = paragraphRef.current;
    if (!paragraph) return;

    paragraph.removeAttribute("data-wrap");
    if (getMarkedLineSlack(paragraph, splitWordIndex) < metrics.gapPx + 1) {
      paragraph.setAttribute("data-wrap", "balance");
    }
  }, [metrics.gapPx, paragraphRef, splitWordIndex]);

  useLayoutEffect(() => {
    if (reducedMotion) return;

    const paragraph = paragraphRef.current;
    if (!paragraph) return;

    let cancelled = false;
    const run = () => {
      if (!cancelled) adjustWrapping();
    };

    onLayoutRef.current?.();
    run();

    const observer = new ResizeObserver(run);
    observer.observe(paragraph);

    if (document.fonts) {
      document.fonts.ready.then(run);
      document.fonts.addEventListener?.("loadingdone", run);
    }

    return () => {
      cancelled = true;
      observer.disconnect();
      document.fonts?.removeEventListener?.("loadingdone", run);
    };
  }, [adjustWrapping, paragraphRef, reducedMotion]);

  if (reducedMotion) {
    return (
      <p ref={paragraphRef} className="automate-freight-page__step">
        {text}
      </p>
    );
  }

  return (
    <p
      ref={paragraphRef}
      className="automate-freight-page__step"
      style={getRigSceneStyle(scene)}
    >
      <span ref={scopeRef} className="stick-man__scene">
        {words.map((word, index) => (
          <Fragment key={`${word}-${index}`}>
            <span className="stick-man__word" data-word-index={index}>
              {word}
            </span>
            {index < words.length - 1 &&
              (index === splitWordIndex ? (
                <>
                  <span className="stick-man__anchor" aria-hidden="true">
                    <span className="stick-man__rig-window">{children}</span>
                  </span>{" "}
                </>
              ) : (
                " "
              ))}
          </Fragment>
        ))}
      </span>
    </p>
  );
};
