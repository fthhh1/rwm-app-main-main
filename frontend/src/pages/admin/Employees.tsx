import { useEffect, useState } from 'react';
import api from '../../lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Badge from '../../components/ui/Badge';
import { Plus, Search, X, Users, UserCheck, UserPlus } from 'lucide-react';

export default function AdminEmployees() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'permanent' | 'extra'>('all');
  const [showModal, setShowModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'STAFF' as 'ADMIN' | 'MANAGER' | 'SUPERVISOR' | 'STAFF',
    departmentId: '',
    avatarUrl: '',
    isExtra: false,
  });
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [togglingExtra, setTogglingExtra] = useState<string | null>(null);
  
  // Sayfalama için state'ler
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12; // Her sayfada 12 öğe (kart görünümü için 3x4 grid)

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    // Filtre veya tab değiştiğinde sayfayı sıfırla
    setCurrentPage(1);
  }, [search, filterDept, activeTab]);

  const loadData = async () => {
    try {
      const [empRes, deptRes] = await Promise.all([
        api.get('/users'),
        api.get('/departments'),
      ]);
      setEmployees(empRes.data);
      setDepartments(deptRes.data);
    } catch (error) {
      console.error('Failed to load employees:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredEmployees = employees.filter((emp) => {
    const matchesSearch = emp.name.toLowerCase().includes(search.toLowerCase()) ||
      emp.email.toLowerCase().includes(search.toLowerCase());
    const matchesDept = !filterDept || emp.departmentId === filterDept;
    
    // Tab filtreleme
    if (activeTab === 'permanent') {
      return matchesSearch && matchesDept && (emp.isExtra === false || emp.isExtra === null || emp.isExtra === undefined);
    } else if (activeTab === 'extra') {
      return matchesSearch && matchesDept && emp.isExtra === true;
    }
    
    return matchesSearch && matchesDept;
  });

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'ADMIN': return 'destructive';
      case 'MANAGER': return 'warning';
      case 'SUPERVISOR': return 'secondary';
      default: return 'default';
    }
  };

  const handleOpenModal = (employee?: any) => {
    if (employee) {
      setEditingEmployee(employee);
      setFormData({
        name: employee.name,
        email: employee.email,
        password: '',
        role: employee.role,
        departmentId: employee.departmentId || '',
        avatarUrl: employee.avatarUrl || '',
        isExtra: employee.isExtra || false,
      });
      if (employee.avatarUrl) {
        setAvatarPreview(`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}${employee.avatarUrl}`);
      } else {
        setAvatarPreview(null);
      }
    } else {
      setEditingEmployee(null);
      setFormData({
        name: '',
        email: '',
        password: '',
        role: 'STAFF',
        departmentId: '',
        avatarUrl: '',
        isExtra: false,
      });
      setAvatarPreview(null);
    }
    setSelectedFile(null);
    setShowModal(true);
    setError('');
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingEmployee(null);
    setError('');
    setAvatarPreview(null);
    setSelectedFile(null);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Dosya tipi kontrolü
    if (!file.type.startsWith('image/')) {
      setError('Sadece resim dosyaları yüklenebilir');
      return;
    }

    // Dosya boyutu kontrolü (5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('Dosya boyutu 5MB\'dan küçük olmalıdır');
      return;
    }

    setError('');
    setSelectedFile(file);

    // Local preview göster
    const reader = new FileReader();
    reader.onloadend = () => {
      setAvatarPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleFileUpload = async () => {
    if (!selectedFile) return;

    setUploading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('avatar', selectedFile);

      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/upload/avatar`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Dosya yüklenemedi');
      }

      const data = await response.json();
      setFormData({ ...formData, avatarUrl: data.url });
      setAvatarPreview(`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}${data.url}`);
      setSelectedFile(null);
    } catch (err: any) {
      setError(err.message || 'Dosya yüklenirken hata oluştu');
    } finally {
      setUploading(false);
    }
  };

  const handleToggleExtra = async (employee: any) => {
    if (employee.role !== 'STAFF') return;
    
    setTogglingExtra(employee.id);
    try {
      const newIsExtra = !employee.isExtra;
      const payload: any = {
        name: employee.name,
        email: employee.email,
        role: employee.role,
        isExtra: newIsExtra,
      };
      
      if (employee.departmentId) {
        payload.departmentId = employee.departmentId;
      }
      
      if (employee.avatarUrl) {
        payload.avatarUrl = employee.avatarUrl;
      }

      console.log('Toggle Extra - Payload:', payload);
      console.log('Toggle Extra - Employee before:', { id: employee.id, name: employee.name, isExtra: employee.isExtra });
      
      const response = await api.put(`/users/${employee.id}`, payload);
      console.log('Toggle Extra - Response:', response.data);
      console.log('Toggle Extra - Updated isExtra:', response.data.isExtra);
      
      await loadData();
      
      // Custom event gönder - tüm panelleri bilgilendir
      const event = new CustomEvent('userUpdated', { 
        detail: { userId: employee.id, user: response.data } 
      });
      console.log('Dispatching userUpdated event:', event.detail);
      window.dispatchEvent(event);
      
      // Ayrıca bir genel refresh eventi de gönder
      window.dispatchEvent(new CustomEvent('refreshMuhasebe'));
    } catch (err: any) {
      console.error('Failed to toggle extra status:', err);
      alert(err.response?.data?.error || 'Durum güncellenirken bir hata oluştu');
    } finally {
      setTogglingExtra(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      // Eğer yeni dosya seçildiyse önce upload et
      if (selectedFile) {
        await handleFileUpload();
      }

      const payload: any = {
        name: formData.name,
        email: formData.email,
        role: formData.role,
        isExtra: formData.role === 'STAFF' ? formData.isExtra : false, // Sadece STAFF için isExtra gönder
      };
      
      console.log('Payload being sent:', payload);
      
      if (formData.password) {
        payload.password = formData.password;
      }
      
      if (formData.departmentId) {
        payload.departmentId = formData.departmentId;
      } else if (formData.departmentId === '') {
        payload.departmentId = null;
      }
      
      if (formData.avatarUrl) {
        payload.avatarUrl = formData.avatarUrl;
      }

      let updatedUser;
      if (editingEmployee) {
        const response = await api.put(`/users/${editingEmployee.id}`, payload);
        updatedUser = response.data;
        console.log('Updated user:', updatedUser);
        console.log('Updated user isExtra:', updatedUser.isExtra);
      } else {
        if (!formData.password) {
          setError('Yeni çalışan için şifre gereklidir');
          setSubmitting(false);
          return;
        }
        const response = await api.post('/users', payload);
        updatedUser = response.data;
        console.log('Created user:', updatedUser);
      }
      
      await loadData();
      handleCloseModal();
      
      // Custom event gönder - tüm panelleri bilgilendir
      if (updatedUser) {
        const event = new CustomEvent('userUpdated', { 
          detail: { userId: updatedUser.id, user: updatedUser } 
        });
        console.log('Dispatching userUpdated event from modal:', event.detail);
        window.dispatchEvent(event);
        
        // Genel refresh eventi
        window.dispatchEvent(new CustomEvent('refreshMuhasebe'));
      }
    } catch (err: any) {
      setError(err.response?.data?.error || (editingEmployee ? 'Çalışan güncellenirken bir hata oluştu' : 'Çalışan eklenirken bir hata oluştu'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Yükleniyor...</div>;
  }

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Çalışanlar</h1>
        <Button onClick={handleOpenModal}>
          <Plus className="w-4 h-4 mr-2" />
          Yeni Çalışan
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2 font-medium transition-colors flex items-center gap-2 ${
            activeTab === 'all'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <Users className="w-4 h-4" />
          Bütün Çalışanlar
        </button>
        <button
          onClick={() => setActiveTab('permanent')}
          className={`px-4 py-2 font-medium transition-colors flex items-center gap-2 ${
            activeTab === 'permanent'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <UserCheck className="w-4 h-4" />
          Kadrolu Çalışanlar
        </button>
        <button
          onClick={() => setActiveTab('extra')}
          className={`px-4 py-2 font-medium transition-colors flex items-center gap-2 ${
            activeTab === 'extra'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <UserPlus className="w-4 h-4" />
          Ekstracılar
        </button>
      </div>

      <Card>
        <CardHeader>
          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Ara..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-3 text-gray-700 dark:text-gray-300">Departman Filtresi</label>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setFilterDept('')}
                  className={`px-4 py-2.5 rounded-lg font-medium text-sm transition-all duration-200 border-2 ${
                    filterDept === ''
                      ? 'bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 border-gray-900 dark:border-gray-100 shadow-md'
                      : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
                >
                  Tümü
                </button>
                {departments.map((dept) => (
                  <button
                    key={dept.id}
                    onClick={() => setFilterDept(dept.id)}
                    className={`group relative px-4 py-2.5 rounded-lg font-medium text-sm transition-all duration-200 border-2 ${
                      filterDept === dept.id
                        ? 'text-white shadow-md scale-[1.02]'
                        : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'
                    }`}
                    style={
                      filterDept === dept.id
                        ? {
                            backgroundColor: '#10b981',
                            borderColor: '#10b981',
                          }
                        : {}
                    }
                  >
                    <span className="relative z-10 flex items-center gap-2">
                      <span 
                        className={`w-2 h-2 rounded-full transition-all ${
                          filterDept === dept.id 
                            ? 'bg-white' 
                            : ''
                        }`}
                        style={filterDept !== dept.id ? { backgroundColor: dept.color || '#3b82f6' } : {}}
                      ></span>
                      {dept.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {activeTab === 'all' ? (
            // Kart görünümü - Bütün Çalışanlar
            <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredEmployees.length === 0 ? (
                <div className="col-span-full text-center py-12 text-gray-500">
                  Henüz çalışan bulunmuyor
                </div>
              ) : (
                filteredEmployees
                  .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
                  .map((emp) => (
                <Card key={emp.id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex flex-col items-center text-center space-y-4">
                      {emp.avatarUrl ? (
                        <img 
                          src={`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}${emp.avatarUrl}`}
                          alt={emp.name}
                          className="w-20 h-20 rounded-full object-cover border-4 border-gray-200"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                            const fallback = target.nextElementSibling as HTMLElement;
                            if (fallback) fallback.style.display = 'flex';
                          }}
                        />
                      ) : null}
                      <div 
                        className={`w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold text-2xl ${emp.avatarUrl ? 'hidden' : ''}`}
                      >
                        {emp.name.charAt(0)}
                      </div>
                      <div className="w-full">
                        <h3 className="font-semibold text-lg">{emp.name}</h3>
                        <p className="text-sm text-gray-600 mt-1">{emp.email}</p>
                        {emp.department && (
                          <p className="text-xs text-gray-500 mt-1">{emp.department.name}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={getRoleBadgeVariant(emp.role)}>{emp.role}</Badge>
                        {emp.isExtra && (
                          <Badge variant="secondary" className="bg-purple-100 text-purple-700">
                            Ekstracı
                          </Badge>
                        )}
                      </div>
                      <div className="flex gap-2 w-full">
                        {emp.role === 'STAFF' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleToggleExtra(emp)}
                            disabled={togglingExtra === emp.id}
                            className="flex-1"
                          >
                            {togglingExtra === emp.id
                              ? 'Güncelleniyor...'
                              : emp.isExtra
                              ? 'Kadrolu Yap'
                              : 'Ekstracı Yap'}
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleOpenModal(emp)}
                          className="flex-1"
                        >
                          Düzenle
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                  ))
              )}
            </div>
            {filteredEmployees.length > itemsPerPage && (
              <div className="flex items-center justify-between pt-4 border-t mt-6">
                <div className="text-sm text-gray-600">
                  Sayfa {currentPage} / {Math.ceil(filteredEmployees.length / itemsPerPage)} 
                  ({filteredEmployees.length} toplam)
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
                    onClick={() => setCurrentPage(prev => Math.min(Math.ceil(filteredEmployees.length / itemsPerPage), prev + 1))}
                    disabled={currentPage >= Math.ceil(filteredEmployees.length / itemsPerPage)}
                  >
                    Sonraki
                  </Button>
                </div>
              </div>
            )}
            </>
          ) : (
            // Liste görünümü - Kadrolu/Ekstracı
            <>
            <div className="space-y-4">
              {filteredEmployees.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  {activeTab === 'permanent' && 'Kadrolu çalışan bulunmuyor'}
                  {activeTab === 'extra' && 'Ekstracı çalışan bulunmuyor'}
                </div>
              ) : (
                filteredEmployees
                  .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
                  .map((emp) => (
                <div
                  key={emp.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                >
                  <div className="flex items-center gap-4">
                    {emp.avatarUrl ? (
                      <img 
                        src={`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}${emp.avatarUrl}`}
                        alt={emp.name}
                        className="w-12 h-12 rounded-full object-cover border-2 border-gray-200"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                          const fallback = target.nextElementSibling as HTMLElement;
                          if (fallback) fallback.style.display = 'flex';
                        }}
                      />
                    ) : null}
                    <div 
                      className={`w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold ${emp.avatarUrl ? 'hidden' : ''}`}
                    >
                      {emp.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium">{emp.name}</p>
                      <p className="text-sm text-gray-600">{emp.email}</p>
                      {emp.department && (
                        <p className="text-xs text-gray-500">{emp.department.name}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={getRoleBadgeVariant(emp.role)}>{emp.role}</Badge>
                    {emp.isExtra && (
                      <Badge variant="secondary" className="bg-purple-100 text-purple-700">
                        Ekstracı
                      </Badge>
                    )}
                    <Button variant="outline" size="sm" onClick={() => handleOpenModal(emp)}>Düzenle</Button>
                  </div>
                </div>
                  ))
              )}
            </div>
            {filteredEmployees.length > itemsPerPage && (
              <div className="flex items-center justify-between pt-4 border-t mt-6">
                <div className="text-sm text-gray-600">
                  Sayfa {currentPage} / {Math.ceil(filteredEmployees.length / itemsPerPage)} 
                  ({filteredEmployees.length} toplam)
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
                    onClick={() => setCurrentPage(prev => Math.min(Math.ceil(filteredEmployees.length / itemsPerPage), prev + 1))}
                    disabled={currentPage >= Math.ceil(filteredEmployees.length / itemsPerPage)}
                  >
                    Sonraki
                  </Button>
                </div>
              </div>
            )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md max-h-[90vh] flex flex-col">
            <CardHeader className="flex-shrink-0">
              <div className="flex items-center justify-between">
                <CardTitle>{editingEmployee ? 'Çalışan Düzenle' : 'Yeni Çalışan Ekle'}</CardTitle>
                <button
                  onClick={handleCloseModal}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto">
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md border border-red-200">
                    {error}
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium mb-1">Profil Fotoğrafı (Opsiyonel)</label>
                  <div className="flex items-center gap-4">
                    {avatarPreview ? (
                      <img 
                        src={avatarPreview} 
                        alt="Preview" 
                        className="w-20 h-20 rounded-full object-cover border-2 border-gray-200"
                      />
                    ) : (
                      <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center border-2 border-gray-200">
                        <span className="text-gray-400 text-xs">Fotoğraf</span>
                      </div>
                    )}
                    <div className="flex-1">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileSelect}
                        disabled={uploading}
                        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                      />
                      {selectedFile && !uploading && (
                        <p className="text-xs text-gray-500 mt-1">
                          {selectedFile.name} seçildi. Kaydet butonuna basarak yükleyin.
                        </p>
                      )}
                      {uploading && (
                        <p className="text-xs text-blue-600 mt-1">Yükleniyor...</p>
                      )}
                      {uploading && <p className="text-xs text-gray-500 mt-1">Yükleniyor...</p>}
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Ad Soyad</label>
                  <Input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    placeholder="Ad Soyad"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">E-posta</label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                    placeholder="ornek@email.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Şifre {editingEmployee && '(Boş bırakırsanız değişmez)'}</label>
                  <Input
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required={!editingEmployee}
                    minLength={6}
                    placeholder="En az 6 karakter"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Rol</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value as any })}
                    className="w-full px-3 py-2 border rounded-md"
                    required
                  >
                    <option value="STAFF">Personel</option>
                    <option value="SUPERVISOR">Süpervizör</option>
                    <option value="MANAGER">Yönetici</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Departman (Opsiyonel)</label>
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, departmentId: '' })}
                      className={`w-full px-4 py-2 rounded-lg font-medium transition-all text-left text-sm ${
                        formData.departmentId === ''
                          ? 'bg-gray-800 text-white shadow-md ring-2 ring-offset-2 ring-gray-800'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Departman Seçilmedi
                    </button>
                    <div className="max-h-48 overflow-y-auto border border-gray-200 rounded-lg p-2">
                      <div className="grid grid-cols-2 gap-2">
                        {departments.map((dept) => (
                          <button
                            key={dept.id}
                            type="button"
                            onClick={() => setFormData({ ...formData, departmentId: dept.id })}
                            className={`px-3 py-2 rounded-lg font-medium transition-all text-white shadow-sm hover:shadow-md text-sm ${
                              formData.departmentId === dept.id
                                ? 'ring-2 ring-offset-1 ring-gray-800 scale-105'
                                : 'opacity-90 hover:opacity-100'
                            }`}
                            style={{
                              backgroundColor: dept.color || '#3b82f6',
                            }}
                          >
                            {dept.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                {formData.role === 'STAFF' && (
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="isExtra"
                      checked={formData.isExtra}
                      onChange={(e) => setFormData({ ...formData, isExtra: e.target.checked })}
                      className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                    />
                    <label htmlFor="isExtra" className="text-sm font-medium text-gray-700">
                      Ekstracı olarak işaretle
                    </label>
                  </div>
                )}
                <div className="flex gap-3 pt-4 sticky bottom-0 bg-white dark:bg-gray-800 pb-2 border-t border-gray-200 dark:border-gray-700 -mx-4 px-4 -mb-4 mt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleCloseModal}
                    className="flex-1"
                  >
                    İptal
                  </Button>
                  <Button type="submit" disabled={submitting} className="flex-1">
                    {submitting ? (editingEmployee ? 'Güncelleniyor...' : 'Ekleniyor...') : (editingEmployee ? 'Güncelle' : 'Ekle')}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

