import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

/* -------------------------------------------------------------------------- */
/*  Arlo reschedule widget (443 x 445 Paper frame)                            */
/* -------------------------------------------------------------------------- */

type Phase = "menu" | "bar" | "calendar";

// Hidden offsets (px) that tuck each layer behind the layer in front of it.
const BAR_HIDDEN_Y = 75;
// 3px past the clip edge so the tucked calendar's border can't peek out
// above the bar while it is closed.
const CALENDAR_HIDDEN_Y = 202;
// Closing / tucking curve: quick response, soft settle.
const TUCK_EASE: [number, number, number, number] = [0.32, 0.72, 0, 1];

const DAY_COLUMNS: {
  letter: string;
  days: { day: number; outside?: boolean; today?: boolean }[];
}[] = [
  {
    letter: "M",
    days: [
      { day: 29, outside: true },
      { day: 6 },
      { day: 13 },
      { day: 20 },
      { day: 27 },
    ],
  },
  {
    letter: "T",
    days: [
      { day: 30, outside: true },
      { day: 7 },
      { day: 14 },
      { day: 21 },
      { day: 28 },
    ],
  },
  {
    letter: "W",
    days: [{ day: 1 }, { day: 8 }, { day: 15 }, { day: 22 }, { day: 29 }],
  },
  {
    letter: "T",
    days: [{ day: 2 }, { day: 9 }, { day: 16 }, { day: 23 }, { day: 30 }],
  },
  {
    letter: "F",
    days: [
      { day: 3 },
      { day: 10 },
      { day: 17 },
      { day: 24 },
      { day: 1, outside: true },
    ],
  },
  {
    letter: "S",
    days: [
      { day: 4 },
      { day: 11 },
      { day: 18 },
      { day: 25 },
      { day: 2, outside: true },
    ],
  },
  {
    letter: "S",
    days: [
      { day: 5 },
      { day: 12 },
      { day: 19, today: true },
      { day: 26 },
      { day: 3, outside: true },
    ],
  },
];

const TIME_SLOTS = [
  { time: "08:00", period: "AM" },
  { time: "08:30", period: "AM" },
  { time: "09:00", period: "AM" },
  { time: "09:15", period: "AM" },
  { time: "09:45", period: "AM" },
  { time: "10:50", period: "AM" },
  { time: "12:00", period: "PM" },
  { time: "00:00", period: "PM" },
];

const formatPickedDate = (day: number) =>
  `${String(day).padStart(2, "0")}/10/26`;

const CalendarIcon = () => (
  <svg viewBox="0 0 10 10" width="10" height="10" aria-hidden="true">
    <path
      d="M0.000 9.600C0.000 9.821 0.179 10.000 0.400 10.000C0.400 10.000 9.600 10.000 9.600 10.000C9.821 10.000 10.000 9.821 10.000 9.600C10.000 9.600 10.000 4.350 10.000 4.350C10.000 4.350 0.000 4.350 0.000 4.350C0.000 4.350 0.000 9.600 0.000 9.600ZM9.600 0.900C9.600 0.900 7.500 0.900 7.500 0.900C7.500 0.900 7.500 0.100 7.500 0.100C7.500 0.045 7.455 0.000 7.400 0.000C7.400 0.000 6.700 0.000 6.700 0.000C6.645 0.000 6.600 0.045 6.600 0.100C6.600 0.100 6.600 0.900 6.600 0.900C6.600 0.900 3.400 0.900 3.400 0.900C3.400 0.900 3.400 0.100 3.400 0.100C3.400 0.045 3.355 0.000 3.300 0.000C3.300 0.000 2.600 0.000 2.600 0.000C2.545 0.000 2.500 0.045 2.500 0.100C2.500 0.100 2.500 0.900 2.500 0.900C2.500 0.900 0.400 0.900 0.400 0.900C0.179 0.900 0.000 1.079 0.000 1.300C0.000 1.300 0.000 3.500 0.000 3.500C0.000 3.500 10.000 3.500 10.000 3.500C10.000 3.500 10.000 1.300 10.000 1.300C10.000 1.079 9.821 0.900 9.600 0.900Z"
      fillRule="nonzero"
      fill="#535254"
    />
  </svg>
);

