import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import AppointmentRow from '../components/AppointmentRow.jsx';
import AppointmentRowSkeleton from '../components/AppointmentRowSkeleton.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorState from '../components/ErrorState.jsx';
import ErrorBoundary from '../components/ErrorBoundary.jsx';
import Icon from '../components/Icon.jsx';
import { appointmentService } from '../services/appointmentService.js';
import {
  buttonPrimary,
  card,
  enter,
  pageHeading,
  pageMain,
  pageShell,
  staggerDelay,
} from '../components/styles.js';

const STATUS_ORDER = ['Pending', 'Approved', 'Rejected'];

function StudentDashboard() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      try {
        const data = await appointmentService.getMyAppointments();
        if (!ignore) setAppointments(data.appointments);
      } catch (err) {
        if (!ignore) setError(err.response?.data?.message || 'Unable to load appointments.');
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  const handleRetry = () => {
    setError('');
    setLoading(true);
    setReloadKey((key) => key + 1);
  };

  const counts = STATUS_ORDER.map((status) => ({
    status,
    count: appointments.filter((appointment) => appointment.status === status).length,
  })).filter((item) => item.count > 0);

  return (
    <div className={pageShell}>
      <Header />
      <main id="main" tabIndex={-1} className={pageMain}>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className={pageHeading}>My appointments</h1>
            {!loading && !error && counts.length > 0 && (
              <p className="mt-1 text-stone-600">
                {counts.map((item) => `${item.count} ${item.status.toLowerCase()}`).join(' · ')}
              </p>
            )}
          </div>
          <Link to="/appointments/new" className={buttonPrimary}>
            <Icon name="plus" className="size-4" />
            Request appointment
          </Link>
        </div>

        {loading && (
          <div className={`${card} divide-y divide-stone-100`} aria-busy="true" aria-label="Loading appointments">
            <AppointmentRowSkeleton />
            <AppointmentRowSkeleton />
            <AppointmentRowSkeleton />
          </div>
        )}

        {!loading && error && <ErrorState message={error} onRetry={handleRetry} />}

        {!loading && !error && appointments.length === 0 && (
          <EmptyState
            title="No appointments yet"
            action={
              <Link to="/appointments/new" className={buttonPrimary}>
                <Icon name="plus" className="size-4" />
                Request your first appointment
              </Link>
            }
          >
            Choose a preferred date, time and reason. Your request shows here as Pending until the counselling
            centre reviews it.
          </EmptyState>
        )}

        {!loading && !error && appointments.length > 0 && (
          <ul className={`${card} divide-y divide-stone-100 overflow-hidden`}>
            {appointments.map((appointment, index) => (
              <li key={appointment.id} className={`${enter} ${staggerDelay(index)}`}>
                <ErrorBoundary>
                  <AppointmentRow appointment={appointment} />
                </ErrorBoundary>
              </li>
            ))}
          </ul>
        )}
      </main>
      <Footer />
    </div>
  );
}

export default StudentDashboard;
