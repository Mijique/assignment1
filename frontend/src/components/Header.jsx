import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore.js';
import { authService } from '../services/authService.js';
import LogoMark from './LogoMark.jsx';
import Icon from './Icon.jsx';
import { buttonSecondary, motionState } from './styles.js';

function Header() {
  const user = useAuthStore((state) => state.user);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch {
      // Logout is stateless; the token is discarded locally either way.
    }
    clearAuth();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-20 border-b border-stone-200 bg-white">
      <a
        href="#main"
        className="sr-only rounded-md bg-teal-700 px-3 py-2 text-sm font-semibold text-white focus:not-sr-only focus:absolute focus:top-2 focus:left-2"
      >
        Skip to main content
      </a>
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          to={user?.role === 'admin' ? '/admin' : '/'}
          className="flex items-center gap-2.5 rounded-md text-teal-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700"
        >
          <LogoMark className="size-8" />
          <span className="leading-tight">
            <span className="block text-base font-semibold tracking-tight text-stone-900">Counselling</span>
            <span className="block text-xs font-medium text-stone-600">Appointments</span>
          </span>
        </Link>
        {user && (
          <div className="flex items-center gap-3">
            {user.role === 'student' ? (
              // FB-02: the student's name opens their profile; phones show the icon only.
              <Link
                to="/profile"
                title="My profile"
                className={`flex min-h-11 min-w-11 items-center justify-center gap-2.5 rounded-lg px-2 hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-teal-700 ${motionState}`}
              >
                <span className="sr-only sm:not-sr-only sm:text-right sm:leading-tight">
                  <span className="block text-sm font-semibold text-stone-900">{user.name}</span>
                  <span className="block text-xs text-stone-600">My profile</span>
                </span>
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-teal-50 text-teal-800 ring-1 ring-teal-700/15">
                  <Icon name="user" className="size-4.5" />
                </span>
              </Link>
            ) : (
              <div className="hidden text-right leading-tight sm:block">
                <p className="text-sm font-semibold text-stone-900">{user.name}</p>
                <p className="text-xs text-stone-600">Administrator</p>
              </div>
            )}
            <button type="button" onClick={handleLogout} className={buttonSecondary}>
              <Icon name="logout" className="size-4" />
              Log out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

export default Header;
