import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import "./datepicker.css";

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

/** 24h "HH:mm" strings, e.g. { start: "12:00", end: "15:30" } */
export interface TimeRange {
  start: string;
  end: string;
}

export interface DatePickerProps {
  /** Controlled selected date. Pass `null` for "nothing selected". */
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (date: Date) => void;

  /** Controlled time range ("HH:mm"). */
  timeRange?: TimeRange;
  defaultTimeRange?: TimeRange;
  onTimeRangeChange?: (range: TimeRange) => void;

  /** Show the "Choose Time" section. Default: true */
  showTime?: boolean;
  /** Minutes between time options. Default: 30 */
  timeStepMinutes?: number;

  minDate?: Date;
  maxDate?: Date;
  isDateDisabled?: (date: Date) => boolean;

  /** 0 = Sunday, 1 = Monday. Default: 1 (matches the design) */
  weekStartsOn?: 0 | 1;
  /** BCP 47 locale used for month / weekday names. Default: "en-US" */
  locale?: string;
  className?: string;
}

/* -------------------------------------------------------------------------- */
/*  Date helpers (all local time, no timezone surprises)                      */
/* -------------------------------------------------------------------------- */

const pad = (n: number) => String(n).padStart(2, "0");

const startOfDay = (d: Date) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate());

const startOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);

const addDays = (d: Date, n: number) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

const addMonths = (d: Date, n: number) => {
  const target = new Date(d.getFullYear(), d.getMonth() + n, 1);
  const lastDay = new Date(
    target.getFullYear(),
    target.getMonth() + 1,
    0,
  ).getDate();
  return new Date(
    target.getFullYear(),
    target.getMonth(),
    Math.min(d.getDate(), lastDay),
  );
};

const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const isSameMonth = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();

const dayKey = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const parseDayKey = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
};

/* -------------------------------------------------------------------------- */
/*  Time helpers                                                              */
/* -------------------------------------------------------------------------- */

const toMinutes = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

const fromMinutes = (m: number) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;

/** "15:30" -> { time: "03:30", period: "PM" } */
const format12 = (t: string) => {
  const m = toMinutes(t);
  const h = Math.floor(m / 60);
  return {
    time: `${pad(h % 12 || 12)}:${pad(m % 60)}`,
    period: h >= 12 ? "PM" : "AM",
  };
};

const withValue = (options: number[], value: string) => {
  const m = toMinutes(value);
  return options.includes(m) ? options : [...options, m].sort((a, b) => a - b);
};

const DEFAULT_RANGE: TimeRange = { start: "12:00", end: "15:30" };

/* -------------------------------------------------------------------------- */
/*  Small hooks / utils                                                       */
/* -------------------------------------------------------------------------- */

const cx = (...parts: Array<string | false | null | undefined>) =>
  parts.filter(Boolean).join(" ");

/** Minimal controlled / uncontrolled state. `undefined` means uncontrolled. */
function useControllable<T>(
  value: T | undefined,
  defaultValue: T,
  onChange?: (next: NonNullable<T>) => void,
) {
  const [inner, setInner] = useState<T>(defaultValue);
  const isControlled = value !== undefined;
  const current = isControlled ? (value as T) : inner;

  const set = useCallback(
    (next: NonNullable<T>) => {
      if (!isControlled) setInner(next);
      onChange?.(next);
    },
    [isControlled, onChange],
  );

  return [current, set] as const;
}

/* -------------------------------------------------------------------------- */
/*  Sub-components                                                            */
/* -------------------------------------------------------------------------- */

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 10 10"
      fill="none"
      aria-hidden="true"
    >
      <path
        d={direction === "left" ? "M6.25 2L3.25 5l3 3" : "M3.75 2l3 3-3 3"}
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface TimeChipProps {
  label: string;
  value: string;
  options: number[];
  onChange: (value: string) => void;
}

/**
 * Looks like the two-tone chip from the design ("12:00" muted, "PM" dark),
 * but an invisible native <select> sits on top so it's fully accessible
 * and uses the platform picker on mobile.
 */
