import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import BackLink from '../components/BackLink.jsx';
import DetailRow from '../components/DetailRow.jsx';
import ErrorState from '../components/ErrorState.jsx';
import FormAlert from '../components/FormAlert.jsx';
import Icon from '../components/Icon.jsx';
import PurposeIcon from '../components/PurposeIcon.jsx';
import Spinner from '../components/Spinner.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { appointmentService } from '../services/appointmentService.js';
import { formatDate, formatDateTime, formatTime } from '../utils/format.js';
import {
  buttonDanger,
  buttonPrimary,
  card,
  motionReveal,
  pageHeading,
  pageNarrow,
  pageShell,
} from '../components/styles.js';

const PROCESSED_MESSAGE = 'This appointment has been processed and can no longer be changed.';

// FR3: one appointment, with Edit and Delete while it is Pending. Read-only once processed.
function AppointmentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      try {
        const data = await appointmentService.getAppointmentById(id);
        if (!ignore) setAppointment(data.appointment);
      } catch (err) {
        if (!ignore) {
          setError(
            err.response?.status === 404
              ? 'Appointment not found'
              : err.response?.data?.message || 'Unable to load the appointment.'
          );
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Delete this appointment?')) return;
    setDeleteError('');
    setDeleting(true);
    try {
      await appointmentService.deleteAppointment(id);
      navigate('/');
    } catch (err) {
      setDeleteError(err.response?.data?.message || 'Unable to delete the appointment.');
      setDeleting(false);
    }
  };

  return (
    <div className={pageShell}>
      <Header />
      <main id="main" tabIndex={-1} className={pageNarrow}>
        <BackLink to="/">Back to my appointments</BackLink>

        {loading && <Spinner label="Loading the appointment" />}

        {!loading && error && <ErrorState title="We couldn't load this appointment" message={error} />}

        {!loading && !error && appointment && (
          <div className={`${card} p-5 sm:p-7 ${motionReveal}`}>
            <div className="flex flex-wrap items-center justify-between gap-3 pb-5">
              <h1 className={pageHeading}>Appointment</h1>
              <StatusBadge status={appointment.status} />
            </div>

            <dl className="divide-y divide-stone-100 border-y border-stone-100">
              <DetailRow label="Purpose">
                <span className="inline-flex items-center gap-2">
                  <PurposeIcon category={appointment.purpose_category} className="size-5 text-teal-700" />
                  {appointment.purpose_category}
                </span>
              </DetailRow>
              <DetailRow label="Preferred date">{formatDate(appointment.preferred_date)}</DetailRow>
              <DetailRow label="Preferred time">{formatTime(appointment.preferred_time)}</DetailRow>
              <DetailRow label="Submitted">{formatDateTime(appointment.created_at)}</DetailRow>
              {appointment.processed_at && (
                <DetailRow label="Processed">{formatDateTime(appointment.processed_at)}</DetailRow>
              )}
            </dl>

            {deleteError && (
              <div className="mt-5 -mb-5">
                <FormAlert message={deleteError} />
              </div>
            )}

            {appointment.status === 'Pending' ? (
              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button type="button" onClick={handleDelete} disabled={deleting} className={buttonDanger}>
                  <Icon name="trash" className="size-4" />
                  {deleting ? 'Deleting…' : 'Delete'}
                </button>
                <Link to={`/appointments/${appointment.id}/edit`} className={buttonPrimary}>
                  <Icon name="edit" className="size-4" />
                  Edit
                </Link>
              </div>
            ) : (
              <p className="mt-6 rounded-lg bg-stone-100 px-3.5 py-3 text-sm text-stone-700">{PROCESSED_MESSAGE}</p>
            )}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

export default AppointmentDetails;