const RescheduleIcon = () => (
  <span className="arlo-rs__menu-icon" aria-hidden="true">
    <svg
      viewBox="0 0 9 9"
      width="9"
      height="9"
      style={{ width: "75%", height: "75%", left: "12.5%", top: "12.5%" }}
    >
      <path
        d="M6.323 6.677C6.323 6.677 6.677 6.323 6.677 6.323C6.677 6.323 4.750 4.396 4.750 4.396C4.750 4.396 4.750 2.000 4.750 2.000C4.750 2.000 4.250 2.000 4.250 2.000C4.250 2.000 4.250 4.604 4.250 4.604C4.250 4.604 6.323 6.677 6.323 6.677ZM4.502 9.000C3.880 9.000 3.294 8.882 2.747 8.646C2.199 8.410 1.722 8.089 1.317 7.684C0.912 7.279 0.591 6.803 0.355 6.256C0.118 5.709 0.000 5.124 0.000 4.502C-0.000 3.879 0.118 3.294 0.355 2.747C0.591 2.199 0.911 1.722 1.315 1.317C1.719 0.912 2.196 0.591 2.744 0.355C3.292 0.118 3.876 0.000 4.498 0.000C5.120 0.000 5.706 0.118 6.253 0.355C6.801 0.591 7.278 0.911 7.683 1.316C8.088 1.720 8.409 2.196 8.646 2.744C8.882 3.292 9.000 3.876 9.000 4.498C9.000 5.120 8.882 5.706 8.646 6.253C8.410 6.801 8.089 7.278 7.684 7.683C7.279 8.088 6.803 8.409 6.256 8.646C5.709 8.882 5.125 9.000 4.502 9.000Z"
        fillRule="nonzero"
        fill="#262526"
      />
    </svg>
  </span>
);

const ConfirmIcon = () => (
  <span className="arlo-rs__menu-icon" aria-hidden="true">
    <svg
      viewBox="0 0 11 11"
      width="11"
      height="11"
      style={{
        width: "91.6667%",
        height: "91.6667%",
        left: "4.16667%",
        top: "4.16667%",
      }}
    >
      <path
        d="M5.500 0.000C2.463 0.000 0.000 2.463 0.000 5.500C0.000 8.537 2.463 11.000 5.500 11.000C8.537 11.000 11.000 8.537 11.000 5.500C11.000 2.463 8.537 0.000 5.500 0.000ZM7.884 4.570C7.928 4.520 7.961 4.461 7.982 4.398C8.003 4.335 8.011 4.268 8.006 4.201C8.001 4.135 7.982 4.070 7.952 4.011C7.921 3.952 7.879 3.899 7.828 3.857C7.777 3.814 7.717 3.782 7.654 3.763C7.590 3.743 7.523 3.737 7.456 3.743C7.390 3.750 7.326 3.770 7.267 3.802C7.209 3.834 7.157 3.878 7.116 3.930C7.116 3.930 4.966 6.510 4.966 6.510C4.966 6.510 3.853 5.397 3.853 5.397C3.759 5.305 3.633 5.255 3.502 5.256C3.371 5.257 3.245 5.310 3.153 5.403C3.060 5.495 3.007 5.621 3.006 5.752C3.005 5.883 3.055 6.009 3.147 6.103C3.147 6.103 4.647 7.604 4.647 7.604C4.696 7.653 4.754 7.691 4.819 7.716C4.884 7.741 4.953 7.752 5.023 7.749C5.092 7.746 5.160 7.729 5.222 7.698C5.284 7.667 5.340 7.623 5.384 7.570C5.384 7.570 7.884 4.570 7.884 4.570Z"
        fillRule="evenodd"
        fill="#262526"
      />
    </svg>
  </span>
);

