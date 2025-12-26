import { useEffect, useState } from 'react';
import api from '../../lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Users, Clock, DollarSign, TrendingUp, UserCheck } from 'lucide-react';

export default function MuhasebeDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Bu ay ve gelecek ay için vardiyaları çek
      const now = new Date();
      const startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      const endDate = new Date(now.getFullYear(), now.getMonth() + 2, 0); // Gelecek ayın son günü

      const [usersRes, shiftsRes] = await Promise.all([
        api.get('/users', { params: { role: 'STAFF' } }),
        api.get('/shifts', {
          params: {
            startDate: startDate.toISOString(),
            endDate: endDate.toISOString(),
          },
        }),
      ]);

      const users = usersRes.data;
      const shifts = shiftsRes.data;

      // Kadrolu ve ekstracı ayrımı
      const kadroluEmployees = users.filter((u: any) => !u.isExtra);
      const ekstracilar = users.filter((u: any) => u.isExtra);

      // Saat ücretleri
      const KADROLU_HOURLY_RATE = 170;
      const EKSTRACI_HOURLY_RATE = 130;

      // Hesaplamalar
      const totalEmployees = users.length;
      const totalShifts = shifts.length;
      let totalHours = 0;
      let totalPay = 0;

      shifts.forEach((shift: any) => {
        shift.assignments?.forEach((assignment: any) => {
          const user = users.find((u: any) => u.id === assignment.userId);
          if (!user) return;

          const start = new Date(`2000-01-01T${shift.startTime}`);
          const end = new Date(`2000-01-01T${shift.endTime}`);
          if (end < start) {
            end.setDate(end.getDate() + 1);
          }
          const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
          totalHours += hours;
          
          // Ücret hesaplama
          const hourlyRate = user.isExtra ? EKSTRACI_HOURLY_RATE : KADROLU_HOURLY_RATE;
          totalPay += hours * hourlyRate;
        });
      });

      // Ortalama saat ücreti
      const avgHourlyRate = totalHours > 0 ? Math.round((totalPay / totalHours) * 10) / 10 : 0;

      setStats({
        totalEmployees,
        totalShifts,
        totalHours: Math.round(totalHours * 10) / 10,
        estimatedTotalPay: Math.round(totalPay),
        avgHourlyRate,
        kadroluCount: kadroluEmployees.length,
        ekstracıCount: ekstracilar.length,
      });
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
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
    },
    {
      title: 'Toplam Vardiya',
      value: stats?.totalShifts || 0,
      icon: Clock,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Toplam Çalışma Saati',
      value: `${stats?.totalHours || 0} saat`,
      icon: TrendingUp,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
    {
      title: 'Tahmini Toplam Ödeme',
      value: `${stats?.estimatedTotalPay?.toLocaleString('tr-TR') || 0} ₺`,
      icon: DollarSign,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
    },
  ];

  return (
    <div className="p-8 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">{card.title}</CardTitle>
                <div className={`p-2 rounded-lg ${card.bgColor}`}>
                  <Icon className={`w-5 h-5 ${card.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{card.value}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Genel Bakış</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Ortalama Saat Ücreti</p>
                <p className="text-2xl font-bold text-blue-600">{stats?.avgHourlyRate || 0} ₺/saat</p>
              </div>
              <div className="p-4 bg-green-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Ortalama Çalışan Başına Saat</p>
                <p className="text-2xl font-bold text-green-600">
                  {stats?.totalEmployees > 0 
                    ? Math.round((stats?.totalHours / stats?.totalEmployees) * 10) / 10 
                    : 0} saat
                </p>
              </div>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-2">Notlar</p>
              <p className="text-sm text-gray-700">
                • Bu ayki toplam çalışma saatleri ve tahmini ödemeler gösterilmektedir.
                <br />
                • Detaylı ödeme bilgileri için "Kadrolu Çalışanlar" veya "Ekstracılar" sekmesine gidin.
                <br />
                • Saat ücretleri ve ödemeler daha sonra düzenlenebilir.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

