import StatusBadge from './StatusBadge.jsx';
import AppointmentWhen from './AppointmentWhen.jsx';
import Icon from './Icon.jsx';

const initials = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

// v0.1: list only. onApprove / onReject buttons are added in v0.2 (FR5);
// the row keeps space on the right for them.
function AdminAppointmentCard({ appointment }) {
  return (
    <article className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:gap-6">
      <div className="flex min-w-0 items-center gap-3 sm:w-64">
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
            <Icon name="tag" className="size-3.5" />
            {appointment.purpose_category}
          </p>
        </div>
      </div>
      <div className="flex-1">
        <AppointmentWhen date={appointment.preferred_date} time={appointment.preferred_time} />
      </div>
      <div className="sm:ml-auto">
        <StatusBadge status={appointment.status} />
      </div>
    </article>
  );
}

export default AdminAppointmentCard;
