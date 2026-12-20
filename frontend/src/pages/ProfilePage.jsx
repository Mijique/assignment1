import { useEffect, useState } from 'react';
import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import BackLink from '../components/BackLink.jsx';
import DetailRow from '../components/DetailRow.jsx';
import ErrorState from '../components/ErrorState.jsx';
import Icon from '../components/Icon.jsx';
import Spinner from '../components/Spinner.jsx';
import { authService } from '../services/authService.js';
import { card, motionReveal, pageHeading, pageNarrow, pageShell } from '../components/styles.js';

// FB-02: the logged-in student's own profile. Read-only; accounts are seeded.
function ProfilePage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      try {
        const data = await authService.getMe();
        if (!ignore) setUser(data.user);
      } catch (err) {
        if (!ignore) setError(err.response?.data?.message || 'Unable to load your profile.');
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
      <main id="main" tabIndex={-1} className={pageNarrow}>
        <BackLink to="/">Back to my appointments</BackLink>
        <h1 className={pageHeading}>My profile</h1>

        {loading && <Spinner label="Loading your profile" />}

        {!loading && error && (
          <div className="mt-8">
            <ErrorState title="We couldn't load your profile" message={error} onRetry={handleRetry} />
          </div>
        )}

        {!loading && !error && user && (
          <div className={`${card} mt-8 p-5 sm:p-7 ${motionReveal}`}>
            <div className="flex items-center gap-3 pb-4">
              <span
                className="grid size-12 shrink-0 place-items-center rounded-full bg-teal-50 text-teal-800 ring-1 ring-teal-700/15"
                aria-hidden="true"
              >
                <Icon name="user" className="size-6" />
              </span>
              <h2 className="min-w-0 text-lg font-semibold break-words text-stone-900">{user.name}</h2>
            </div>
            <dl className="divide-y divide-stone-100 border-t border-stone-100">
              <DetailRow label="Student ID">{user.student_no || '—'}</DetailRow>
              <DetailRow label="Faculty">{user.faculty || '—'}</DetailRow>
              <DetailRow label="Email">{user.email || '—'}</DetailRow>
            </dl>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

export default ProfilePage;
