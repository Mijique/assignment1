import { useEffect, useState } from 'react';
import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import AdminAppointmentCard from '../components/AdminAppointmentCard.jsx';
import AppointmentCardSkeleton from '../components/AppointmentCardSkeleton.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorState from '../components/ErrorState.jsx';
import ErrorBoundary from '../components/ErrorBoundary.jsx';
import { appointmentService } from '../services/appointmentService.js';
import { card, enter, pageHeading, pageMain, pageShell, staggerDelay } from '../components/styles.js';

// v0.1: list of Pending appointments. Approve/reject (FR5) is added in v0.2.
function AdminDashboard() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      try {
        const data = await appointmentService.getAdminAppointments('Pending');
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

  return (
    <div className={pageShell}>
      <Header />
      <main id="main" tabIndex={-1} className={pageMain}>
        <div className="mb-8">
          <h1 className={pageHeading}>Pending appointments</h1>
          <p className="mt-1 text-stone-600">
            {loading || error || appointments.length === 0
              ? 'Requests waiting for review, earliest first.'
              : `${appointments.length} ${appointments.length === 1 ? 'request' : 'requests'} waiting for review, earliest first.`}
          </p>
        </div>

        {loading && (
          <div className={`${card} divide-y divide-stone-100`} aria-busy="true" aria-label="Loading appointments">
            <AppointmentCardSkeleton variant="row" />
            <AppointmentCardSkeleton variant="row" />
            <AppointmentCardSkeleton variant="row" />
          </div>
        )}

        {!loading && error && <ErrorState message={error} onRetry={handleRetry} />}

        {!loading && !error && appointments.length === 0 && (
          <EmptyState title="All caught up">
            There are no Pending appointments. New student requests will appear here.
          </EmptyState>
        )}

        {!loading && !error && appointments.length > 0 && (
          <ul className={`${card} divide-y divide-stone-100 overflow-hidden`}>
            {appointments.map((appointment, index) => (
              <li key={appointment.id} className={`${enter} ${staggerDelay(index)}`}>
                <ErrorBoundary>
                  <AdminAppointmentCard appointment={appointment} />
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

export default AdminDashboard;
