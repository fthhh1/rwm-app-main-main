import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Users, Calendar, FileText, RefreshCw, TrendingUp, Clock, Send, X, Check } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6'];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<any>(null);
  const [chartData, setChartData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [departmentStats, setDepartmentStats] = useState<any[]>([]);
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [notificationMode, setNotificationMode] = useState<'all' | 'selected'>('all');
  const [employees, setEmployees] = useState<any[]>([]);
  const [selectedEmployees, setSelectedEmployees] = useState<string[]>([]);
  const [notificationTitle, setNotificationTitle] = useState('');
  const [notificationMessage, setNotificationMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [showSwapModal, setShowSwapModal] = useState(false);
  const [swapRequests, setSwapRequests] = useState<any[]>([]);
  const [loadingSwaps, setLoadingSwaps] = useState(false);

  useEffect(() => {
    loadData();
    loadEmployees();
    // Kritik anlar için daha sık yenileme (5 saniye)
    const interval = setInterval(loadData, 5000);
    
    // Window focus olduğunda da yenile (kullanıcı başka sayfadan döndüğünde)
    const handleFocus = () => {
      loadData();
      loadEmployees();
    };
    window.addEventListener('focus', handleFocus);
    
    // Vardiya güncellendiğinde dashboard'ı yenile
    const handleShiftUpdate = () => {
      loadData();
    };
    window.addEventListener('shiftUpdated', handleShiftUpdate);
    
    // Çalışan güncellendiğinde (departman atandığında) dashboard'ı yenile
    const handleUserUpdate = () => {
      loadData();
      loadEmployees();
    };
    window.addEventListener('userUpdated', handleUserUpdate);
    
    // Muhasebe panelinden refresh geldiğinde de yenile
    const handleRefreshMuhasebe = () => {
      loadData();
      loadEmployees();
    };
    window.addEventListener('refreshMuhasebe', handleRefreshMuhasebe);
    
    // Swap request güncellendiğinde yenile
    const handleSwapUpdate = () => {
      if (showSwapModal) {
        loadSwapRequests();
      }
      loadData();
    };
    window.addEventListener('swapUpdated', handleSwapUpdate);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('shiftUpdated', handleShiftUpdate);
      window.removeEventListener('userUpdated', handleUserUpdate);
      window.removeEventListener('refreshMuhasebe', handleRefreshMuhasebe);
      window.removeEventListener('swapUpdated', handleSwapUpdate);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadData = async () => {
    try {
      const [summaryRes, chartRes, usersRes] = await Promise.all([
        api.get('/admin/realtime/summary'),
        api.get('/admin/realtime/chart?days=7'),
        api.get('/users?role=STAFF'),
      ]);
      setStats(summaryRes.data);
      setChartData(chartRes.data);
      
      // Departman bazında çalışan istatistikleri - güncel verilerle
      updateDepartmentStats(usersRes.data);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateDepartmentStats = (users: any[]) => {
    const deptCounts: Record<string, { count: number; color: string }> = {};
    
    users.forEach((user: any) => {
      const deptName = user.department?.name || 'Departmansız';
      if (!deptCounts[deptName]) {
        deptCounts[deptName] = {
          count: 0,
          color: user.department?.color || '#3b82f6',
        };
      }
      deptCounts[deptName].count += 1;
    });
    
    const deptStats = Object.entries(deptCounts)
      .map(([name, data]) => ({
        name,
        value: data.count,
        color: data.color,
      }))
      .sort((a, b) => b.value - a.value);
    
    setDepartmentStats(deptStats);
  };

  const loadEmployees = async () => {
    try {
      const res = await api.get('/users?role=STAFF');
      setEmployees(res.data);
      // Çalışanlar yüklendiğinde departman istatistiklerini de güncelle
      updateDepartmentStats(res.data);
    } catch (error) {
      console.error('Failed to load employees:', error);
    }
  };

  const loadSwapRequests = async () => {
    setLoadingSwaps(true);
    try {
      const res = await api.get('/swap-requests');
      setSwapRequests(res.data);
    } catch (error) {
      console.error('Failed to load swap requests:', error);
    } finally {
      setLoadingSwaps(false);
    }
  };

  const handleOpenSwapModal = () => {
    setShowSwapModal(true);
    loadSwapRequests();
  };

  const handleApproveSwap = async (swapId: string) => {
    try {
      await api.put(`/swap-requests/${swapId}/approve`);
      await loadSwapRequests();
      await loadData();
      window.dispatchEvent(new CustomEvent('swapUpdated'));
    } catch (error: any) {
      alert(error.response?.data?.error || 'Vardiya takası onaylanırken bir hata oluştu');
    }
  };

  const handleRejectSwap = async (swapId: string) => {
    try {
      await api.put(`/swap-requests/${swapId}/reject`);
      await loadSwapRequests();
      await loadData();
      window.dispatchEvent(new CustomEvent('swapUpdated'));
    } catch (error: any) {
      alert(error.response?.data?.error || 'Vardiya takası reddedilirken bir hata oluştu');
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const formatTime = (time: string) => {
    return time.substring(0, 5);
  };

  const toggleEmployeeSelection = (employeeId: string) => {
    setSelectedEmployees((prev) =>
      prev.includes(employeeId)
        ? prev.filter((id) => id !== employeeId)
        : [...prev, employeeId]
    );
  };

  const handleSendNotification = async () => {
    if (!notificationTitle.trim() || !notificationMessage.trim()) {
      alert('Lütfen başlık ve mesaj alanlarını doldurun.');
      return;
    }

    if (notificationMode === 'selected' && selectedEmployees.length === 0) {
      alert('Lütfen en az bir çalışan seçin.');
      return;
    }

    setSending(true);
    try {
      const payload: any = {
        title: notificationTitle,
        message: notificationMessage,
        type: 'SYSTEM',
      };

      if (notificationMode === 'selected') {
        payload.userIds = selectedEmployees;
      }

      await api.post('/notifications/send', payload);
      
      alert('Bildirim başarıyla gönderildi!');
      setShowNotificationModal(false);
      setNotificationTitle('');
      setNotificationMessage('');
      setSelectedEmployees([]);
      setNotificationMode('all');
    } catch (error: any) {
      console.error('Failed to send notification:', error);
      alert(error.response?.data?.error || 'Bildirim gönderilirken bir hata oluştu.');
    } finally {
      setSending(false);
    }
  };


  if (loading) {
    return <div className="text-center py-8">Yükleniyor...</div>;
  }

  const kpiCards = [
    {
      title: 'Toplam Çalışan',
      value: stats?.totalEmployees || 0,
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      path: '/admin/employees',
    },
    {
      title: 'Aktif Vardiyalar',
      value: stats?.activeShifts || 0,
      icon: Calendar,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      path: '/admin/shifts',
    },
    {
      title: 'Bekleyen İzinler',
      value: stats?.pendingLeaves || 0,
      icon: FileText,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
      path: '/admin/leave',
    },
    {
      title: 'Vardiya Takası',
      value: stats?.pendingSwaps || 0,
      icon: RefreshCw,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      path: null, // Modal açılacak, path yok
      onClick: handleOpenSwapModal,
    },
  ];

  // Pie Chart için departman istatistiklerini kullan (departmentStats ile aynı veri)
  const pieData = departmentStats.map((dept) => ({
    name: dept.name,
    value: dept.value,
  }));

  return (
    <>
      {/* Bildirim Gönderme Modal */}
      {showNotificationModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-2xl m-4 max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Send className="w-5 h-5" />
                  Bildirim Gönder
                </CardTitle>
                <button
                  onClick={() => setShowNotificationModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Gönderim Modu Seçimi */}
              <div>
                <label className="block text-sm font-medium mb-2">Gönderim Modu</label>
                <div className="flex gap-2">
                  <Button
                    variant={notificationMode === 'all' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => {
                      setNotificationMode('all');
                      setSelectedEmployees([]);
                    }}
                    className="flex-1"
                  >
                    Tüm Çalışanlara
                  </Button>
                  <Button
                    variant={notificationMode === 'selected' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setNotificationMode('selected')}
                    className="flex-1"
                  >
                    Seçili Çalışanlara
                  </Button>
                </div>
              </div>

              {/* Çalışan Seçimi */}
              {notificationMode === 'selected' && (
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Çalışan Seç ({selectedEmployees.length} seçili)
                  </label>
                  <div className="border rounded-lg p-4 max-h-64 overflow-y-auto space-y-2">
                    {employees.map((emp) => (
                      <div
                        key={emp.id}
                        className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors ${
                          selectedEmployees.includes(emp.id)
                            ? 'bg-blue-50 border-2 border-blue-500'
                            : 'border-2 border-transparent hover:bg-gray-50'
                        }`}
                        onClick={() => toggleEmployeeSelection(emp.id)}
                      >
                        <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                          selectedEmployees.includes(emp.id)
                            ? 'bg-blue-500 border-blue-500'
                            : 'border-gray-300'
                        }`}>
                          {selectedEmployees.includes(emp.id) && (
                            <Check className="w-3 h-3 text-white" />
                          )}
                        </div>
                        {emp.avatarUrl ? (
                          <img
                            src={`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}${emp.avatarUrl}`}
                            alt={emp.name}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold">
                            {emp.name.charAt(0)}
                          </div>
                        )}
                        <div className="flex-1">
                          <p className="font-medium text-sm">{emp.name}</p>
                          <p className="text-xs text-gray-500">{emp.email}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Başlık */}
              <div>
                <label className="block text-sm font-medium mb-1">Başlık</label>
                <Input
                  value={notificationTitle}
                  onChange={(e) => setNotificationTitle(e.target.value)}
                  placeholder="Bildirim başlığı..."
                  required
                />
              </div>

              {/* Mesaj */}
              <div>
                <label className="block text-sm font-medium mb-1">Mesaj</label>
                <textarea
                  value={notificationMessage}
                  onChange={(e) => setNotificationMessage(e.target.value)}
                  placeholder="Bildirim mesajı..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white resize-none"
                  rows={5}
                  required
                />
              </div>

              {/* Butonlar */}
              <div className="flex gap-3 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setShowNotificationModal(false)}
                  className="flex-1"
                >
                  İptal
                </Button>
                <Button
                  onClick={handleSendNotification}
                  disabled={sending}
                  className="flex-1"
                >
                  {sending ? 'Gönderiliyor...' : 'Gönder'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

    <div className="space-y-6">
      {/* Başlık ve Bildirim Butonu */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 bg-clip-text text-transparent drop-shadow-sm">
          Genel Bakış
        </h1>
        <Button onClick={() => setShowNotificationModal(true)}>
          <Send className="w-4 h-4 mr-2" />
          Bildirim Gönder
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card 
              key={card.title}
              className="cursor-pointer hover:shadow-lg transition-shadow duration-200"
              onClick={() => {
                if (card.onClick) {
                  card.onClick();
                } else if (card.path) {
                  navigate(card.path);
                }
              }}
            >
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-base font-semibold text-gray-700 dark:text-gray-200 tracking-tight">
                  {card.title}
                </CardTitle>
                <div className={`p-2 rounded-lg ${card.bgColor}`}>
                  <Icon className={`w-5 h-5 ${card.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold bg-gradient-to-br from-gray-800 to-gray-600 dark:from-gray-100 dark:to-gray-300 bg-clip-text text-transparent">
                  {card.value}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="rounded-2xl border border-[#d7b46a]/40 bg-[#fbf7ef] dark:bg-stone-900/30 shadow-lg shadow-black/5">
          <CardHeader className="pb-4 pt-5 px-6">
            <div className="flex flex-col items-center">
              <CardTitle className="text-lg font-serif font-semibold text-amber-900/80 dark:text-amber-200/80 tracking-wide">
                Departman Bazında Çalışan Dağılımı
              </CardTitle>
              {/* Dekoratif alt çizgi */}
              <div className="w-40 h-px bg-amber-400/30 mt-3"></div>
            </div>
          </CardHeader>
          <CardContent className="px-6 pb-6">
            {/* İç Tablo Çerçevesi */}
            <div className="relative border-2 border-amber-300/25 dark:border-amber-600/20 rounded-xl p-5 bg-white/70 dark:bg-stone-800/30">
              {/* İç çerçeve detay */}
              <div className="absolute inset-3 border border-amber-400/15 dark:border-amber-500/10 rounded-lg pointer-events-none"></div>
              
              {departmentStats.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={departmentStats} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#d4a574" opacity={0.2} />
                    <XAxis type="number" tick={{ fill: '#92400e', fontSize: 11 }} />
                    <YAxis 
                      dataKey="name" 
                      type="category" 
                      width={120} 
                      tick={{ fill: '#78350f', fontSize: 11, fontWeight: 500 }}
                    />
                    <Tooltip 
                      formatter={(value: any) => [`${value} çalışan`, '']}
                      labelStyle={{ color: '#78350f', fontWeight: 600 }}
                      contentStyle={{ 
                        backgroundColor: 'rgba(254, 252, 232, 0.98)', 
                        border: '2px solid rgba(217, 119, 6, 0.4)',
                        borderRadius: '8px',
                        padding: '10px',
                        boxShadow: '0 6px 20px rgba(0,0,0,0.15)',
                        fontFamily: 'serif'
                      }}
                    />
                    <Bar 
                      dataKey="value" 
                      name="Çalışan Sayısı"
                      radius={[0, 8, 8, 0]}
                    >
                      {departmentStats.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[300px] text-amber-800/60 dark:text-amber-300/60">
                  <div className="text-center">
                    <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p className="font-serif">Henüz departman verisi bulunmuyor</p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Departman Dağılımı (Pasta Grafik)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={400}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={120}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => {
                      const deptStat = departmentStats.find((d) => d.name === entry.name);
                      return (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={deptStat?.color || COLORS[index % COLORS.length]} 
                        />
                      );
                    })}
                  </Pie>
                  <Tooltip 
                    formatter={(value: any) => [`${value} çalışan`, '']}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[400px] text-gray-500">
                <div className="text-center">
                  <Users className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                  <p>Henüz departman verisi bulunmuyor</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>


      {/* Vardiya Takası Modal */}
      {showSwapModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-4xl max-h-[90vh] flex flex-col">
            <CardHeader className="flex-shrink-0">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <RefreshCw className="w-5 h-5" />
                  Vardiya Takası İstekleri
                </CardTitle>
                <button
                  onClick={() => setShowSwapModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto">
              {loadingSwaps ? (
                <div className="text-center py-8">Yükleniyor...</div>
              ) : swapRequests.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <RefreshCw className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>Henüz vardiya takası isteği bulunmuyor</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {swapRequests.map((swap: any) => {
                    const statusColors: Record<string, string> = {
                      PENDING: 'bg-yellow-100 text-yellow-800 border-yellow-300',
                      APPROVED: 'bg-green-100 text-green-800 border-green-300',
                      REJECTED: 'bg-red-100 text-red-800 border-red-300',
                      CANCELLED: 'bg-gray-100 text-gray-800 border-gray-300',
                    };

                    return (
                      <div
                        key={swap.id}
                        className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Badge className={statusColors[swap.status] || statusColors.PENDING}>
                                {swap.status === 'PENDING' && 'Beklemede'}
                                {swap.status === 'APPROVED' && 'Onaylandı'}
                                {swap.status === 'REJECTED' && 'Reddedildi'}
                                {swap.status === 'CANCELLED' && 'İptal Edildi'}
                              </Badge>
                              <span className="text-xs text-gray-500">
                                {formatDate(swap.createdAt)}
                              </span>
                            </div>
                            <p className="text-sm text-gray-600 mb-1">
                              <span className="font-semibold">{swap.requester?.name}</span> ile{' '}
                              <span className="font-semibold">{swap.targetUser?.name}</span> arasında
                            </p>
                            {swap.reason && (
                              <p className="text-xs text-gray-500 italic">"{swap.reason}"</p>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                          {/* Teklif Edilen Vardiya */}
                          <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                            <p className="text-xs font-semibold text-blue-700 mb-2">
                              Teklif Edilen Vardiya
                            </p>
                            <p className="text-sm font-medium">
                              {swap.offeredShift?.department?.name || 'Bilinmeyen Departman'}
                            </p>
                            <p className="text-xs text-gray-600">
                              {formatDate(swap.offeredShift?.date)} - {formatTime(swap.offeredShift?.startTime)} - {formatTime(swap.offeredShift?.endTime)}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              {swap.requester?.name}
                            </p>
                          </div>

                          {/* İstenen Vardiya */}
                          <div className="bg-purple-50 rounded-lg p-3 border border-purple-200">
                            <p className="text-xs font-semibold text-purple-700 mb-2">
                              İstenen Vardiya
                            </p>
                            <p className="text-sm font-medium">
                              {swap.targetShift?.department?.name || 'Bilinmeyen Departman'}
                            </p>
                            <p className="text-xs text-gray-600">
                              {formatDate(swap.targetShift?.date)} - {formatTime(swap.targetShift?.startTime)} - {formatTime(swap.targetShift?.endTime)}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              {swap.targetUser?.name}
                            </p>
                          </div>
                        </div>

                        {swap.status === 'PENDING' && (
                          <div className="flex gap-2 pt-2 border-t">
                            <Button
                              size="sm"
                              onClick={() => handleApproveSwap(swap.id)}
                              className="flex-1 bg-green-600 hover:bg-green-700"
                            >
                              <Check className="w-4 h-4 mr-2" />
                              Onayla
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleRejectSwap(swap.id)}
                              className="flex-1 border-red-300 text-red-600 hover:bg-red-50"
                            >
                              <X className="w-4 h-4 mr-2" />
                              Reddet
                            </Button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
    </>
  );
}

