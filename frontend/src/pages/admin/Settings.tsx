import { useEffect, useState } from 'react';
import api from '../../lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { useTheme } from '../../contexts/ThemeContext';

export default function AdminSettings() {
  const [settings, setSettings] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const res = await api.get('/settings');
      setSettings(res.data);
    } catch (error) {
      console.error('Failed to load settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (key: string, value: boolean | string) => {
    try {
      await api.put('/settings', { [key]: value.toString() });
      setSettings({ ...settings, [key]: value.toString() });
    } catch (error) {
      console.error('Failed to update setting:', error);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Yükleniyor...</div>;
  }

  return (
    <div className="p-8 space-y-6">
      <h1 className="text-2xl font-bold">Ayarlar</h1>

      <Card>
        <CardHeader>
          <CardTitle>Bildirim Ayarları</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">E-posta Bildirimleri</p>
              <p className="text-sm text-gray-600">E-posta ile bildirim al</p>
            </div>
            <input
              type="checkbox"
              checked={settings.notifications_email === 'true'}
              onChange={(e) => handleToggle('notifications_email', e.target.checked)}
              className="w-5 h-5"
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Push Bildirimleri</p>
              <p className="text-sm text-gray-600">Push bildirim al</p>
            </div>
            <input
              type="checkbox"
              checked={settings.notifications_push === 'true'}
              onChange={(e) => handleToggle('notifications_push', e.target.checked)}
              className="w-5 h-5"
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Uygulama İçi Bildirimler</p>
              <p className="text-sm text-gray-600">Uygulama içi bildirim al</p>
            </div>
            <input
              type="checkbox"
              checked={settings.notifications_inapp === 'true'}
              onChange={(e) => handleToggle('notifications_inapp', e.target.checked)}
              className="w-5 h-5"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Tema</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Tema</p>
              <p className="text-sm text-gray-600">Açık / Koyu tema</p>
            </div>
            <select
              value={theme}
              onChange={(e) => {
                const newTheme = e.target.value as 'light' | 'dark';
                setTheme(newTheme);
                handleToggle('theme', newTheme);
              }}
              className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-800 dark:text-white"
            >
              <option value="light">Açık</option>
              <option value="dark">Koyu</option>
            </select>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

