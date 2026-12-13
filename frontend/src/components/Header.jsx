import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore.js';
import { authService } from '../services/authService.js';
import LogoMark from './LogoMark.jsx';
import Icon from './Icon.jsx';
import { buttonSecondary } from './styles.js';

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
    <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/95 backdrop-blur-sm supports-[backdrop-filter]:bg-white/80">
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
            <div className="hidden text-right leading-tight sm:block">
              <p className="text-sm font-semibold text-stone-900">{user.name}</p>
              <p className="text-xs text-stone-600">{user.role === 'admin' ? 'Administrator' : 'Student'}</p>
            </div>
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
