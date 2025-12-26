import { useState, useEffect } from 'react';
import { Activity, MapPin, Package, Shirt, Calculator, ChefHat, GlassWater, Sparkles, Car, Shield, ShieldCheck, Home, Utensils, Building2, Hotel, Users, X, Plus, UserMinus, Beef, Coffee, Lock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import api from '../../lib/api';
import Badge from '../../components/ui/Badge';

// Özel ikonlar
const WashingMachineIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <circle cx="12" cy="9" r="2.5" />
    <path d="M7 18h10" strokeWidth="2" />
    <path d="M6 6h12" strokeWidth="1.5" />
    <path d="M6 18h12" strokeWidth="1.5" />
  </svg>
);

const DishIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="8" />
    <circle cx="12" cy="12" r="5" fill="none" />
    <path d="M12 7v10" />
    <path d="M7 12h10" />
  </svg>
);

// El ile tabak ikonu (kapalı salon için)
const HandPlatterIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {/* El */}
    <path d="M9 11a3 3 0 0 1 6 0" />
    <path d="M12 8v6" />
    <path d="M10 14h4" />
    {/* Tabak */}
    <circle cx="12" cy="18" r="4" />
    <circle cx="12" cy="18" r="2.5" fill="none" />
  </svg>
);

// Bölge-Departman eşleştirmesi (her bölge için hangi departmanlar uygun)
const locationDepartmentMap: Record<string, string[]> = {
  'DEPO': ['Depo'],
  'ÇAMAŞIRHANE': ['Çamaşır'],
  'MUHASEBE': ['Yönetim'],
  'KASAPHANE': ['Kasap'],
  'BARDAKHANE': ['Bar'],
  'BULAŞIKHANE': ['Bulaşıkçı'],
  'MUTFAK': ['Mutfak'],
  'VALE': ['Vale'],
  'BAR': ['Bar'],
  'GÜVENLİK': ['Güvenlik'],
  'KAPALI SALON': ['Servis', 'Komi'],
  'BAHÇE': ['Servis', 'Komi'],
  'KÖŞK': ['Servis', 'Komi'],
  'GAVRİLLİ 1': ['Servis', 'Komi'],
  'GAVRİLLİ 2': ['Servis', 'Komi'],
};

// Bölge renkleri ve ikonları - Modern, anlamlı simgeler ve renkler
const areaConfig: Record<string, { icon: any; bgColor: string; borderColor: string; textColor: string }> = {
  depo: {
    icon: Package,
    bgColor: 'bg-slate-50 dark:bg-slate-900/40',
    borderColor: 'border-slate-300 dark:border-slate-700',
    textColor: 'text-slate-800 dark:text-slate-100'
  },
  çamaşırhane: {
    icon: WashingMachineIcon,
    bgColor: 'bg-blue-50 dark:bg-blue-900/40',
    borderColor: 'border-blue-300 dark:border-blue-700',
    textColor: 'text-blue-800 dark:text-blue-100'
  },
  muhasebe: {
    icon: Calculator,
    bgColor: 'bg-emerald-50 dark:bg-emerald-900/40',
    borderColor: 'border-emerald-300 dark:border-emerald-700',
    textColor: 'text-emerald-800 dark:text-emerald-100'
  },
  kasaphane: {
    icon: Beef,
    bgColor: 'bg-red-50 dark:bg-red-900/40',
    borderColor: 'border-red-300 dark:border-red-700',
    textColor: 'text-red-800 dark:text-red-100'
  },
  bardakhane: {
    icon: GlassWater,
    bgColor: 'bg-purple-50 dark:bg-purple-900/40',
    borderColor: 'border-purple-300 dark:border-purple-700',
    textColor: 'text-purple-800 dark:text-purple-100'
  },
  bulaşıkhane: {
    icon: WashingMachineIcon,
    bgColor: 'bg-cyan-50 dark:bg-cyan-900/40',
    borderColor: 'border-cyan-300 dark:border-cyan-700',
    textColor: 'text-cyan-800 dark:text-cyan-100'
  },
  mutfak: {
    icon: ChefHat,
    bgColor: 'bg-orange-50 dark:bg-orange-900/40',
    borderColor: 'border-orange-300 dark:border-orange-700',
    textColor: 'text-orange-800 dark:text-orange-100'
  },
  vale: {
    icon: Car,
    bgColor: 'bg-indigo-50 dark:bg-indigo-900/40',
    borderColor: 'border-indigo-300 dark:border-indigo-700',
    textColor: 'text-indigo-800 dark:text-indigo-100'
  },
  bar: {
    icon: GlassWater,
    bgColor: 'bg-purple-50 dark:bg-purple-900/40',
    borderColor: 'border-purple-300 dark:border-purple-700',
    textColor: 'text-purple-800 dark:text-purple-100'
  },
  güvenlik: {
    icon: ShieldCheck,
    bgColor: 'bg-slate-900 dark:bg-slate-800',
    borderColor: 'border-slate-700 dark:border-slate-600',
    textColor: 'text-white dark:text-slate-100'
  },
  'kapalı salon': {
    icon: HandPlatterIcon,
    bgColor: 'bg-amber-50 dark:bg-amber-900/40',
    borderColor: 'border-amber-300 dark:border-amber-700',
    textColor: 'text-amber-800 dark:text-amber-100'
  },
  bahçe: {
    icon: Utensils,
    bgColor: 'bg-green-50 dark:bg-green-900/40',
    borderColor: 'border-green-300 dark:border-green-700',
    textColor: 'text-green-800 dark:text-green-100'
  },
  köşk: {
    icon: Home,
    bgColor: 'bg-rose-50 dark:bg-rose-900/40',
    borderColor: 'border-rose-300 dark:border-rose-700',
    textColor: 'text-rose-800 dark:text-rose-100'
  },
  'gavrilli 1': {
    icon: DishIcon,
    bgColor: 'bg-teal-50 dark:bg-teal-900/40',
    borderColor: 'border-teal-300 dark:border-teal-700',
    textColor: 'text-teal-800 dark:text-teal-100'
  },
  'gavrilli 2': {
    icon: DishIcon,
    bgColor: 'bg-teal-50 dark:bg-teal-900/40',
    borderColor: 'border-teal-300 dark:border-teal-700',
    textColor: 'text-teal-800 dark:text-teal-100'
  }
};

