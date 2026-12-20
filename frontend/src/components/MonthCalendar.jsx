import { useState } from 'react';
import Icon from './Icon.jsx';
import { EASE_OUT, motionPress, motionState } from './styles.js';

// Month calendar in the style of a system date picker.
// BOOKING_WINDOW_DAYS and the weekday-only rule are placeholders — confirm with the client.
export const BOOKING_WINDOW_DAYS = 30;

const WEEKDAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

const pad = (value) => String(value).padStart(2, '0');
export const toDateKey = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const startOfToday = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
};

const monthTitle = new Intl.DateTimeFormat('en-MY', { month: 'long', year: 'numeric' });
const fullDate = new Intl.DateTimeFormat('en-MY', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

// Compact size for a popover: 280px wide (7 × 40px columns), 36px day circles.
// keepDate: an edited appointment's existing date stays selectable even if it is past,
// on a weekend or beyond the booking window.
function MonthCalendar({ name, value, keepDate, onChange, onBlur, invalid, inputRef, describedBy }) {
  const today = startOfToday();
  const lastDay = new Date(today);
  lastDay.setDate(today.getDate() + BOOKING_WINDOW_DAYS);

  const isBookable = (date) => {
    if (keepDate && toDateKey(date) === keepDate) return true;
    const weekday = date.getDay();
    return weekday !== 0 && weekday !== 6 && date >= today && date <= lastDay;
  };

  const [view, setView] = useState(() => {
    if (value) {
      const [year, month] = value.split('-').map(Number);
      return new Date(year, month - 1, 1);
    }
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const [direction, setDirection] = useState(0);

  const monthOf = (key) => {
    const [year, month] = key.split('-').map(Number);
    return new Date(year, month - 1, 1);
  };
  const months = [today, lastDay].map((date) => new Date(date.getFullYear(), date.getMonth(), 1));
  if (keepDate) months.push(monthOf(keepDate));
  const firstMonth = new Date(Math.min(...months));
  const lastMonth = new Date(Math.max(...months));
  const canGoBack = view > firstMonth;
  const canGoForward = view < lastMonth;

  const goToMonth = (step) => {
    setDirection(step);
    setView((current) => new Date(current.getFullYear(), current.getMonth() + step, 1));
  };

  const daysInMonth = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, index) => {
    const date = new Date(view.getFullYear(), view.getMonth(), index + 1);
    return { date, key: toDateKey(date), open: isBookable(date) };
  });
  const firstOpenKey = days.find((day) => day.open)?.key;
  const todayKey = toDateKey(today);

  const navButton = `grid size-9 cursor-pointer place-items-center rounded-full text-teal-700 hover:bg-stone-100 disabled:cursor-not-allowed disabled:text-stone-300 disabled:hover:bg-transparent focus-visible:outline-2 focus-visible:outline-teal-700 ${motionState} ${motionPress}`;

  // New month slides in from the side it came from; reduced motion keeps the fade only.
  const slideFrom =
    direction > 0 ? 'starting:translate-x-3' : direction < 0 ? 'starting:-translate-x-3' : 'starting:translate-y-1';

  return (
    <div className="w-[280px]">
      <div className="flex items-center justify-between pb-1">
        <p className="pl-2 text-sm font-semibold text-stone-900" aria-live="polite">
          {monthTitle.format(view)}
        </p>
        <div className="flex items-center">
          <button type="button" onClick={() => goToMonth(-1)} disabled={!canGoBack} className={navButton} aria-label="Previous month">
            <Icon name="chevronLeft" className="size-5" />
          </button>
          <button type="button" onClick={() => goToMonth(1)} disabled={!canGoForward} className={navButton} aria-label="Next month">
            <Icon name="chevronRight" className="size-5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 pb-0.5 text-center text-[11px] font-semibold text-stone-500" aria-hidden="true">
        {WEEKDAY_LABELS.map((label, index) => (
          <span key={`${label}-${index}`}>{label}</span>
        ))}
      </div>

      <div
        key={toDateKey(view)}
        role="radiogroup"
        aria-label={monthTitle.format(view)}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        className={`grid grid-cols-7 gap-y-0.5 transition-[opacity,translate] duration-250 ${EASE_OUT} starting:opacity-0 ${slideFrom} motion-reduce:starting:translate-x-0 motion-reduce:starting:translate-y-0`}
      >
        {Array.from({ length: days[0].date.getDay() }, (_, index) => (
          <span key={`blank-${index}`} aria-hidden="true" />
        ))}
        {days.map((day) => {
          const isToday = day.key === todayKey;
          return (
            <label
              key={day.key}
              className={`group grid h-9 place-items-center ${day.open ? 'cursor-pointer' : 'cursor-not-allowed'}`}
            >
              <input
                ref={day.key === firstOpenKey ? inputRef : undefined}
                type="radio"
                name={name}
                value={day.key}
                checked={value === day.key}
                disabled={!day.open}
                onChange={onChange}
                onBlur={onBlur}
                className="sr-only"
                aria-label={fullDate.format(day.date)}
              />
              <span
                aria-hidden="true"
                className={`grid size-9 place-items-center rounded-full text-sm tabular-nums ${motionState} group-has-focus-visible:outline-2 group-has-focus-visible:outline-offset-1 group-has-focus-visible:outline-teal-700 group-has-checked:scale-100 group-has-checked:bg-teal-100 group-has-checked:font-semibold group-has-checked:text-teal-900 ${
                  day.open
                    ? `group-hover:bg-stone-100 group-active:scale-95 motion-reduce:group-active:scale-100 ${isToday ? 'font-semibold text-teal-700' : 'text-stone-900'}`
                    : 'text-stone-300'
                }`}
              >
                {day.date.getDate()}
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
}

export default MonthCalendar;
