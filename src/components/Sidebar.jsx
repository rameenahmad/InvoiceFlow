import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FileText, Users, Settings, LogOut } from 'lucide-react';
import { useStore } from '../store/useStore';
import clsx from 'clsx';

const navItems = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Invoices', path: '/invoices', icon: FileText },
  { name: 'Clients', path: '/clients', icon: Users },
  { name: 'Settings', path: '/settings', icon: Settings },
];

export default function Sidebar() {
  const user = useStore((state) => state.user);
  const navigate = useNavigate();

  const handleLogout = () => navigate('/login');

  return (
    <aside className="w-64 bg-surface h-screen flex flex-col fixed left-0 top-0 border-r border-slate-800">
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center font-bold text-white">
          IF
        </div>
        <span className="text-xl font-semibold text-white tracking-wide">InvoiceFlow</span>
      </div>

      <nav className="flex-1 px-4 mt-6 space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 px-4 py-3 rounded-xl transition-colors duration-200',
                isActive
                  ? 'bg-primary/10 text-primary font-medium'
                  : 'text-textSecondary hover:text-white hover:bg-slate-800/50'
              )
            }
          >
            <item.icon className="w-5 h-5" />
            {item.name}
          </NavLink>
        ))}
      </nav>

      <div className="p-3 mx-4 mb-6 mt-auto bg-surface border border-slate-700/50 shadow-lg rounded-xl flex items-center gap-3">
        <div className="w-10 h-10 bg-primary/20 text-primary rounded-full flex items-center justify-center font-bold shrink-0">
          {user.initials}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold text-white truncate">{user.name}</div>
          <div className="text-xs text-textSecondary truncate">{user.email}</div>
        </div>
        <button
          onClick={handleLogout}
          title="Log out"
          className="shrink-0 text-textSecondary hover:text-danger hover:bg-danger/10 p-1.5 rounded-lg transition-colors"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
}
