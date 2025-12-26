import { useEffect, useState } from 'react';
import api from '../../lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function AdminPerformance() {
  const [performance, setPerformance] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPerformance();
  }, []);

  const loadPerformance = async () => {
    try {
      const res = await api.get('/performance');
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

  // Group by user for chart
  const userPerformance = performance.reduce((acc: any, item: any) => {
    if (!acc[item.userId]) {
      acc[item.userId] = {
        user: item.user,
        data: [],
      };
    }
    acc[item.userId].data.push({
      date: new Date(item.date).toLocaleDateString('tr-TR', { month: 'short', day: 'numeric' }),
      attendance: Math.round(item.attendancePercent),
      punctuality: Math.round(item.punctualityPercent),
    });
    return acc;
  }, {});

  return (
    <div className="p-8 space-y-6">
      <h1 className="text-2xl font-bold">Performans</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Object.values(userPerformance).slice(0, 3).map((item: any) => (
          <Card key={item.user.id}>
            <CardHeader>
              <CardTitle className="text-lg">{item.user.name}</CardTitle>
            </CardHeader>
            <CardContent>
              {item.data[0] && (
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Katılım:</span>
                    <span className="font-medium">{item.data[0].attendance}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Zamanında:</span>
                    <span className="font-medium">{item.data[0].punctuality}%</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {Object.values(userPerformance).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Performans Trendi</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={Object.values(userPerformance)[0]?.data || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="attendance" stroke="#3b82f6" name="Katılım %" />
                <Line type="monotone" dataKey="punctuality" stroke="#10b981" name="Zamanında %" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

