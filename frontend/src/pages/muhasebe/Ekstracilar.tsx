import { useEffect, useState } from 'react';
import api from '../../lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Badge from '../../components/ui/Badge';
import { Search, Calendar, Clock, DollarSign, Mail, Phone, UserCheck, X, TrendingUp, TrendingDown } from 'lucide-react';
import { formatDate, formatTime } from '../../lib/utils';

export default function Ekstracilar() {
  const [extras, setExtras] = useState<any[]>([]);
  const [shifts, setShifts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedExtra, setSelectedExtra] = useState<any>(null);

  useEffect(() => {
    loadData();
    // Her 5 saniyede bir verileri yenile (ekstracı işaretlendiğinde otomatik görünsün)
    const interval = setInterval(loadData, 5000);
    
    // User güncellendiğinde verileri yenile
    const handleUserUpdate = (event: any) => {
      console.log('Ekstracılar - userUpdated event received:', event.detail);
      loadData();
    };
    
    // Genel refresh eventi
    const handleRefresh = () => {
      console.log('Ekstracılar - refreshMuhasebe event received');
      loadData();
    };
    
    window.addEventListener('userUpdated', handleUserUpdate);
    window.addEventListener('refreshMuhasebe', handleRefresh);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('userUpdated', handleUserUpdate);
      window.removeEventListener('refreshMuhasebe', handleRefresh);
    };
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      // Bu ay ve gelecek ay için vardiyaları çek
      const now = new Date();
      const startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      const endDate = new Date(now.getFullYear(), now.getMonth() + 2, 0); // Gelecek ayın son günü

      console.log('Ekstracılar - Loading data...');
      const [usersRes, shiftsRes] = await Promise.all([
        api.get('/users', { params: { role: 'STAFF' } }),
        api.get('/shifts', {
          params: {
            startDate: startDate.toISOString(),
            endDate: endDate.toISOString(),
          },
        }),
      ]);

      console.log('Ekstracılar - API Response:', {
        totalUsers: usersRes.data.length,
        users: usersRes.data.map((u: any) => ({ name: u.name, isExtra: u.isExtra, role: u.role }))
      });

      // Sadece isExtra=true olan kullanıcıları filtrele
      const extrasList = usersRes.data.filter((user: any) => {
        // Boolean kontrolü - hem true hem 'true' string hem de 1 değerlerini kabul et
        const isExtra = user.isExtra === true || user.isExtra === 'true' || user.isExtra === 1;
        const isStaff = user.role === 'STAFF';
        const result = isExtra && isStaff;
        
        if (result) {
          console.log('Ekstracı bulundu:', { name: user.name, isExtra: user.isExtra, type: typeof user.isExtra });
        }
        
        return result;
      });
      
      console.log('Ekstracılar - Toplam kullanıcı:', usersRes.data.length);
      console.log('Ekstracılar - Filtrelenmiş sayı:', extrasList.length);
      console.log('Ekstracılar - Filtrelenmiş liste:', extrasList.map((u: any) => u.name));
      
      setExtras(extrasList);
      setShifts(shiftsRes.data);
    } catch (error: any) {
      console.error('Ekstracılar - Failed to load data:', error);
      console.error('Error details:', error.response?.data || error.message);
      alert('Veriler yüklenirken bir hata oluştu: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const EKSTRACI_HOURLY_RATE = 130;

  const calculateExtraStats = (extraId: string) => {
    const now = new Date();
    const extraShifts = shifts.filter((shift: any) =>
      shift.assignments?.some((a: any) => a.userId === extraId)
    );

    // Geçmiş ve gelecek vardiyaları ayır
    const pastShifts = extraShifts.filter((shift: any) => {
      const shiftDate = new Date(shift.date);
      return shiftDate < now;
    });

    const futureShifts = extraShifts.filter((shift: any) => {
      const shiftDate = new Date(shift.date);
      return shiftDate >= now;
    });

    let pastHours = 0;
    let futureHours = 0;

    pastShifts.forEach((shift: any) => {
      const start = new Date(`2000-01-01T${shift.startTime}`);
      const end = new Date(`2000-01-01T${shift.endTime}`);
      if (end < start) {
        end.setDate(end.getDate() + 1);
      }
      const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
      pastHours += hours;
    });

    futureShifts.forEach((shift: any) => {
      const start = new Date(`2000-01-01T${shift.startTime}`);
      const end = new Date(`2000-01-01T${shift.endTime}`);
      if (end < start) {
        end.setDate(end.getDate() + 1);
      }
      const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
      futureHours += hours;
    });

    const totalHours = pastHours + futureHours;
    const pastPay = pastHours * EKSTRACI_HOURLY_RATE;
    const futurePay = futureHours * EKSTRACI_HOURLY_RATE;
    const totalPay = totalHours * EKSTRACI_HOURLY_RATE;

    return {
      shiftCount: extraShifts.length,
      pastShiftCount: pastShifts.length,
      futureShiftCount: futureShifts.length,
      totalHours: Math.round(totalHours * 10) / 10,
      pastHours: Math.round(pastHours * 10) / 10,
      futureHours: Math.round(futureHours * 10) / 10,
      hourlyRate: EKSTRACI_HOURLY_RATE,
      pastPay: Math.round(pastPay),
      futurePay: Math.round(futurePay),
      totalPay: Math.round(totalPay),
      pastShifts,
      futureShifts,
    };
  };

  const filteredExtras = extras.filter((extra) => {
    const matchesSearch = extra.name.toLowerCase().includes(search.toLowerCase()) ||
      extra.email.toLowerCase().includes(search.toLowerCase());
    return matchesSearch;
  });

  if (loading) {
    return <div className="text-center py-8">Yükleniyor...</div>;
  }

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Ekstracılar</h1>
      </div>

      <Card>
        <CardHeader>
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Ekstracı ara..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {extras.length === 0 ? (
            <div className="text-center py-12">
              <UserCheck className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 text-lg mb-2">Henüz ekstracı eklenmemiş</p>
              <p className="text-gray-400 text-sm">Ekstracılar daha sonra eklenecektir</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredExtras.map((extra) => {
                const stats = calculateExtraStats(extra.id);
                return (
                  <Card 
                    key={extra.id} 
                    className="hover:shadow-lg transition-shadow cursor-pointer"
                    onClick={() => setSelectedExtra(extra)}
                  >
                    <CardHeader>
                      <div className="flex items-center gap-4">
                        {extra.avatarUrl ? (
                          <img
                            src={`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}${extra.avatarUrl}`}
                            alt={extra.name}
                            className="w-16 h-16 rounded-full object-cover border-2 border-gray-200"
                          />
                        ) : (
                          <div className="w-16 h-16 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 font-semibold text-xl">
                            {extra.name.charAt(0)}
                          </div>
                        )}
                        <div className="flex-1">
                          <CardTitle className="text-lg">{extra.name}</CardTitle>
                          <Badge variant="secondary" className="mt-1">
                            Ekstracı
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* İletişim Bilgileri */}
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Mail className="w-4 h-4" />
                          <span>{extra.email}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Phone className="w-4 h-4" />
                          <span>Tel: -</span>
                        </div>
                      </div>

                      {/* Vardiya Bilgileri */}
                      <div className="pt-3 border-t">
                        <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                          <Calendar className="w-4 h-4" />
                          <span className="font-medium">Vardiyalar: {stats.shiftCount}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                          <Clock className="w-4 h-4" />
                          <span className="font-medium">Çalışma Saati: {stats.totalHours} saat</span>
                        </div>
                      </div>

                      {/* Ödeme Bilgileri */}
                      <div className="pt-3 border-t bg-purple-50 p-3 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm text-gray-600">Saat Ücreti:</span>
                          <span className="font-semibold">{stats.hourlyRate} ₺/saat</span>
                        </div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm text-gray-600">Geçmiş:</span>
                          <span className="text-sm font-medium text-gray-700">
                            {stats.pastHours} sa = {stats.pastPay.toLocaleString('tr-TR')} ₺
                          </span>
                        </div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm text-gray-600">Gelecek:</span>
                          <span className="text-sm font-medium text-blue-700">
                            {stats.futureHours} sa = {stats.futurePay.toLocaleString('tr-TR')} ₺
                          </span>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-purple-200">
                          <span className="text-sm font-medium text-gray-700">Toplam Ödeme:</span>
                          <span className="text-lg font-bold text-purple-600">
                            {stats.totalPay.toLocaleString('tr-TR')} ₺
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Ekstracı Detay Modal */}
      {selectedExtra && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <CardHeader className="flex items-center justify-between border-b">
              <div className="flex items-center gap-4">
                {selectedExtra.avatarUrl ? (
                  <img
                    src={`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}${selectedExtra.avatarUrl}`}
                    alt={selectedExtra.name}
                    className="w-16 h-16 rounded-full object-cover border-2 border-gray-200"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 font-semibold text-xl">
                    {selectedExtra.name.charAt(0)}
                  </div>
                )}
                <div>
                  <CardTitle className="text-2xl">{selectedExtra.name}</CardTitle>
                  <Badge variant="secondary" className="mt-1">
                    Ekstracı
                  </Badge>
                </div>
              </div>
              <button
                onClick={() => setSelectedExtra(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-6 h-6" />
              </button>
            </CardHeader>
            <CardContent className="p-6">
              {(() => {
                const stats = calculateExtraStats(selectedExtra.id);
                return (
                  <div className="space-y-6">
                    {/* Özet Bilgiler */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="p-4 bg-blue-50 rounded-lg">
                        <p className="text-sm text-gray-600 mb-1">Toplam Vardiya</p>
                        <p className="text-2xl font-bold text-blue-600">{stats.shiftCount}</p>
                      </div>
                      <div className="p-4 bg-green-50 rounded-lg">
                        <p className="text-sm text-gray-600 mb-1">Toplam Saat</p>
                        <p className="text-2xl font-bold text-green-600">{stats.totalHours} sa</p>
                      </div>
                      <div className="p-4 bg-purple-50 rounded-lg">
                        <p className="text-sm text-gray-600 mb-1">Saat Ücreti</p>
                        <p className="text-2xl font-bold text-purple-600">{stats.hourlyRate} ₺</p>
                      </div>
                      <div className="p-4 bg-yellow-50 rounded-lg">
                        <p className="text-sm text-gray-600 mb-1">Toplam Ödeme</p>
                        <p className="text-2xl font-bold text-yellow-600">
                          {stats.totalPay.toLocaleString('tr-TR')} ₺
                        </p>
                      </div>
                    </div>

                    {/* Geçmiş Vardiyalar */}
                    {stats.pastShifts.length > 0 && (
                      <div>
                        <div className="flex items-center gap-2 mb-4">
                          <TrendingDown className="w-5 h-5 text-gray-600" />
                          <h3 className="text-lg font-semibold">Geçmiş Vardiyalar ({stats.pastShiftCount})</h3>
                          <span className="text-sm text-gray-500">
                            {stats.pastHours} sa = {stats.pastPay.toLocaleString('tr-TR')} ₺
                          </span>
                        </div>
                        <div className="space-y-2">
                          {stats.pastShifts.map((shift: any) => {
                            const hours = calculateShiftHours(shift);
                            return (
                              <div key={shift.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border">
                                <div className="flex items-center gap-4">
                                  <Calendar className="w-5 h-5 text-gray-400" />
                                  <div>
                                    <p className="font-medium">{formatDate(shift.date)}</p>
                                    <p className="text-sm text-gray-600">
                                      {formatTime(shift.startTime)} - {formatTime(shift.endTime)}
                                    </p>
                                    <p className="text-xs text-gray-500">{shift.department?.name}</p>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <p className="font-semibold">{hours} sa</p>
                                  <p className="text-sm text-green-600">
                                    {(hours * stats.hourlyRate).toLocaleString('tr-TR')} ₺
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Gelecek Vardiyalar */}
                    {stats.futureShifts.length > 0 && (
                      <div>
                        <div className="flex items-center gap-2 mb-4">
                          <TrendingUp className="w-5 h-5 text-blue-600" />
                          <h3 className="text-lg font-semibold">Gelecek Vardiyalar ({stats.futureShiftCount})</h3>
                          <span className="text-sm text-blue-600">
                            {stats.futureHours} sa = {stats.futurePay.toLocaleString('tr-TR')} ₺
                          </span>
                        </div>
                        <div className="space-y-2">
                          {stats.futureShifts.map((shift: any) => {
                            const hours = calculateShiftHours(shift);
                            return (
                              <div key={shift.id} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200">
                                <div className="flex items-center gap-4">
                                  <Calendar className="w-5 h-5 text-blue-400" />
                                  <div>
                                    <p className="font-medium">{formatDate(shift.date)}</p>
                                    <p className="text-sm text-gray-600">
                                      {formatTime(shift.startTime)} - {formatTime(shift.endTime)}
                                    </p>
                                    <p className="text-xs text-gray-500">{shift.department?.name}</p>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <p className="font-semibold">{hours} sa</p>
                                  <p className="text-sm text-blue-600">
                                    {(hours * stats.hourlyRate).toLocaleString('tr-TR')} ₺
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {stats.shiftCount === 0 && (
                      <div className="text-center py-12 text-gray-500">
                        <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                        <p>Henüz vardiya bulunmuyor</p>
                      </div>
                    )}
                  </div>
                );
              })()}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

// Yardımcı fonksiyon
function calculateShiftHours(shift: any): number {
  const start = new Date(`2000-01-01T${shift.startTime}`);
  const end = new Date(`2000-01-01T${shift.endTime}`);
  if (end < start) {
    end.setDate(end.getDate() + 1);
  }
  const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
  return Math.round(hours * 10) / 10;
}