interface Employee {
  id: string;
  name: string;
  email: string;
  department?: {
    id: string;
    name: string;
  };
  location?: string;
}

const AreaBox = ({ 
  name, 
  className = '', 
  icon: Icon, 
  isVertical = false,
  employeeCount = 0,
  onClick
}: { 
  name: string; 
  className?: string; 
  icon?: any; 
  isVertical?: boolean;
  employeeCount?: number;
  onClick?: () => void;
}) => {
  const config = areaConfig[name.toLowerCase()] || {
    icon: MapPin,
    bgColor: 'bg-gray-200 dark:bg-gray-700',
    borderColor: 'border-gray-400 dark:border-gray-500',
    textColor: 'text-gray-800 dark:text-gray-200'
  };
  const IconComponent = Icon || config.icon;
  const isBar = name.toUpperCase() === 'BAR';

  return (
    <div
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          onClick?.();
        }
      }}
      className={`
        relative group
        ${isBar ? 'overflow-hidden' : ''}
        ${config.bgColor}
        rounded-md border-2 ${config.borderColor}
        shadow-sm
        hover:shadow-md
        hover:border-opacity-100
        transition-all duration-200
        cursor-pointer
        ${className}
      `}
    >
      {/* Bar için bar efekti */}
      {isBar && (
        <>
          {/* Arka plan bar efekti */}
          <div className="absolute inset-0 bg-gradient-to-r from-purple-700 via-purple-600 to-purple-700 opacity-90"></div>
          {/* Üst üste çizgiler - bar efekti */}
          <div className="absolute inset-0 opacity-20">
            <div className="h-full flex flex-col justify-around">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-px bg-white/30"></div>
              ))}
            </div>
          </div>
        </>
      )}
      
      {/* Content */}
      <div className={`relative h-full flex ${isVertical ? 'flex-col items-center justify-center' : isBar ? 'flex-row items-center justify-center gap-2' : 'flex-col items-center justify-center'} ${isBar ? 'px-4 py-2' : 'p-3'} gap-2`}>
        {IconComponent && (
          <IconComponent className={`${isBar ? 'w-5 h-5' : 'w-6 h-6'} ${config.textColor} ${isBar ? 'opacity-100' : 'opacity-80'} group-hover:opacity-100 transition-opacity duration-200`} />
        )}
        <span 
          className={`${config.textColor} font-semibold text-center leading-tight ${isVertical ? 'text-base' : isBar ? 'text-sm font-bold' : 'text-base md:text-lg'}`}
          style={isVertical ? { writingMode: 'vertical-rl', textOrientation: 'mixed' } : {}}
        >
          {name}
        </span>
        {/* Çalışan sayısı */}
        {employeeCount > 0 && (
          <div className={`absolute ${isBar ? 'top-1 right-1' : 'bottom-1 right-1'} ${isBar ? 'bg-purple-700/90 border border-purple-500' : 'bg-white/80 dark:bg-gray-800/80'} rounded-full px-2 py-0.5 text-xs font-bold flex items-center gap-1 ${isBar ? 'text-white' : config.textColor}`}>
            <Users className={`w-3 h-3 ${isBar ? 'text-white' : ''}`} />
            {employeeCount}
          </div>
        )}
      </div>
    </div>
  );
};

