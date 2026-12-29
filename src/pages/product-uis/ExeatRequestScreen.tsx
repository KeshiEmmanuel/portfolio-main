import {
  Fragment,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { animate, AnimatePresence, motion, useReducedMotion } from "motion/react";
import "./exeat-request.css";

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];
const CANCELLED = Symbol("exeat-demo-cancelled");

const GREETING_TITLE = "Let's create your exeat request together";
const COMPOSER_PLACEHOLDER = "Let's get started…";
const CHECKING_TEXT = "Checking the student records for your own record";
const THOUGHT_ANSWER = "Confirmed, what is your purpose for your exeat?";
const THOUGHT_SECONDS = 3;
const TURNS = [
  { user: "Yes.", reply: "That's nice, so what is your name?" },
  { user: "Nick Norman", reply: "Okay, your matric Number or ID number?" },
  { user: "CMP/24/011" },
  { user: "not feeling too well, And wish to visit my family hospital" },
] as const;

type UserMessage = {
  id: string;
  role: "user";
  text: string;
  rise: number;
};

type ReplyMessage = {
  id: string;
  role: "alex";
  variant: "reply";
  text: string;
};

type ThoughtMessage = {
  id: string;
  role: "alex";
  variant: "thought";
  stage: "working" | "done";
  animating: boolean;
  seconds: number;
  checking: string;
  answer: string;
};

type Message = UserMessage | ReplyMessage | ThoughtMessage;

const FINISHED_MESSAGES: Message[] = [
  { id: "static-user-1", role: "user", text: TURNS[0].user, rise: 0 },
  { id: "static-reply-1", role: "alex", variant: "reply", text: TURNS[0].reply },
  { id: "static-user-2", role: "user", text: TURNS[1].user, rise: 0 },
  { id: "static-reply-2", role: "alex", variant: "reply", text: TURNS[1].reply },
  { id: "static-user-3", role: "user", text: TURNS[2].user, rise: 0 },
  {
    id: "static-thought",
    role: "alex",
    variant: "thought",
    stage: "done",
    animating: false,
    seconds: THOUGHT_SECONDS,
    checking: CHECKING_TEXT,
    answer: THOUGHT_ANSWER,
  },
  { id: "static-user-4", role: "user", text: TURNS[3].user, rise: 0 },
];

type TimerEntry = {
  remaining: number;
  startedAt: number;
  handle: number | null;
  resolve: (completed: boolean) => void;
};

/** setTimeout-based waits that can be paused offscreen and cancelled on replay. */
class PausableTimers {
  private entries = new Set<TimerEntry>();
  private paused = false;
  private cancelled = false;

  wait(ms: number): Promise<boolean> {
    if (this.cancelled) return Promise.resolve(false);
    return new Promise((resolve) => {
      const entry: TimerEntry = {
        remaining: ms,
        startedAt: performance.now(),
        handle: null,
        resolve,
      };
      this.entries.add(entry);
      if (!this.paused) this.arm(entry);
    });
  }

  private arm(entry: TimerEntry) {
    entry.startedAt = performance.now();
    entry.handle = window.setTimeout(() => {
      this.entries.delete(entry);
      entry.handle = null;
      entry.resolve(true);
    }, Math.max(0, entry.remaining));
  }

  pause() {
    if (this.paused || this.cancelled) return;
    this.paused = true;
    const now = performance.now();
    for (const entry of this.entries) {
      if (entry.handle === null) continue;
      window.clearTimeout(entry.handle);
      entry.handle = null;
      entry.remaining = Math.max(0, entry.remaining - (now - entry.startedAt));
    }
  }

  resume() {
    if (!this.paused || this.cancelled) return;
    this.paused = false;
    for (const entry of this.entries) {
      if (entry.handle === null) this.arm(entry);
    }
  }

  cancel() {
    if (this.cancelled) return;
    this.cancelled = true;
    for (const entry of this.entries) {
      if (entry.handle !== null) window.clearTimeout(entry.handle);
      entry.resolve(false);
    }
    this.entries.clear();
  }
}

const groupWords = (text: string, size = 2) => {
  const words = text.split(" ");
  const groups: string[] = [];
  for (let index = 0; index < words.length; index += size) {
    groups.push(words.slice(index, index + size).join(" "));
  }
  return groups;
};

