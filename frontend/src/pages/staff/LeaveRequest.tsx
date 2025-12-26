import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import api from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Badge from '../../components/ui/Badge';
import { formatDate } from '../../lib/utils';
import { AlertCircle, CheckCircle } from 'lucide-react';

const leaveSchema = z.object({
  type: z.enum(['ANNUAL', 'SICK', 'PERSONAL', 'EMERGENCY']),
  startDate: z.string().min(1, 'Başlangıç tarihi gerekli'),
  endDate: z.string().min(1, 'Bitiş tarihi gerekli'),
  reason: z.string().optional(),
});

export default function StaffLeaveRequest() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [leaveBalance, setLeaveBalance] = useState<any>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const { user } = useAuth();

  const { register, handleSubmit, formState: { errors }, reset, watch } = useForm({
    resolver: zodResolver(leaveSchema),
  });

  const watchType = watch('type');
  const watchStartDate = watch('startDate');
  const watchEndDate = watch('endDate');

  useEffect(() => {
    loadRequests();
    loadLeaveBalance();
    
    // İzin onaylandığında bakiyeyi yenile
    const handleLeaveApproved = () => {
      console.log('Leave approved event received, reloading balance');
      loadLeaveBalance();
      loadRequests();
    };
    
    window.addEventListener('leaveApproved', handleLeaveApproved);
    
    return () => {
      window.removeEventListener('leaveApproved', handleLeaveApproved);
    };
  }, [user]);

  const loadRequests = async () => {
    try {
      const res = await api.get('/leave-requests');
      setRequests(res.data);
    } catch (error) {
      console.error('Failed to load requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadLeaveBalance = async () => {
    if (!user) return;
    try {
      const res = await api.get(`/leave-requests/balance/${user.id}`);
      setLeaveBalance(res.data);
    } catch (error) {
      console.error('Failed to load leave balance:', error);
    }
  };

  const calculateDays = (startDate: string, endDate: string) => {
    if (!startDate || !endDate) return 0;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  };

  const onSubmit = async (data: any) => {
    setSubmitting(true);
    try {
      // Yıllık izin ise bakiye kontrolü yap
      if (data.type === 'ANNUAL' && leaveBalance) {
        const requestedDays = calculateDays(data.startDate, data.endDate);
        
        if (leaveBalance.remainingDays <= 0) {
          alert('İzin hakkınız bitmiş. Kalan izin hakkınız: 0 gün');
          setSubmitting(false);
          return;
        }
        
        if (requestedDays > leaveBalance.remainingDays) {
          alert(`İzin hakkınız yetersiz. Kalan izin hakkınız: ${leaveBalance.remainingDays} gün, Talep ettiğiniz: ${requestedDays} gün`);
          setSubmitting(false);
          return;
        }
      }

      await api.post('/leave-requests', data);
      reset();
      loadRequests();
      loadLeaveBalance(); // Bakiyeyi yenile
      
      // Başarı mesajını göster
      setShowSuccessModal(true);
    } catch (error: any) {
      if (error.response?.data?.error) {
        alert(error.response.data.error);
      } else {
        console.error('Failed to submit request:', error);
        alert('İzin talebi oluşturulurken bir hata oluştu');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'APPROVED': return <Badge variant="success">Onaylandı</Badge>;
      case 'REJECTED': return <Badge variant="destructive">Reddedildi</Badge>;
      default: return <Badge variant="warning">Beklemede</Badge>;
    }
  };

  if (loading) {
    return <div className="text-center py-8">Yükleniyor...</div>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">İzin Talebi</h1>

      {/* İzin Bakiyesi */}
      {leaveBalance && (
        <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span>İzin Bakiyem</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                <p className="text-sm text-gray-600 mb-1">Toplam Hak</p>
                <p className="text-2xl font-bold text-blue-600">{leaveBalance.totalDays} gün</p>
              </div>
              <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                <p className="text-sm text-gray-600 mb-1">Kullanılan</p>
                <p className="text-2xl font-bold text-orange-600">{leaveBalance.usedDays} gün</p>
              </div>
              <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                <p className="text-sm text-gray-600 mb-1">Kalan</p>
                <p className={`text-2xl font-bold ${leaveBalance.remainingDays > 5 ? 'text-green-600' : leaveBalance.remainingDays > 0 ? 'text-yellow-600' : 'text-red-600'}`}>
                  {leaveBalance.remainingDays} gün
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Yeni İzin Talebi</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">İzin Türü</label>
              <select
                {...register('type')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                defaultValue=""
              >
                <option value="" disabled>İzin türü seçin</option>
                <option value="ANNUAL">Yıllık İzin</option>
                <option value="SICK">Hastalık</option>
                <option value="PERSONAL">Kişisel</option>
                <option value="EMERGENCY">Acil</option>
              </select>
              {errors.type && <p className="text-sm text-red-600 mt-1">{errors.type.message as string}</p>}
              
              {/* Yıllık izin için bakiye uyarısı */}
              {watchType === 'ANNUAL' && leaveBalance && (
                <div className="mt-2">
                  {leaveBalance.remainingDays <= 0 ? (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-md flex items-start gap-2">
                      <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-red-800">İzin hakkınız bitmiş</p>
                        <p className="text-xs text-red-600 mt-1">Kalan izin hakkınız: 0 gün. Yıllık izin talebi oluşturamazsınız.</p>
                      </div>
                    </div>
                  ) : leaveBalance.remainingDays <= 3 ? (
                    <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-md flex items-start gap-2">
                      <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-yellow-800">Az izin hakkınız kaldı</p>
                        <p className="text-xs text-yellow-600 mt-1">Kalan izin hakkınız: {leaveBalance.remainingDays} gün</p>
                      </div>
                    </div>
                  ) : null}
                  
                  {watchStartDate && watchEndDate && watchType === 'ANNUAL' && leaveBalance && leaveBalance.remainingDays > 0 && (
                    (() => {
                      const requestedDays = calculateDays(watchStartDate, watchEndDate);
                      if (requestedDays > leaveBalance.remainingDays) {
                        return (
                          <div className="p-3 bg-red-50 border border-red-200 rounded-md flex items-start gap-2 mt-2">
                            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                            <div>
                              <p className="text-sm font-medium text-red-800">İzin hakkınız yetersiz</p>
                              <p className="text-xs text-red-600 mt-1">
                                Kalan izin hakkınız: {leaveBalance.remainingDays} gün, Talep ettiğiniz: {requestedDays} gün
                              </p>
                            </div>
                          </div>
                        );
                      }
                      return null;
                    })()
                  )}
                </div>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Başlangıç Tarihi</label>
                <Input type="date" {...register('startDate')} />
                {errors.startDate && <p className="text-sm text-red-600 mt-1">{errors.startDate.message as string}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Bitiş Tarihi</label>
                <Input type="date" {...register('endDate')} />
                {errors.endDate && <p className="text-sm text-red-600 mt-1">{errors.endDate.message as string}</p>}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Sebep (Opsiyonel)</label>
              <textarea
                {...register('reason')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white resize-none"
                rows={3}
                placeholder="İzin sebebini buraya yazın..."
              />
            </div>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Gönderiliyor...' : 'Talep Oluştur'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>İzin Taleplerim</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {requests.map((req) => (
              <div
                key={req.id}
                className="flex items-center justify-between p-4 border rounded-lg"
              >
                <div>
                  <p className="font-medium">{req.type}</p>
                  <p className="text-sm text-gray-600">
                    {formatDate(req.startDate)} - {formatDate(req.endDate)}
                  </p>
                  {req.reason && <p className="text-xs text-gray-500">{req.reason}</p>}
                </div>
                {getStatusBadge(req.status)}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Başarı Modal */}
      {showSuccessModal && (
        <div 
          data-success-modal
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          style={{
            animation: 'fadeIn 0.3s ease-out'
          }}
        >
          <Card 
            className="w-full max-w-md shadow-2xl border-2 border-green-200"
            style={{
              animation: 'slideUp 0.4s ease-out'
            }}
          >
            <CardHeader className="flex items-center justify-center border-b pb-4 bg-gradient-to-r from-green-50 to-emerald-50">
              <div className="flex flex-col items-center gap-3">
                <div 
                  className="w-16 h-16 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center shadow-lg"
                  style={{
                    animation: 'scaleIn 0.5s ease-out 0.2s both'
                  }}
                >
                  <CheckCircle className="w-10 h-10 text-white" />
                </div>
                <CardTitle className="text-2xl text-green-700" style={{ animation: 'fadeIn 0.5s ease-out 0.3s both' }}>
                  Başarılı!
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-8 pb-6">
              <p 
                className="text-center text-gray-700 text-lg mb-8 font-medium"
                style={{ animation: 'fadeIn 0.5s ease-out 0.4s both' }}
              >
                İzin talebiniz başarıyla iletilmiştir.
              </p>
              <div className="flex justify-center" style={{ animation: 'fadeIn 0.5s ease-out 0.5s both' }}>
                <Button 
                  onClick={() => {
                    // Kapanma animasyonu
                    const modal = document.querySelector('[data-success-modal]');
                    if (modal) {
                      modal.style.animation = 'fadeOut 0.3s ease-out';
                      setTimeout(() => setShowSuccessModal(false), 300);
                    } else {
                      setShowSuccessModal(false);
                    }
                  }} 
                  className="min-w-[120px] bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 active:scale-95"
                >
                  Tamam
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        
        @keyframes fadeOut {
          from {
            opacity: 1;
          }
          to {
            opacity: 0;
          }
        }
        
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        
        @keyframes scaleIn {
          from {
            opacity: 0;
            transform: scale(0);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
      `}</style>
    </div>
  );
}