function TimeChip({ label, value, options, onChange }: TimeChipProps) {
  const { time, period } = format12(value);

  return (
    <div className="dp__chip relative">
      <span className="dp__chip-time">{time}</span>
      <span className="dp__chip-period">{period}</span>
      <select
        className="dp__chip-select"
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {withValue(options, value).map((m) => {
          const v = fromMinutes(m);
          const f = format12(v);
          return (
            <option key={v} value={v}>
              {f.time} {f.period}
            </option>
          );
        })}
      </select>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  DatePicker                                                                */
/* -------------------------------------------------------------------------- */

export function DatePicker({
  value,
  defaultValue = null,
  onChange,
  timeRange,
  defaultTimeRange = DEFAULT_RANGE,
  onTimeRangeChange,
  showTime = true,
  timeStepMinutes = 30,
  minDate,
  maxDate,
  isDateDisabled,
  weekStartsOn = 1,
  locale = "en-US",
  className,
}: DatePickerProps) {
  const [selected, setSelected] = useControllable<Date | null>(
    value,
    defaultValue,
    onChange,
  );
  const [range, setRange] = useControllable<TimeRange>(
    timeRange,
    defaultTimeRange,
    onTimeRangeChange,
  );

  const today = useMemo(() => startOfDay(new Date()), []);
  const [viewMonth, setViewMonth] = useState(() =>
    startOfMonth(selected ?? today),
  );
  const [focusedDate, setFocusedDate] = useState<Date>(() => selected ?? today);

  const daysRef = useRef<HTMLDivElement>(null);
  const shouldFocus = useRef(false);

  /* Keep the visible month in sync if `value` changes from outside. */
  const selectedKey = selected ? dayKey(selected) : null;
  useEffect(() => {
    if (!selected) return;
    setViewMonth(startOfMonth(selected));
    setFocusedDate(selected);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedKey]);

  /* Move DOM focus after keyboard navigation has re-rendered the grid. */
  useEffect(() => {
    if (!shouldFocus.current) return;
    shouldFocus.current = false;
    daysRef.current
      ?.querySelector<HTMLButtonElement>(`[data-date="${dayKey(focusedDate)}"]`)
      ?.focus();
  }, [focusedDate, viewMonth]);

  /* ----------------------------- derived data ----------------------------- */

  const isDisabled = useCallback(
    (d: Date) =>
      Boolean(
        (minDate && d.getTime() < startOfDay(minDate).getTime()) ||
        (maxDate && d.getTime() > startOfDay(maxDate).getTime()) ||
        isDateDisabled?.(d),
      ),
    [minDate, maxDate, isDateDisabled],
  );

  const days = useMemo(() => {
    const first = startOfMonth(viewMonth);
    const daysInMonth = new Date(
      first.getFullYear(),
      first.getMonth() + 1,
      0,
    ).getDate();
    const offset = (first.getDay() - weekStartsOn + 7) % 7;
    const total = Math.ceil((offset + daysInMonth) / 7) * 7;
    const gridStart = addDays(first, -offset);
    return Array.from({ length: total }, (_, i) => addDays(gridStart, i));
  }, [viewMonth, weekStartsOn]);

  const monthName = useMemo(
    () => new Intl.DateTimeFormat(locale, { month: "long" }).format(viewMonth),
    [locale, viewMonth],
  );

  const weekdays = useMemo(() => {
    const narrow = new Intl.DateTimeFormat(locale, { weekday: "narrow" });
    const long = new Intl.DateTimeFormat(locale, { weekday: "long" });
    // 1 Jan 2023 is a Sunday
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(2023, 0, 1 + ((weekStartsOn + i) % 7));
      return { short: narrow.format(d), long: long.format(d) };
    });
  }, [locale, weekStartsOn]);

  const dayLabel = useMemo(
    () => new Intl.DateTimeFormat(locale, { dateStyle: "full" }),
    [locale],
  );

  const tabbableKey = isSameMonth(focusedDate, viewMonth)
    ? dayKey(focusedDate)
    : dayKey(startOfMonth(viewMonth));

  const prevDisabled =
    !!minDate &&
    new Date(viewMonth.getFullYear(), viewMonth.getMonth(), 0).getTime() <
      startOfDay(minDate).getTime();
  const nextDisabled =
    !!maxDate &&
    new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1).getTime() >
      startOfDay(maxDate).getTime();

  /* ------------------------------- handlers ------------------------------- */

  const goToMonth = (delta: number) =>
    setViewMonth((m) => startOfMonth(addMonths(m, delta)));

  const moveFocus = (next: Date) => {
    shouldFocus.current = true;
    setFocusedDate(next);
    setViewMonth(startOfMonth(next));
  };

  const selectDate = (d: Date) => {
    if (isDisabled(d)) return;
    setSelected(startOfDay(d));
  };

  const onDaysKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const key = (e.target as HTMLElement).closest<HTMLElement>("[data-date]")
      ?.dataset.date;
    if (!key) return;

    const current = parseDayKey(key);
    const weekdayIndex = (current.getDay() - weekStartsOn + 7) % 7;
    let next: Date | null = null;

    switch (e.key) {
      case "ArrowLeft":
        next = addDays(current, -1);
        break;
      case "ArrowRight":
        next = addDays(current, 1);
        break;
      case "ArrowUp":
        next = addDays(current, -7);
        break;
      case "ArrowDown":
        next = addDays(current, 7);
        break;
      case "Home":
        next = addDays(current, -weekdayIndex);
        break;
      case "End":
        next = addDays(current, 6 - weekdayIndex);
        break;
      case "PageUp":
        next = addMonths(current, e.shiftKey ? -12 : -1);
        break;
      case "PageDown":
        next = addMonths(current, e.shiftKey ? 12 : 1);
        break;
    }

    if (next) {
      e.preventDefault();
      moveFocus(next);
    }
  };

  /* ------------------------------ time range ------------------------------ */

  const step = Math.max(5, timeStepMinutes);

  const allSlots = useMemo(
    () =>
      Array.from({ length: Math.floor(1439 / step) + 1 }, (_, i) => i * step),
    [step],
  );
  const startMin = toMinutes(range.start);
  const startOptions = useMemo(() => allSlots.slice(0, -1), [allSlots]);
  const endOptions = useMemo(
    () => allSlots.filter((m) => m > startMin),
    [allSlots, startMin],
  );

  const onStartChange = (start: string) => {
    let end = range.end;
    if (toMinutes(end) <= toMinutes(start)) {
      end = fromMinutes(toMinutes(start) + step);
    }
    setRange({ start, end });
  };

  const onEndChange = (end: string) => setRange({ start: range.start, end });

  /* -------------------------------- render -------------------------------- */

  return (
    <div
      className={cx("dp", className)}
      role="group"
      aria-label={`${monthName} ${viewMonth.getFullYear()}`}
    >
      <div className="dp__header">
        <div className="dp__nav">
          <span className="dp__month" aria-live="polite">
            {monthName}
          </span>
          <button
            type="button"
            className="dp__arrow"
            aria-label="Previous month"
            disabled={prevDisabled}
            onClick={() => goToMonth(-1)}
          >
            <Chevron direction="left" />
          </button>
          <button
            type="button"
            className="dp__arrow"
            aria-label="Next month"
            disabled={nextDisabled}
            onClick={() => goToMonth(1)}
          >
            <Chevron direction="right" />
          </button>
        </div>
        <span className="dp__year">{viewMonth.getFullYear()}</span>
      </div>

      <div className="dp__weekdays" aria-hidden="true">
        {weekdays.map((w, i) => (
          <span key={i} title={w.long}>
            {w.short}
          </span>
        ))}
      </div>

      <div className="dp__days" ref={daysRef} onKeyDown={onDaysKeyDown}>
        {days.map((d) => {
          const key = dayKey(d);
          const outside = !isSameMonth(d, viewMonth);
          const isSelected = selected != null && isSameDay(d, selected);
          const isToday = isSameDay(d, today);
          const disabled = isDisabled(d);

          return (
            <button
              key={key}
              type="button"
              data-date={key}
              className={cx(
                "dp__day",
                outside && "is-outside",
                isToday && "is-today",
                isSelected && "is-selected",
                disabled && "is-disabled",
              )}
              tabIndex={key === tabbableKey ? 0 : -1}
              aria-label={dayLabel.format(d)}
              aria-pressed={isSelected}
              aria-current={isToday ? "date" : undefined}
              aria-disabled={disabled || undefined}
              onClick={() => selectDate(d)}
            >
              {d.getDate()}
            </button>
          );
        })}
      </div>

      {showTime && (
        <div className="dp__time">
          <span className="dp__time-label">Choose Time</span>
          <div className="dp__time-row">
            <TimeChip
              label="Start time"
              value={range.start}
              options={startOptions}
              onChange={onStartChange}
            />
            <span className="dp__to">to</span>
            <TimeChip
              label="End time"
              value={range.end}
              options={endOptions}
              onChange={onEndChange}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default DatePicker;