const revealDuration = (text: string, delay = 0.16) => {
  const groups = groupWords(text).length;
  return delay + Math.max(0, groups - 1) * 0.08 + 0.24;
};

const ReplayIcon = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
    <path
      d="M13.2 8a5.2 5.2 0 1 1-1.53-3.68"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M13.2 2.4v3.2H10"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const PlusIcon = () => (
  <svg
    className="exeat-composer__plus"
    width="24"
    height="25.96875"
    viewBox="0.036 0.006 36.092 39.038"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M6.019 19.519H30.08M18.049 6.506V32.532"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const UpArrowIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M12 19.5V4.5M5.5 11L12 4.5L18.5 11"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** The square-with-two-cutouts Alex mark from the Paper frames. */
const AlexLogo = ({
  variant = "chat",
}: {
  variant?: "greeting" | "chat";
}) => {
  const greeting = variant === "greeting";
  return (
    <span className="exeat-logo" style={{ width: 26, height: 25 }} aria-hidden="true">
      <span
        className="exeat-logo__body"
        style={
          greeting
            ? { left: 0, top: 0, width: 24, height: 25 }
            : { left: 0.016, top: 0.032, width: 20, height: 21 }
        }
      />
      <span
        className="exeat-logo__eye"
        style={
          greeting
            ? { left: 5, top: 3, width: 7, height: 11 }
            : { left: 5, top: 3, width: 5, height: 8 }
        }
      />
      <span
        className="exeat-logo__eye"
        style={
          greeting
            ? { left: 19, top: 3, width: 7, height: 11 }
            : { left: 15, top: 3, width: 5, height: 8 }
        }
      />
    </span>
  );
};

/**
 * "When Alex is thinking" logo: the two cutouts glance left, hold, glance
 * right, hold, return to centre, and blink. Only runs while Alex is working.
 */
const WorkingLogo = ({
  animating,
  paused,
  reduceMotion,
}: {
  animating: boolean;
  paused: boolean;
  reduceMotion: boolean;
}) => {
  const eyesRef = useRef<HTMLSpanElement>(null);
  const leftEyeRef = useRef<HTMLSpanElement>(null);
  const rightEyeRef = useRef<HTMLSpanElement>(null);
  const controlsRef = useRef<ReturnType<typeof animate>[]>([]);

  useEffect(() => {
    const eyes = eyesRef.current;
    const leftEye = leftEyeRef.current;
    const rightEye = rightEyeRef.current;
    if (!animating || reduceMotion || !eyes || !leftEye || !rightEye) return;

    // Glance left, hold, glance right, hold, return to centre, rest.
    const glance = animate(
      eyes,
      { x: [0, -2, -2, 2, 2, 0, 0] },
      {
        duration: 3,
        times: [0, 0.11, 0.34, 0.45, 0.68, 0.79, 1],
        repeat: Infinity,
        ease: EASE_OUT,
      },
    );
    const blinkOptions = {
      duration: 0.26,
      times: [0, 0.45, 1],
      repeat: Infinity,
      repeatDelay: 2.74,
      delay: 0.55,
      ease: EASE_OUT,
    };
    const blinkLeft = animate(
      leftEye,
      { scaleY: [1, 0.14, 1] },
      blinkOptions,
    );
    const blinkRight = animate(
      rightEye,
      { scaleY: [1, 0.14, 1] },
      blinkOptions,
    );

    const controls = [glance, blinkLeft, blinkRight];
    controlsRef.current = controls;

    return () => {
      controls.forEach((control) => control.stop());
      controlsRef.current = [];
      eyes.style.transform = "";
      leftEye.style.transform = "";
      rightEye.style.transform = "";
    };
  }, [animating, reduceMotion]);

  useEffect(() => {
    for (const control of controlsRef.current) {
      if (paused) control.pause();
      else control.play();
    }
  }, [paused, animating]);

  return (
    <span className="exeat-logo" style={{ width: 26, height: 25 }} aria-hidden="true">
      <span
        className="exeat-logo__body exeat-logo__body--working"
        style={{ left: 0.016, top: 0.032, width: 20, height: 21 }}
      />
      <span ref={eyesRef} className="exeat-logo-eyes">
        <span
          ref={leftEyeRef}
          className="exeat-logo__eye exeat-logo__eye--working"
          style={{ left: 4, top: 3, width: 5, height: 8 }}
        />
        <span
          ref={rightEyeRef}
          className="exeat-logo__eye exeat-logo__eye--working"
          style={{ left: 12, top: 3, width: 5, height: 8 }}
        />
      </span>
    </span>
  );
};

