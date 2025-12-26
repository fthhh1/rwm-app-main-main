import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import Button from './ui/Button';
import Input from './ui/Input';
import Badge from './ui/Badge';
import { X, Clock, Users, CheckCircle, AlertCircle, Bot, ChevronRight, ChevronLeft, Plus } from 'lucide-react';
import api from '../lib/api';
import { formatDate, formatTime } from '../lib/utils';

interface DepartmentShiftConfig {
  departmentId: string;
  startTime: string;
  endTime: string;
  maxStaff: number;
}

interface AutoShiftAssignModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  currentWeekStart: Date;
  departments: any[];
  employees: any[];
  existingShifts: any[];
  leaveRequests: any[];
}

export default function AutoShiftAssignModal({
  isOpen,
  onClose,
  onSuccess,
  currentWeekStart,
  departments,
  employees,
  existingShifts,
  leaveRequests,
}: AutoShiftAssignModalProps) {
  const [step, setStep] = useState(1);
  const [selectedDays, setSelectedDays] = useState<Set<number>>(new Set([0, 1, 2, 3, 4, 5, 6])); // Varsayılan: Tüm günler
  const [selectedDepartments, setSelectedDepartments] = useState<string[]>([]);
  const [departmentShiftConfigs, setDepartmentShiftConfigs] = useState<Record<string, DepartmentShiftConfig>>({});
  const [assigning, setAssigning] = useState(false);
  const [assignmentResult, setAssignmentResult] = useState<any>(null);
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setSelectedDays(new Set([0, 1, 2, 3, 4, 5, 6]));
      setSelectedDepartments([]);
      setDepartmentShiftConfigs({});
      setAssignmentResult(null);
      setErrors([]);
    }
  }, [isOpen]);

  // Gün seçimi toggle
  const toggleDay = (dayIndex: number) => {
    setSelectedDays(prev => {
      const newSet = new Set(prev);
      if (newSet.has(dayIndex)) {
        newSet.delete(dayIndex);
      } else {
        newSet.add(dayIndex);
      }
      return newSet;
    });
  };

  // Departman seçimi toggle
  const toggleDepartment = (deptId: string) => {
    setSelectedDepartments(prev => {
      const newSet = prev.includes(deptId)
        ? prev.filter(id => id !== deptId)
        : [...prev, deptId];
      
      // Departman seçildiğinde varsayılan zaman ayarlarını oluştur
      if (!prev.includes(deptId)) {
        setDepartmentShiftConfigs(configs => ({
          ...configs,
          [deptId]: {
            departmentId: deptId,
            startTime: '09:00',
            endTime: '17:00',
            maxStaff: 3,
          }
        }));
      } else {
        // Departman kaldırıldığında config'i de kaldır
        setDepartmentShiftConfigs(configs => {
          const newConfigs = { ...configs };
          delete newConfigs[deptId];
          return newConfigs;
        });
      }
      
      return newSet;
    });
  };

  // Departman zaman ayarını güncelle
  const updateDepartmentConfig = (deptId: string, field: keyof DepartmentShiftConfig, value: any) => {
    setDepartmentShiftConfigs(prev => ({
      ...prev,
      [deptId]: {
        ...prev[deptId],
        [field]: value,
      }
    }));
  };

  const canProceedToStep2 = () => {
    return selectedDays.size > 0;
  };

  const canProceedToStep3 = () => {
    return selectedDepartments.length > 0;
  };

  const canProceedToStep4 = () => {
    // Tüm seçili departmanlar için zaman ayarları yapılmış mı kontrol et
    return selectedDepartments.every(deptId => {
      const config = departmentShiftConfigs[deptId];
      return config && config.startTime && config.endTime && config.maxStaff > 0;
    });
  };

  const getWeekDays = () => {
    const days = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(currentWeekStart);
      date.setDate(date.getDate() + i);
      days.push(date);
    }
    return days;
  };

  // İzinli çalışanları kontrol et
  const isEmployeeOnLeave = (employeeId: string, date: Date): boolean => {
    const dateStr = date.toISOString().split('T')[0];
    return leaveRequests.some(lr => {
      if (lr.userId !== employeeId || lr.status !== 'APPROVED') return false;
      const startDate = new Date(lr.startDate).toISOString().split('T')[0];
      const endDate = new Date(lr.endDate).toISOString().split('T')[0];
      return dateStr >= startDate && dateStr <= endDate;
    });
  };

  // Çalışanın o gün başka vardiyası var mı kontrol et
  const hasShiftOnDate = (employeeId: string, date: Date): boolean => {
    const dateStr = date.toISOString().split('T')[0];
    return existingShifts.some(shift => {
      const shiftDate = new Date(shift.date).toISOString().split('T')[0];
      return shiftDate === dateStr && shift.assignments?.some((a: any) => a.userId === employeeId);
    });
  };

  // Çalışanın haftalık vardiya sayısını hesapla
  const getWeeklyShiftCount = (employeeId: string): number => {
    const weekEnd = new Date(currentWeekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);
    return existingShifts.filter(shift => {
      const shiftDate = new Date(shift.date);
      return shiftDate >= currentWeekStart && shiftDate < weekEnd &&
        shift.assignments?.some((a: any) => a.userId === employeeId);
    }).length;
  };

  // Otomatik atama algoritması
  const performAutoAssignment = async () => {
    setAssigning(true);
    setErrors([]);
    const result: any = {
      created: 0,
      assigned: 0,
      warnings: [],
      assignments: [],
    };

    try {
      const weekDays = getWeekDays();
      const departmentEmployees = employees.filter(emp =>
        selectedDepartments.includes(emp.departmentId) && emp.role === 'STAFF'
      );

      // Her departman için çalışanları vardiya sayısına göre sırala (az olanlar önce)
      const employeesByDept: Record<string, any[]> = {};
      selectedDepartments.forEach(deptId => {
        const deptEmps = departmentEmployees
          .filter(emp => emp.departmentId === deptId)
          .map(emp => ({
            ...emp,
            weeklyShiftCount: getWeeklyShiftCount(emp.id),
          }))
          .sort((a, b) => a.weeklyShiftCount - b.weeklyShiftCount);
        employeesByDept[deptId] = deptEmps;
      });

      // Seçilen günler için atama yap
      for (let dayIndex = 0; dayIndex < weekDays.length; dayIndex++) {
        // Eğer bu gün seçilmemişse atla
        if (!selectedDays.has(dayIndex)) continue;

        const day = weekDays[dayIndex];

        // Her departman için kendi zaman aralığına göre vardiya oluştur
        for (const deptId of selectedDepartments) {
          const config = departmentShiftConfigs[deptId];
          if (!config) continue;

          const deptEmps = employeesByDept[deptId] || [];
          const availableEmps = deptEmps.filter(emp => {
            // İzinli mi kontrol et
            if (isEmployeeOnLeave(emp.id, day)) return false;
            // O gün başka vardiyası var mı kontrol et
            if (hasShiftOnDate(emp.id, day)) return false;
            return true;
          });

          // Yeterli personel var mı kontrol et
          if (availableEmps.length < config.maxStaff) {
            const deptName = departments.find(d => d.id === deptId)?.name || 'Bilinmeyen';
            result.warnings.push(
              `${formatDate(day)} ${config.startTime}-${config.endTime} vardiyası için ${deptName} departmanında yetersiz personel (Gerekli: ${config.maxStaff}, Mevcut: ${availableEmps.length})`
            );
          }

          // Vardiya oluştur
          const dateStr = formatDateForInput(day);
          try {
            const shiftRes = await api.post('/shifts', {
              date: dateStr,
              startTime: config.startTime,
              endTime: config.endTime,
              departmentId: deptId,
              maxStaff: config.maxStaff,
              notes: '🤖 Otomatik Atama',
            });
            result.created++;

            // Personel ata (mümkün olduğunca)
            const toAssign = availableEmps.slice(0, config.maxStaff);
            for (const emp of toAssign) {
              try {
                await api.post(`/shifts/${shiftRes.data.id}/assign`, { userId: emp.id });
                result.assigned++;
                result.assignments.push({
                  date: formatDate(day),
                  shift: `${config.startTime}-${config.endTime}`,
                  department: departments.find(d => d.id === deptId)?.name,
                  employee: emp.name,
                });
              } catch (err) {
                console.error(`Failed to assign ${emp.name}:`, err);
              }
            }
          } catch (err: any) {
            console.error('Failed to create shift:', err);
            const deptName = departments.find(d => d.id === deptId)?.name || 'Bilinmeyen';
            result.warnings.push(
              `${formatDate(day)} ${config.startTime}-${config.endTime} vardiyası (${deptName}) oluşturulamadı: ${err.response?.data?.error || 'Bilinmeyen hata'}`
            );
          }
        }
      }

      setAssignmentResult(result);
      if (result.created > 0) {
        onSuccess();
      }
    } catch (error: any) {
      console.error('Auto assignment error:', error);
      setErrors([error.message || 'Otomatik atama sırasında bir hata oluştu']);
    } finally {
      setAssigning(false);
    }
  };

  const formatDateForInput = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="sticky top-0 bg-white dark:bg-gray-800 z-10 border-b">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bot className="w-6 h-6 text-gray-600" />
              <CardTitle>Otomatik Vardiya Atama</CardTitle>
            </div>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          {/* Step indicator */}
          <div className="flex items-center gap-2 mt-4">
            {[1, 2, 3, 4].map((s) => (
              <div key={s} className="flex items-center gap-2">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    step === s
                      ? 'bg-gray-600 text-white'
                      : step > s
                      ? 'bg-green-500 text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {step > s ? <CheckCircle className="w-5 h-5" /> : s}
                </div>
                {s < 4 && <ChevronRight className="w-4 h-4 text-gray-400" />}
              </div>
            ))}
          </div>
        </CardHeader>

        <CardContent className="p-6">
          {/* STEP 1: Gün Seçimi */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-4">Gün Seçimi</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Otomatik vardiya ataması yapılacak günleri seçin.
                </p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {getWeekDays().map((day, dayIndex) => {
                  const dayNames = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
                  const isSelected = selectedDays.has(dayIndex);
                  
                  return (
                    <div
                      key={dayIndex}
                      onClick={() => toggleDay(dayIndex)}
                      className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                        isSelected
                          ? 'border-gray-400 bg-gray-50 dark:bg-gray-800'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleDay(dayIndex)}
                          className="w-4 h-4 text-gray-600"
                        />
                        <span className="font-semibold">{dayNames[dayIndex]}</span>
                      </div>
                      <p className="text-xs text-gray-500">
                        {formatDate(day)}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <Button variant="outline" onClick={onClose}>İptal</Button>
                <Button
                  onClick={() => setStep(2)}
                  disabled={!canProceedToStep2()}
                >
                  İleri <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 2: Departman Seçimi */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-4">Departman Seçimi</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Otomatik atama yapılacak departmanları seçin.
                </p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {departments.map((dept) => {
                  const isSelected = selectedDepartments.includes(dept.id);
                  const deptEmpCount = employees.filter(emp => emp.departmentId === dept.id && emp.role === 'STAFF').length;
                  
                  return (
                    <div
                      key={dept.id}
                      onClick={() => toggleDepartment(dept.id)}
                      className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                        isSelected
                          ? 'border-gray-400 bg-gray-50 dark:bg-gray-800'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleDepartment(dept.id)}
                          className="w-4 h-4 text-gray-600"
                        />
                        <span className="font-semibold">{dept.name}</span>
                      </div>
                      <p className="text-xs text-gray-500">
                        {deptEmpCount} çalışan
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-between gap-3 pt-4 border-t">
                <Button variant="outline" onClick={() => setStep(1)}>
                  <ChevronLeft className="w-4 h-4 mr-2" /> Geri
                </Button>
                <Button
                  onClick={() => setStep(3)}
                  disabled={!canProceedToStep3()}
                >
                  İleri <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 3: Departman Bazlı Zaman Tanımlama */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-4">Departman Bazlı Zaman Tanımlama</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Her departman için vardiya başlangıç ve bitiş saatlerini, ayrıca personel sayısını belirleyin.
                </p>
              </div>

              <div className="space-y-6">
                {selectedDepartments.map((deptId) => {
                  const dept = departments.find(d => d.id === deptId);
                  const config = departmentShiftConfigs[deptId] || {
                    departmentId: deptId,
                    startTime: '09:00',
                    endTime: '17:00',
                    maxStaff: 3,
                  };
                  
                  if (!dept) return null;
                  
                  return (
                    <div
                      key={deptId}
                      className="border-2 border-gray-200 rounded-lg p-5 bg-white dark:bg-gray-800"
                    >
                      <h4 className="font-semibold text-lg mb-4 flex items-center gap-2">
                        <Users className="w-5 h-5 text-gray-600" />
                        {dept.name}
                      </h4>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="text-sm text-gray-600 mb-1 block">Başlangıç Saati</label>
                          <Input
                            type="time"
                            value={config.startTime}
                            onChange={(e) => updateDepartmentConfig(deptId, 'startTime', e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="text-sm text-gray-600 mb-1 block">Bitiş Saati</label>
                          <Input
                            type="time"
                            value={config.endTime}
                            onChange={(e) => updateDepartmentConfig(deptId, 'endTime', e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="text-sm text-gray-600 mb-1 block">Personel Sayısı</label>
                          <Input
                            type="number"
                            min="1"
                            value={config.maxStaff}
                            onChange={(e) => updateDepartmentConfig(deptId, 'maxStaff', parseInt(e.target.value) || 1)}
                          />
                        </div>
                      </div>
                      
                      <div className="mt-3 text-xs text-gray-500 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {dept.name} departmanı: {config.startTime} - {config.endTime} ({config.maxStaff} kişi)
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-between gap-3 pt-4 border-t">
                <Button variant="outline" onClick={() => setStep(2)}>
                  <ChevronLeft className="w-4 h-4 mr-2" /> Geri
                </Button>
                <Button
                  onClick={() => setStep(4)}
                  disabled={!canProceedToStep4()}
                >
                  İleri <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 4: Onay ve Özet */}
          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-4">Atama Özeti</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Seçimlerinizi kontrol edin ve onaylayın.
                </p>
              </div>

              {/* Seçilen Günler */}
              <div className="border rounded-lg p-4">
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  Seçilen Günler
                </h4>
                <div className="flex flex-wrap gap-2">
                  {Array.from(selectedDays).map((dayIndex) => {
                    const day = getWeekDays()[dayIndex];
                    const dayNames = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
                    return (
                      <Badge key={dayIndex} variant="secondary">
                        {dayNames[dayIndex]} ({formatDate(day)})
                      </Badge>
                    );
                  })}
                </div>
              </div>

              {/* Departman ve Zaman Ayarları */}
              <div className="border rounded-lg p-4">
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Departman Vardiya Ayarları
                </h4>
                <div className="space-y-3">
                  {selectedDepartments.map((deptId) => {
                    const dept = departments.find(d => d.id === deptId);
                    const config = departmentShiftConfigs[deptId];
                    if (!dept || !config) return null;
                    
                    return (
                      <div key={deptId} className="bg-gray-50 dark:bg-gray-800 p-3 rounded flex items-center justify-between">
                        <div>
                          <span className="font-medium">{dept.name}</span>
                          <span className="text-sm text-gray-600 ml-3">
                            {config.startTime} - {config.endTime}
                          </span>
                        </div>
                        <Badge>{config.maxStaff} kişi</Badge>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Haftalık Özet */}
              <div className="border rounded-lg p-4 bg-blue-50 dark:bg-blue-900/20">
                <h4 className="font-semibold mb-2">Haftalık Özet</h4>
                <p className="text-sm text-gray-600">
                  {selectedDays.size} gün × {selectedDepartments.length} departman ={' '}
                  <strong>{selectedDays.size * selectedDepartments.length}</strong> vardiya oluşturulacak
                </p>
              </div>

              {errors.length > 0 && (
                <div className="border border-red-300 rounded-lg p-4 bg-red-50 dark:bg-red-900/20">
                  <div className="flex items-center gap-2 text-red-600 mb-2">
                    <AlertCircle className="w-5 h-5" />
                    <span className="font-semibold">Hatalar</span>
                  </div>
                  <ul className="list-disc list-inside text-sm text-red-600">
                    {errors.map((err, idx) => (
                      <li key={idx}>{err}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Atama Sonucu */}
              {assignmentResult && (
                <div className="border rounded-lg p-4 bg-green-50 dark:bg-green-900/20">
                  <div className="flex items-center gap-2 text-green-600 mb-3">
                    <CheckCircle className="w-5 h-5" />
                    <span className="font-semibold">Atama Tamamlandı</span>
                  </div>
                  <div className="space-y-2 text-sm">
                    <p><strong>{assignmentResult.created}</strong> vardiya oluşturuldu</p>
                    <p><strong>{assignmentResult.assigned}</strong> personel atandı</p>
                    {assignmentResult.warnings.length > 0 && (
                      <div className="mt-3">
                        <p className="font-semibold text-yellow-600 mb-2">Uyarılar:</p>
                        <ul className="list-disc list-inside text-yellow-600">
                          {assignmentResult.warnings.map((w: string, idx: number) => (
                            <li key={idx}>{w}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="flex justify-between gap-3 pt-4 border-t">
                <Button variant="outline" onClick={() => setStep(3)}>
                  <ChevronLeft className="w-4 h-4 mr-2" /> Geri
                </Button>
                <div className="flex gap-3">
                  <Button variant="outline" onClick={onClose}>İptal</Button>
                  <Button
                    onClick={performAutoAssignment}
                    disabled={assigning || !!assignmentResult}
                  >
                    {assigning ? (
                      <>Atanıyor...</>
                    ) : assignmentResult ? (
                      <>Tamamlandı</>
                    ) : (
                      <>Otomatik Ata</>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

