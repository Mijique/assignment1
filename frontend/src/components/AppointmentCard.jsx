import StatusBadge from './StatusBadge.jsx';
import AppointmentWhen from './AppointmentWhen.jsx';
import Icon from './Icon.jsx';
import { card } from './styles.js';

// v0.1: no details link yet — AppointmentDetails is added in v0.2.
function AppointmentCard({ appointment }) {
  return (
    <article className={`${card} flex h-full flex-col gap-4 p-5`}>
      <div className="flex items-start justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-800">
          <Icon name="tag" className="size-4" />
          {appointment.purpose_category}
        </span>
        <StatusBadge status={appointment.status} />
      </div>
      <AppointmentWhen date={appointment.preferred_date} time={appointment.preferred_time} size="lg" />
    </article>
  );
}

export default AppointmentCard;
