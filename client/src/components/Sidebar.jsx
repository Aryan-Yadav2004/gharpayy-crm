import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, Users, Calendar, MapPin, LogOut } from 'lucide-react';
import { useUser } from '../UserContext';

const Sidebar = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useUser();

    const navItems = [
        { name: 'Dashboard', path: '/', icon: Home },
        { name: 'Pipeline', path: '/pipeline', icon: Users },
        { name: 'Visits', path: '/visits', icon: Calendar },
        { name: 'Reminders', path: '/reminders', icon: MapPin },
    ];

    return (
        <div className="w-64 bg-white border-r border-slate-200 h-screen flex flex-col">
            <div className="h-16 flex items-center px-6 border-b border-slate-200">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                        <span className="text-white font-bold text-xl">G</span>
                    </div>
                    <span className="text-xl font-bold text-slate-900 tracking-tight">Gharpayy</span>
                </div>
            </div>
            <div className="p-4 flex-1 flex flex-col gap-1">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.path;
                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-colors ${isActive ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
                        >
                            <Icon size={20} className={isActive ? 'text-blue-600' : 'text-slate-400'} />
                            {item.name}
                        </Link>
                    );
                })}
            </div>
            <div className="p-4 border-t border-slate-200">
                <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-3 px-3 py-2">
                        <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold uppercase">
                            {user?.name?.charAt(0) || 'U'}
                        </div>
                        <div className="flex flex-col">
                            <span className="text-sm font-semibold text-slate-800">{user?.name || 'User'}</span>
                            <span className="text-xs text-slate-500 capitalize">{user?.role || 'Guest'}</span>
                        </div>
                    </div>
                    <button
                        onClick={() => { logout(); navigate('/login'); }}
                        className="flex items-center gap-2 text-sm text-red-600 hover:bg-red-50 p-2 rounded-lg font-medium transition-colors w-full"
                    >
                        <LogOut size={16} /> Logout
                    </button>
                </div>
            </div>
        </div >
    );
};

export const Layout = () => {
    return (
        <div className="flex h-screen bg-slate-50 font-sans text-slate-900">
            <Sidebar />
            <div className="flex-1 overflow-auto">
                <Outlet />
            </div>
        </div>
    );
};
