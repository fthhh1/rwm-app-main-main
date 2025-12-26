import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  FileText, 
  BarChart3, 
  Activity, 
  Settings,
  LogOut,
  Bell
} from 'lucide-react';
import Badge from '../components/ui/Badge';

// Logo'yu import et
const logoUrl = '/logo.png';

const menuItems = [
  { path: '/admin/dashboard', label: 'Genel Bakış', icon: LayoutDashboard },
  { path: '/admin/employees', label: 'Çalışanlar', icon: Users },
  { path: '/admin/shifts', label: 'Vardiya Yönetimi', icon: Calendar },
  { path: '/admin/leave', label: 'İzin Yönetimi', icon: FileText },
  { path: '/admin/labor-allocation', label: 'İş Yükü Dengesi', icon: BarChart3 },
  { path: '/admin/realtime', label: 'Anlık Takip', icon: Activity },
  { path: '/admin/settings', label: 'Ayarlar', icon: Settings },
];

export default function AdminLayout() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-stone-50 to-amber-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="flex">
        {/* Sidebar */}
        <aside className="w-72 bg-gradient-to-b from-stone-100 to-amber-50 dark:from-gray-800 dark:to-gray-900 border-r border-stone-200 dark:border-gray-700 min-h-screen shadow-lg">
          <div className="p-8 border-b border-stone-200 dark:border-gray-700 bg-gradient-to-b from-white/50 to-transparent">
            <div className="flex flex-col items-center">
              <div className="mb-4 w-full flex items-center justify-center">
                <img 
                  src={logoUrl}
                  alt="Sini Köşk Logo" 
                  className="object-contain rounded-2xl transition-all duration-300 hover:scale-105"
                  style={{ 
                    display: 'block', 
                    width: '200px', 
                    height: '200px', 
                    maxWidth: '200px',
                    objectFit: 'contain'
                  }}
                  onLoad={() => console.log('✅ Logo yüklendi')}
                  onError={(e) => {
                    console.error('❌ Logo yüklenemedi');
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                  }}
                />
              </div>
              <h1 className="text-lg font-bold text-stone-800 dark:text-stone-200 text-center tracking-wide uppercase mt-2">
                YÖNETİM PANELİ
              </h1>
            </div>
          </div>
          <nav className="p-4 space-y-2 mt-4">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-green-600 to-green-700 text-white shadow-lg shadow-green-500/30 font-medium transform scale-[1.02]'
                      : 'text-stone-700 dark:text-stone-300 hover:bg-white/60 dark:hover:bg-gray-700/50 hover:shadow-md hover:transform hover:scale-[1.01]'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-stone-600 dark:text-stone-400'}`} />
                  <span className="font-medium">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1">
          {/* Header */}
          <header className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-b border-stone-200 dark:border-gray-700 px-8 py-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-amber-600 via-amber-700 to-amber-800 bg-clip-text text-transparent tracking-wider uppercase">
                SİNİ ÇALIŞAN MERKEZİ
              </h1>
              <div className="flex items-center gap-4">
                <Link to="/staff/notifications" className="relative p-2 rounded-lg hover:bg-stone-100 dark:hover:bg-gray-700 transition-colors">
                  <Bell className="w-5 h-5 text-stone-600 dark:text-stone-400" />
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white dark:border-gray-800"></span>
                </Link>
                <div className="flex items-center gap-3 pl-4 border-l border-stone-200 dark:border-gray-700">
                  <div className="text-right">
                    <p className="text-sm font-semibold text-stone-800 dark:text-stone-200">{user?.name}</p>
                    <p className="text-xs text-stone-500 dark:text-stone-400">{user?.role}</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="p-2 text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </header>

          {/* Page Content */}
          <Outlet />
        </main>
      </div>
    </div>
  );
}