export default function AdminRealtime() {
  const [locationCounts, setLocationCounts] = useState<Record<string, number>>({});
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
  const [locationEmployees, setLocationEmployees] = useState<Employee[]>([]);
  const [allEmployees, setAllEmployees] = useState<Employee[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadLocationCounts();
    loadAllEmployees();
  }, []);

  const loadLocationCounts = async () => {
    try {
      const res = await api.get('/locations/counts');
      setLocationCounts(res.data);
    } catch (error) {
      console.error('Error loading location counts:', error);
    }
  };

  const loadAllEmployees = async () => {
    try {
      const res = await api.get('/locations/employees/all');
      setAllEmployees(res.data);
    } catch (error) {
      console.error('Error loading all employees:', error);
    }
  };

  const handleAreaClick = async (locationName: string) => {
    setSelectedLocation(locationName);
    setShowModal(true);
    setLoading(true);
    try {
      const res = await api.get(`/locations/${encodeURIComponent(locationName)}/employees`);
      // Sadece bu bölgeye uygun departmanlardan çalışanları filtrele
      const allowedDepartments = locationDepartmentMap[locationName] || [];
      const filteredEmployees = res.data.filter((emp: Employee) => {
        // Eğer departman bilgisi yoksa veya izin verilen departmanlar listesinde değilse filtrele
        if (!emp.department) return false;
        return allowedDepartments.includes(emp.department.name);
      });
      setLocationEmployees(filteredEmployees);
    } catch (error) {
      console.error('Error loading location employees:', error);
      setLocationEmployees([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignEmployee = async (employeeId: string) => {
    if (!selectedLocation) return;
    try {
      await api.post(`/locations/${encodeURIComponent(selectedLocation)}/assign`, { userId: employeeId });
      await loadLocationCounts();
      await handleAreaClick(selectedLocation); // Refresh employee list
      await loadAllEmployees(); // Refresh all employees list
    } catch (error) {
      console.error('Error assigning employee:', error);
      alert('Çalışan atanırken bir hata oluştu');
    }
  };

  const handleRemoveEmployee = async (employeeId: string) => {
    if (!selectedLocation) return;
    try {
      await api.delete(`/locations/${encodeURIComponent(selectedLocation)}/remove/${employeeId}`);
      await loadLocationCounts();
      await handleAreaClick(selectedLocation); // Refresh employee list
      await loadAllEmployees(); // Refresh all employees list
    } catch (error) {
      console.error('Error removing employee:', error);
      alert('Çalışan kaldırılırken bir hata oluştu');
    }
  };

  const getEmployeeCount = (locationName: string): number => {
    return locationCounts[locationName] || 0;
  };

  const getAvailableEmployees = () => {
    if (!selectedLocation) return [];
    const allowedDepartments = locationDepartmentMap[selectedLocation] || [];
    return allEmployees.filter(emp => {
      // Zaten bu bölgede olan çalışanları göster
      if (emp.location === selectedLocation) return false;
      // Sadece bu bölgeye uygun departmanlardan çalışanları göster
      if (!emp.department) return false;
      return allowedDepartments.includes(emp.department.name);
    });
  };

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
          <Activity className="w-6 h-6 text-green-600 dark:text-green-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-stone-800 dark:text-stone-100">Anlık Takip</h1>
          <p className="text-sm text-stone-600 dark:text-stone-400">Tesis Yerleşim Planı</p>
        </div>
      </div>

      <Card className="bg-white dark:bg-gray-800 border-2 border-stone-200 dark:border-gray-700 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-green-600" />
            <span>Tesis Yerleşim Haritası</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative bg-white dark:bg-gray-900 rounded-lg p-4 border-2 border-stone-300 dark:border-gray-600 shadow-inner">
            {/* Floor Plan Container - Kroki stili */}
            <div className="grid grid-cols-12 gap-2 h-[600px]">
              
              {/* Sol Kolon - Depo ve Alt Bölümler */}
              <div className="col-span-2 flex flex-col gap-2">
                <AreaBox 
                  name="DEPO" 
                  className="flex-1" 
                  employeeCount={getEmployeeCount('DEPO')}
                  onClick={() => handleAreaClick('DEPO')}
                />
                
                {/* Çamaşırhane, Muhasebe, Kasaphane */}
                <div className="flex-1 flex flex-col gap-1">
                  <AreaBox 
                    name="ÇAMAŞIRHANE" 
                    className="flex-1" 
                    employeeCount={getEmployeeCount('ÇAMAŞIRHANE')}
                    onClick={() => handleAreaClick('ÇAMAŞIRHANE')}
                  />
                  <AreaBox 
                    name="MUHASEBE" 
                    className="flex-1" 
                    employeeCount={getEmployeeCount('MUHASEBE')}
                    onClick={() => handleAreaClick('MUHASEBE')}
                  />
                  <AreaBox 
                    name="KASAPHANE" 
                    className="flex-1" 
                    employeeCount={getEmployeeCount('KASAPHANE')}
                    onClick={() => handleAreaClick('KASAPHANE')}
                  />
                </div>
                
                <AreaBox 
                  name="DEPO" 
                  className="flex-1" 
                  employeeCount={getEmployeeCount('DEPO')}
                  onClick={() => handleAreaClick('DEPO')}
                />
              </div>

              {/* Orta Sol Kolon */}
              <div className="col-span-3 flex flex-col gap-2">
                <AreaBox 
                  name="BARDAKHANE" 
                  className="h-20" 
                  employeeCount={getEmployeeCount('BARDAKHANE')}
                  onClick={() => handleAreaClick('BARDAKHANE')}
                />
                <AreaBox 
                  name="BULAŞIKHANE" 
                  className="h-20" 
                  employeeCount={getEmployeeCount('BULAŞIKHANE')}
                  onClick={() => handleAreaClick('BULAŞIKHANE')}
                />
                <AreaBox 
                  name="MUTFAK" 
                  className="flex-1" 
                  employeeCount={getEmployeeCount('MUTFAK')}
                  onClick={() => handleAreaClick('MUTFAK')}
                />
                
                {/* Vale ve Güvenlik */}
                <div className="h-24 flex gap-1">
                  <AreaBox 
                    name="VALE" 
                    className="flex-1" 
                    employeeCount={getEmployeeCount('VALE')}
                    onClick={() => handleAreaClick('VALE')}
                  />
                  <AreaBox 
                    name="GÜVENLİK" 
                    className="flex-1" 
                    employeeCount={getEmployeeCount('GÜVENLİK')}
                    onClick={() => handleAreaClick('GÜVENLİK')}
                  />
                </div>
                
                <AreaBox 
                  name="GAVRİLLİ 2" 
                  className="flex-1" 
                  employeeCount={getEmployeeCount('GAVRİLLİ 2')}
                  onClick={() => handleAreaClick('GAVRİLLİ 2')}
                />
              </div>

              {/* Sağ Ana Bölge */}
              <div className="col-span-7 flex gap-2">
                {/* Sol taraf - Kapalı Salon, Bahçe, Köşk */}
                <div className="flex-1 flex flex-col gap-2">
                  <AreaBox 
                    name="KAPALI SALON" 
                    className="h-32" 
                    employeeCount={getEmployeeCount('KAPALI SALON')}
                    onClick={() => handleAreaClick('KAPALI SALON')}
                  />
                  
                  <AreaBox 
                    name="BAHÇE" 
                    className="flex-1" 
                    employeeCount={getEmployeeCount('BAHÇE')}
                    onClick={() => handleAreaClick('BAHÇE')}
                  />
                  
                  <div className="h-40 relative">
                    <AreaBox 
                      name="KÖŞK" 
                      className="h-full" 
                      employeeCount={getEmployeeCount('KÖŞK')}
                      onClick={() => handleAreaClick('KÖŞK')}
                    />
                    {/* Köşk içindeki Bar */}
                    <div className="absolute bottom-2 left-4">
                      <AreaBox 
                        name="BAR" 
                        className="px-4 py-2 min-w-[140px] shadow-lg border-2" 
                        employeeCount={getEmployeeCount('BAR')}
                        onClick={() => handleAreaClick('BAR')}
                      />
                    </div>
                  </div>
                </div>
                
                {/* Sağ taraf - Gavrilli 1 (Birleşik) */}
                <AreaBox 
                  name="GAVRİLLİ 1" 
                  className="w-24" 
                  isVertical 
                  employeeCount={getEmployeeCount('GAVRİLLİ 1')}
                  onClick={() => handleAreaClick('GAVRİLLİ 1')}
                />
              </div>
            </div>
          </div>

          {/* Açıklama */}
          <div className="mt-6 p-4 bg-stone-100 dark:bg-gray-800 rounded-lg border border-stone-200 dark:border-gray-700">
            <p className="text-sm text-stone-600 dark:text-stone-400">
              <strong className="text-stone-800 dark:text-stone-200">Not:</strong> Bölgelere tıklayarak çalışanları görüntüleyebilir ve atama yapabilirsiniz.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Modal - Çalışan Listesi */}
      {showModal && selectedLocation && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowModal(false)}>
          <Card 
            className="w-full max-w-2xl max-h-[80vh] overflow-hidden bg-white dark:bg-gray-800"
            onClick={(e) => e.stopPropagation()}
          >
            <CardHeader className="flex flex-row items-center justify-between pb-4 border-b">
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-green-600" />
                <span>{selectedLocation} - Çalışanlar</span>
              </CardTitle>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </CardHeader>
            <CardContent className="p-6 overflow-y-auto max-h-[60vh]">
              {loading ? (
                <div className="text-center py-8">Yükleniyor...</div>
              ) : (
                <div className="space-y-4">
                  {/* Mevcut Çalışanlar */}
                  <div>
                    <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                      <Users className="w-5 h-5" />
                      Bu Bölgedeki Çalışanlar ({locationEmployees.length})
                    </h3>
                    {locationEmployees.length === 0 ? (
                      <p className="text-sm text-gray-500 dark:text-gray-400">Bu bölgede henüz çalışan yok.</p>
                    ) : (
                      <div className="space-y-2">
                        {locationEmployees.map((emp) => (
                          <div
                            key={emp.id}
                            className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                                <Users className="w-5 h-5 text-green-600 dark:text-green-400" />
                              </div>
                              <div>
                                <p className="font-medium text-stone-800 dark:text-stone-200">{emp.name}</p>
                                {emp.department && (
                                  <p className="text-sm text-gray-500 dark:text-gray-400">{emp.department.name}</p>
                                )}
                              </div>
                            </div>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleRemoveEmployee(emp.id)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                            >
                              <UserMinus className="w-4 h-4 mr-1" />
                              Kaldır
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Çalışan Ekle */}
                  <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                    <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                      <Plus className="w-5 h-5" />
                      Çalışan Ekle
                    </h3>
                    {getAvailableEmployees().length === 0 ? (
                      <p className="text-sm text-gray-500 dark:text-gray-400">Atanabilecek çalışan yok.</p>
                    ) : (
                      <div className="space-y-2 max-h-60 overflow-y-auto">
                        {getAvailableEmployees().map((emp) => (
                          <div
                            key={emp.id}
                            className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                                <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                              </div>
                              <div>
                                <p className="font-medium text-stone-800 dark:text-stone-200">{emp.name}</p>
                                {emp.department && (
                                  <p className="text-sm text-gray-500 dark:text-gray-400">{emp.department.name}</p>
                                )}
                                {emp.location && (
                                  <Badge variant="outline" className="text-xs mt-1">
                                    {emp.location}
                                  </Badge>
                                )}
                              </div>
                            </div>
                            <Button
                              size="sm"
                              onClick={() => handleAssignEmployee(emp.id)}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              <Plus className="w-4 h-4 mr-1" />
                              Ata
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
