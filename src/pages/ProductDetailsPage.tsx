import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  animate,
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";
import { Navigate, useParams } from "react-router-dom";
import { products, type Product } from "../data/products";
import { ArloBookingProvider } from "./product-uis/ArloBookingWidgets";
import {
  initialArloBookingData,
  type ArloBookingData,
  type ArloBookingDirection,
  type ArloBookingFlow,
} from "./product-uis/arloBookingData";
import { productScreenSpecs, type ProductScreenSpec } from "./product-uis";
import "./product-details.css";

type ScreenBounds = {
  minX: number;
  minY: number;
  width: number;
  height: number;
};

type MorphAnimation = { stop: () => void };

// Height-morph spring: quick settle, no overshoot.
const MORPH_SPRING = { type: "spring", duration: 0.3, bounce: 0 } as const;

const ScaledScreen = ({
  spec,
  interactive = false,
  fitHeight,
  morphHeight = false,
}: {
  spec: ProductScreenSpec;
  interactive?: boolean;
  /** Shared height used to fit every screen in a product at one consistent scale. */
  fitHeight?: number;
  /** Animate the card height between screens instead of swapping instantly. */
  morphHeight?: boolean;
}) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const artRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [bounds, setBounds] = useState<ScreenBounds>({
    minX: 0,
    minY: 0,
    width: spec.width,
    height: spec.height,
  });
  const reduceMotion = useReducedMotion();
  // Latest raw measurement (state catches up one commit later).
  const measuredRef = useRef<ScreenBounds | null>(null);
  // Rendered box height of the screen currently in place, for morphing from it.
  const prevBoxRef = useRef<{
    key: string;
    boxHeight: number;
    rootHeight: number;
  } | null>(null);
  const morphAnimationsRef = useRef<{
    box?: MorphAnimation;
    root?: MorphAnimation;
    rootEl?: HTMLElement;
    active?: boolean;
  }>({});
  // Live heights captured when a new screen arrives mid-morph.
  const liveMorphRef = useRef<{
    key: string;
    boxHeight: number;
    rootHeight: number;
  } | null>(null);
  const Screen = spec.Component;

  useLayoutEffect(() => {
    const art = artRef.current;
    if (!art) return;

    // A new screen arrived while the previous height morph is still running:
    // capture the live card height so the next morph continues from there.
    const active = morphAnimationsRef.current;
    const rootNow = art.querySelector<HTMLElement>(".product-screen-src > div");
    if (active.active && rootNow) {
      const box = boxRef.current;
      const currentScale =
        rootNow.getBoundingClientRect().width /
          (rootNow.offsetWidth || spec.width) || 1;
      liveMorphRef.current = {
        key: spec.key,
        boxHeight: box?.getBoundingClientRect().height ?? 0,
        rootHeight: rootNow.getBoundingClientRect().height / currentScale,
      };
      active.box?.stop();
      active.root?.stop();
      morphAnimationsRef.current = {};
      // Restore natural height so the new screen can be measured.
      rootNow.style.height = "";
    }

    const measure = () => {
      const root = art.querySelector<HTMLElement>(".product-screen-src > div");
      if (!root) return;

      // While a morph is resizing this exact root, its height is mid-flight,
      // not its natural height. Never record that as a measurement.
      const runningRoot = morphAnimationsRef.current;
      if (runningRoot.rootEl === root && runningRoot.active) {
        return;
      }

      const rootRect = root.getBoundingClientRect();
      const renderedScale = rootRect.width / (root.offsetWidth || spec.width) || 1;
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;

      if (spec.keepRoot) {
        // Real Arlo widgets: the exported root is the card itself, including
        // its border, radius and padding. Its own box (clipped) is the screen.
        minX = 0;
        minY = 0;
        maxX = root.offsetWidth;
        maxY = root.offsetHeight;
      } else {
        // The Paper export wraps each screen in a home-grid crop frame. The real
        // product UI lives in that frame's direct children, so measure those
        // rather than every descendant (overflowing text would skew the box).
        const layers = root.children.length ? [...root.children] : [root];

        for (const element of layers) {
          const rect = element.getBoundingClientRect();
          if (rect.width === 0 && rect.height === 0) continue;

          const x = (rect.left - rootRect.left) / renderedScale;
          const y = (rect.top - rootRect.top) / renderedScale;
          const width = rect.width / renderedScale;
          const height = rect.height / renderedScale;

          minX = Math.min(minX, x);
          minY = Math.min(minY, y);
          maxX = Math.max(maxX, x + width);
          maxY = Math.max(maxY, y + height);
        }
      }

      if (!Number.isFinite(minX)) return;

      const next: ScreenBounds = {
        minX,
        minY,
        width: maxX - minX,
        height: maxY - minY,
      };

      measuredRef.current = next;
      setBounds((current) =>
        Math.abs(current.minX - next.minX) < 0.5 &&
        Math.abs(current.minY - next.minY) < 0.5 &&
        Math.abs(current.width - next.width) < 0.5 &&
        Math.abs(current.height - next.height) < 0.5
          ? current
          : next,
      );
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(art);

    const onFontsDone = () => measure();
    document.fonts?.ready.then(onFontsDone).catch(() => undefined);
    document.fonts?.addEventListener("loadingdone", onFontsDone);

    return () => {
      observer.disconnect();
      document.fonts?.removeEventListener("loadingdone", onFontsDone);
    };
  }, [spec.width, spec.key, spec.keepRoot]);

  useLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const updateScale = () => {
      const widthScale = host.clientWidth / bounds.width;
      const verticalPadding = window.innerWidth <= 767 ? 96 : 128;
      const heightScale =
        Math.max(1, window.innerHeight - verticalPadding) /
        (fitHeight ?? bounds.height);
      setScale(Math.min(1, widthScale, heightScale));
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(host);
    window.addEventListener("resize", updateScale);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateScale);
    };
  }, [bounds.width, bounds.height, fitHeight]);

  // Morph the card frame and its layout box from the previous screen's height
  // to the new one with Motion's spring. The card clips its overflow, so the
  // new screen is revealed (or trimmed) purely by the resizing frame.
  useLayoutEffect(() => {
    if (!morphHeight) return;
    const box = boxRef.current;
    const root = artRef.current?.querySelector<HTMLElement>(
      ".product-screen-src > div",
    );
    if (!box || !root) return;

    // Wait for state to reflect the newly measured screen before animating.
    const measured = measuredRef.current;
    if (
      !measured ||
      Math.abs(measured.width - bounds.width) > 0.5 ||
      Math.abs(measured.height - bounds.height) > 0.5
    ) {
      return;
    }

    const rootHeight = bounds.height;
    const boxHeight = bounds.height * scale;
    const previous = prevBoxRef.current;

    if (!previous || previous.key === spec.key) {
      prevBoxRef.current = { key: spec.key, boxHeight, rootHeight };
      return;
    }

    const active = morphAnimationsRef.current;
    const wasActive = active.active === true;
    const liveBoxHeight = wasActive
      ? box.getBoundingClientRect().height
      : null;
    const liveRootHeight = wasActive
      ? root.getBoundingClientRect().height / (scale || 1)
      : null;
    active.box?.stop();
    active.root?.stop();
    morphAnimationsRef.current = {};

    const live =
      liveMorphRef.current?.key === spec.key ? liveMorphRef.current : null;
    liveMorphRef.current = null;

    const startBoxHeight =
      live?.boxHeight ?? liveBoxHeight ?? previous.boxHeight;
    const startRootHeight =
      live?.rootHeight ?? liveRootHeight ?? previous.rootHeight;
    prevBoxRef.current = { key: spec.key, boxHeight, rootHeight };

    // Reduced motion swaps screens without a height animation.
    if (
      reduceMotion ||
      scale <= 0 ||
      (Math.abs(boxHeight - startBoxHeight) < 0.01 &&
        Math.abs(rootHeight - startRootHeight) < 0.01)
    ) {
      root.style.height = "";
      box.style.height = `${boxHeight}px`;
      return;
    }

    // Start from the live height so interruptions continue without a jump.
    root.style.height = `${startRootHeight}px`;
    box.style.height = `${startBoxHeight}px`;

    const rootAnimation = animate(
      root,
      { height: [`${startRootHeight}px`, `${rootHeight}px`] },
      MORPH_SPRING,
    );
    const boxAnimation = animate(
      box,
      { height: [`${startBoxHeight}px`, `${boxHeight}px`] },
      MORPH_SPRING,
    );
    morphAnimationsRef.current = {
      box: boxAnimation,
      root: rootAnimation,
      rootEl: root,
      active: true,
    };

    let settled = 0;
    const onSettled = () => {
      settled += 1;
      if (settled < 2) return;
      if (morphAnimationsRef.current.root !== rootAnimation) return;
      morphAnimationsRef.current = {};
      root.style.height = "";
      box.style.height = `${boxHeight}px`;
    };
    rootAnimation.then(onSettled, onSettled);
    boxAnimation.then(onSettled, onSettled);
  }, [spec.key, bounds.width, bounds.height, scale, morphHeight, reduceMotion]);

  useEffect(
    () => () => {
      morphAnimationsRef.current.box?.stop();
      morphAnimationsRef.current.root?.stop();
    },
    [],
  );

  return (
    <div
      ref={hostRef}
      className="product-screen-host"
      style={{ maxWidth: `${Math.ceil(bounds.width)}px` }}
      role={interactive ? "group" : "img"}
      aria-label={spec.label}
    >
      <div
        ref={boxRef}
        className="product-screen-box"
        style={{
          width: `${bounds.width * scale}px`,
          height: `${bounds.height * scale}px`,
        }}
      >
        <div
          ref={artRef}
          className="product-screen-art"
          style={{
            width: `${bounds.width}px`,
            height: `${bounds.height}px`,
            transform: `scale(${scale})`,
          }}
        >
          <div
            className={`product-screen-src ${
              spec.keepRoot ? "product-screen-src--widget" : ""
            }`}
            style={{
              transform: `translate(${-bounds.minX}px, ${-bounds.minY}px)`,
            }}
          >
            <Screen />
          </div>
        </div>
      </div>
    </div>
  );
};

const iconStroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

const AnimationIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
    <path {...iconStroke} d="M8.197 2.308l2.014 2.638" />
    <path {...iconStroke} d="M13.467 3.999L2 7.332l-0.6-1.6c-0.2-0.733 0.2-1.467 0.867-1.666l9-2.667c0.733-0.2 1.467 0.2 1.666 0.867z" />
    <path {...iconStroke} d="M2 7.332h12v5.334a1.333 1.333 90 0 1-1.333 1.333H3.333a1.333 1.333 90 0 1-1.333-1.333z" />
    <path {...iconStroke} d="M4.12 3.516l2.067 2.6" />
  </svg>
);

const InteractionIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
    <path {...iconStroke} d="M9.333 2.732L8 3.999" />
    <path {...iconStroke} d="M3.4 5.332l-1.934-0.533" />
    <path {...iconStroke} d="M4 7.999l-1.267 1.333" />
    <path {...iconStroke} d="M4.8 1.466L5.333 3.399" />
    <path {...iconStroke} d="M6.024 6.459a0.332 0.332 0 0 1 0.436-0.435l7.333 3a0.333 0.333 90 0 1-0.049 0.632l-2.9 0.694a0.667 0.667 0 0 0-0.493 0.493l-0.693 2.9a0.333 0.333 90 0 1-0.634 0.049z" />
  </svg>
);

