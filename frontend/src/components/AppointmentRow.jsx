import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge.jsx';
import AppointmentWhen from './AppointmentWhen.jsx';
import PurposeIcon from './PurposeIcon.jsx';
import Icon from './Icon.jsx';
import { motionState } from './styles.js';
import { formatDateTime } from '../utils/format.js';

// FB-01: one row in the student's appointment list. The whole row opens the details page:
// the link's ::after layer covers the row, so there is still only one link to tab to.
function AppointmentRow({ appointment }) {
  return (
    <article
      className={`relative flex items-start gap-3 px-4 py-4 hover:bg-stone-50 has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-teal-700 sm:items-center sm:gap-4 sm:px-5 ${motionState}`}
    >
      <span
        className="grid size-10 shrink-0 place-items-center rounded-lg bg-teal-50 text-teal-800 ring-1 ring-teal-700/15"
        aria-hidden="true"
      >
        <PurposeIcon category={appointment.purpose_category} className="size-5" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:gap-6">
        <div className="min-w-0 sm:w-60 sm:shrink-0">
          <Link
            to={`/appointments/${appointment.id}`}
            className="font-semibold text-stone-900 after:absolute after:inset-0 focus-visible:outline-none"
          >
            {appointment.purpose_category}
            <span className="sr-only"> appointment, view details</span>
          </Link>
          <p className="text-sm text-stone-600 tabular-nums">Submitted {formatDateTime(appointment.created_at)}</p>
        </div>
        <AppointmentWhen date={appointment.preferred_date} time={appointment.preferred_time} />
      </div>
      <StatusBadge status={appointment.status} />
      <Icon name="chevronRight" className="hidden size-5 shrink-0 text-stone-400 sm:block" />
    </article>
  );
}

export default AppointmentRow;
