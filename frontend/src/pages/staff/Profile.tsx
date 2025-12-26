import { useEffect, useState } from 'react';
import api from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';

export default function StaffProfile() {
  const { user } = useAuth();
  const [performance, setPerformance] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadPerformance();
    }
  }, [user]);

  useEffect(() => {
    // User güncellendiğinde kullanıcı bilgisini yenile
    // AuthContext zaten güncelleniyor, burada sadece sayfayı yenilemek yeterli
    const handleUserUpdate = () => {
      // AuthContext güncellendiğinde user prop'u otomatik güncellenecek
      // Burada sadece sayfayı yeniden render etmek için bir state değişikliği yapabiliriz
      // Ama AuthContext zaten güncellendiği için user prop'u otomatik güncellenecek
    };
    
    window.addEventListener('userUpdated', handleUserUpdate as EventListener);
    
    return () => {
      window.removeEventListener('userUpdated', handleUserUpdate as EventListener);
    };
  }, [user]);

  const loadPerformance = async () => {
    try {
      const res = await api.get(`/performance/${user?.id}`);
      setPerformance(res.data);
    } catch (error) {
      console.error('Failed to load performance:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Yükleniyor...</div>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Profilim</h1>

      <Card>
        <CardHeader>
          <CardTitle>Kişisel Bilgiler</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <p className="text-sm text-gray-600">Ad Soyad</p>
              <p className="font-medium">{user?.name}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">E-posta</p>
              <p className="font-medium">{user?.email}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Rol</p>
              <div className="flex items-center gap-2">
                <Badge>{user?.role}</Badge>
                {(user as any)?.isExtra && (
                  <Badge variant="secondary" className="bg-purple-100 text-purple-700">Ekstracı</Badge>
                )}
              </div>
            </div>
            {user?.department && (
              <div>
                <p className="text-sm text-gray-600">Departman</p>
                <p className="font-medium">{user.department.name}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {performance?.latest && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-gray-600">Katılım Oranı</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">
                {Math.round(performance.latest.attendancePercent)}%
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-gray-600">Zamanında Gelme</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">
                {Math.round(performance.latest.punctualityPercent)}%
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-gray-600">Çalışılan Saat</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-purple-600">
                {Math.round(performance.latest.hoursWorked)}h
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

