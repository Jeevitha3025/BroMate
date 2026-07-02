import { Link, useLocation } from 'wouter';
import { cn } from '@/lib/utils';
import { 
  LayoutDashboard, 
  CalendarCheck, 
  Video, 
  PenTool, 
  BrainCircuit, 
  Share2, 
  CalendarClock, 
  TrendingUp, 
  LineChart, 
  HeartPulse,
  LogOut
} from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/semester-guardian', label: 'Semester Guardian', icon: CalendarCheck },
  { href: '/prompt-to-reel', label: 'Prompt to Reel', icon: Video },
  { href: '/prompt-editor', label: 'Prompt Editor', icon: PenTool },
  { href: '/creator-memory', label: 'Creator Memory', icon: BrainCircuit },
  { href: '/workspaces', label: 'Workspaces', icon: Share2 },
  { href: '/schedule', label: 'Smart Schedule', icon: CalendarClock },
  { href: '/growth-simulator', label: 'Growth Simulator', icon: TrendingUp },
  { href: '/analytics', label: 'Analytics Coach', icon: LineChart },
  { href: '/burnout', label: 'Burnout Monitor', icon: HeartPulse },
];

export function Sidebar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  return (
    <div className="w-64 border-r border-white/5 bg-black h-screen flex flex-col fixed left-0 top-0">
      <div className="h-16 flex items-center px-6">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary-gradient flex items-center justify-center">
            <BrainCircuit className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-xl tracking-tight">BroMato</span>
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto py-6 px-4 space-y-1">
        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200",
                isActive 
                  ? "bg-white/10 text-white" 
                  : "text-white/60 hover:bg-white/5 hover:text-white"
              )}
            >
              <item.icon className={cn("w-5 h-5", isActive ? "text-[#E91E8C]" : "opacity-70")} />
              {item.label}
            </Link>
          );
        })}
      </div>

      <div className="p-4 border-t border-white/5">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold">
            {user?.name?.charAt(0) || 'A'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{user?.name || 'Alex Creator'}</p>
            <p className="text-xs text-white/50 truncate">{user?.email || 'alex@college.edu'}</p>
          </div>
          <button onClick={logout} className="p-2 hover:bg-white/10 rounded-lg text-white/50 hover:text-white transition-colors">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
