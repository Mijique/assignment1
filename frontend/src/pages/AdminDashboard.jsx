import { useEffect, useState } from 'react';
import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import AdminAppointmentRow from '../components/AdminAppointmentRow.jsx';
import AppointmentRowSkeleton from '../components/AppointmentRowSkeleton.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorState from '../components/ErrorState.jsx';
import ErrorBoundary from '../components/ErrorBoundary.jsx';
import FormAlert from '../components/FormAlert.jsx';
import Icon from '../components/Icon.jsx';
import { appointmentService, ADMIN_SORT_OPTIONS } from '../services/appointmentService.js';
import { card, enter, fieldInput, pageHeading, pageMain, pageShell, staggerDelay } from '../components/styles.js';

// Pending appointments in the order the admin picks (FB-04, sorted by the API);
// newest submission first by default (FB-01). Approve/reject: FR5.
function AdminDashboard() {
  const [appointments, setAppointments] = useState([]);
  const [sort, setSort] = useState('submitted_desc');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      try {
        const data = await appointmentService.getAdminAppointments('Pending', sort);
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
  }, [sort, reloadKey]);

  // Show skeleton rows while the list reloads in the new order.
  const handleSortChange = (event) => {
    setLoading(true);
    setError('');
    setSort(event.target.value);
  };

  const handleRetry = () => {
    setError('');
    setLoading(true);
    setReloadKey((key) => key + 1);
  };

  const handleProcess = async (id, decision) => {
    const verb = decision === 'Approved' ? 'Approve' : 'Reject';
    if (!window.confirm(`${verb} this appointment?`)) return;
    setActionError('');
    setBusyId(id);
    try {
      await appointmentService.processAppointment(id, decision);
      // The list shows Pending only, so a processed appointment leaves it.
      setAppointments((prev) => prev.filter((appointment) => appointment.id !== id));
    } catch (err) {
      setActionError(err.response?.data?.message || 'Unable to process the appointment.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className={pageShell}>
      <Header />
      <main id="main" tabIndex={-1} className={pageMain}>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className={pageHeading}>Pending appointments</h1>
            <p className="mt-1 text-stone-600">
              {loading || error || appointments.length === 0
                ? 'Requests waiting for review.'
                : `${appointments.length} ${appointments.length === 1 ? 'request' : 'requests'} waiting for review.`}
            </p>
          </div>
          <div className="w-full sm:w-72">
            <label htmlFor="sort" className="block text-sm font-medium text-stone-800">
              Sort by
            </label>
            <div className="relative">
              <select
                id="sort"
                value={sort}
                onChange={handleSortChange}
                disabled={loading}
                className={`${fieldInput(false)} cursor-pointer appearance-none pr-10 disabled:cursor-not-allowed disabled:opacity-60`}
              >
                {ADMIN_SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <Icon
                name="chevronDown"
                className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-stone-500"
              />
            </div>
          </div>
        </div>

        {loading && (
          <div className={`${card} divide-y divide-stone-100`} aria-busy="true" aria-label="Loading appointments">
            <AppointmentRowSkeleton />
            <AppointmentRowSkeleton />
            <AppointmentRowSkeleton />
          </div>
        )}

        {!loading && error && <ErrorState message={error} onRetry={handleRetry} />}

        <FormAlert message={actionError} />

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
                  <AdminAppointmentRow
                    appointment={appointment}
                    onApprove={(id) => handleProcess(id, 'Approved')}
                    onReject={(id) => handleProcess(id, 'Rejected')}
                    busy={busyId === appointment.id}
                  />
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
