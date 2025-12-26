import { useEffect, useState } from 'react';
import api from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Input from '../../components/ui/Input';
import { formatDate, formatTime } from '../../lib/utils';
import { RefreshCw, X, ArrowRight } from 'lucide-react';

export default function StaffShiftTrading() {
  const [myShifts, setMyShifts] = useState<any[]>([]);
  const [availableShifts, setAvailableShifts] = useState<any[]>([]);
  const [swapRequests, setSwapRequests] = useState<any[]>([]);
  const [incomingRequests, setIncomingRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedOfferedShift, setSelectedOfferedShift] = useState<any>(null);
  const [selectedTargetShift, setSelectedTargetShift] = useState<any>(null);
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  const loadData = async () => {
    try {
      const [myShiftsRes, allShiftsRes, swapsRes] = await Promise.all([
        api.get('/shifts', { params: { userId: user?.id } }),
        api.get('/shifts'),
        api.get('/swap-requests'),
      ]);
      
      // Sadece kullanıcının atandığı vardiyaları al
      const myAssignedShifts = myShiftsRes.data.filter((shift: any) =>
        shift.assignments?.some((a: any) => a.userId === user?.id)
      );
      
      setMyShifts(myAssignedShifts);
      
      // Müsait vardiyalar: kullanıcının atanmadığı ve henüz dolu olmayan vardiyalar
      const available = allShiftsRes.data.filter((s: any) => {
        const isAssigned = s.assignments?.some((a: any) => a.userId === user?.id);
        const isFull = (s.assignments?.length || 0) >= s.maxStaff;
        return !isAssigned && !isFull;
      });
      setAvailableShifts(available);
      
      // Gönderilen talepler
      const sent = swapsRes.data.filter((req: any) => req.requesterId === user?.id);
      setSwapRequests(sent);
      
      // Gelen talepler (target user olanlar)
      const incoming = swapsRes.data.filter((req: any) => req.targetUserId === user?.id);
      setIncomingRequests(incoming);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (offeredShift: any) => {
    setSelectedOfferedShift(offeredShift);
    setSelectedTargetShift(null);
    setReason('');
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedOfferedShift(null);
    setSelectedTargetShift(null);
    setReason('');
  };

  const handleCreateSwap = async () => {
    if (!selectedOfferedShift || !selectedTargetShift) {
      alert('Lütfen hem teklif ettiğiniz hem de istediğiniz vardiyayı seçin');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/swap-requests', {
        offeredShiftId: selectedOfferedShift.id,
        targetShiftId: selectedTargetShift.id,
        reason: reason || 'Vardiya takası talebi',
      });
      handleCloseModal();
      loadData();
      // Dashboard'ı bilgilendir
      window.dispatchEvent(new CustomEvent('swapUpdated'));
    } catch (error: any) {
      alert(error.response?.data?.error || 'Takas talebi oluşturulamadı');
    } finally {
      setSubmitting(false);
    }
  };

  const handleApproveSwap = async (requestId: string) => {
    try {
      await api.put(`/swap-requests/${requestId}/approve`);
      loadData();
      // Dashboard'ı bilgilendir
      window.dispatchEvent(new CustomEvent('swapUpdated'));
    } catch (error: any) {
      alert(error.response?.data?.error || 'Takas talebi onaylanamadı');
    }
  };

  const handleRejectSwap = async (requestId: string) => {
    try {
      await api.put(`/swap-requests/${requestId}/reject`);
      loadData();
      // Dashboard'ı bilgilendir
      window.dispatchEvent(new CustomEvent('swapUpdated'));
    } catch (error: any) {
      alert(error.response?.data?.error || 'Takas talebi reddedilemedi');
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
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Vardiya Takası</h1>
        <Button onClick={loadData} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Yenile
        </Button>
      </div>

      {/* Gelen Takas Talepleri */}
      {incomingRequests.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Gelen Takas Talepleri</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {incomingRequests.map((req) => (
                <div key={req.id} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="font-medium">{req.requester?.name}</p>
                      <p className="text-xs text-gray-500">{req.requester?.email}</p>
                    </div>
                    {getStatusBadge(req.status)}
                  </div>
                  <div className="flex items-center gap-4 mb-3">
                    <div className="flex-1 p-3 bg-blue-50 rounded-lg">
                      <p className="text-xs text-gray-600 mb-1">Teklif Edilen</p>
                      <p className="font-medium text-sm">
                        {formatDate(req.offeredShift.date)}
                      </p>
                      <p className="text-xs text-gray-600">
                        {formatTime(req.offeredShift.startTime)} - {formatTime(req.offeredShift.endTime)}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">{req.offeredShift.department?.name}</p>
                    </div>
                    <ArrowRight className="w-5 h-5 text-gray-400" />
                    <div className="flex-1 p-3 bg-green-50 rounded-lg">
                      <p className="text-xs text-gray-600 mb-1">İstenen (Sizin)</p>
                      <p className="font-medium text-sm">
                        {formatDate(req.targetShift.date)}
                      </p>
                      <p className="text-xs text-gray-600">
                        {formatTime(req.targetShift.startTime)} - {formatTime(req.targetShift.endTime)}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">{req.targetShift.department?.name}</p>
                    </div>
                  </div>
                  {req.reason && (
                    <p className="text-sm text-gray-600 mb-3">
                      <span className="font-medium">Sebep:</span> {req.reason}
                    </p>
                  )}
                  {req.status === 'PENDING' && (
                    <div className="flex gap-2">
                      <Button onClick={() => handleApproveSwap(req.id)} size="sm" variant="default">
                        Onayla
                      </Button>
                      <Button onClick={() => handleRejectSwap(req.id)} size="sm" variant="destructive">
                        Reddet
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Gönderilen Takas Talepleri */}
      <Card>
        <CardHeader>
          <CardTitle>Gönderdiğim Takas Talepleri</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {swapRequests.length > 0 ? (
              swapRequests.map((req) => (
                <div key={req.id} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <p className="font-medium">Takas Talebi</p>
                    {getStatusBadge(req.status)}
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex-1 p-3 bg-blue-50 rounded-lg">
                      <p className="text-xs text-gray-600 mb-1">Sizin Vardiyanız</p>
                      <p className="font-medium text-sm">
                        {formatDate(req.offeredShift?.date)}
                      </p>
                      <p className="text-xs text-gray-600">
                        {formatTime(req.offeredShift?.startTime)} - {formatTime(req.offeredShift?.endTime)}
                      </p>
                    </div>
                    <ArrowRight className="w-5 h-5 text-gray-400" />
                    <div className="flex-1 p-3 bg-green-50 rounded-lg">
                      <p className="text-xs text-gray-600 mb-1">İstediğiniz</p>
                      <p className="font-medium text-sm">
                        {formatDate(req.targetShift?.date)}
                      </p>
                      <p className="text-xs text-gray-600">
                        {formatTime(req.targetShift?.startTime)} - {formatTime(req.targetShift?.endTime)}
                      </p>
                    </div>
                  </div>
                  {req.reason && (
                    <p className="text-sm text-gray-600 mt-3">
                      <span className="font-medium">Sebep:</span> {req.reason}
                    </p>
                  )}
                </div>
              ))
            ) : (
              <p className="text-center text-gray-500 py-4">Henüz takas talebi göndermediniz</p>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Vardiyalarım</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {myShifts.length > 0 ? (
                myShifts.map((shift) => (
                  <div key={shift.id} className="p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-sm">{formatDate(shift.date)}</p>
                        <p className="text-xs text-gray-600">
                          {formatTime(shift.startTime)} - {formatTime(shift.endTime)}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">{shift.department?.name}</p>
                      </div>
                      <Button 
                        onClick={() => handleOpenModal(shift)} 
                        size="sm" 
                        variant="outline"
                      >
                        Takas Et
                      </Button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-gray-500 py-4">Henüz vardiyanız yok</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Müsait Vardiyalar</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {availableShifts.length > 0 ? (
                availableShifts.map((shift) => (
                  <div key={shift.id} className="p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                    <p className="font-medium text-sm">{formatDate(shift.date)}</p>
                    <p className="text-xs text-gray-600">
                      {formatTime(shift.startTime)} - {formatTime(shift.endTime)}
                    </p>
                    <p className="text-xs text-gray-500">{shift.department?.name}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {shift.assignments?.length || 0} / {shift.maxStaff} personel
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-center text-gray-500 py-4">Müsait vardiya bulunmuyor</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Takas Talebi Oluşturma Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-2xl">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Yeni Takas Talebi</CardTitle>
                <button
                  onClick={handleCloseModal}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Teklif Edilen Vardiya */}
                {selectedOfferedShift && (
                  <div>
                    <label className="block text-sm font-medium mb-2">Teklif Ettiğiniz Vardiya</label>
                    <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <p className="font-medium">{formatDate(selectedOfferedShift.date)}</p>
                      <p className="text-sm text-gray-600">
                        {formatTime(selectedOfferedShift.startTime)} - {formatTime(selectedOfferedShift.endTime)}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">{selectedOfferedShift.department?.name}</p>
                    </div>
                  </div>
                )}

                {/* İstenen Vardiya Seçimi */}
                <div>
                  <label className="block text-sm font-medium mb-2">İstediğiniz Vardiya</label>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {availableShifts
                      .filter((shift) => shift.assignments && shift.assignments.length > 0)
                      .map((shift) => {
                        const assignedUser = shift.assignments?.[0]?.user;
                        return (
                          <div
                            key={shift.id}
                            onClick={() => setSelectedTargetShift(shift)}
                            className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                              selectedTargetShift?.id === shift.id
                                ? 'bg-green-50 border-green-500'
                                : 'hover:bg-gray-50'
                            }`}
                          >
                            <p className="font-medium text-sm">{formatDate(shift.date)}</p>
                            <p className="text-xs text-gray-600">
                              {formatTime(shift.startTime)} - {formatTime(shift.endTime)}
                            </p>
                            <p className="text-xs text-gray-500">{shift.department?.name}</p>
                            {assignedUser && (
                              <p className="text-xs text-blue-600 mt-1">
                                {assignedUser.name} ile takas
                              </p>
                            )}
                          </div>
                        );
                      })}
                    {availableShifts.filter((shift) => shift.assignments && shift.assignments.length > 0).length === 0 && (
                      <p className="text-center text-gray-500 py-4 text-sm">
                        Atanmış personeli olan müsait vardiya bulunmuyor
                      </p>
                    )}
                  </div>
                </div>

                {/* Sebep */}
                <div>
                  <label className="block text-sm font-medium mb-2">Sebep (Opsiyonel)</label>
                  <Input
                    type="text"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Takas talebi sebebinizi yazın..."
                  />
                </div>

                {/* Butonlar */}
                <div className="flex gap-3 justify-end">
                  <Button onClick={handleCloseModal} variant="outline">
                    İptal
                  </Button>
                  <Button 
                    onClick={handleCreateSwap} 
                    disabled={!selectedTargetShift || submitting}
                  >
                    {submitting ? 'Gönderiliyor...' : 'Takas Talebi Oluştur'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

