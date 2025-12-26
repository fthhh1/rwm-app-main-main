import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../lib/api';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Users, Shield, Calculator } from 'lucide-react';

type LoginType = 'personel' | 'admin' | 'muhasebe';

export default function LoginPage() {
  const [loginType, setLoginType] = useState<LoginType>('personel');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Sekmeye göre expectedRole belirle
      let expectedRole: string | undefined;
      if (loginType === 'personel') {
        expectedRole = 'STAFF';
      } else if (loginType === 'admin') {
        expectedRole = 'ADMIN'; // Backend'de ADMIN, MANAGER, SUPERVISOR kontrolü yapılıyor
      } else if (loginType === 'muhasebe') {
        expectedRole = 'MUHASEBE';
      }

      await login(email, password, expectedRole);
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      
      // Role göre yönlendirme
      if (user.role === 'ADMIN' || user.role === 'MANAGER' || user.role === 'SUPERVISOR') {
        navigate('/admin/dashboard');
      } else if (user.role === 'MUHASEBE') {
        navigate('/muhasebe/dashboard');
      } else {
        navigate('/staff/shifts');
      }
    } catch (err: any) {
      console.error('[LOGIN ERROR]', err);
      const errorMessage = err.response?.data?.error || err.response?.data?.details || err.message || 'Giriş başarısız';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (type: LoginType) => {
    setLoginType(type);
    setEmail('');
    setPassword('');
    setError('');
  };

  return (
    <div 
      className="min-h-screen flex items-center justify-center p-4 relative"
      style={{
        backgroundImage: 'url(/login-bg.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      {/* Light overlay for natural sunlight effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-stone-cream/20 via-stone-warm/15 to-olive-light/8"></div>
      <Card className="w-full max-w-md relative z-10 bg-white/20 backdrop-blur-md shadow-2xl border-white/30">
        <CardHeader>
          <CardTitle className="text-3xl text-center text-charcoal tracking-wide" style={{ letterSpacing: '0.05em' }}>
            SİNİ ÇALIŞAN MERKEZİ
          </CardTitle>
          <CardDescription className="text-center text-olive-soft mt-2">Hesabınıza giriş yapın</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Login Type Tabs */}
          <div className="flex gap-2 mb-6 bg-white/10 rounded-lg p-1">
            <button
              type="button"
              onClick={() => handleTabChange('personel')}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md transition-all ${
                loginType === 'personel'
                  ? 'bg-white/30 text-charcoal font-semibold shadow-sm'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              <Users className="w-4 h-4" />
              <span className="text-sm">Personel</span>
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('admin')}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md transition-all ${
                loginType === 'admin'
                  ? 'bg-white/30 text-charcoal font-semibold shadow-sm'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              <Shield className="w-4 h-4" />
              <span className="text-sm">Admin</span>
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('muhasebe')}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md transition-all ${
                loginType === 'muhasebe'
                  ? 'bg-white/30 text-charcoal font-semibold shadow-sm'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              <Calculator className="w-4 h-4" />
              <span className="text-sm">Muhasebe</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="p-4 text-sm text-destructive bg-destructive/10 rounded-xl border border-destructive/20">
                {error}
              </div>
            )}
            <div>
              <label htmlFor="email" className="block text-sm font-semibold mb-2 text-charcoal">
                E-posta
              </label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder={
                  loginType === 'personel' ? 'cemal@sini.com' :
                  loginType === 'admin' ? 'admin@sini.com' :
                  'muhasebe@sini.com'
                }
                className="bg-white/50 backdrop-blur-sm"
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-semibold mb-2 text-charcoal">
                Şifre
              </label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="bg-white/50 backdrop-blur-sm"
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Giriş yapılıyor...' : `${loginType === 'personel' ? 'Personel' : loginType === 'admin' ? 'Admin' : 'Muhasebe'} Girişi`}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