const RevealWords = ({
  text,
  reduceMotion,
  delay = 0,
}: {
  text: string;
  reduceMotion: boolean;
  delay?: number;
}) => {
  if (reduceMotion) return <>{text}</>;
  const groups = groupWords(text);
  return (
    <>
      {groups.map((group, index) => (
        <Fragment key={`${group}-${index}`}>
          {index > 0 ? " " : null}
          <motion.span
            className="exeat-word-group"
            initial={{ opacity: 0, transform: "translateY(6px)" }}
            animate={{ opacity: 1, transform: "translateY(0px)" }}
            transition={{
              duration: 0.24,
              ease: EASE_OUT,
              delay: delay + index * 0.08,
            }}
          >
            {group}
          </motion.span>
        </Fragment>
      ))}
    </>
  );
};

const ShimmerText = ({
  text,
  reduceMotion,
}: {
  text: string;
  reduceMotion: boolean;
}) => (
  <span className="exeat-shimmer">
    {text}
    {reduceMotion ? null : (
      <span className="exeat-sheen" aria-hidden="true">
        <span className="exeat-sheen__band" />
      </span>
    )}
  </span>
);

const UserMessageView = ({
  message,
  reduceMotion,
}: {
  message: UserMessage;
  reduceMotion: boolean;
}) => (
  <motion.div
    className="exeat-message exeat-message--user"
    initial={
      reduceMotion
        ? false
        : { opacity: 0, transform: `translateY(${message.rise}px)` }
    }
    animate={{ opacity: 1, transform: "translateY(0px)" }}
    transition={{ duration: reduceMotion ? 0 : 0.3, ease: EASE_OUT }}
  >
    <div className="exeat-bubble">{message.text}</div>
  </motion.div>
);

const ReplyMessageView = ({
  message,
  reduceMotion,
}: {
  message: ReplyMessage;
  reduceMotion: boolean;
}) => (
  <div className="exeat-message exeat-message--alex">
    <motion.span
      className="exeat-logo-wrap"
      initial={
        reduceMotion
          ? false
          : { opacity: 0, transform: "translateY(4px) scale(0.94)" }
      }
      animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
      transition={{ duration: reduceMotion ? 0 : 0.2, ease: EASE_OUT }}
    >
      <AlexLogo variant="chat" />
    </motion.span>
    <span className="exeat-reply__text">
      <RevealWords
        text={message.text}
        reduceMotion={reduceMotion}
        delay={0.14}
      />
    </span>
  </div>
);

const ThoughtDoneContent = ({
  seconds,
  answer,
  reduceMotion,
}: {
  seconds: number;
  answer: string;
  reduceMotion: boolean;
}) => (
  <>
    <div className="exeat-thought-status">
      <AlexLogo variant="chat" />
      <span className="exeat-thought-time">Thought for {seconds}s</span>
    </div>
    <div className="exeat-thought-answer">
      <RevealWords text={answer} reduceMotion={reduceMotion} delay={0.16} />
    </div>
  </>
);

