import StatusBadge from './StatusBadge.jsx';
import AppointmentWhen from './AppointmentWhen.jsx';
import PurposeIcon from './PurposeIcon.jsx';
import SubmittedAt from './SubmittedAt.jsx';

// FB-01: one row in the student's appointment list.
// v0.1: no details link yet — AppointmentDetails is added in v0.2.
function AppointmentRow({ appointment }) {
  return (
    <article className="flex items-start gap-3 px-4 py-4 sm:items-center sm:gap-4 sm:px-5">
      <span
        className="grid size-10 shrink-0 place-items-center rounded-lg bg-teal-50 text-teal-800 ring-1 ring-teal-700/15"
        aria-hidden="true"
      >
        <PurposeIcon category={appointment.purpose_category} className="size-5" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:gap-6">
        <div className="min-w-0 sm:w-60 sm:shrink-0">
          <p className="font-semibold text-stone-900">{appointment.purpose_category}</p>
          <SubmittedAt value={appointment.created_at} />
        </div>
        <AppointmentWhen date={appointment.preferred_date} time={appointment.preferred_time} />
      </div>
      <StatusBadge status={appointment.status} />
    </article>
  );
}

export default AppointmentRow;
