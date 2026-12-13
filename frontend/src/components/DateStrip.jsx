import { optionChip, optionGroup } from './styles.js';

// Weekday date picker: Mon–Fri columns, one row per week, starting this week.
// WEEKS_SHOWN is a placeholder rule — confirm the booking window with the client.
export const WEEKS_SHOWN = 3;

const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

const pad = (value) => String(value).padStart(2, '0');

export const toDateKey = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const buildWeeks = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  // On a weekend, start from next Monday.
  if (today.getDay() === 0 || today.getDay() === 6) monday.setDate(monday.getDate() + 7);

  const weeks = [];
  for (let week = 0; week < WEEKS_SHOWN; week += 1) {
    const days = [];
    for (let weekday = 0; weekday < 5; weekday += 1) {
      const date = new Date(monday);
      date.setDate(monday.getDate() + week * 7 + weekday);
      days.push({ date, key: toDateKey(date), past: date < today });
    }
    weeks.push(days);
  }
  return weeks;
};

const fullDate = new Intl.DateTimeFormat('en-MY', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});
const shortMonth = new Intl.DateTimeFormat('en-MY', { month: 'short' });

function DateStrip({ name, value, onChange, onBlur, invalid, inputRef, describedBy }) {
  const weeks = buildWeeks();
  const firstOpenKey = weeks.flat().find((day) => !day.past)?.key;

  return (
    <div
      role="radiogroup"
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      className={optionGroup(invalid)}
    >
      <div className="grid grid-cols-5 gap-1.5 pb-1 text-center text-xs font-medium text-stone-500" aria-hidden="true">
        {WEEKDAY_LABELS.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
      <div className="grid grid-cols-5 gap-1.5">
        {weeks.flat().map((day, index) => {
          const showMonth = index === 0 || day.date.getDate() === 1;
          return (
            <label key={day.key} className={`${optionChip} min-h-12 flex-col`}>
              <input
                ref={day.key === firstOpenKey ? inputRef : undefined}
                type="radio"
                name={name}
                value={day.key}
                checked={value === day.key}
                disabled={day.past}
                onChange={onChange}
                onBlur={onBlur}
                className="sr-only"
                aria-label={fullDate.format(day.date)}
              />
              <span className="text-[15px] leading-tight font-semibold" aria-hidden="true">
                {day.date.getDate()}
              </span>
              {showMonth && (
                <span className="text-[10px] leading-none font-semibold tracking-wide uppercase opacity-80" aria-hidden="true">
                  {shortMonth.format(day.date)}
                </span>
              )}
            </label>
          );
        })}
      </div>
    </div>
  );
}

export default DateStrip;
