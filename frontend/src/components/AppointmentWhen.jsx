import Icon from './Icon.jsx';
import { formatDate, formatTime } from '../utils/format.js';

// Preferred date and time with their icons.
function AppointmentWhen({ date, time }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 tabular-nums">
      <time dateTime={date} className="flex items-center gap-2 font-semibold text-stone-900">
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
