import React from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import OfflineBanner from './OfflineBanner';
import { btnGhost } from '../ui';

function navClass({ isActive }: { isActive: boolean }) {
  return `relative whitespace-nowrap px-3 py-2 text-sm font-semibold transition ${
    isActive
      ? 'text-veygo-ocean after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:bg-veygo-sun'
      : 'text-veygo-ink/60 hover:text-veygo-ink'
  }`;
}

export default function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const onLogout = async () => {
    await logout();
    navigate('/app/login');
  };

  const riderLinks = [
    { to: '/app/rider', label: 'Jobs', end: true },
    { to: '/app/rider/verification', label: 'Verification', end: false },
    { to: '/app/rider/payout', label: 'Payout', end: false },
  ];

  const adminLinks = [
    { to: '/app/admin', label: 'Orders', end: true },
    { to: '/app/admin/riders', label: 'Riders', end: false },
    { to: '/app/admin/orders/new', label: 'New order', end: false },
  ];

  const links = user?.role === 'admin' ? adminLinks : riderLinks;

  return (
    <div className="veygo-app veygo-shell min-h-screen">
      <OfflineBanner />
      <header className="veygo-fade border-b border-veygo-line/70 bg-white/75 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <Link to="/app" className="group flex items-center gap-2.5">
            <img
              src="/logo.png"
              alt=""
              className="h-9 w-9 rounded-lg object-cover object-left ring-2 ring-veygo-sun/70 transition group-hover:ring-veygo-coral"
            />
            <div>
              <div className="font-display text-base font-bold leading-none tracking-tight text-veygo-ink">
                Veygo
              </div>
              <div className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-veygo-ocean">
                KGS · {user?.role === 'admin' ? 'Admin' : 'Rider'}
              </div>
            </div>
          </Link>
          <div className="flex items-center gap-2 text-sm">
            <span className="hidden max-w-[10rem] truncate text-veygo-ink/70 sm:inline">
              {user?.fullName}
            </span>
            <button type="button" onClick={onLogout} className={btnGhost}>
              Log out
            </button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-4 pb-2">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={navClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="veygo-rise mx-auto max-w-5xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
