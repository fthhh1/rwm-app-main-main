import { useEffect, useState } from 'react';
import api from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { formatDate, formatTime } from '../../lib/utils';
import { Calendar, RefreshCw } from 'lucide-react';

export default function StaffShifts() {
  const [shifts, setShifts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadShifts();
      
      // Her 30 saniyede bir vardiyaları yenile (yeni atamalar için)
      const interval = setInterval(() => {
        loadShifts();
      }, 30000);
      
      return () => clearInterval(interval);
    }
  }, [user]);

  const loadShifts = async () => {
    try {
      const startDate = new Date();
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date();
      endDate.setDate(endDate.getDate() + 30);
      endDate.setHours(23, 59, 59, 999);

      console.log('Loading shifts for user:', user?.id);
      const res = await api.get('/shifts', {
        params: {
          userId: user?.id,
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
        },
      });
      console.log('Shifts loaded:', res.data);
      setShifts(res.data);
    } catch (error) {
      console.error('Failed to load shifts:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Yükleniyor...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Vardiyalarım</h1>
        <Button 
          variant="outline" 
          onClick={async () => {
            setRefreshing(true);
            await loadShifts();
            setRefreshing(false);
          }}
          disabled={refreshing}
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
          Yenile
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Yaklaşan Vardiyalarım ({shifts.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {shifts.length === 0 ? (
              <p className="text-center text-gray-500 py-8">Henüz vardiya atanmamış</p>
            ) : (
              shifts.map((shift) => (
                <div
                  key={shift.id}
                  className="flex items-center gap-4 p-4 border rounded-lg hover:bg-gray-50"
                >
                  <Calendar className="w-5 h-5 text-blue-600" />
                  <div className="flex-1">
                    <p className="font-medium">{formatDate(shift.date)}</p>
                    <p className="text-sm text-gray-600">
                      {formatTime(shift.startTime)} - {formatTime(shift.endTime)}
                    </p>
                    <p className="text-xs text-gray-500">{shift.department?.name}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

