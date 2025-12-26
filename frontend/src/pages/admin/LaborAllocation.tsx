import { useEffect, useState } from 'react';
import api from '../../lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function AdminLaborAllocation() {
  const [status, setStatus] = useState<any[]>([]);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 10000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      const [statusRes, suggestionsRes] = await Promise.all([
        api.get('/admin/realtime/department-status'),
        api.get('/admin/realtime/transfer-suggestions'),
      ]);
      setStatus(statusRes.data);
      setSuggestions(suggestionsRes.data);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Yükleniyor...</div>;
  }

  const chartData = status.map((dept) => ({
    name: dept.name,
    Mevcut: dept.currentStaff,
    Kapasite: dept.capacity,
    Doluluk: Math.round(dept.occupancy),
  }));

  return (
    <div className="p-8 space-y-6">
      <h1 className="text-2xl font-bold">İş Yükü Dengesi</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {status.map((dept) => (
          <Card key={dept.id} style={{ borderLeftColor: dept.color, borderLeftWidth: 4 }}>
            <CardHeader>
              <CardTitle className="text-lg">{dept.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Mevcut Personel:</span>
                  <span className="font-medium">{dept.currentStaff}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Kapasite:</span>
                  <span className="font-medium">{dept.capacity}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Doluluk:</span>
                  <span className="font-medium">{Math.round(dept.occupancy)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                  <div
                    className="h-2 rounded-full"
                    style={{
                      width: `${Math.min(dept.occupancy, 100)}%`,
                      backgroundColor: dept.color,
                    }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Departman Yükü Grafiği</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="Mevcut" fill="#3b82f6" />
              <Bar dataKey="Kapasite" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {suggestions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Transfer Önerileri</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {suggestions.map((sug, idx) => (
                <div key={idx} className="p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm">
                    <strong>{sug.fromDepartment}</strong> → <strong>{sug.toDepartment}</strong>
                  </p>
                  <p className="text-xs text-gray-600">
                    {sug.fromShift} → {sug.toShift} ({sug.suggestedTransfers} personel)
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