const ProductDetailsView = ({
  product,
  screens,
}: {
  product: Product;
  screens: ProductScreenSpec[];
}) => {
  const isBooking = product.slug === "arlo-booking";
  const isReschedule = product.slug === "arlo-reschedule";
  const startsInteractive = isBooking || isReschedule;
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<ArloBookingDirection>("forward");
  // Arlo booking and rescheduling are working prototypes, so they open ready
  // for interaction; the Animation button still plays the screen showcase.
  const [mode, setMode] = useState<"animation" | "interaction">(
    startsInteractive ? "interaction" : "animation",
  );
  const [tooltip, setTooltip] = useState<"animation" | "interaction" | null>(
    null,
  );
  const [booking, setBooking] =
    useState<ArloBookingData>(initialArloBookingData);
  const reduceMotion = useReducedMotion();
  const screen = screens[index];
  const supportsInteraction = startsInteractive;
  // Every screen in a product shares one scale based on its tallest screen, so
  // shorter widgets (e.g. Arlo Step 2 / Success) never render larger than the
  // tall ones next to them.
  const fitHeight = Math.max(...screens.map((item) => item.height));

  useEffect(() => {
    if (mode !== "animation" || screens.length < 2) return;
    const interval = window.setInterval(() => {
      setDirection("forward");
      setIndex((current) => (current + 1) % screens.length);
    }, 3600);
    return () => window.clearInterval(interval);
  }, [mode, screens.length, product.slug]);

  const arloBookingFlow: ArloBookingFlow = {
    data: booking,
    update: (patch) =>
      setBooking((current) => ({ ...current, ...patch })),
    next: () => {
      setDirection("forward");
      setIndex((current) => Math.min(current + 1, screens.length - 1));
    },
    back: () => {
      setDirection("backward");
      setIndex((current) => Math.max(current - 1, 0));
    },
    skip: () => {
      setBooking((current) => ({ ...current, details: "" }));
      setDirection("forward");
      setIndex((current) => Math.min(current + 1, screens.length - 1));
    },
    // Submit advances to the Success widget (the last screen), inline on
    // the same stage as every other widget.
    submit: () => {
      setDirection("forward");
      setIndex(screens.length - 1);
    },
    step: index,
    direction,
  };

  // Touching an interactive Arlo widget takes over the auto-cycle: it
  // switches from the Animation showcase into Interaction mode.
  const takeOverAnimation = () => {
    if (!supportsInteraction || mode !== "animation") return;
    setMode("interaction");
    setTooltip(null);
  };

  // Leaving the Success widget for a form step starts a fresh booking.
  const goToStep = (stepIndex: number) => {
    if (
      isBooking &&
      screen.key === "success" &&
      stepIndex < screens.length - 1
    ) {
      setBooking(initialArloBookingData);
    }
    setDirection(stepIndex >= index ? "forward" : "backward");
    setIndex(stepIndex);
  };

  const showTooltip = (name: "animation" | "interaction") => {
    setTooltip(name);
  };

  const hideTooltip = (name: "animation" | "interaction") => {
    setTooltip((current) => (current === name ? null : current));
  };

  const activateAnimation = () => {
    setMode("animation");
    setDirection(index > 0 ? "backward" : "forward");
    setIndex(0);
    setBooking(initialArloBookingData);
  };

  const activateInteraction = () => {
    setMode("interaction");
    setTooltip(null);
  };

  const controls = (
    <div className="product-detail-controls">
        <div
          className="product-detail-controls__menu"
          role="group"
          aria-label="Project details controls"
        >
          <button
            type="button"
            className={`product-detail-controls__button ${
              mode === "animation" ? "is-active" : ""
            }`}
            aria-label="Animation"
            aria-pressed={mode === "animation"}
            onClick={activateAnimation}
            onMouseEnter={() => showTooltip("animation")}
            onMouseLeave={() => hideTooltip("animation")}
            onFocus={() => showTooltip("animation")}
            onBlur={() => hideTooltip("animation")}
          >
            <AnimationIcon />
          </button>
          <button
            type="button"
            className={`product-detail-controls__button ${
              mode === "interaction" ? "is-active" : ""
            }`}
            aria-label="Interaction"
            aria-pressed={mode === "interaction"}
            aria-expanded={mode === "interaction"}
            aria-controls="product-detail-steps"
            onClick={activateInteraction}
            onMouseEnter={() => showTooltip("interaction")}
            onMouseLeave={() => hideTooltip("interaction")}
            onFocus={() => showTooltip("interaction")}
            onBlur={() => hideTooltip("interaction")}
          >
            <InteractionIcon />
          </button>
        </div>

        {mode === "animation" && tooltip === "animation" && (
          <div
            className="product-detail-tooltip product-detail-tooltip--animation"
            role="tooltip"
          >
            Animation
          </div>
        )}
        {mode === "animation" && tooltip === "interaction" && (
          <div
            className="product-detail-tooltip product-detail-tooltip--interaction"
            role="tooltip"
          >
            Interaction
          </div>
        )}

        {mode === "interaction" && (
          <div
            id="product-detail-steps"
            className="product-detail-steps"
            aria-label="Steps"
          >
            <span className="product-detail-steps__title">Steps</span>
            <div className="product-detail-steps__list">
              {screens.map((item, itemIndex) => (
                <button
                  type="button"
                  key={item.key}
                  className={`product-detail-steps__item ${
                    itemIndex === index ? "is-current" : ""
                  }`}
                  aria-current={itemIndex === index ? "step" : undefined}
                  onClick={() => goToStep(itemIndex)}
                >
                  {item.stepLabel ?? `Step ${itemIndex + 1}`}
                </button>
              ))}
            </div>
          </div>
        )}
    </div>
  );

  return (
    <main className="product-detail-page">
      <div className="product-detail-canvas">
        {controls}
        <h1 className="visually-hidden">{product.name}</h1>
        <p className="visually-hidden">{product.description}</p>

        <ArloBookingProvider value={arloBookingFlow}>
          <div
            className="product-detail-stage"
            onPointerDownCapture={takeOverAnimation}
            onFocusCapture={takeOverAnimation}
          >
            {isBooking ? (
              // Arlo widgets: one persistent frame whose height morphs between
              // steps; the card itself is the transition, no fade/slide.
              <div className="product-screen-slide">
                <ScaledScreen
                  spec={screen}
                  interactive
                  fitHeight={fitHeight}
                  morphHeight
                />
              </div>
            ) : (
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={screen.key}
                  className="product-screen-slide"
                  initial={{ opacity: 0, x: reduceMotion ? 0 : 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: reduceMotion ? 0 : -18 }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.32,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <ScaledScreen
                    spec={screen}
                    interactive={
                      isReschedule || product.slug === "exeat-request"
                    }
                    fitHeight={fitHeight}
                  />
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </ArloBookingProvider>
      </div>
    </main>
  );
};

const ProductDetailsPage = () => {
  const { slug } = useParams();
  const product = products.find((item) => item.slug === slug);

  if (!product) return <Navigate to="/" replace />;

  const screens = productScreenSpecs[product.slug];
  if (!screens?.length) return <Navigate to="/" replace />;

  return (
    <ProductDetailsView
      key={product.slug}
      product={product}
      screens={screens}
    />
  );
};

export default ProductDetailsPage;
