import { NavLink } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { BookOpen, BarChart2, Home, LogOut, Ticket, Zap } from 'lucide-react';

const items = [
  { to: 'overview', label: 'Overview', icon: Home },
  { to: 'tickets', label: 'Tickets', icon: Ticket },
  { to: 'analytics', label: 'Analytics', icon: BarChart2 },
  { to: 'knowledge-base', label: 'Knowledge Base', icon: BookOpen },
  { to: 'automation', label: 'Automation', icon: Zap },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const { logout, user } = useAuth();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <aside className="flex min-h-screen flex-col border-r border-slate-800/60 bg-[#08101d] px-4 py-5 text-slate-200 shadow-2xl shadow-slate-950/20 lg:sticky lg:top-0 lg:h-screen">
      <div className="mb-8 flex items-center gap-3 px-2">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-300 ring-1 ring-inset ring-indigo-400/30">
          <Ticket className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-semibold text-white">TicketFlow Pro</p>
          <p className="text-xs text-slate-400">Operations Dashboard</p>
        </div>
      </div>

      <nav className="space-y-2">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === 'overview'}
            className={({ isActive }) => [
              'flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition',
              isActive ? 'bg-white text-slate-950 shadow-lg shadow-black/10' : 'text-slate-400 hover:bg-white/5 hover:text-white',
            ].join(' ')}
          >
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto space-y-4 pt-6">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
          <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Signed in as</p>
          <p className="mt-2 break-all text-sm font-semibold text-white">{user?.email || 'support@company.com'}</p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-transparent px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </aside>
  );
}
