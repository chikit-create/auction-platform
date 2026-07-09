import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const onLogout = async () => {
    await logout();
    navigate('/');
  };

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm transition-colors ${isActive ? 'text-accent' : 'text-ink hover:text-accent'}`;

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bone/85 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link to="/" className="flex items-baseline gap-2">
          <span className="font-display text-2xl font-semibold tracking-tight text-ink">
            Hammer
          </span>
          <span className="hidden text-[10px] uppercase tracking-[0.2em] text-muted sm:inline">
            Auction House
          </span>
        </Link>

        <nav className="flex items-center gap-5">
          <NavLink to="/" className={navClass} end>
            Auctions
          </NavLink>
          {user && (
            <NavLink to="/dashboard" className={navClass}>
              Dashboard
            </NavLink>
          )}
          {user?.role === 'admin' && (
            <NavLink to="/admin" className={navClass}>
              Admin
            </NavLink>
          )}

          {user ? (
            <div className="flex items-center gap-3">
              <Link to="/create" className="btn-primary hidden sm:inline-flex">
                Sell an item
              </Link>
              <button onClick={onLogout} className="btn-ghost">
                Log out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="btn-ghost">
                Log in
              </Link>
              <Link to="/register" className="btn-dark">
                Sign up
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
