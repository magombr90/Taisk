import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  KanbanSquare,
  List,
  CalendarDays,
  Settings,
  Zap,
  Users,
  Building2,
  LogOut,
  Bot,
} from 'lucide-react';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  { icon: KanbanSquare, label: 'Kanban', path: '/kanban' },
  { icon: List, label: 'Tarefas', path: '/tasks' },
  { icon: CalendarDays, label: 'Agenda', path: '/agenda' },
];

const managementItems = [
  { icon: Users, label: 'Equipe', path: '/team' },
  { icon: Building2, label: 'Setores', path: '/sectors' },
  { icon: Bot, label: 'Agente IA', path: '/ai-agent' },
  { icon: Zap, label: 'Automações', path: '/automations' },
];

export default function AppSidebar() {
  const location = useLocation();

  const NavItem = ({ icon: Icon, label, path }: { icon: any; label: string; path: string }) => {
    const isActive = location.pathname === path;
    return (
      <Link
        to={path}
        className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
          isActive
            ? 'bg-primary/10 text-primary'
            : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
        }`}
      >
        <Icon className="h-4 w-4 shrink-0" />
        <span>{label}</span>
      </Link>
    );
  };

  return (
    <aside className="w-60 h-screen bg-sidebar border-r border-sidebar-border flex flex-col shrink-0">
      {/* Logo */}
      <div className="h-14 flex items-center px-5 border-b border-sidebar-border">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-md bg-primary flex items-center justify-center">
            <Zap className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="font-bold text-foreground text-base tracking-tight">ERP Intel</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-3 mb-2">
          Operacional
        </p>
        {navItems.map(item => (
          <NavItem key={item.path} {...item} />
        ))}

        <div className="pt-4" />
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-3 mb-2">
          Gestão
        </p>
        {managementItems.map(item => (
          <NavItem key={item.path} {...item} />
        ))}
      </nav>

      {/* User */}
      <div className="p-3 border-t border-sidebar-border">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-bold">
            AS
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">Ana Silva</p>
            <p className="text-xs text-muted-foreground truncate">Admin</p>
          </div>
          <Link to="/login" className="text-muted-foreground hover:text-foreground transition-colors">
            <LogOut className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </aside>
  );
}
