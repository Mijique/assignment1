import StatusBadge from './StatusBadge.jsx';
import AppointmentWhen from './AppointmentWhen.jsx';
import PurposeIcon from './PurposeIcon.jsx';
import Icon from './Icon.jsx';
import { buttonDanger, buttonPrimary } from './styles.js';
import { formatDateTime } from '../utils/format.js';

const initials = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

// FB-01 list row for the admin, with the student's ID and faculty (FB-03).
// Approve/reject buttons (FR5) show when handlers are given.
function AdminAppointmentRow({ appointment, onApprove, onReject, busy }) {
  return (
    <article className="flex flex-col gap-4 px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:gap-6">
      <div className="flex min-w-0 items-start gap-3 lg:w-80 lg:shrink-0">
        <span
          className="grid size-10 shrink-0 place-items-center rounded-full bg-teal-50 text-sm font-semibold text-teal-800 ring-1 ring-teal-700/15"
          aria-hidden="true"
        >
          {initials(appointment.student_name)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-pretty break-words text-stone-900">{appointment.student_name}</p>
          {appointment.student_no && (
            <p className="text-sm text-stone-600 tabular-nums">{appointment.student_no}</p>
          )}
          {appointment.faculty && <p className="text-sm text-pretty text-stone-600">{appointment.faculty}</p>}
        </div>
        <span className="lg:hidden">
          <StatusBadge status={appointment.status} />
        </span>
      </div>

      <div className="min-w-0 flex-1 space-y-1">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-medium text-teal-800">
          <span className="inline-flex items-center gap-2">
            <PurposeIcon category={appointment.purpose_category} className="size-5" />
            {appointment.purpose_category}
          </span>
          <span className="hidden lg:inline-flex">
            <StatusBadge status={appointment.status} />
          </span>
        </p>
        <AppointmentWhen date={appointment.preferred_date} time={appointment.preferred_time} />
        <p className="text-sm text-stone-600 tabular-nums">Submitted {formatDateTime(appointment.created_at)}</p>
      </div>

      {(onApprove || onReject) && (
        <div className="grid grid-cols-2 gap-2 sm:flex lg:shrink-0">
          {onApprove && (
            <button
              type="button"
              disabled={busy}
              onClick={() => onApprove(appointment.id)}
              aria-label={`Approve ${appointment.student_name}`}
              className={buttonPrimary}
            >
              <Icon name="check" className="size-4" />
              Approve
            </button>
          )}
          {onReject && (
            <button
              type="button"
              disabled={busy}
              onClick={() => onReject(appointment.id)}
              aria-label={`Reject ${appointment.student_name}`}
              className={buttonDanger}
            >
              <Icon name="x" className="size-4" />
              Reject
            </button>
          )}
        </div>
      )}
    </article>
  );
}

export default AdminAppointmentRow;
