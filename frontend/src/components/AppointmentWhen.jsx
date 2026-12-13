import Icon from './Icon.jsx';

// The API sends preferred_date as YYYY-MM-DD and preferred_time as HH:MM.
// Parse the parts directly so the date never shifts with the browser's time zone.
const formatDate = (value) => {
  const [year, month, day] = String(value).split('-').map(Number);
  if (!year || !month || !day) return value;
  return new Intl.DateTimeFormat('en-MY', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(year, month - 1, day));
};

const formatTime = (value) => {
  const [hours, minutes] = String(value).split(':').map(Number);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return value;
  return new Intl.DateTimeFormat('en-MY', { hour: 'numeric', minute: '2-digit' }).format(
    new Date(2000, 0, 1, hours, minutes)
  );
};

function AppointmentWhen({ date, time, size = 'md' }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 tabular-nums">
      <time
        dateTime={date}
        className={`flex items-center gap-2 font-semibold text-stone-900 ${size === 'lg' ? 'text-lg' : 'text-base'}`}
      >
        <Icon name="calendar" className="size-5 text-teal-700" />
        {formatDate(date)}
      </time>
      <span className="flex items-center gap-2 text-stone-700">
        <Icon name="clock" className="size-5 text-teal-700" />
        {formatTime(time)}
      </span>
    </div>
  );
}

export default AppointmentWhen;
