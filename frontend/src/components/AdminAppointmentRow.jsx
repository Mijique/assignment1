import StatusBadge from './StatusBadge.jsx';
import AppointmentWhen from './AppointmentWhen.jsx';
import PurposeIcon from './PurposeIcon.jsx';
import SubmittedAt from './SubmittedAt.jsx';

const initials = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

// FB-01: one row in the admin's appointment list.
// v0.1: list only. onApprove / onReject buttons are added in v0.2 (FR5);
// the row keeps space on the right for them.
function AdminAppointmentRow({ appointment }) {
  return (
    <article className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:gap-6">
      <div className="flex min-w-0 items-center gap-3 sm:w-64 sm:shrink-0">
        <span
          className="grid size-10 shrink-0 place-items-center rounded-full bg-teal-50 text-sm font-semibold text-teal-800 ring-1 ring-teal-700/15"
          aria-hidden="true"
        >
          {initials(appointment.student_name)}
        </span>
        <div className="min-w-0">
          <p className="font-semibold text-pretty break-words text-stone-900">
            {appointment.student_name}
          </p>
          <p className="inline-flex items-center gap-1.5 text-sm text-stone-600">
            <PurposeIcon category={appointment.purpose_category} className="size-4" />
            {appointment.purpose_category}
          </p>
        </div>
      </div>
      <div className="flex-1 space-y-1">
        <AppointmentWhen date={appointment.preferred_date} time={appointment.preferred_time} />
        <SubmittedAt value={appointment.created_at} />
      </div>
      <div className="sm:ml-auto">
        <StatusBadge status={appointment.status} />
      </div>
    </article>
  );
}

export default AdminAppointmentRow;