const CancelIcon = () => (
  <span className="arlo-rs__menu-icon" aria-hidden="true">
    <svg
      viewBox="0 0 10 10"
      width="10"
      height="10"
      style={{
        width: "83.3334%",
        height: "83.3334%",
        left: "8.33333%",
        top: "8.33333%",
      }}
    >
      <path
        d="M5.000 5.700C5.000 5.700 6.450 7.150 6.450 7.150C6.542 7.242 6.658 7.288 6.800 7.288C6.942 7.288 7.058 7.242 7.150 7.150C7.242 7.058 7.288 6.942 7.288 6.800C7.288 6.658 7.242 6.542 7.150 6.450C7.150 6.450 5.700 5.000 5.700 5.000C5.700 5.000 7.150 3.550 7.150 3.550C7.242 3.458 7.288 3.342 7.288 3.200C7.288 3.058 7.242 2.942 7.150 2.850C7.058 2.758 6.942 2.713 6.800 2.713C6.658 2.713 6.542 2.758 6.450 2.850C6.450 2.850 5.000 4.300 5.000 4.300C5.000 4.300 3.550 2.850 3.550 2.850C3.458 2.758 3.342 2.713 3.200 2.713C3.058 2.713 2.942 2.758 2.850 2.850C2.758 2.942 2.713 3.058 2.713 3.200C2.713 3.342 2.758 3.458 2.850 3.550C2.850 3.550 4.300 5.000 4.300 5.000C4.300 5.000 2.850 6.450 2.850 6.450C2.758 6.542 2.713 6.658 2.713 6.800C2.713 6.942 2.758 7.058 2.850 7.150C2.942 7.242 3.058 7.288 3.200 7.288C3.342 7.288 3.458 7.242 3.550 7.150C3.550 7.150 5.000 5.700 5.000 5.700ZM5.000 10.000C4.308 10.000 3.658 9.869 3.050 9.606C2.442 9.343 1.913 8.987 1.463 8.538C1.013 8.088 0.656 7.559 0.394 6.950C0.132 6.341 0.000 5.691 0.000 5.000C-0.000 4.309 0.131 3.659 0.394 3.050C0.657 2.441 1.013 1.912 1.463 1.463C1.912 1.013 2.441 0.657 3.050 0.394C3.659 0.131 4.309 0.000 5.000 0.000C5.691 -0.000 6.341 0.131 6.950 0.394C7.559 0.657 8.088 1.013 8.538 1.463C8.987 1.912 9.343 2.441 9.607 3.050C9.870 3.659 10.001 4.309 10.000 5.000C9.999 5.691 9.868 6.341 9.606 6.950C9.344 7.559 8.988 8.088 8.538 8.538C8.087 8.987 7.558 9.343 6.950 9.606C6.342 9.869 5.692 10.001 5.000 10.000Z"
        fillRule="nonzero"
        fill="#B70707"
      />
    </svg>
  </span>
);

