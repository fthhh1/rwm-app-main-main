import { useEffect, useState } from 'react';
import api from '../../lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import { formatDate } from '../../lib/utils';

export default function AdminLeave() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('PENDING');
  const [employees, setEmployees] = useState<any[]>([]);
  const [employeeBalances, setEmployeeBalances] = useState<Record<string, any>>({});
  const [showBalanceView, setShowBalanceView] = useState(false);
  
  // Sayfalama için state'ler
  const [currentPage, setCurrentPage] = useState(1);
  const [currentEmployeePage, setCurrentEmployeePage] = useState(1);
  const itemsPerPage = 10; // Her sayfada 10 öğe

  useEffect(() => {
    loadRequests();
    if (showBalanceView) {
      loadEmployees();
    }
  }, [filter, showBalanceView]);

  const loadRequests = async () => {
    try {
      const res = await api.get('/leave-requests', {
        params: { status: filter },
      });
      setRequests(res.data);
    } catch (error) {
      console.error('Failed to load leave requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadEmployees = async () => {
    try {
      const res = await api.get('/users', { params: { role: 'STAFF' } });
      setEmployees(res.data);
      
      // Her çalışan için izin bakiyesini yükle
      const balances: Record<string, any> = {};
      for (const emp of res.data) {
        try {
          const balanceRes = await api.get(`/leave-requests/balance/${emp.id}`);
          balances[emp.id] = balanceRes.data;
        } catch (error) {
          console.error(`Failed to load balance for ${emp.name}:`, error);
        }
      }
      setEmployeeBalances(balances);
    } catch (error) {
      console.error('Failed to load employees:', error);
    }
  };

  const handleApprove = async (id: string) => {
    try {
      const response = await api.put(`/leave-requests/${id}/approve`);
      console.log('Approval response:', response.data);
      const request = response.data;
      
      // Başarılı onay sonrası verileri yenile
      await loadRequests();
      if (showBalanceView) {
        // Bakiye görünümündeyse çalışanları ve bakiyeleri yenile
        await loadEmployees();
      }
      
      // Tüm panelleri bilgilendir (staff paneli de bakiyeyi yenilesin)
      window.dispatchEvent(new CustomEvent('leaveApproved', { 
        detail: { userId: request.userId || request.user?.id } 
      }));
      
      // User güncellendi eventi de gönder (bakiye değişti)
      if (request.user) {
        window.dispatchEvent(new CustomEvent('userUpdated', { 
          detail: { userId: request.user.id, user: request.user } 
        }));
      }
      
      // Başarı mesajı göster
      if (request.user?.annualLeaveDays !== undefined) {
        console.log(`User balance after approval: ${request.user.annualLeaveDays}`);
      }

      // Otomatik yerine adam atama sonuçlarını göster
      if (request.replacementResult) {
        const result = request.replacementResult;
        if (result.success && result.assignedUsers.length > 0) {
          const assignedNames = result.assignedUsers.map((u: any) => u.userName).join(', ');
          alert(`✅ İzin talebi onaylandı!\n\n🔄 Otomatik Yerine Adam Ataması:\n${assignedNames} personeli otomatik olarak atandı.\n\n${result.message}`);
        } else if (result.assignedUsers.length === 0) {
          alert(`✅ İzin talebi onaylandı!\n\n⚠️ Uyarı: Uygun yedek personel bulunamadı. Manuel olarak atama yapmanız gerekebilir.\n\n${result.message}`);
        }
      }
    } catch (error: any) {
      if (error.response?.data?.error) {
        // Daha açıklayıcı hata mesajları
        const errorMessage = error.response.data.error;
        if (errorMessage.includes('bitmiş')) {
          alert(`❌ ${errorMessage}\n\nBu izin talebi onaylanamaz çünkü çalışanın izin hakkı bitmiş.`);
        } else if (errorMessage.includes('yetersiz')) {
          alert(`⚠️ ${errorMessage}\n\nLütfen izin süresini kısaltın veya çalışanın izin hakkını artırın.`);
        } else if (errorMessage.includes('zaten onaylanmış')) {
          alert(`ℹ️ ${errorMessage}`);
        } else {
          alert(`❌ ${errorMessage}`);
        }
      } else {
        alert('İzin talebi onaylanırken bir hata oluştu');
      }
      console.error('Failed to approve:', error);
    }
  };

  const handleReject = async (id: string) => {
    try {
      await api.put(`/leave-requests/${id}/reject`);
      loadRequests();
      if (showBalanceView) {
        loadEmployees(); // Bakiyeleri yenile
      }
    } catch (error) {
      console.error('Failed to reject:', error);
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
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">İzin Yönetimi</h1>
        <div className="flex gap-2">
          <Button
            variant={!showBalanceView ? 'default' : 'outline'}
            size="sm"
            onClick={() => setShowBalanceView(false)}
          >
            İzin Talepleri
          </Button>
          <Button
            variant={showBalanceView ? 'default' : 'outline'}
            size="sm"
            onClick={() => setShowBalanceView(true)}
          >
            İzin Bakiyeleri
          </Button>
        </div>
      </div>

      {!showBalanceView ? (
        <>
          <div className="flex items-center justify-end gap-2">
            <Button
              variant={filter === 'PENDING' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter('PENDING')}
            >
              Bekleyenler
            </Button>
            <Button
              variant={filter === 'APPROVED' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter('APPROVED')}
            >
              Onaylananlar
            </Button>
            <Button
              variant={filter === 'REJECTED' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter('REJECTED')}
            >
              Reddedilenler
            </Button>
          </div>

      <Card>
        <CardHeader>
          <CardTitle>İzin Talepleri</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {requests.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>Henüz izin talebi bulunmuyor</p>
              </div>
            ) : (
              <>
                {requests
                  .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
                  .map((req) => (
                    <div
                      key={req.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                    >
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    {req.user?.avatarUrl ? (
                      <img
                        src={`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}${req.user.avatarUrl}`}
                        alt={req.user.name}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold">
                        {req.user?.name?.charAt(0) || 'U'}
                      </div>
                    )}
                    <div>
                      <p className="font-medium">{req.user?.name}</p>
                      <p className="text-sm text-gray-600">
                        {formatDate(req.startDate)} - {formatDate(req.endDate)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {req.type === 'ANNUAL' ? 'Yıllık İzin' : 
                         req.type === 'SICK' ? 'Hastalık' :
                         req.type === 'PERSONAL' ? 'Kişisel' : 'Acil'}
                        {req.reason && ` - ${req.reason}`}
                      </p>
                      {req.type === 'ANNUAL' && (() => {
                        const start = new Date(req.startDate);
                        const end = new Date(req.endDate);
                        const diffTime = Math.abs(end.getTime() - start.getTime());
                        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
                        return (
                          <p className="text-xs font-medium text-blue-600 mt-1">
                            {diffDays} gün izin talep ediliyor
                          </p>
                        );
                      })()}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {getStatusBadge(req.status)}
                  {req.status === 'PENDING' && (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleApprove(req.id)}
                      >
                        Onayla
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleReject(req.id)}
                      >
                        Reddet
                      </Button>
                    </>
                  )}
                </div>
              </div>
                  ))}
                
                {/* Sayfalama */}
                {requests.length > itemsPerPage && (
                  <div className="flex items-center justify-between pt-4 border-t">
                    <div className="text-sm text-gray-600">
                      Sayfa {currentPage} / {Math.ceil(requests.length / itemsPerPage)} 
                      ({requests.length} toplam)
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                        disabled={currentPage === 1}
                      >
                        Önceki
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(prev => Math.min(Math.ceil(requests.length / itemsPerPage), prev + 1))}
                        disabled={currentPage >= Math.ceil(requests.length / itemsPerPage)}
                      >
                        Sonraki
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </CardContent>
      </Card>
      </>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Çalışan İzin Bakiyeleri</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {employees.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <p>Henüz çalışan bulunmuyor</p>
                </div>
              ) : (
                <>
                  {employees
                    .slice((currentEmployeePage - 1) * itemsPerPage, currentEmployeePage * itemsPerPage)
                    .map((emp) => {
                      const balance = employeeBalances[emp.id];
                      return (
                  <div
                    key={emp.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                  >
                    <div className="flex items-center gap-4">
                      {emp.avatarUrl ? (
                        <img
                          src={`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}${emp.avatarUrl}`}
                          alt={emp.name}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold">
                          {emp.name.charAt(0)}
                        </div>
                      )}
                      <div>
                        <p className="font-medium">{emp.name}</p>
                        <p className="text-sm text-gray-600">{emp.email}</p>
                        {emp.department && (
                          <p className="text-xs text-gray-500">{emp.department.name}</p>
                        )}
                      </div>
                    </div>
                    {balance ? (
                      <div className="flex items-center gap-6">
                        <div className="text-center">
                          <p className="text-xs text-gray-600 mb-1">Toplam Hak</p>
                          <p className="text-lg font-semibold text-blue-600">{balance.totalDays} gün</p>
                        </div>
                        <div className="text-center">
                          <p className="text-xs text-gray-600 mb-1">Kullanılan</p>
                          <p className="text-lg font-semibold text-orange-600">{balance.usedDays} gün</p>
                        </div>
                        <div className="text-center">
                          <p className="text-xs text-gray-600 mb-1">Kalan</p>
                          <p className={`text-lg font-semibold ${balance.remainingDays > 5 ? 'text-green-600' : balance.remainingDays > 0 ? 'text-yellow-600' : 'text-red-600'}`}>
                            {balance.remainingDays} gün
                          </p>
                        </div>
                      </div>
                    ) : (
                      <p className="text-gray-400">Yükleniyor...</p>
                    )}
                  </div>
                      );
                    })}
                  
                  {/* Sayfalama */}
                  {employees.length > itemsPerPage && (
                    <div className="flex items-center justify-between pt-4 border-t">
                      <div className="text-sm text-gray-600">
                        Sayfa {currentEmployeePage} / {Math.ceil(employees.length / itemsPerPage)} 
                        ({employees.length} toplam)
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCurrentEmployeePage(prev => Math.max(1, prev - 1))}
                          disabled={currentEmployeePage === 1}
                        >
                          Önceki
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCurrentEmployeePage(prev => Math.min(Math.ceil(employees.length / itemsPerPage), prev + 1))}
                          disabled={currentEmployeePage >= Math.ceil(employees.length / itemsPerPage)}
                        >
                          Sonraki
                        </Button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

