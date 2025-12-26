import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../../lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Input from '../../components/ui/Input';
import { Plus, Calendar, X, Users, UserPlus, UserMinus, Search, Clock, ChevronLeft, ChevronRight, ChevronDown, ChevronUp, Trash2, Bot, Trash } from 'lucide-react';
import AutoShiftAssignModal from '../../components/AutoShiftAssignModal';
import { formatDate, formatTime } from '../../lib/utils';

// Yerel saat diliminde YYYY-MM-DD formatında tarih döndür
const formatDateForInput = (date: Date | string): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Yerel saat diliminde tarih karşılaştırması için YYYY-MM-DD formatında tarih döndür
const getDateString = (date: Date | string): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export default function AdminShifts() {
  const location = useLocation();
  const [shifts, setShifts] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedShift, setSelectedShift] = useState<any>(null);
  const [editingShift, setEditingShift] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [assignError, setAssignError] = useState('');
  const [searchEmployee, setSearchEmployee] = useState('');
  const [formData, setFormData] = useState({
    date: '',
    startTime: '',
    endTime: '',
    departmentId: '',
    maxStaff: 1,
    notes: '',
  });
  const [selectedEmployees, setSelectedEmployees] = useState<string[]>([]);
  const [searchEmployeeInModal, setSearchEmployeeInModal] = useState('');
  const [currentWeekStart, setCurrentWeekStart] = useState(() => {
    const today = new Date();
    const day = today.getDay();
    const diff = today.getDate() - day + (day === 0 ? -6 : 1); // Pazartesi'ye ayarla
    const monday = new Date(today.setDate(diff));
    monday.setHours(0, 0, 0, 0);
    return monday;
  });
  const [viewMode, setViewMode] = useState<'calendar' | 'list' | 'employee-grid'>('calendar');
  const [leaveRequests, setLeaveRequests] = useState<any[]>([]);
  const [expandedDepartments, setExpandedDepartments] = useState<Set<string>>(new Set());
  const [showAutoAssignModal, setShowAutoAssignModal] = useState(false);
  const [expandedShifts, setExpandedShifts] = useState<Set<string>>(new Set());
  const [expandedDepartmentsInBlock, setExpandedDepartmentsInBlock] = useState<Set<string>>(new Set());
  const [selectedDepartmentFilter, setSelectedDepartmentFilter] = useState<string>('all'); // 'all' veya departmentId

  // Shift ID'yi expand/collapse için kullan
  const toggleShiftExpand = (blockKey: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setExpandedShifts(prev => {
      const newSet = new Set(prev);
      if (newSet.has(blockKey)) {
        newSet.delete(blockKey);
        // Blok kapandığında departmanları da kapat
        const deptKeys = Array.from(expandedDepartmentsInBlock).filter(k => k.startsWith(blockKey));
        deptKeys.forEach(k => {
          const newDeptSet = new Set(expandedDepartmentsInBlock);
          newDeptSet.delete(k);
          setExpandedDepartmentsInBlock(newDeptSet);
        });
      } else {
        newSet.add(blockKey);
      }
      return newSet;
    });
  };

  // Departman expand/collapse (blok içinde)
  const toggleDepartmentInBlock = (blockKey: string, departmentId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const deptKey = `${blockKey}-${departmentId}`;
    setExpandedDepartmentsInBlock(prev => {
      const newSet = new Set(prev);
      if (newSet.has(deptKey)) {
        newSet.delete(deptKey);
      } else {
        newSet.add(deptKey);
      }
      return newSet;
    });
  };

  useEffect(() => {
    loadData();
    
    // Location state'ten gelen parametreleri kontrol et
    if (location.state) {
      const { departmentId, date, shiftId } = location.state as any;
      
      // Departman filtresi varsa formData'ya ekle
      if (departmentId) {
        setFormData(prev => ({ ...prev, departmentId }));
      }
      
      // Tarih varsa haftayı ayarla
      if (date) {
        const targetDate = new Date(date);
        const day = targetDate.getDay();
        const diff = targetDate.getDate() - day + (day === 0 ? -6 : 1);
        const monday = new Date(targetDate.setDate(diff));
        monday.setHours(0, 0, 0, 0);
        setCurrentWeekStart(monday);
      }
      
      // Shift ID varsa modal aç
      if (shiftId) {
        setTimeout(async () => {
          const weekEnd = new Date(currentWeekStart);
          weekEnd.setDate(weekEnd.getDate() + 7);
          
          const shiftsRes = await api.get('/shifts', {
            params: {
              startDate: currentWeekStart.toISOString(),
              endDate: weekEnd.toISOString(),
            },
          });
          
          const shift = shiftsRes.data.find((s: any) => s.id === shiftId);
          if (shift) {
            handleOpenAssignModal(shift);
          }
        }, 500);
      }
      
      // Takvim görünümüne geç
      setViewMode('calendar');
    }
  }, [currentWeekStart, location.state]);

  // Maksimum personel sayısı değiştiğinde seçili çalışanları kontrol et
  useEffect(() => {
    if (selectedEmployees.length > formData.maxStaff) {
      setSelectedEmployees(selectedEmployees.slice(0, formData.maxStaff));
    }
  }, [formData.maxStaff]);

  const loadData = async () => {
    try {
      // Haftalık takvim için haftanın başından sonuna kadar veri çek
      const weekEnd = new Date(currentWeekStart);
      weekEnd.setDate(weekEnd.getDate() + 7);

      const [shiftsRes, deptRes, employeesRes, leaveRequestsRes] = await Promise.all([
        api.get('/shifts', {
          params: {
            startDate: currentWeekStart.toISOString(),
            endDate: weekEnd.toISOString(),
          },
        }),
        api.get('/departments'),
        api.get('/users', { params: { role: 'STAFF' } }),
        api.get('/leave-requests', { params: { status: 'APPROVED' } }),
      ]);
      setShifts(shiftsRes.data);
      setDepartments(deptRes.data);
      setEmployees(employeesRes.data);
      setLeaveRequests(leaveRequestsRes.data);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (shift?: any) => {
    console.log('Opening modal, shift:', shift);
    if (shift) {
      setEditingShift(shift);
      const shiftDate = new Date(shift.date);
      const dateStr = formatDateForInput(shiftDate);
      setFormData({
        date: dateStr,
        startTime: shift.startTime,
        endTime: shift.endTime,
        departmentId: shift.departmentId,
        maxStaff: shift.maxStaff,
        notes: shift.notes || '',
      });
      // Mevcut atamaları yükle
      setSelectedEmployees(shift.assignments?.map((a: any) => a.userId) || []);
    } else {
      setEditingShift(null);
      // Bugünün tarihini varsayılan olarak ayarla
      const today = new Date();
      const todayStr = formatDateForInput(today);
      setFormData({
        date: todayStr,
        startTime: '09:00',
        endTime: '17:00',
        departmentId: '',
        maxStaff: 1,
        notes: '',
      });
      setSelectedEmployees([]);
    }
    setSearchEmployeeInModal('');
    setShowModal(true);
    setError('');
    console.log('Modal state set to true');
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingShift(null);
    setError('');
    setSelectedEmployees([]);
    setSearchEmployeeInModal('');
  };

  const handleOpenAssignModal = (shift: any) => {
    setSelectedShift(shift);
    setShowAssignModal(true);
    setAssignError('');
    setSearchEmployee('');
  };

  const handleCloseAssignModal = () => {
    setShowAssignModal(false);
    setSelectedShift(null);
    setAssignError('');
    setSearchEmployee('');
  };

  const handleAssignEmployee = async (userId: string) => {
    if (!selectedShift) return;
    
    setAssigning(true);
    setAssignError('');
    
    try {
      console.log('Assigning employee:', userId, 'to shift:', selectedShift.id);
      const response = await api.post(`/shifts/${selectedShift.id}/assign`, { userId });
      console.log('Assignment response:', response.data);
      
      // Refresh data using current week
      await loadData();
      
      // Update selected shift from refreshed data
      const weekEnd = new Date(currentWeekStart);
      weekEnd.setDate(weekEnd.getDate() + 7);
      
      const shiftsRes = await api.get('/shifts', {
        params: {
          startDate: currentWeekStart.toISOString(),
          endDate: weekEnd.toISOString(),
        },
      });
      
      const updatedShift = shiftsRes.data.find((s: any) => s.id === selectedShift.id);
      if (updatedShift) {
        console.log('Updated shift with assignments:', updatedShift.assignments);
        setSelectedShift(updatedShift);
        
        // Eğer vardiya artık doluysa modalı kapat (kritik anlar listesinden kalktı)
        if (updatedShift.assignments?.length >= updatedShift.maxStaff) {
          setTimeout(() => {
            handleCloseAssignModal();
          }, 1000);
        }
      }
      
      // Dashboard'ı tetikle (custom event)
      window.dispatchEvent(new CustomEvent('shiftUpdated'));
    } catch (err: any) {
      console.error('Error assigning employee:', err);
      setAssignError(err.response?.data?.error || 'Personel atanırken bir hata oluştu');
    } finally {
      setAssigning(false);
    }
  };

  const handleRemoveAssignment = async (assignmentId: string) => {
    if (!selectedShift) return;
    
    setAssigning(true);
    setAssignError('');
    
    try {
      await api.delete(`/shifts/${selectedShift.id}/assign/${assignmentId}`);
      // Refresh data using current week
      await loadData();
      
      // Update selected shift from refreshed data
      const weekEnd = new Date(currentWeekStart);
      weekEnd.setDate(weekEnd.getDate() + 7);
      
      const shiftsRes = await api.get('/shifts', {
        params: {
          startDate: currentWeekStart.toISOString(),
          endDate: weekEnd.toISOString(),
        },
      });
      
      const updatedShift = shiftsRes.data.find((s: any) => s.id === selectedShift.id);
      if (updatedShift) {
        setSelectedShift(updatedShift);
      }
      
      // Dashboard'ı tetikle (custom event)
      window.dispatchEvent(new CustomEvent('shiftUpdated'));
    } catch (err: any) {
      setAssignError(err.response?.data?.error || 'Atama kaldırılırken bir hata oluştu');
    } finally {
      setAssigning(false);
    }
  };

  const handleDeleteShift = async (shiftId: string, deleteWeekly: boolean = false) => {
    setDeleting(true);
    try {
      const response = await api.delete(`/shifts/${shiftId}`, {
        params: { deleteWeekly: deleteWeekly ? 'true' : 'false' }
      });
      
      await loadData();
      
      // Eğer silinen vardiya seçili vardiya ise modalı kapat
      if (selectedShift && selectedShift.id === shiftId) {
        handleCloseAssignModal();
      }
      
      // Dashboard'ı tetikle (custom event)
      window.dispatchEvent(new CustomEvent('shiftUpdated'));
      
      // Başarı mesajı
      if (deleteWeekly && response.data.deletedCount > 1) {
        alert(`${response.data.deletedCount} haftalık vardiya başarıyla silindi.`);
      }
    } catch (err: any) {
      console.error('Error deleting shift:', err);
      alert(err.response?.data?.error || 'Vardiya silinirken bir hata oluştu');
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteAllWeeklyShifts = async () => {
    // Haftanın başlangıç ve bitiş tarihlerini hesapla
    const weekEnd = new Date(currentWeekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);
    
    // Bu hafta içindeki tüm vardiyaları bul
    const weekShifts = shifts.filter((shift) => {
      const shiftDate = new Date(shift.date);
      return shiftDate >= currentWeekStart && shiftDate < weekEnd;
    });

    if (weekShifts.length === 0) {
      alert('Bu hafta içinde silinecek vardiya bulunamadı.');
      return;
    }

    // Onay mesajı
    const confirmMessage = `Bu hafta içindeki TÜM vardiyaları silmek istediğinize emin misiniz?\n\n` +
      `Toplam ${weekShifts.length} vardiya silinecek.\n\n` +
      `Bu işlem geri alınamaz!`;
    
    if (!confirm(confirmMessage)) {
      return;
    }

    setDeleting(true);
    let deletedCount = 0;
    let errorCount = 0;

    try {
      // Tüm vardiyaları tek tek sil
      for (const shift of weekShifts) {
        try {
          await api.delete(`/shifts/${shift.id}`);
          deletedCount++;
        } catch (err: any) {
          console.error(`Error deleting shift ${shift.id}:`, err);
          errorCount++;
        }
      }

      // Verileri yenile
      await loadData();
      
      // Dashboard'ı tetikle
      window.dispatchEvent(new CustomEvent('shiftUpdated'));

      // Sonuç mesajı
      if (errorCount > 0) {
        alert(`${deletedCount} vardiya başarıyla silindi. ${errorCount} vardiya silinirken hata oluştu.`);
      } else {
        alert(`${deletedCount} vardiya başarıyla silindi.`);
      }
    } catch (err: any) {
      console.error('Error deleting weekly shifts:', err);
      alert('Haftalık vardiyalar silinirken bir hata oluştu.');
    } finally {
      setDeleting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const payload = {
        date: formData.date,
        startTime: formData.startTime,
        endTime: formData.endTime,
        departmentId: formData.departmentId,
        maxStaff: parseInt(formData.maxStaff.toString()),
        notes: formData.notes || undefined,
      };

      let createdShift;
      if (editingShift) {
        await api.put(`/shifts/${editingShift.id}`, payload);
        // Mevcut atamaları güncelle
        if (selectedEmployees.length > 0) {
          // Önce mevcut atamaları kaldır
          const currentAssignments = editingShift.assignments || [];
          for (const assignment of currentAssignments) {
            if (!selectedEmployees.includes(assignment.userId)) {
              await api.delete(`/shifts/${editingShift.id}/assign/${assignment.id}`);
            }
          }
          // Yeni atamaları ekle
          for (const userId of selectedEmployees) {
            if (!currentAssignments.some((a: any) => a.userId === userId)) {
              await api.post(`/shifts/${editingShift.id}/assign`, { userId });
            }
          }
        }
      } else {
        const response = await api.post('/shifts', payload);
        createdShift = response.data;
        
        // Seçilen çalışanları ata
        if (selectedEmployees.length > 0 && createdShift) {
          for (const userId of selectedEmployees) {
            try {
              await api.post(`/shifts/${createdShift.id}/assign`, { userId });
            } catch (err: any) {
              console.error(`Failed to assign user ${userId}:`, err);
            }
          }
        }
      }
      
      await loadData();
      handleCloseModal();
      
      // Dashboard'ı tetikle
      window.dispatchEvent(new CustomEvent('shiftUpdated'));
      
      // Yeni vardiya oluşturulduysa takvim görünümüne geç
      if (!editingShift && createdShift) {
        setViewMode('calendar');
        
        // Vardiyanın tarihine göre haftayı ayarla
        const shiftDate = new Date(createdShift.date);
        const day = shiftDate.getDay();
        const diff = shiftDate.getDate() - day + (day === 0 ? -6 : 1); // Pazartesi'ye ayarla
        const monday = new Date(shiftDate.setDate(diff));
        monday.setHours(0, 0, 0, 0);
        setCurrentWeekStart(monday);
      }
    } catch (err: any) {
      setError(err.response?.data?.error || (editingShift ? 'Vardiya güncellenirken bir hata oluştu' : 'Vardiya oluşturulurken bir hata oluştu'));
    } finally {
      setSubmitting(false);
    }
  };

  // Haftalık takvim için yardımcı fonksiyonlar
  const getWeekDays = () => {
    const days = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(currentWeekStart);
      date.setDate(date.getDate() + i);
      days.push(date);
    }
    return days;
  };

  const dayNames = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];

  // Bir gün için vardiyaları getir ve kronolojik sırala
  const getShiftsForDay = (day: Date) => {
    const dayStr = getDateString(day);
    const dayShifts = shifts.filter((shift) => {
      const shiftDate = getDateString(shift.date);
      if (shiftDate !== dayStr) return false;
      
      // Departman filtresi uygula
      if (selectedDepartmentFilter !== 'all' && shift.departmentId !== selectedDepartmentFilter) {
        return false;
      }
      
      return true;
    }).sort((a, b) => {
      // Saate göre kronolojik sırala
      const timeA = a.startTime.substring(0, 5);
      const timeB = b.startTime.substring(0, 5);
      return timeA.localeCompare(timeB);
    });
    
    return dayShifts;
  };

  // Aynı saat aralığındaki vardiyaları grupla (departman bazlı)
  const groupShiftsByTimeRange = (shifts: any[]) => {
    const groups: Record<string, any[]> = {};
    
    shifts.forEach(shift => {
      const timeKey = `${shift.startTime}-${shift.endTime}`;
      if (!groups[timeKey]) {
        groups[timeKey] = [];
      }
      groups[timeKey].push(shift);
    });
    
    return groups;
  };

  // Vardiya ismini oluştur
  const getShiftName = (shift: any) => {
    return formatTime(shift.startTime) + ' - ' + formatTime(shift.endTime);
  };

  const goToPreviousWeek = () => {
    const newDate = new Date(currentWeekStart);
    newDate.setDate(newDate.getDate() - 7);
    setCurrentWeekStart(newDate);
  };

  const goToNextWeek = () => {
    const newDate = new Date(currentWeekStart);
    newDate.setDate(newDate.getDate() + 7);
    setCurrentWeekStart(newDate);
  };

  const goToToday = () => {
    const today = new Date();
    const day = today.getDay();
    const diff = today.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(today.setDate(diff));
    monday.setHours(0, 0, 0, 0);
    setCurrentWeekStart(monday);
  };

  const formatWeekRange = () => {
    const weekEnd = new Date(currentWeekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    return `${currentWeekStart.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })} - ${weekEnd.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })}`;
  };

  // Çalışan bazlı grid için yardımcı fonksiyonlar
  const getEmployeeShiftsForDay = (employeeId: string, day: Date) => {
    const dayStr = getDateString(day);
    return shifts.filter((shift) => {
      const shiftDate = getDateString(shift.date);
      const isAssigned = shift.assignments?.some((a: any) => a.userId === employeeId);
      return shiftDate === dayStr && isAssigned;
    });
  };

  const getEmployeeLeaveForDay = (employeeId: string, day: Date) => {
    const dayStr = getDateString(day);
    return leaveRequests.find((req) => {
      if (req.userId !== employeeId || req.status !== 'APPROVED') return false;
      const start = getDateString(req.startDate);
      const end = getDateString(req.endDate);
      return dayStr >= start && dayStr <= end;
    });
  };

  const calculateEmployeeTotalHours = (employeeId: string) => {
    let totalHours = 0;
    weekDays.forEach((day) => {
      const dayShifts = getEmployeeShiftsForDay(employeeId, day);
      dayShifts.forEach((shift) => {
        const start = new Date(`2000-01-01T${shift.startTime}`);
        const end = new Date(`2000-01-01T${shift.endTime}`);
        if (end < start) {
          end.setDate(end.getDate() + 1);
        }
        const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
        totalHours += hours;
      });
    });
    return Math.round(totalHours * 10) / 10;
  };

  const calculateShiftHours = (shift: any) => {
    const start = new Date(`2000-01-01T${shift.startTime}`);
    const end = new Date(`2000-01-01T${shift.endTime}`);
    if (end < start) {
      end.setDate(end.getDate() + 1);
    }
    const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
    return Math.round(hours * 10) / 10;
  };

  // Departmanlara göre çalışanları grupla
  const employeesByDepartment = departments.map((dept) => ({
    department: dept,
    employees: employees.filter((emp) => emp.departmentId === dept.id),
  })).filter((group) => group.employees.length > 0);

  // Departman açma/kapama
  const toggleDepartment = (departmentId: string) => {
    setExpandedDepartments((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(departmentId)) {
        newSet.delete(departmentId);
      } else {
        newSet.add(departmentId);
      }
      return newSet;
    });
  };

  if (loading) {
    return <div className="text-center py-8">Yükleniyor...</div>;
  }

  const weekDays = getWeekDays();

  return (
    <div className="p-8 space-y-6 bg-[#F7F8FA] min-h-screen">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Calendar className="w-6 h-6 text-[#4B5563]" />
          <div>
            <h1 className="text-2xl font-semibold text-[#1F2937]">Haftalık Vardiya Takvimi</h1>
            <p className="text-sm text-[#6B7280]">Sürükle-bırak ile personel ata</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white border border-[#E5E7EB] rounded-lg p-1">
            <button
              onClick={() => setViewMode('calendar')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'calendar'
                  ? 'bg-[#1F2937] text-white'
                  : 'text-[#6B7280] hover:bg-[#F7F8FA]'
              }`}
            >
              Takvim
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'list'
                  ? 'bg-[#1F2937] text-white'
                  : 'text-[#6B7280] hover:bg-[#F7F8FA]'
              }`}
            >
              Liste
            </button>
            <button
              onClick={() => setViewMode('employee-grid')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'employee-grid'
                  ? 'bg-[#1F2937] text-white'
                  : 'text-[#6B7280] hover:bg-[#F7F8FA]'
              }`}
            >
              Çalışan Bazlı
            </button>
          </div>
          <div className="flex gap-3">
            <Button 
              variant="outline"
              onClick={() => setShowAutoAssignModal(true)}
            >
              <Bot className="w-4 h-4 mr-2" />
              Otomatik Vardiya Ata
            </Button>
            <Button 
              variant="outline"
              onClick={handleDeleteAllWeeklyShifts}
              disabled={deleting || shifts.length === 0}
              className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-300"
            >
              <Trash className="w-4 h-4 mr-2" />
              {deleting ? 'Siliniyor...' : 'Haftalık Vardiyaları Sil'}
            </Button>
            <Button 
              onClick={() => {
                console.log('Yeni Vardiya button clicked');
                handleOpenModal();
              }}
            >
              <Plus className="w-4 h-4 mr-2" />
              Yeni Vardiya
            </Button>
          </div>
        </div>
      </div>

      {viewMode === 'calendar' ? (
        <Card className="overflow-hidden">
          <CardHeader className="bg-white border-b border-[#E5E7EB]">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl font-semibold text-[#1F2937]">Haftalık Vardiya Takvimi</CardTitle>
                <p className="text-sm text-[#6B7280] mt-1">{formatWeekRange()}</p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={goToPreviousWeek}>
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="sm" onClick={goToToday}>
                  Bugün
                </Button>
                <Button variant="outline" size="sm" onClick={goToNextWeek}>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
            {/* Departman Filtresi */}
            <div className="mt-4 flex items-center gap-3">
              <label className="text-sm font-medium text-[#374151]">Departman Filtresi:</label>
              <select
                value={selectedDepartmentFilter}
                onChange={(e) => setSelectedDepartmentFilter(e.target.value)}
                className="px-3 py-1.5 border border-[#E5E7EB] rounded-md bg-white text-sm text-[#374151] focus:outline-none focus:ring-2 focus:ring-[#D1D5DB] focus:border-[#D1D5DB]"
              >
                <option value="all">Tüm Departmanlar</option>
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name}
                  </option>
                ))}
              </select>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <div className="min-w-[1400px]">
                {/* Günler başlığı */}
                <div className="grid grid-cols-7 border-b border-[#E5E7EB] bg-white">
                  {weekDays.map((day, idx) => {
                    const isToday = day.toDateString() === new Date().toDateString();
                    return (
                      <div key={idx} className={`p-4 border-r border-[#E5E7EB] last:border-r-0 text-center ${isToday ? 'bg-[#F7F8FA]' : ''}`}>
                        <div className={`font-medium ${isToday ? 'text-[#1F2937]' : 'text-[#374151]'}`}>
                          {dayNames[idx]}
                        </div>
                        <div className={`text-sm mt-1 ${isToday ? 'text-[#4B5563] font-medium' : 'text-[#6B7280]'}`}>
                          {day.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Günler ve vardiyalar (kronolojik sıralı) */}
                <div className="grid grid-cols-7">
                  {weekDays.map((day, dayIdx) => {
                    const isToday = day.toDateString() === new Date().toDateString();
                    const dayShifts = getShiftsForDay(day);
                    
                    // Aynı saat aralığındaki vardiyaları grupla
                    const groupedShifts = groupShiftsByTimeRange(dayShifts);
                    
                    return (
                      <div
                        key={dayIdx}
                        className={`min-h-[600px] border-r last:border-r-0 p-3 ${isToday ? 'bg-[#F7F8FA]' : 'bg-[#F7F8FA]'}`}
                      >
                        <div className="space-y-2">
                          {Object.entries(groupedShifts).map(([timeRange, shiftsInRange]) => {
                            // İlk vardiyayı referans olarak kullan
                            const firstShift = shiftsInRange[0];
                            const shiftKey = `${getDateString(day)}-${timeRange}`;
                            const isShiftExpanded = expandedShifts.has(shiftKey);
                            
                            // Toplam personel sayısı
                            const totalAssigned = shiftsInRange.reduce((sum, shift) => sum + (shift.assignments?.length || 0), 0);
                            
                            // Eksik personel kontrolü
                            const hasIncompleteShifts = shiftsInRange.some(shift => (shift.assignments?.length || 0) < shift.maxStaff);
                            
                            return (
                              <div
                                key={timeRange}
                                className="bg-white border border-[#E5E7EB] rounded-lg cursor-pointer hover:shadow-sm hover:border-[#D1D5DB] transition-all"
                              >
                                {/* SEVİYE 1: KART ÖZET - Saat aralığı, departman, personel sayısı */}
                                {!isShiftExpanded && (
                                  <div 
                                    className="p-3"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      toggleShiftExpand(shiftKey, e);
                                    }}
                                  >
                                    <div className="flex items-start justify-between gap-2">
                                      <div className="flex-1 min-w-0">
                                        {/* Saat aralığı - EN BASKIN BİLGİ */}
                                        <div className="text-sm font-semibold text-[#1F2937] mb-2 leading-tight">
                                          {getShiftName(firstShift)}
                                        </div>
                                        {/* Departmanlar ve personel sayıları */}
                                        <div className="flex items-center gap-2 flex-wrap">
                                          {shiftsInRange.map((shift, idx) => {
                                            const deptName = shift.department?.name || 'Bilinmeyen';
                                            const assignedCount = shift.assignments?.length || 0;
                                            const isIncomplete = assignedCount < shift.maxStaff;
                                            
                                            return (
                                              <div key={idx} className="flex items-center gap-1.5">
                                                <span className="text-xs text-[#6B7280] bg-[#F7F8FA] px-2 py-0.5 rounded border border-[#E5E7EB]">
                                                  {deptName}
                                                </span>
                                                <span className="text-xs text-[#4B5563] font-medium">
                                                  {assignedCount}
                                                </span>
                                                {isIncomplete && (
                                                  <span 
                                                    className="text-xs leading-none" 
                                                    title={`Eksik personel: ${shift.maxStaff - assignedCount} kişi`}
                                                  >
                                                    ⚠️
                                                  </span>
                                                )}
                                              </div>
                                            );
                                          })}
                                        </div>
                                      </div>
                                      <ChevronDown className="w-4 h-4 text-[#9CA3AF] flex-shrink-0 mt-0.5" />
                                    </div>
                                  </div>
                                )}

                                {/* SEVİYE 2: DEPARTMANLAR - Kart tıklandığında */}
                                {isShiftExpanded && (
                                  <div className="p-3">
                                    {/* Üst başlık */}
                                    <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#E5E7EB]">
                                      <div className="flex items-center gap-2">
                                        <button
                                          onClick={(e) => toggleShiftExpand(shiftKey, e)}
                                          className="hover:bg-[#F7F8FA] rounded p-1 transition-colors"
                                        >
                                          <ChevronUp className="w-4 h-4 text-[#4B5563]" />
                                        </button>
                                        <span className="text-sm font-semibold text-[#1F2937]">
                                          {getShiftName(firstShift)}
                                        </span>
                                      </div>
                                      <span className="text-xs text-[#6B7280] font-medium">
                                        {totalAssigned} kişi
                                      </span>
                                    </div>

                                    {/* Departman listesi (tıklanabilir) */}
                                    <div className="space-y-2">
                                      {shiftsInRange.map((shift) => {
                                        const deptName = shift.department?.name || 'Bilinmeyen';
                                        const deptId = shift.departmentId || 'unknown';
                                        const deptKey = `${shiftKey}-${deptId}`;
                                        const isDeptExpanded = expandedDepartmentsInBlock.has(deptKey);
                                        const assignedCount = shift.assignments?.length || 0;
                                        const isIncomplete = assignedCount < shift.maxStaff;
                                        
                                        // Departman personellerini topla
                                        const employees = shift.assignments?.map((a: any) => a.user?.name).filter(Boolean) || [];
                                        
                                        return (
                                          <div key={shift.id} className="border border-[#E5E7EB] rounded-md bg-[#F7F8FA]">
                                            <div
                                              className="p-2.5 flex items-center justify-between hover:bg-white cursor-pointer transition-colors"
                                              onClick={(e) => toggleDepartmentInBlock(shiftKey, deptId, e)}
                                            >
                                              <div className="flex items-center gap-2">
                                                <span className="text-xs text-[#6B7280] bg-white px-2 py-1 rounded border border-[#E5E7EB]">
                                                  {deptName}
                                                </span>
                                                {isIncomplete && (
                                                  <span 
                                                    className="text-xs leading-none" 
                                                    title={`Eksik personel: ${shift.maxStaff - assignedCount} kişi`}
                                                  >
                                                    ⚠️
                                                  </span>
                                                )}
                                              </div>
                                              <div className="flex items-center gap-2.5">
                                                <span className="text-xs text-[#4B5563] font-medium">
                                                  {assignedCount} / {shift.maxStaff}
                                                </span>
                                                {isDeptExpanded ? (
                                                  <ChevronUp className="w-3.5 h-3.5 text-[#9CA3AF]" />
                                                ) : (
                                                  <ChevronDown className="w-3.5 h-3.5 text-[#9CA3AF]" />
                                                )}
                                              </div>
                                            </div>
                                            
                                            {/* SEVİYE 3: PERSONEL İSİMLERİ - Departman tıklandığında */}
                                            {isDeptExpanded && employees.length > 0 && (
                                              <div className="border-t border-[#E5E7EB] bg-white p-2.5 max-h-32 overflow-y-auto">
                                                <div className="space-y-1.5">
                                                  {employees.map((empName: string, idx: number) => (
                                                    <div key={idx} className="text-xs text-[#374151] flex items-center gap-2 px-2 py-1.5 hover:bg-[#F7F8FA] rounded">
                                                      <Users className="w-3 h-3 text-[#9CA3AF] flex-shrink-0" />
                                                      <span>{empName}</span>
                                                    </div>
                                                  ))}
                                                </div>
                                              </div>
                                            )}
                                          </div>
                                        );
                                      })}
                                    </div>

                                    {/* Vardiya düzenleme butonu */}
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        if (shiftsInRange.length > 0) {
                                          handleOpenAssignModal(shiftsInRange[0]);
                                        }
                                      }}
                                      className="mt-3 w-full text-xs bg-white hover:bg-[#F7F8FA] text-[#374151] rounded border border-[#E5E7EB] px-3 py-2 transition-colors font-medium"
                                    >
                                      Personel Ata / Düzenle
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                          
                          {/* Boş gün - yeni vardiya ekle butonu */}
                          {dayShifts.length === 0 && (
                            <button
                              onClick={() => {
                                const dateStr = formatDateForInput(day);
                                setFormData({
                                  date: dateStr,
                                  startTime: '09:00',
                                  endTime: '17:00',
                                  departmentId: '',
                                  maxStaff: 1,
                                  notes: '',
                                });
                                handleOpenModal();
                              }}
                              className="w-full p-3 border border-dashed border-[#D1D5DB] rounded-lg text-[#9CA3AF] hover:border-[#9CA3AF] hover:text-[#6B7280] transition-colors text-sm bg-white"
                            >
                              <Plus className="w-4 h-4 mx-auto mb-1" />
                              Yeni Vardiya
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : viewMode === 'list' ? (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Yaklaşan Vardiyalar</CardTitle>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setViewMode('calendar')}
              >
                <Calendar className="w-4 h-4 mr-2" />
                Takvime Geç
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {shifts.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>Henüz vardiya bulunmuyor</p>
                  <Button 
                    variant="outline" 
                    className="mt-4"
                    onClick={() => {
                      handleOpenModal();
                    }}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    İlk Vardiyayı Oluştur
                  </Button>
                </div>
              ) : (
                shifts.map((shift) => (
                  <div
                    key={shift.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <Calendar className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="font-medium">{formatDate(shift.date)}</p>
                        <p className="text-sm text-gray-600">
                          {formatTime(shift.startTime)} - {formatTime(shift.endTime)}
                        </p>
                        <p className="text-xs text-gray-500">{shift.department?.name}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge>
                        {shift.assignments?.length || 0} / {shift.maxStaff} personel
                      </Badge>
                      <Button variant="outline" size="sm" onClick={() => handleOpenAssignModal(shift)}>
                        <Users className="w-4 h-4 mr-1" />
                        Personel Ata
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleOpenModal(shift)}>Düzenle</Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => {
                          const shiftInfo = `${shift.department?.name}\n${formatDate(shift.date)} ${formatTime(shift.startTime)} - ${formatTime(shift.endTime)}`;
                          const deleteWeekly = confirm(
                            `Bu vardiyayı silmek istediğinize emin misiniz?\n\n${shiftInfo}\n\n` +
                              `"Tamam" = Sadece bu vardiyayı sil\n` +
                              `"İptal" = Tüm haftalık vardiyaları sil`
                          );
                          if (deleteWeekly !== null) {
                            // Kullanıcı bir seçim yaptı
                            const weeklyChoice = !deleteWeekly; // İptal = haftalık silme
                            if (weeklyChoice) {
                              if (confirm(`Tüm haftalık vardiyaları silmek istediğinize emin misiniz?\n\nAynı saat ve günde olan tüm gelecek vardiyalar silinecektir.`)) {
                                handleDeleteShift(shift.id, true);
                              }
                            } else {
                              handleDeleteShift(shift.id, false);
                            }
                          }
                        }}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4 mr-1" />
                        Sil
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <CardHeader className="bg-white border-b border-[#E5E7EB]">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl font-semibold text-[#1F2937]">Çalışan Bazlı Vardiya Takvimi</CardTitle>
                <p className="text-sm text-[#6B7280] mt-1">{formatWeekRange()}</p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={goToPreviousWeek}>
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="sm" onClick={goToToday}>
                  Bugün
                </Button>
                <Button variant="outline" size="sm" onClick={goToNextWeek}>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <div className="min-w-[1400px]">
                {/* Günler başlığı */}
                <div className="grid grid-cols-8 border-b bg-gray-50 sticky top-0 z-10">
                  <div className="p-4 border-r font-semibold text-gray-800 bg-gray-100">
                    Çalışan / Departman
                  </div>
                  {weekDays.map((day, idx) => {
                    const isToday = day.toDateString() === new Date().toDateString();
                    return (
                      <div key={idx} className={`p-4 border-r last:border-r-0 text-center ${isToday ? 'bg-blue-50' : ''}`}>
                        <div className={`font-semibold ${isToday ? 'text-blue-700' : 'text-gray-800'}`}>
                          {dayNames[idx]}
                        </div>
                        <div className={`text-sm mt-1 ${isToday ? 'text-blue-600 font-medium' : 'text-gray-600'}`}>
                          {day.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })}
                        </div>
                      </div>
                    );
                  })}
                  <div className="p-4 font-semibold text-gray-800 bg-gray-100 text-center">
                    TOPLAM
                  </div>
                </div>

                {/* Departmanlar ve çalışanlar */}
                {employeesByDepartment.map((group) => {
                  const isExpanded = expandedDepartments.has(group.department.id);
                  const employeeCount = group.employees.length;
                  
                  return (
                    <div key={group.department.id}>
                      {/* Departman başlığı - Tıklanabilir */}
                      <div 
                        className="grid grid-cols-8 border-b bg-gray-100 hover:bg-gray-200 cursor-pointer transition-colors"
                        onClick={() => toggleDepartment(group.department.id)}
                      >
                        <div className="p-3 border-r font-semibold text-gray-700 flex items-center justify-between">
                          <div className="flex items-center">
                            <div
                              className="w-3 h-3 rounded-full mr-2"
                              style={{ backgroundColor: group.department.color }}
                            />
                            <span>{group.department.name}</span>
                            <span className="ml-2 text-xs text-gray-500 font-normal">
                              ({employeeCount} {employeeCount === 1 ? 'çalışan' : 'çalışan'})
                            </span>
                          </div>
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4 text-gray-500" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-gray-500" />
                          )}
                        </div>
                        {weekDays.map((_, idx) => (
                          <div key={idx} className="p-3 border-r last:border-r-0" />
                        ))}
                        <div className="p-3" />
                      </div>

                      {/* Çalışanlar - Sadece açık departmanlarda göster */}
                      {isExpanded && group.employees.map((employee) => {
                      const totalHours = calculateEmployeeTotalHours(employee.id);
                      return (
                        <div key={employee.id} className="grid grid-cols-8 border-b hover:bg-gray-50">
                          <div className="p-3 border-r flex items-center gap-2">
                            {employee.avatarUrl ? (
                              <img
                                src={`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}${employee.avatarUrl}`}
                                alt={employee.name}
                                className="w-8 h-8 rounded-full object-cover"
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold text-sm">
                                {employee.name.charAt(0)}
                              </div>
                            )}
                            <span className="text-sm font-medium">{employee.name}</span>
                          </div>
                          {weekDays.map((day, dayIdx) => {
                            const dayShifts = getEmployeeShiftsForDay(employee.id, day);
                            const leave = getEmployeeLeaveForDay(employee.id, day);
                            return (
                              <div key={dayIdx} className="p-2 border-r last:border-r-0 min-h-[80px]">
                                {leave ? (
                                  <div className="bg-gray-800 text-white rounded p-2 text-xs text-center">
                                    <div className="font-semibold">Haftalık İzin</div>
                                  </div>
                                ) : dayShifts.length > 0 ? (
                                  <div className="space-y-1">
                                    {dayShifts.map((shift) => {
                                      const hours = calculateShiftHours(shift);
                                      return (
                                        <div
                                          key={shift.id}
                                          className={`${getShiftGradient(shift)} text-white rounded p-2 text-xs cursor-pointer hover:shadow-md transition-all`}
                                          onClick={() => handleOpenAssignModal(shift)}
                                        >
                                          <div className="font-semibold mb-1">
                                            {formatTime(shift.startTime)} - {formatTime(shift.endTime)}
                                          </div>
                                          <div className="opacity-90">
                                            {hours} sa
                                          </div>
                                          <div className="opacity-80 text-[10px] mt-1">
                                            {shift.department?.name}
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                ) : (
                                  <div className="text-center text-gray-400 text-xs py-4">
                                    -
                                  </div>
                                )}
                              </div>
                            );
                          })}
                          <div className="p-3 text-center font-semibold text-gray-700 flex items-center justify-center">
                            {totalHours} sa
                          </div>
                        </div>
                      );
                    })}
                    </div>
                  );
                })}

                {employeesByDepartment.length === 0 && (
                  <div className="text-center py-12 text-gray-500">
                    <Users className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <p>Henüz çalışan bulunmuyor</p>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Modal */}
      {showModal && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              handleCloseModal();
            }
          }}
        >
          <Card className="w-full max-w-2xl m-4 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{editingShift ? 'Vardiya Düzenle' : 'Yeni Vardiya Oluştur'}</CardTitle>
                <button
                  onClick={handleCloseModal}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md border border-red-200">
                    {error}
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium mb-1">Tarih</label>
                  <Input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Başlangıç Saati</label>
                    <Input
                      type="time"
                      value={formData.startTime}
                      onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Bitiş Saati</label>
                    <Input
                      type="time"
                      value={formData.endTime}
                      onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Departman</label>
                  <select
                    value={formData.departmentId}
                    onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                    required
                  >
                    <option value="">Departman seçin</option>
                    {departments.map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Maksimum Personel Sayısı</label>
                  <Input
                    type="number"
                    min="1"
                    value={formData.maxStaff}
                    onChange={(e) => setFormData({ ...formData, maxStaff: parseInt(e.target.value) || 1 })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Notlar (Opsiyonel)</label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white resize-none"
                    rows={3}
                    placeholder="Vardiya hakkında notlar..."
                  />
                </div>
                
                {/* Çalışan Seçimi */}
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Personel Ata (Opsiyonel) 
                    {selectedEmployees.length > 0 && (
                      <span className="text-blue-600 ml-2">({selectedEmployees.length} seçili)</span>
                    )}
                  </label>
                  
                  {/* Seçili Çalışanlar */}
                  {selectedEmployees.length > 0 && (
                    <div className="mb-3 space-y-2">
                      {selectedEmployees.map((userId) => {
                        const emp = employees.find((e) => e.id === userId);
                        if (!emp) return null;
                        return (
                          <div
                            key={userId}
                            className="flex items-center justify-between p-2 bg-blue-50 rounded-lg border border-blue-200"
                          >
                            <div className="flex items-center gap-2">
                              {emp.avatarUrl ? (
                                <img
                                  src={`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}${emp.avatarUrl}`}
                                  alt={emp.name}
                                  className="w-6 h-6 rounded-full object-cover"
                                />
                              ) : (
                                <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-xs font-semibold">
                                  {emp.name.charAt(0)}
                                </div>
                              )}
                              <span className="text-sm font-medium">{emp.name}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => setSelectedEmployees(selectedEmployees.filter((id) => id !== userId))}
                              className="text-red-500 hover:text-red-700"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                  
                  {/* Çalışan Arama ve Seçim */}
                  <div className="mb-3">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input
                        placeholder="Personel ara..."
                        value={searchEmployeeInModal}
                        onChange={(e) => setSearchEmployeeInModal(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                  
                  {/* Çalışan Listesi */}
                  <div className="max-h-48 overflow-y-auto border rounded-lg p-2 space-y-1">
                    {employees
                      .filter((emp) => {
                        const matchesSearch = emp.name.toLowerCase().includes(searchEmployeeInModal.toLowerCase()) ||
                          emp.email.toLowerCase().includes(searchEmployeeInModal.toLowerCase());
                        const isSelected = selectedEmployees.includes(emp.id);
                        const matchesDepartment = !formData.departmentId || emp.departmentId === formData.departmentId;
                        const isStaff = emp.role === 'STAFF';
                        return matchesSearch && !isSelected && matchesDepartment && isStaff;
                      })
                      .slice(0, 10)
                      .map((employee) => (
                        <div
                          key={employee.id}
                          className="flex items-center justify-between p-2 hover:bg-gray-50 rounded cursor-pointer"
                          onClick={() => {
                            if (selectedEmployees.length < formData.maxStaff) {
                              setSelectedEmployees([...selectedEmployees, employee.id]);
                            }
                          }}
                        >
                          <div className="flex items-center gap-2">
                            {employee.avatarUrl ? (
                              <img
                                src={`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}${employee.avatarUrl}`}
                                alt={employee.name}
                                className="w-8 h-8 rounded-full object-cover"
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold text-sm">
                                {employee.name.charAt(0)}
                              </div>
                            )}
                            <div>
                              <p className="text-sm font-medium">{employee.name}</p>
                              <p className="text-xs text-gray-500">{employee.email}</p>
                            </div>
                          </div>
                          {selectedEmployees.length >= formData.maxStaff && (
                            <span className="text-xs text-gray-400">Maksimuma ulaşıldı</span>
                          )}
                        </div>
                      ))}
                    {employees.filter((emp) => {
                      const matchesSearch = emp.name.toLowerCase().includes(searchEmployeeInModal.toLowerCase()) ||
                        emp.email.toLowerCase().includes(searchEmployeeInModal.toLowerCase());
                      const isSelected = selectedEmployees.includes(emp.id);
                      const matchesDepartment = !formData.departmentId || emp.departmentId === formData.departmentId;
                      const isStaff = emp.role === 'STAFF';
                      return matchesSearch && !isSelected && matchesDepartment && isStaff;
                    }).length === 0 && (
                      <p className="text-center text-gray-500 py-4 text-sm">Uygun personel bulunamadı</p>
                    )}
                  </div>
                  
                  {selectedEmployees.length >= formData.maxStaff && (
                    <div className="p-2 bg-yellow-50 border border-yellow-200 rounded-lg text-yellow-800 text-xs">
                      Maksimum personel sayısına ulaşıldı ({formData.maxStaff})
                    </div>
                  )}
                </div>
                
                <div className="flex gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleCloseModal}
                    className="flex-1"
                  >
                    İptal
                  </Button>
                  <Button type="submit" disabled={submitting} className="flex-1">
                    {submitting ? (editingShift ? 'Güncelleniyor...' : 'Oluşturuluyor...') : (editingShift ? 'Güncelle' : 'Oluştur')}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Personel Atama Modal */}
      {showAssignModal && selectedShift && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-2xl m-4 max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Personel Ata</CardTitle>
                  <p className="text-sm text-gray-600 mt-1">
                    {formatDate(selectedShift.date)} - {formatTime(selectedShift.startTime)} - {formatTime(selectedShift.endTime)}
                  </p>
                  <p className="text-xs text-gray-500">{selectedShift.department?.name}</p>
                </div>
                <button
                  onClick={handleCloseAssignModal}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </CardHeader>
            <CardContent>
              {assignError && (
                <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md border border-red-200 mb-4">
                  {assignError}
                </div>
              )}

              {/* Atanan Personeller */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-3">Atanan Personeller ({selectedShift.assignments?.length || 0} / {selectedShift.maxStaff})</h3>
                {selectedShift.assignments && selectedShift.assignments.length > 0 ? (
                  <div className="space-y-2">
                    {selectedShift.assignments.map((assignment: any) => (
                      <div
                        key={assignment.id}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border"
                      >
                        <div className="flex items-center gap-3">
                          {assignment.user?.avatarUrl ? (
                            <img
                              src={`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}${assignment.user.avatarUrl}`}
                              alt={assignment.user.name}
                              className="w-10 h-10 rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold">
                              {assignment.user?.name?.charAt(0) || 'U'}
                            </div>
                          )}
                          <div>
                            <p className="font-medium">{assignment.user?.name}</p>
                            <p className="text-sm text-gray-600">{assignment.user?.email}</p>
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRemoveAssignment(assignment.id)}
                          disabled={assigning}
                        >
                          <UserMinus className="w-4 h-4 mr-1" />
                          Kaldır
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-gray-500 py-4">Henüz personel atanmamış</p>
                )}
              </div>

              {/* Personel Seçme */}
              {selectedShift.assignments?.length < selectedShift.maxStaff && (
                <div>
                  <h3 className="text-lg font-semibold mb-3">Personel Seç</h3>
                  <div className="mb-4">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input
                        placeholder="Personel ara..."
                        value={searchEmployee}
                        onChange={(e) => setSearchEmployee(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                  <div className="max-h-64 overflow-y-auto space-y-2">
                    {employees
                      .filter((emp) => {
                        const matchesSearch = emp.name.toLowerCase().includes(searchEmployee.toLowerCase()) ||
                          emp.email.toLowerCase().includes(searchEmployee.toLowerCase());
                        const isAssigned = selectedShift.assignments?.some((a: any) => a.userId === emp.id);
                        const matchesDepartment = !selectedShift.departmentId || emp.departmentId === selectedShift.departmentId;
                        return matchesSearch && !isAssigned && matchesDepartment;
                      })
                      .map((employee) => (
                        <div
                          key={employee.id}
                          className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
                        >
                          <div className="flex items-center gap-3">
                            {employee.avatarUrl ? (
                              <img
                                src={`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}${employee.avatarUrl}`}
                                alt={employee.name}
                                className="w-10 h-10 rounded-full object-cover"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold">
                                {employee.name.charAt(0)}
                              </div>
                            )}
                            <div>
                              <p className="font-medium">{employee.name}</p>
                              <p className="text-sm text-gray-600">{employee.email}</p>
                              {employee.department && (
                                <p className="text-xs text-gray-500">{employee.department.name}</p>
                              )}
                            </div>
                          </div>
                          <Button
                            size="sm"
                            onClick={() => handleAssignEmployee(employee.id)}
                            disabled={assigning}
                          >
                            <UserPlus className="w-4 h-4 mr-1" />
                            Ata
                          </Button>
                        </div>
                      ))}
                    {employees.filter((emp) => {
                      const matchesSearch = emp.name.toLowerCase().includes(searchEmployee.toLowerCase()) ||
                        emp.email.toLowerCase().includes(searchEmployee.toLowerCase());
                      const isAssigned = selectedShift.assignments?.some((a: any) => a.userId === emp.id);
                      const matchesDepartment = !selectedShift.departmentId || emp.departmentId === selectedShift.departmentId;
                      return matchesSearch && !isAssigned && matchesDepartment;
                    }).length === 0 && (
                      <p className="text-center text-gray-500 py-4">Uygun personel bulunamadı</p>
                    )}
                  </div>
                </div>
              )}

              {selectedShift.assignments?.length >= selectedShift.maxStaff && (
                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-yellow-800 text-sm">
                  Maksimum personel sayısına ulaşıldı ({selectedShift.maxStaff})
                </div>
              )}

              <div className="flex justify-end mt-6">
                <Button variant="outline" onClick={handleCloseAssignModal}>
                  Kapat
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Otomatik Vardiya Atama Modal */}
      <AutoShiftAssignModal
        isOpen={showAutoAssignModal}
        onClose={() => setShowAutoAssignModal(false)}
        onSuccess={() => {
          loadData();
          window.dispatchEvent(new CustomEvent('shiftUpdated'));
        }}
        currentWeekStart={currentWeekStart}
        departments={departments}
        employees={employees}
        existingShifts={shifts}
        leaveRequests={leaveRequests}
      />
    </div>
  );
}