const ThoughtMessageView = ({
  message,
  reduceMotion,
  paused,
}: {
  message: ThoughtMessage;
  reduceMotion: boolean;
  paused: boolean;
}) => {
  if (reduceMotion) {
    return (
      <div className="exeat-message exeat-message--alex exeat-message--thought">
        <ThoughtDoneContent
          seconds={message.seconds}
          answer={message.answer}
          reduceMotion
        />
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait">
      {message.stage === "working" ? (
        <motion.div
          key="working"
          className="exeat-message exeat-message--alex exeat-message--working"
          initial={{ opacity: 0, transform: "translateY(6px)" }}
          animate={{ opacity: 1, transform: "translateY(0px)" }}
          exit={{ opacity: 0, transform: "translateY(-4px) scale(0.985)" }}
          transition={{ duration: 0.2, ease: EASE_OUT }}
        >
          <WorkingLogo
            animating={message.animating}
            paused={paused}
            reduceMotion={reduceMotion}
          />
          <span className="exeat-working__text">
            <ShimmerText text={message.checking} reduceMotion={reduceMotion} />
          </span>
        </motion.div>
      ) : (
        <motion.div
          key="done"
          className="exeat-message exeat-message--alex exeat-message--thought"
          initial={{ opacity: 0, transform: "translateY(4px)" }}
          animate={{ opacity: 1, transform: "translateY(0px)" }}
          transition={{ duration: 0.22, ease: EASE_OUT }}
        >
          <ThoughtDoneContent
            seconds={message.seconds}
            answer={message.answer}
            reduceMotion={reduceMotion}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export const ExeatRequestScreen = () => {
  const reduceMotion = useReducedMotion() === true;

  const [runKey, setRunKey] = useState(0);
  const [messages, setMessages] = useState<Message[]>(() =>
    reduceMotion ? FINISHED_MESSAGES : [],
  );
  const [typedText, setTypedText] = useState("");
  const [typing, setTyping] = useState(false);
  const [chatStarted, setChatStarted] = useState(reduceMotion);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);

  const panelRef = useRef<HTMLDivElement>(null);
  const threadRef = useRef<HTMLDivElement>(null);
  const sendButtonRef = useRef<HTMLSpanElement>(null);
  const timersRef = useRef<PausableTimers | null>(null);
  const activeAnimsRef = useRef<Set<ReturnType<typeof animate>>>(new Set());
  const runIdRef = useRef(0);
  const startedRef = useRef(false);
  const clockRef = useRef({ pausedTotal: 0, pauseStartedAt: 0 });

  const runTimeline = useCallback(
    async (runId: number, timers: PausableTimers) => {
      const wait = async (ms: number) => {
        const completed = await timers.wait(ms);
        if (!completed || runIdRef.current !== runId) throw CANCELLED;
      };

      const activeNow = () => performance.now() - clockRef.current.pausedTotal;

      const track = (controls: ReturnType<typeof animate>) => {
        if (runIdRef.current !== runId) {
          controls.stop();
          return;
        }
        activeAnimsRef.current.add(controls);
        const release = () => {
          activeAnimsRef.current.delete(controls);
        };
        controls.finished.then(release, release);
      };

      let messageIndex = 0;
      const nextId = (prefix: string) => `${runId}-${prefix}-${messageIndex++}`;

      const typeAndSend = async (
        text: string,
        rise: number,
        firstTurn: boolean,
      ) => {
        setTyping(true);
        setTypedText("");
        await wait(260);

        const perChar = text.length > 24 ? 26 : 52;
        for (let index = 1; index <= text.length; index += 1) {
          if (runIdRef.current !== runId) throw CANCELLED;
          setTypedText(text.slice(0, index));
          await wait(perChar);
        }
        await wait(240);

        // Send is pressed: button scale feedback, then the send transition.
        const sendButton = sendButtonRef.current;
        if (sendButton) {
          track(
            animate(
              sendButton,
              { scale: [1, 0.86, 1] },
              { duration: 0.26, times: [0, 0.4, 1], ease: EASE_OUT },
            ),
          );
        }
        await wait(110);

        setTyping(false);
        setTypedText("");
        if (firstTurn) setChatStarted(true);
        const message: UserMessage = {
          id: nextId("user"),
          role: "user",
          text,
          rise,
        };
        setMessages((current) => [...current, message]);
        // Greeting exit, composer move and bubble rise all run for 300ms.
        await wait(300);
      };

      const addReply = async (text: string, holdAfterMs: number) => {
        await wait(360);
        const message: ReplyMessage = {
          id: nextId("reply"),
          role: "alex",
          variant: "reply",
          text,
        };
        setMessages((current) => [...current, message]);
        await wait(revealDuration(text, 0.14) * 1000 + 60);
        await wait(holdAfterMs);
      };

      await wait(600);

      await typeAndSend(TURNS[0].user, 150, true);
      await addReply(TURNS[0].reply, 1000);

      await typeAndSend(TURNS[1].user, 28, false);
      await addReply(TURNS[1].reply, 1000);

      await typeAndSend(TURNS[2].user, 28, false);
      await wait(380);

      const thoughtId = nextId("thought");
      const thoughtMessage: ThoughtMessage = {
        id: thoughtId,
        role: "alex",
        variant: "thought",
        stage: "working",
        animating: false,
        seconds: THOUGHT_SECONDS,
        checking: CHECKING_TEXT,
        answer: THOUGHT_ANSWER,
      };
      setMessages((current) => [...current, thoughtMessage]);
      await wait(1200);

      // Record check -> thinking: the logo's cutouts start glancing and blinking.
      setMessages((current) =>
        current.map((message) =>
          message.id === thoughtId &&
          message.role === "alex" &&
          message.variant === "thought"
            ? { ...message, animating: true }
            : message,
        ),
      );
      const thinkingStartedAt = activeNow();
      await wait(3000);
      const thoughtSeconds = Math.max(
        1,
        Math.round((activeNow() - thinkingStartedAt) / 1000),
      );

      // Collapse into "Thought for Xs", then reveal the final answer.
      setMessages((current) =>
        current.map((message) =>
          message.id === thoughtId &&
          message.role === "alex" &&
          message.variant === "thought"
            ? {
                ...message,
                stage: "done",
                animating: false,
                seconds: thoughtSeconds,
              }
            : message,
        ),
      );
      await wait(1100);

      await typeAndSend(TURNS[3].user, 28, false);
      await wait(320);
    },
    [],
  );

  const startRun = useCallback(() => {
    timersRef.current?.cancel();
    for (const controls of activeAnimsRef.current) controls.stop();
    activeAnimsRef.current.clear();

    const timers = new PausableTimers();
    timersRef.current = timers;
    const runId = runIdRef.current + 1;
    runIdRef.current = runId;
    clockRef.current = { pausedTotal: 0, pauseStartedAt: 0 };
    runTimeline(runId, timers).catch((error: unknown) => {
      if (error !== CANCELLED) console.error(error);
    });
  }, [runTimeline]);

  // Reduced motion: skip straight to the finished conversation.
  const wasReducedMotionRef = useRef(reduceMotion);
  useEffect(() => {
    const wasReduced = wasReducedMotionRef.current;
    wasReducedMotionRef.current = reduceMotion;
    if (reduceMotion) {
      startedRef.current = false;
      runIdRef.current += 1;
      timersRef.current?.cancel();
      timersRef.current = null;
      for (const controls of activeAnimsRef.current) controls.stop();
      activeAnimsRef.current.clear();
      setMessages(FINISHED_MESSAGES);
      setChatStarted(true);
      setTypedText("");
      setTyping(false);
      setPaused(false);
      return;
    }
    if (wasReduced) {
      // Motion was re-enabled live: start a fresh run once visible.
      timersRef.current?.cancel();
      timersRef.current = null;
      setMessages([]);
      setChatStarted(false);
      setTypedText("");
      setTyping(false);
      setPaused(false);
    }
  }, [reduceMotion]);

  // Start when the demo is in view.
  useEffect(() => {
    if (reduceMotion) return;
    const el = panelRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setVisible(entry.isIntersecting && entry.intersectionRatio >= 0.2);
      },
      { threshold: [0, 0.2, 0.5] },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reduceMotion]);

  // Off screen: pause timers and active animations, keep the elapsed clock accurate.
  useEffect(() => {
    if (reduceMotion) return;
    if (!visible) {
      timersRef.current?.pause();
      for (const controls of activeAnimsRef.current) controls.pause();
      if (clockRef.current.pauseStartedAt === 0) {
        clockRef.current.pauseStartedAt = performance.now();
      }
      setPaused(true);
      return;
    }

    if (clockRef.current.pauseStartedAt !== 0) {
      clockRef.current.pausedTotal +=
        performance.now() - clockRef.current.pauseStartedAt;
      clockRef.current.pauseStartedAt = 0;
    }
    setPaused(false);

    if (!startedRef.current) {
      startedRef.current = true;
      startRun();
    } else {
      timersRef.current?.resume();
      for (const controls of activeAnimsRef.current) controls.play();
    }
  }, [visible, reduceMotion, startRun]);

  // Stop everything when the screen unmounts.
  useEffect(
    () => () => {
      runIdRef.current += 1;
      timersRef.current?.cancel();
      timersRef.current = null;
      for (const controls of activeAnimsRef.current) controls.stop();
      activeAnimsRef.current.clear();
    },
    [],
  );

  // Keep the newest message in view with a smooth scroll.
  useEffect(() => {
    const thread = threadRef.current;
    if (!thread) return;
    thread.scrollTo({
      top: thread.scrollHeight,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [messages, reduceMotion]);

  const handleReplay = () => {
    if (reduceMotion) return;
    setRunKey((key) => key + 1);
    setMessages([]);
    setTypedText("");
    setTyping(false);
    setChatStarted(false);
    setPaused(false);
    startRun();
  };

  const renderedMessages = reduceMotion ? FINISHED_MESSAGES : messages;

  return (
    <div
      className={`exeat-demo${reduceMotion ? " exeat-demo--reduced" : ""}`}
      data-paused={paused ? "true" : undefined}
    >
      <div className="exeat-panel" ref={panelRef}>
        <div className="exeat-topbar">
          {!reduceMotion && (
            <button
              type="button"
              className="exeat-replay"
              onClick={handleReplay}
              aria-label="Replay conversation demo"
            >
              <ReplayIcon />
              <span>Replay</span>
            </button>
          )}
        </div>

        <div className="exeat-stage" key={runKey}>
          <AnimatePresence>
            {!chatStarted && (
              <motion.div
                key="greeting"
                className="exeat-greeting"
                initial={
                  reduceMotion
                    ? false
                    : { opacity: 0, transform: "translateY(12px)" }
                }
                animate={{ opacity: 1, transform: "translateY(0px)" }}
                exit={{ opacity: 0, transform: "translateY(-6px)" }}
                transition={{
                  duration: reduceMotion ? 0 : 0.3,
                  ease: EASE_OUT,
                }}
              >
                <div className="exeat-greeting__text">
                  <span className="exeat-greeting__hi">Hi,</span>
                  <span className="exeat-greeting__title">
                    {GREETING_TITLE}
                  </span>
                </div>
                <AlexLogo variant="greeting" />
              </motion.div>
            )}
          </AnimatePresence>

          <div className="exeat-thread" ref={threadRef}>
            <div className="exeat-thread__inner">
              {renderedMessages.map((message) => {
                if (message.role === "user") {
                  return (
                    <UserMessageView
                      key={message.id}
                      message={message}
                      reduceMotion={reduceMotion}
                    />
                  );
                }
                if (message.variant === "reply") {
                  return (
                    <ReplyMessageView
                      key={message.id}
                      message={message}
                      reduceMotion={reduceMotion}
                    />
                  );
                }
                return (
                  <ThoughtMessageView
                    key={message.id}
                    message={message}
                    reduceMotion={reduceMotion}
                    paused={paused}
                  />
                );
              })}
            </div>
          </div>

          <motion.div
            className="exeat-dock"
            initial={false}
            animate={{
              transform: chatStarted
                ? "translateY(0px)"
                : "translateY(-190px)",
            }}
            transition={{ duration: reduceMotion ? 0 : 0.3, ease: EASE_OUT }}
          >
            {/* The page-level AnimatePresence (initial={false}) suppresses
                mount animations for descendants; this nested one re-enables the
                composer's intro fade-up. */}
            <AnimatePresence>
              <motion.div
                key="composer"
                className="exeat-composer"
                aria-hidden="true"
                initial={
                  reduceMotion
                    ? false
                    : { opacity: 0, transform: "translateY(12px)" }
                }
                animate={{ opacity: 1, transform: "translateY(0px)" }}
                transition={{
                  duration: reduceMotion ? 0 : 0.3,
                  ease: EASE_OUT,
                }}
              >
                <div className="exeat-composer__field">
                  {typedText.length > 0 ? (
                    <span className="exeat-composer__text">
                      {typedText}
                      {typing && <span className="exeat-caret" />}
                    </span>
                  ) : (
                    <span className="exeat-composer__placeholder">
                      {COMPOSER_PLACEHOLDER}
                    </span>
                  )}
                </div>
                <div className="exeat-composer__actions">
                  <PlusIcon />
                  <span
                    ref={sendButtonRef}
                    className={`exeat-composer__send${
                      typedText.length > 0 ? " is-ready" : ""
                    }`}
                  >
                    <UpArrowIcon />
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