export const ArloCalendarScreen = () => {
  const [phase, setPhase] = useState<Phase>("menu");
  const [date, setDate] = useState<number | null>(null);
  const [time, setTime] = useState<string | null>(null);
  // Set when Confirm is pressed while the calendar is open: the calendar
  // tucks down first, then the Old / New bar follows once it has finished.
  const [pendingClose, setPendingClose] = useState(false);
  const reduceMotion = useReducedMotion() ?? false;

  const barVisible = phase !== "menu";
  const calendarOpen = phase === "calendar";
  const ready = date !== null && time !== null;
  const selectedLabel = ready
    ? `${formatPickedDate(date)} ${time}`
    : null;

  const pickDate = (day: number) => {
    setDate(day);
    setPendingClose(false);
    // Once both a date and a time are picked, tuck the calendar away.
    if (time !== null) setPhase("bar");
  };

  const pickTime = (next: string) => {
    setTime(next);
    setPendingClose(false);
    if (date !== null) setPhase("bar");
  };

  // Confirm and Cancel both collapse the reschedule tray back to the menu.
  // While the calendar is open, let it tuck away before the bar follows.
  const handleConfirm = () => {
    if (!ready || pendingClose) return;
    if (phase === "calendar") {
      setPendingClose(true);
      setPhase("bar");
      return;
    }
    setPhase("menu");
  };

  const handleCancel = () => {
    setDate(null);
    setTime(null);
    setPendingClose(false);
    setPhase("menu");
  };

  const openReschedule = () => {
    setPendingClose(false);
    setPhase((current) => (current === "menu" ? "bar" : current));
  };

  const openCalendar = () => {
    setPendingClose(false);
    setPhase("calendar");
  };

  // Motion presets. Reduced motion swaps slides/springs for short fades.
  const barTransition = reduceMotion
    ? { duration: 0.14, ease: "easeOut" as const }
    : barVisible
      ? { type: "spring" as const, duration: 0.3, bounce: 0.1 }
      : { duration: 0.25, ease: TUCK_EASE };

  const calendarTransition = reduceMotion
    ? { duration: 0.14, ease: "easeOut" as const }
    : calendarOpen
      ? { type: "spring" as const, duration: 0.4, bounce: 0.15 }
      : { duration: 0.25, ease: TUCK_EASE };

  const valueTransition = {
    duration: reduceMotion ? 0.08 : 0.16,
    ease: "easeOut" as const,
  };

  const confirmTransition = {
    duration: reduceMotion ? 0.1 : 0.25,
    ease: "easeOut" as const,
  };

  return (
    <div
      style={{
        // Keep the 1px frame for geometry/clipping, but don't paint it: the
        // widget sits directly on the page with no outer card border.
        borderColor: "transparent",
        borderRadius: "12px",
        borderStyle: "solid",
        borderWidth: "1px",
        boxSizing: "border-box",
        flexShrink: 0,
        fontSize: "12px",
        fontSynthesis: "none",
        height: "445px",
        lineHeight: "16px",
        MozOsxFontSmoothing: "grayscale",
        overflow: "clip",
        overflowWrap: "anywhere",
        position: "relative",
        WebkitFontSmoothing: "antialiased",
        width: "443px",
      }}
    >
      {/* Layer 1 (back): date & time picker, clipped at the bar's top edge so
          it slides up from behind the Old / New bar. */}
      <div className="arlo-rs__calendar-clip" aria-hidden={!calendarOpen}>
        <motion.div
          className="arlo-rs__calendar"
          role="group"
          aria-label="Choose date and time"
          initial={false}
          animate={
            reduceMotion
              ? { opacity: calendarOpen ? 1 : 0 }
              : { y: calendarOpen ? 0 : CALENDAR_HIDDEN_Y }
          }
          transition={calendarTransition}
          style={{ pointerEvents: calendarOpen ? "auto" : "none" }}
          inert={!calendarOpen}
          onAnimationComplete={() => {
            if (pendingClose && phase === "bar") {
              setPendingClose(false);
              setPhase("menu");
            }
          }}
        >
          <div className="arlo-rs__cal-main">
            <div className="arlo-rs__month-row">
              <div className="arlo-rs__month-row-inner">
                <span className="arlo-rs__month">October</span>
                <span className="arlo-rs__year">2026</span>
              </div>
            </div>

            <div className="arlo-rs__days">
              {DAY_COLUMNS.map((column, columnIndex) => (
                <div className="arlo-rs__day-col" key={columnIndex}>
                  <span className="arlo-rs__dow">{column.letter}</span>
                  {column.days.map((cell, cellIndex) =>
                    cell.outside ? (
                      <span
                        key={cellIndex}
                        className="arlo-rs__day is-outside"
                        aria-hidden="true"
                      >
                        {cell.day}
                      </span>
                    ) : (
                      <button
                        key={cellIndex}
                        type="button"
                        className={`arlo-rs__day ${
                          cell.today ? "is-today" : ""
                        } ${date === cell.day ? "is-selected" : ""}`}
                        aria-pressed={date === cell.day}
                        aria-label={`${cell.day} October 2026`}
                        onClick={() => pickDate(cell.day)}
                      >
                        {cell.day}
                      </button>
                    ),
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="arlo-rs__cal-time">
            <div className="arlo-rs__time-head">
              <span className="arlo-rs__time-head-text">Choose time</span>
            </div>
            <div className="arlo-rs__time-list">
              {TIME_SLOTS.map((slot, index) => {
                const value = `${slot.time} ${slot.period}`;
                const selected = time === value;
                return (
                  <motion.button
                    key={value}
                    type="button"
                    className={`arlo-rs__slot ${selected ? "is-selected" : ""}`}
                    aria-pressed={selected}
                    aria-label={value}
                    onClick={() => pickTime(value)}
                    initial={false}
                    animate={{ opacity: calendarOpen ? 1 : 0 }}
                    transition={
                      reduceMotion
                        ? { duration: 0.1, ease: "easeOut" }
                        : {
                            duration: 0.18,
                            delay: calendarOpen ? index * 0.02 : 0,
                            ease: "easeOut",
                          }
                    }
                  >
                    <span className="arlo-rs__slot-time">{slot.time}</span>
                    <span className="arlo-rs__slot-period">
                      {slot.period}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Layer 2 (middle): Old / New bar, clipped just above the menu so it
          slides up from behind the stationary action menu. */}
      <div className="arlo-rs__bar-clip">
        <motion.div
          className="arlo-rs__bar"
          role="group"
          aria-label="Reschedule details"
          initial={false}
          animate={
            reduceMotion
              ? { opacity: barVisible ? 1 : 0 }
              : { y: barVisible ? 0 : BAR_HIDDEN_Y }
          }
          transition={barTransition}
          style={{ pointerEvents: barVisible ? "auto" : "none" }}
          aria-hidden={!barVisible}
          inert={!barVisible}
        >
          <div className="arlo-rs__bar-row">
            <div className="arlo-rs__old-new">
              <div className="arlo-rs__field">
                <span className="arlo-rs__field-label">Old</span>
                <span className="arlo-rs__chip arlo-rs__chip--old">
                  09/01/26
                </span>
              </div>

              <span className="arlo-rs__field-to">to</span>

              <div className="arlo-rs__field">
                <span className="arlo-rs__field-label">New</span>
                <button
                  type="button"
                  className="arlo-rs__chip arlo-rs__chip--new"
                  aria-label={
                    selectedLabel
                      ? `Change appointment, currently ${selectedLabel}`
                      : "Select Date"
                  }
                  aria-expanded={calendarOpen}
                  onClick={openCalendar}
                >
                  <span className="arlo-rs__chip-icon" aria-hidden="true">
                    <CalendarIcon />
                  </span>
                  <span className="arlo-rs__value-swap">
                    <AnimatePresence initial={false}>
                      <motion.span
                        key={selectedLabel ?? "placeholder"}
                        className="arlo-rs__value"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={valueTransition}
                      >
                        {selectedLabel ?? "Select Date"}
                      </motion.span>
                    </AnimatePresence>
                  </span>
                </button>
              </div>
            </div>

            <motion.button
              type="button"
              className={`arlo-rs__confirm ${ready ? "is-ready" : ""}`}
              aria-disabled={!ready}
              onClick={handleConfirm}
              animate={{
                backgroundColor: ready ? "#0AF57C" : "#F1F0F2",
                color: ready ? "#262526" : "#A3A1A6",
              }}
              transition={confirmTransition}
            >
              Confirm
            </motion.button>
          </div>
        </motion.div>
      </div>

      {/* Layer 3 (front): action menu, stays still throughout. */}
      <div className="arlo-rs__menu" role="group" aria-label="Reschedule actions">
        <button
          type="button"
          className="arlo-rs__menu-item is-highlighted"
          aria-expanded={barVisible}
          onClick={openReschedule}
        >
          <RescheduleIcon />
          Reschedule
        </button>
        <button
          type="button"
          className="arlo-rs__menu-item"
          aria-disabled={!ready}
          onClick={handleConfirm}
        >
          <ConfirmIcon />
          Confirm
        </button>
        <button
          type="button"
          className="arlo-rs__menu-item is-danger"
          onClick={handleCancel}
        >
          <CancelIcon />
          Cancel
        </button>
      </div>
    </div>
  );
};
