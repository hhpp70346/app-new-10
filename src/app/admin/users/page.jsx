"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Swal from 'sweetalert2';
import {
  FiEdit, FiTrash2, FiUserPlus, FiCheck, FiX, FiArrowLeft,
  FiChevronLeft, FiChevronRight, FiChevronsLeft, FiChevronsRight
} from 'react-icons/fi';

const branches = [
  'الرحاب', 'القطاميه', 'التجمع الخامس', 'التجمع الاول', 'العباسيه', 'الظاهر',
  'شروق م.نصر', 'مدينه نصر', 'الزهراء', 'العبور', 'السلام', 'النهضه', 'عرابى',
  'النزهه', 'مصر الجديده', 'الحدائق', 'الاميريه', 'المطريه', 'الزيتون', 'عين شمس',
  'الخصوص', 'شبرا الخيمه', 'بيجام', 'منشيه الحريه', 'بهتيم', 'شبرا مصر', 'روض الفرج',
  'الشرابيه', 'الزاويه', 'القناطر', 'منشيه عبدالمنعم رياض', 'مسطرد', 'المرج',
  'قباء', 'عزبة النخل', 'الخانكه', 'ابو زعبل', 'تجريبي', '1تجريبي'
];

const sectors = {
  'قطاع مدينة نصر': ['الرحاب', 'القطاميه', 'التجمع الخامس', 'التجمع الاول', 'العباسيه', 'الظاهر', 'شروق م.نصر', 'مدينه نصر', 'الزهراء'],
  'قطاع مصر الجديدة': ['العبور', 'السلام', 'النهضه', 'عرابى', 'النزهه', 'مصر الجديده'],
  'قطاع الحلمية': ['الحدائق', 'الاميريه', 'المطريه', 'الزيتون', 'عين شمس', 'الخصوص'],
  'قطاع شبرا': ['شبرا الخيمه', 'بيجام', 'منشيه الحريه', 'بهتيم', 'شبرا مصر', 'روض الفرج', 'الشرابيه', 'الزاويه', 'القناطر', 'منشيه عبدالمنعم رياض', 'مسطرد'],
  'قطاع المرج': ['المرج', 'قباء', 'عزبة النخل', 'الخانكه', 'ابو زعبل'],
  'تجريبي': ['تجريبي', '1تجريبي'],
};

const roles = [
  { value: 'admin', label: 'المدير العام' },
  { value: 'system_admin', label: 'مدير النظام' },
  { value: 'account_manager', label: 'إدارة الحسابات' },
  { value: 'issue_manager', label: 'إدارة الإصدار' },
  { value: 'general_manager', label: 'متابعة المدير العام' },
  { value: 'revenue_review', label: 'مراجعة الإيرادات' },
  { value: 'collection_manager', label: 'مدير تحصيل' },
  { value: 'assistant', label: 'مساعدات' },
  { value: 'Collector', label: 'محصل' }
];

export default function UserManagement1() {
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [branchUsers, setBranchUsers] = useState([]);
  const [showBranchDetails, setShowBranchDetails] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [selectAll, setSelectAll] = useState(false);
  const [filter, setFilter] = useState({
    fullName: '',
    username: '',
    role: '',
    branch: '',
    sector: ''
  });
  const [branchViewSectorFilter, setBranchViewSectorFilter] = useState('');
  const [branchViewBranchFilter, setBranchViewBranchFilter] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage, setRecordsPerPage] = useState(10);

  const [formData, setFormData] = useState({
    fullName: '',
    username: '',
    password: '1234',
    nationalID: '',
    role: '',
    isActive: '1',
    branches: [],
    sector: ''
  });

  const [editData, setEditData] = useState({
    id: '',
    fullName: '',
    username: '',
    password: '',
    nationalID: '',
    role: '',
    isActive: '1',
    branches: [],
    sector: ''
  });

  // Pagination calculations
  const totalPages = Math.max(1, Math.ceil(branchUsers.length / recordsPerPage));
  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
  const currentRecords = branchUsers.slice(indexOfFirstRecord, indexOfLastRecord);

  const paginate = (pageNumber) => {
    const p = Math.max(1, Math.min(pageNumber, totalPages));
    setCurrentPage(p);
  };

  const handleRecordsPerPageChange = (e) => {
    setRecordsPerPage(Number(e.target.value));
    setCurrentPage(1);
  };

  const getSectorByBranch = (branch) => {
    for (const [sector, branchList] of Object.entries(sectors)) {
      if (branchList.includes(branch)) {
        return sector;
      }
    }
    return '';
  };

  const getBranchesBySector = (sector) => {
    if (!sector || sector === 'all') return branches;
    return sectors[sector] || [];
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/users?action=getUsers');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setUsers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching users:', error);
      showAlert('حدث خطأ أثناء جلب بيانات المستخدمين', true);
    }
  };

  const fetchUserById = async (id) => {
    try {
      const res = await fetch(`/api/users?action=getUserById&id=${id}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setEditData({
        id: data.id || '',
        fullName: data.fullName || '',
        username: data.username || '',
        password: data.password || '',
        nationalID: data.nationalID || '',
        role: data.role || '',
        isActive: data.isActive === 'مفعل' || data.isActive === '1' ? '1' : '0',
        branches: data.branch ? (Array.isArray(data.branch) ? data.branch : [data.branch]) : [],
        sector: data.sector || getSectorByBranch(data.branch) || ''
      });
      setShowEditModal(true);
    } catch (error) {
      console.error('Error fetching user:', error);
      showAlert('حدث خطأ أثناء جلب بيانات المستخدم', true);
    }
  };

  const addUser = async () => {
    if (formData.branches.length === 0) {
      showAlert('يرجى اختيار فرع واحد على الأقل', true);
      return;
    }

    try {
      const addPromises = formData.branches.map(branch =>
        fetch('/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...formData,
            action: 'addUser',
            branch: branch,
            sector: formData.sector && formData.sector !== 'all' ? formData.sector : getSectorByBranch(branch)
          })
        })
      );

      const results = await Promise.all(addPromises);
      const data = await Promise.all(results.map(res => res.json()));
      
      const errors = data.filter(item => item && item.status === 'error');
      if (errors.length > 0) {
        showAlert(errors[0].message || 'حدث خطأ أثناء إضافة بعض المستخدمين', true);
      } else {
        showAlert('تم إضافة المستخدمين بنجاح');
        setFormData({
          fullName: '',
          username: '',
          password: '1234',
          nationalID: '',
          role: '',
          isActive: '1',
          branches: [],
          sector: ''
        });
        fetchUsers();
      }
    } catch (error) {
      console.error('Error adding user:', error);
      showAlert('حدث خطأ أثناء إضافة المستخدم', true);
    }
  };

  const editUser = async () => {
    if (editData.branches.length === 0) {
      showAlert('يرجى اختيار فرع واحد على الأقل', true);
      return;
    }

    try {
      // Delete all existing users with this ID
      await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'deleteUser', id: editData.id })
      });

      const addPromises = editData.branches.map(branch =>
        fetch('/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...editData,
            action: 'addUser',
            branch: branch,
            sector: editData.sector && editData.sector !== 'all' ? editData.sector : getSectorByBranch(branch)
          })
        })
      );

      const results = await Promise.all(addPromises);
      const data = await Promise.all(results.map(res => res.json()));
      
      const errors = data.filter(item => item && item.status === 'error');
      if (errors.length > 0) {
        showAlert(errors[0].message || 'حدث خطأ أثناء تعديل بعض المستخدمين', true);
      } else {
        showAlert('تم تعديل المستخدم بنجاح');
        setShowEditModal(false);
        fetchUsers();
        if (showBranchDetails) {
          showBranchUsers(selectedBranch);
        }
      }
    } catch (error) {
      console.error('Error editing user:', error);
      showAlert('حدث خطأ أثناء تعديل المستخدم', true);
    }
  };

  const deleteUser = async (id) => {
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'deleteUser', id })
      });
      const data = await res.json();
      if (data.status === 'success') {
        showAlert('تم حذف المستخدم بنجاح');
        fetchUsers();
        if (showBranchDetails) {
          showBranchUsers(selectedBranch);
        }
      } else {
        showAlert(data.message || 'فشل الحذف', true);
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      showAlert('حدث خطأ أثناء حذف المستخدم', true);
    }
  };

  const deleteSelectedUsers = async () => {
    if (selectedUsers.length === 0) {
      showAlert('يرجى تحديد مستخدم واحد على الأقل لحذفه', true);
      return;
    }
    try {
      const deletePromises = selectedUsers.map(id =>
        fetch('/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'deleteUser', id })
        }).then(res => res.json())
      );
      const data = await Promise.all(deletePromises);
      const errors = data.filter(item => item && item.status === 'error');
      if (errors.length > 0) {
        showAlert('حدث خطأ في حذف بعض المستخدمين', true);
      } else {
        showAlert('تم حذف المستخدمين المحددين بنجاح');
        setSelectedUsers([]);
        setSelectAll(false);
        fetchUsers();
        if (showBranchDetails) {
          showBranchUsers(selectedBranch);
        }
      }
    } catch (error) {
      console.error('Error deleting users:', error);
      showAlert('حدث خطأ أثناء حذف المستخدمين', true);
    }
  };

  const showBranchUsers = (branch) => {
    const filteredUsers = users.filter(user => user.branch === branch);
    setBranchUsers(filteredUsers);
    setSelectedBranch(branch);
    setShowBranchDetails(true);
    setCurrentPage(1);
    setSelectedUsers([]);
  };

  const filterBranchUsers = () => {
    let filtered = users.filter(user => user.branch === selectedBranch);
    if (filter.fullName) {
      filtered = filtered.filter(user =>
        (user.fullName || '').toLowerCase().includes(filter.fullName.toLowerCase())
      );
    }
    if (filter.username) {
      filtered = filtered.filter(user =>
        (user.username || '').toLowerCase().includes(filter.username.toLowerCase())
      );
    }
    if (filter.role) {
      filtered = filtered.filter(user => user.role === filter.role);
    }
    if (filter.branch) {
      filtered = filtered.filter(user => user.branch === filter.branch);
    }
    if (filter.sector) {
      filtered = filtered.filter(user => user.sector === filter.sector);
    }
    setBranchUsers(filtered);
    setCurrentPage(1);
  };

  const showAlert = (message, isError = false) => {
    Swal.fire({
      title: isError ? 'خطأ' : 'نجاح',
      text: message,
      icon: isError ? 'error' : 'success',
      confirmButtonText: 'حسناً'
    });
  };

  const confirmAction = (message, action, id = null) => {
    Swal.fire({
      title: 'تأكيد',
      text: message,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'نعم',
      cancelButtonText: 'لا',
      reverseButtons: true
    }).then((result) => {
      if (result.isConfirmed) {
        if (action === 'delete') {
          deleteUser(id);
        } else if (action === 'deleteSelected') {
          deleteSelectedUsers();
        } else if (action === 'add') {
          addUser();
        } else if (action === 'edit') {
          editUser();
        }
      }
    });
  };

  const toggleSelectAll = (e) => {
    const checked = e.target.checked;
    setSelectAll(checked);
    if (checked) {
      setSelectedUsers(branchUsers.map(user => user.id));
    } else {
      setSelectedUsers([]);
    }
  };

  const toggleBranchSelection = (branch) => {
    setFormData(prev => {
      if (prev.branches.includes(branch)) {
        return {
          ...prev,
          branches: prev.branches.filter(b => b !== branch)
        };
      } else {
        return {
          ...prev,
          branches: [...prev.branches, branch]
        };
      }
    });
  };

  const toggleEditBranchSelection = (branch) => {
    setEditData(prev => {
      if (prev.branches.includes(branch)) {
        return {
          ...prev,
          branches: prev.branches.filter(b => b !== branch)
        };
      } else {
        return {
          ...prev,
          branches: [...prev.branches, branch]
        };
      }
    });
  };

  const toggleSelectAllBranches = (e) => {
    const checked = e.target.checked;
    const availableBranches = getBranchesBySector(formData.sector);
    setFormData(prev => ({
      ...prev,
      branches: checked ? [...availableBranches] : []
    }));
  };

  const toggleEditSelectAllBranches = (e) => {
    const checked = e.target.checked;
    const availableBranches = getBranchesBySector(editData.sector);
    setEditData(prev => ({
      ...prev,
      branches: checked ? [...availableBranches] : []
    }));
  };

  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      username: prev.fullName
    }));
  }, [formData.fullName]);

  useEffect(() => {
    setEditData(prev => ({
      ...prev,
      username: prev.fullName
    }));
  }, [editData.fullName]);

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    if (showBranchDetails) {
      filterBranchUsers();
    }
  }, [filter, users]);

  useEffect(() => {
    if (branchUsers.length > 0 && selectedUsers.length === branchUsers.length) {
      setSelectAll(true);
    } else {
      setSelectAll(false);
    }
  }, [selectedUsers, branchUsers]);

  useEffect(() => {
    const availableBranches = getBranchesBySector(formData.sector);
    setFormData(prev => ({
      ...prev,
      branches: prev.branches.filter(b => availableBranches.includes(b))
    }));
  }, [formData.sector]);

  useEffect(() => {
    const availableBranches = getBranchesBySector(editData.sector);
    setEditData(prev => ({
      ...prev,
      branches: prev.branches.filter(b => availableBranches.includes(b))
    }));
  }, [editData.sector]);

  const branchStats = branches.reduce((acc, branch) => {
    const count = users.filter(user => user.branch === branch).length;
    if (count > 0) {
      acc[branch] = count;
    }
    return acc;
  }, {});

  const displayedBranches = branchViewSectorFilter && branchViewSectorFilter !== 'all'
    ? getBranchesBySector(branchViewSectorFilter)
    : branches;

  return (
    <>
      <div className="container">
        <h2>إدارة المستخدمين</h2>

        {/* Form for Adding User */}
        <form onSubmit={(e) => {
          e.preventDefault();
          confirmAction('هل أنت متأكد من إضافة هذا المستخدم؟', 'add');
        }} className="mb-8">
          <div className="form-row">
            <div className="form-group">
              <div className="input-group">
                <input
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  required
                />
                <label className="transparent-label">الاسم الكامل</label>
              </div>
            </div>
            <div className="form-group">
              <div className="input-group">
                <input
                  type="text"
                  value={formData.username}
                  readOnly
                />
                <label className="transparent-label">اسم المستخدم</label>
              </div>
            </div>
            <div className="form-group">
              <div className="input-group">
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                />
                <label className="transparent-label">كلمة المرور</label>
              </div>
            </div>
            <div className="form-group">
              <div className="input-group">
                <input
                  type="text"
                  value={formData.nationalID}
                  onChange={(e) => setFormData({ ...formData, nationalID: e.target.value })}
                  required
                />
                <label className="transparent-label">الرقم القومي</label>
              </div>
            </div>
            <div className="form-group">
              <div className="input-group">
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  required
                >
                  <option value="">اختر الصلاحية</option>
                  {roles.map(role => (
                    <option key={role.value} value={role.value}>{role.label}</option>
                  ))}
                </select>
                <label className="transparent-label">الصلاحية</label>
              </div>
            </div>
            <div className="form-group">
              <div className="input-group">
                <select
                  value={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.value })}
                  required
                >
                  <option value="1">مفعل</option>
                  <option value="0">غير مفعل</option>
                </select>
                <label className="transparent-label">حالة المستخدم</label>
              </div>
            </div>
            <div className="form-group">
              <div className="input-group">
                <select
                  value={formData.sector}
                  onChange={(e) => setFormData({ ...formData, sector: e.target.value })}
                >
                  <option value="">اختر القطاع</option>
                  <option value="all">الكل</option>
                  {Object.keys(sectors).map(sector => (
                    <option key={sector} value={sector}>{sector}</option>
                  ))}
                </select>
                <label className="transparent-label">القطاع</label>
              </div>
            </div>
          </div>

          {/* Branch Selection */}
          <div className="branch-selection-container">
            <h3>اختيار الفروع</h3>
            <div className="branch-checkboxes">
              <label className="select-all-label">
                <input
                  type="checkbox"
                  checked={formData.branches.length === getBranchesBySector(formData.sector).length && getBranchesBySector(formData.sector).length > 0}
                  onChange={toggleSelectAllBranches}
                  disabled={false}
                />
                تحديد الكل
              </label>
              {getBranchesBySector(formData.sector).map(branch => (
                <label key={branch}>
                  <input
                    type="checkbox"
                    checked={formData.branches.includes(branch)}
                    onChange={() => toggleBranchSelection(branch)}
                  />
                  {branch}
                </label>
              ))}
            </div>
          </div>

          <button type="submit" className="add-user-btn">
            <FiUserPlus /> إضافة مستخدم
          </button>
        </form>

        {/* Branch Stats */}
        {!showBranchDetails && (
          <div className="branch-boxes-container">
            <h2>تجميع المستخدمين حسب الفرع</h2>

            <div className="filters-row">
              <div className="filter-group">
                <label>فلتر القطاع:</label>
                <select 
                  value={branchViewSectorFilter} 
                  onChange={(e) => { 
                    setBranchViewSectorFilter(e.target.value); 
                    setBranchViewBranchFilter(''); 
                  }}
                >
                  <option value="">الكل</option>
                  <option value="all">الكل (جميع الفروع)</option>
                  {Object.keys(sectors).map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label>فلتر الفرع:</label>
                <select 
                  value={branchViewBranchFilter} 
                  onChange={(e) => setBranchViewBranchFilter(e.target.value)}
                >
                  <option value="">الكل</option>
                  {displayedBranches.map(b => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <button 
                  onClick={() => {
                    if (branchViewBranchFilter) showBranchUsers(branchViewBranchFilter);
                  }}
                  className="filter-show-btn"
                >
                  عرض الفرع المختار
                </button>
              </div>
            </div>

            {displayedBranches.filter(b => branchStats[b]).map((branch) => (
              <div
                key={branch}
                onClick={() => showBranchUsers(branch)}
                className="branch-box"
              >
                <h3>{branch}</h3>
                <p>عدد المستخدمين: {branchStats[branch] || 0}</p>
                <p>القطاع: {getSectorByBranch(branch)}</p>
              </div>
            ))}
          </div>
        )}

        {/* Branch Details */}
        {showBranchDetails && (
          <div className="branch-details-container show">
            <button id="backBtn" onClick={() => setShowBranchDetails(false)}>
              <FiArrowLeft /> رجوع
            </button>
            <h2>المستخدمين في الفرع: {selectedBranch}</h2>
            <h2>القطاع: {getSectorByBranch(selectedBranch)}</h2>

            {/* Filter Form */}
            <div className="form-row">
              <div className="form-group">
                <div className="input-group">
                  <input
                    type="text"
                    value={filter.fullName}
                    onChange={(e) => setFilter({ ...filter, fullName: e.target.value })}
                    onKeyDown={(e) => e.key === 'Enter' && filterBranchUsers()}
                  />
                  <label className="transparent-label">بحث الاسم الكامل</label>
                </div>
              </div>
              <div className="form-group">
                <div className="input-group">
                  <input
                    type="text"
                    value={filter.username}
                    onChange={(e) => setFilter({ ...filter, username: e.target.value })}
                    onKeyDown={(e) => e.key === 'Enter' && filterBranchUsers()}
                  />
                  <label className="transparent-label">بحث اسم المستخدم</label>
                </div>
              </div>
              <div className="form-group">
                <div className="input-group">
                  <select
                    value={filter.role}
                    onChange={(e) => setFilter({ ...filter, role: e.target.value })}
                  >
                    <option value="">الكل</option>
                    {roles.map(role => (
                      <option key={role.value} value={role.value}>{role.label}</option>
                    ))}
                  </select>
                  <label className="transparent-label">بحث الصلاحية</label>
                </div>
              </div>
              <div className="form-group">
                <div className="input-group">
                  <select
                    value={filter.sector}
                    onChange={(e) => setFilter({ ...filter, sector: e.target.value })}
                  >
                    <option value="">الكل</option>
                    {Object.keys(sectors).map(sector => (
                      <option key={sector} value={sector}>{sector}</option>
                    ))}
                  </select>
                  <label className="transparent-label">بحث القطاع</label>
                </div>
              </div>
            </div>

            <button
              id="deleteSelectedBtn"
              onClick={() => confirmAction('هل أنت متأكد من حذف المستخدمين المحددين؟', 'deleteSelected')}
            >
              <FiTrash2 /> حذف المحدد
            </button>

            {/* Users Table */}
            <table>
              <thead>
                <tr>
                  <th>
                    <input
                      type="checkbox"
                      checked={selectAll}
                      onChange={toggleSelectAll}
                    />
                  </th>
                  <th>الاسم الكامل</th>
                  <th>اسم المستخدم</th>
                  <th>كلمة المرور</th>
                  <th>الرقم القومي</th>
                  <th>الصلاحية</th>
                  <th>القطاع</th>
                  <th>الفرع</th>
                  <th>الحالة</th>
                  <th>تعديل</th>
                  <th>حذف</th>
                </tr>
              </thead>
              <tbody>
                {currentRecords.map(user => (
                  <tr key={user.id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedUsers.includes(user.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedUsers([...selectedUsers, user.id]);
                          } else {
                            setSelectedUsers(selectedUsers.filter(id => id !== user.id));
                          }
                        }}
                      />
                    </td>
                    <td>{user.fullName}</td>
                    <td>{user.username}</td>
                    <td>{user.password}</td>
                    <td>{user.nationalID}</td>
                    <td>{roles.find(r => r.value === user.role)?.label || user.role}</td>
                    <td>{user.sector}</td>
                    <td>{user.branch}</td>
                    <td>{user.isActive}</td>
                    <td>
                      <button
                        className="edit-btn"
                        onClick={() => fetchUserById(user.id)}
                      >
                        <FiEdit /> تعديل
                      </button>
                    </td>
                    <td>
                      <button
                        className="delete-btn"
                        onClick={() => confirmAction('هل أنت متأكد من حذف هذا المستخدم؟', 'delete', user.id)}
                      >
                        <FiTrash2 /> حذف
                      </button>
                    </td>
                  </tr>
                ))}
                {currentRecords.length === 0 && (
                  <tr>
                    <td colSpan={11} style={{ textAlign: 'center', padding: '1rem' }}>لا توجد سجلات للعرض</td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* Pagination Controls */}
            <div className="pagination-controls">
              <div className="records-per-page">
                <label>عرض</label>
                <select
                  value={recordsPerPage}
                  onChange={handleRecordsPerPageChange}
                >
                  <option value="5">5</option>
                  <option value="10">10</option>
                  <option value="20">20</option>
                  <option value="50">50</option>
                  <option value="100">100</option>
                </select>
                <label>سجلات</label>
              </div>

              <div className="pagination-buttons">
                <button
                  onClick={() => paginate(1)}
                  disabled={currentPage === 1}
                  className={currentPage === 1 ? 'disabled' : ''}
                >
                  <FiChevronsLeft />
                </button>

                <button
                  onClick={() => paginate(currentPage - 1)}
                  disabled={currentPage === 1}
                  className={currentPage === 1 ? 'disabled' : ''}
                >
                  <FiChevronLeft />
                </button>

                <span>
                  الصفحة {currentPage} من {totalPages}
                </span>

                <button
                  onClick={() => paginate(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className={currentPage === totalPages ? 'disabled' : ''}
                >
                  <FiChevronRight />
                </button>

                <button
                  onClick={() => paginate(totalPages)}
                  disabled={currentPage === totalPages}
                  className={currentPage === totalPages ? 'disabled' : ''}
                >
                  <FiChevronsRight />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Edit Modal */}
        {showEditModal && (
          <div className="modal show">
            <div className="modal-content">
              <span className="close" onClick={() => setShowEditModal(false)}>
                <FiX />
              </span>
              <h2>تعديل المستخدم</h2>
              <form onSubmit={(e) => {
                e.preventDefault();
                confirmAction('هل أنت متأكد من تعديل هذا المستخدم؟', 'edit');
              }}>
                <div className="form-row">
                  <div className="form-group">
                    <div className="input-group">
                      <input
                        type="text"
                        value={editData.fullName}
                        onChange={(e) => setEditData({ ...editData, fullName: e.target.value })}
                        required
                      />
                      <label className="transparent-label">الاسم الكامل</label>
                    </div>
                  </div>
                  <div className="form-group">
                    <div className="input-group">
                      <input
                        type="text"
                        value={editData.username}
                        readOnly
                      />
                      <label className="transparent-label">اسم المستخدم</label>
                    </div>
                  </div>
                  <div className="form-group">
                    <div className="input-group">
                      <input
                        type="password"
                        value={editData.password}
                        onChange={(e) => setEditData({ ...editData, password: e.target.value })}
                        required
                      />
                      <label className="transparent-label">كلمة المرور</label>
                    </div>
                  </div>
                  <div className="form-group">
                    <div className="input-group">
                      <input
                        type="text"
                        value={editData.nationalID}
                        onChange={(e) => setEditData({ ...editData, nationalID: e.target.value })}
                        required
                      />
                      <label className="transparent-label">الرقم القومي</label>
                    </div>
                  </div>
                  <div className="form-group">
                    <div className="input-group">
                      <select
                        value={editData.role}
                        onChange={(e) => setEditData({ ...editData, role: e.target.value })}
                        required
                      >
                        <option value="">اختر الصلاحية</option>
                        {roles.map(role => (
                          <option key={role.value} value={role.value}>{role.label}</option>
                        ))}
                      </select>
                      <label className="transparent-label">الصلاحية</label>
                    </div>
                  </div>
                  <div className="form-group">
                    <div className="input-group">
                      <select
                        value={editData.isActive}
                        onChange={(e) => setEditData({ ...editData, isActive: e.target.value })}
                        required
                      >
                        <option value="1">مفعل</option>
                        <option value="0">غير مفعل</option>
                      </select>
                      <label className="transparent-label">حالة المستخدم</label>
                    </div>
                  </div>
                  <div className="form-group">
                    <div className="input-group">
                      <select
                        value={editData.sector}
                        onChange={(e) => setEditData({ ...editData, sector: e.target.value })}
                      >
                        <option value="">اختر القطاع</option>
                        <option value="all">الكل</option>
                        {Object.keys(sectors).map(sector => (
                          <option key={sector} value={sector}>{sector}</option>
                        ))}
                      </select>
                      <label className="transparent-label">القطاع</label>
                    </div>
                  </div>
                </div>

                {/* Branch Selection in Edit Modal */}
                <div className="branch-selection-container">
                  <h3>اختيار الفروع</h3>
                  <div className="branch-checkboxes">
                    <label className="select-all-label">
                      <input
                        type="checkbox"
                        checked={editData.branches.length === getBranchesBySector(editData.sector).length && getBranchesBySector(editData.sector).length > 0}
                        onChange={toggleEditSelectAllBranches}
                        disabled={false}
                      />
                      تحديد الكل
                    </label>
                    {getBranchesBySector(editData.sector).map(branch => (
                      <label key={branch}>
                        <input
                          type="checkbox"
                          checked={editData.branches.includes(branch)}
                          onChange={() => toggleEditBranchSelection(branch)}
                        />
                        {branch}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="form-row">
                  <button type="button" id="backBtn" onClick={() => setShowEditModal(false)}>
                    <FiArrowLeft /> رجوع
                  </button>
                  <button type="submit" className="save-btn">
                    <FiCheck /> حفظ التعديلات
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        :root {
          --primary: #2b6cb0;
          --secondary: #2c5282;
          --gradient: linear-gradient(135deg, var(--primary), var(--secondary));
          --text-primary: #2b6cb0;
          --text-secondary: #718096;
          --shadow-sm: 0 2px 5px rgba(0, 0, 0, 0.05);
          --shadow-md: 0 5px 15px rgba(0, 0, 0, 0.1);
          --transition: all 0.3s ease;
          --danger: #e53e3e;
          --danger-dark: #c53030;
          --success: #38a169;
          --success-dark: #2f855a;
          --warning: #dd6b20;
          --warning-dark: #c05621;
        }

        body {
          direction: rtl;
          font-family: 'Segoe UI', Arial, sans-serif;
          margin: 0;
          padding: 0;
        }

        .container {
          width: 95%;
          margin: 30px auto;
          padding: 25px;
          border-radius: 15px;
          box-shadow: 0 5px 15px rgba(0, 0, 0, 0.05);
          background-color: #fff;
        }

        h2, h3 {
          color: var(--primary);
          text-align: center;
          margin-bottom: 30px;
          font-size: 2.2rem;
          font-weight: 700;
          position: relative;
        }

        h2::after {
          content: '';
          position: absolute;
          bottom: -10px;
          right: 50%;
          transform: translateX(50%);
          width: 100px;
          height: 4px;
          background: var(--gradient);
          border-radius: 2px;
        }

        h3 {
          font-size: 1.8rem;
          margin-bottom: 15px;
        }

        .form-row {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;
          margin-bottom: 30px;
        }

        .form-group {
          position: relative;
          transition: var(--transition);
        }

        .form-group:hover {
          transform: translateY(-5px);
        }

        .input-group {
          position: relative;
          margin-bottom: 25px;
        }

        .input-group input,
        .input-group select {
          width: 100%;
          padding: 12px 15px;
          border: 2px solid #e2e8f0;
          border-radius: 12px;
          background: transparent;
          font-size: 1rem;
          color: var(--primary);
          transition: var(--transition);
          box-shadow: var(--shadow-sm);
          appearance: none;
          cursor: pointer;
        }

        .input-group input:focus,
        .input-group select:focus {
          border-color: var(--primary);
          box-shadow: 0 0 10px rgba(43, 108, 176, 0.3);
          outline: none;
        }

        .transparent-label {
          position: absolute;
          top: 50%;
          right: 15px;
          transform: translateY(-50%);
          color: var(--primary);
          font-size: 0.95rem;
          pointer-events: none;
          transition: var(--transition);
          padding: 0 5px;
          background: transparent;
          opacity: 0.7;
        }

        .input-group input:not(:placeholder-shown) ~ .transparent-label,
        .input-group select:not([value=""]) ~ .transparent-label,
        .input-group input:focus ~ .transparent-label,
        .input-group select:focus ~ .transparent-label {
          top: -10px;
          right: 10px;
          font-size: 0.8rem;
          color: var(--primary);
          opacity: 1;
          background: white;
        }

        .branch-selection-container {
          background: #f8fafc;
          padding: 25px;
          border-radius: 12px;
          margin: 30px 0;
          border: 2px solid #e2e8f0;
        }

        .branch-checkboxes {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 15px;
          max-height: 300px;
          overflow-y: auto;
          padding: 15px;
          background: white;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
        }

        .branch-checkboxes label {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px;
          border-radius: 8px;
          transition: var(--transition);
          cursor: pointer;
          color: var(--primary);
          font-weight: 500;
        }

        .branch-checkboxes label:hover {
          background: #edf2f7;
          transform: translateX(-5px);
        }

        .branch-checkboxes input[type="checkbox"] {
          width: 18px;
          height: 18px;
          accent-color: var(--primary);
        }

        .select-all-label {
          grid-column: 1 / -1;
          font-weight: 700 !important;
          color: var(--secondary) !important;
          border-bottom: 2px solid #e2e8f0;
          padding-bottom: 15px !important;
        }

        .add-user-btn {
          background: var(--gradient);
          color: white;
          border: none;
          padding: 15px 30px;
          border-radius: 12px;
          cursor: pointer;
          font-size: 1.1rem;
          font-weight: 600;
          transition: var(--transition);
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 20px auto;
          box-shadow: var(--shadow-md);
        }

        .add-user-btn:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 25px rgba(43, 108, 176, 0.3);
        }

        .filters-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          margin-bottom: 30px;
          flex-wrap: wrap;
          padding: 20px;
          background: #f8fafc;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
        }

        .filter-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
          min-width: 200px;
          flex: 1;
        }

        .filters-row label {
          font-weight: 600;
          color: var(--primary);
          font-size: 0.95rem;
        }

        .filters-row select {
          padding: 12px 15px;
          border: 2px solid #e2e8f0;
          border-radius: 8px;
          background: white;
          color: var(--primary);
          font-size: 1rem;
          cursor: pointer;
          transition: var(--transition);
        }

        .filters-row select:focus {
          border-color: var(--primary);
          box-shadow: 0 0 8px rgba(43, 108, 176, 0.2);
          outline: none;
        }

        .filter-show-btn {
          background: var(--gradient);
          color: white;
          border: none;
          padding: 12px 25px;
          border-radius: 8px;
          cursor: pointer;
          font-size: 1rem;
          font-weight: 600;
          transition: var(--transition);
          display: flex;
          align-items: center;
          gap: 8px;
          white-space: nowrap;
          min-width: 150px;
          justify-content: center;
        }

        .filter-show-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(43, 108, 176, 0.3);
        }

        .branch-boxes-container {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 25px;
          margin-top: 40px;
        }

        .branch-box {
          background: white;
          padding: 25px;
          border-radius: 15px;
          box-shadow: var(--shadow-md);
          cursor: pointer;
          transition: var(--transition);
          border: 3px solid transparent;
          text-align: center;
          position: relative;
          overflow: hidden;
        }

        .branch-box::before {
          content: '';
          position: absolute;
          top: 0;
          right: 0;
          width: 100%;
          height: 5px;
          background: var(--gradient);
        }

        .branch-box:hover {
          transform: translateY(-10px);
          border-color: var(--primary);
          box-shadow: 0 15px 35px rgba(0, 0, 0, 0.15);
        }

        .branch-box h3 {
          color: var(--primary);
          margin-bottom: 15px;
          font-size: 1.5rem;
        }

        .branch-box p {
          color: var(--text-secondary);
          margin: 8px 0;
          font-size: 1rem;
        }

        .branch-details-container {
          margin-top: 40px;
          padding: 30px;
          background: #f8fafc;
          border-radius: 15px;
          border: 2px solid #e2e8f0;
          transition: var(--transition);
        }

        .branch-details-container.show {
          animation: fadeIn 0.5s ease;
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        #backBtn {
          background: var(--warning);
          color: white;
          border: none;
          padding: 12px 25px;
          border-radius: 10px;
          cursor: pointer;
          font-size: 1rem;
          transition: var(--transition);
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 25px;
        }

        #backBtn:hover {
          background: var(--warning-dark);
          transform: translateX(-5px);
        }

        #deleteSelectedBtn {
          background: var(--danger);
          color: white;
          border: none;
          padding: 12px 25px;
          border-radius: 10px;
          cursor: pointer;
          font-size: 1rem;
          transition: var(--transition);
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 25px;
        }

        #deleteSelectedBtn:hover {
          background: var(--danger-dark);
          transform: translateY(-3px);
        }

        table {
          width: 100%;
          border-collapse: collapse;
          margin: 25px 0;
          background: white;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: var(--shadow-md);
        }

        th, td {
          padding: 15px;
          text-align: center;
          border-bottom: 1px solid #e2e8f0;
        }

        th {
          background: var(--gradient);
          color: white;
          font-weight: 600;
          font-size: 1rem;
        }

        td {
          color: var(--text-secondary);
          font-size: 0.95rem;
        }

        tr:hover {
          background: #f7fafc;
        }

        .edit-btn {
          background: var(--success);
          color: white;
          border: none;
          padding: 8px 15px;
          border-radius: 8px;
          cursor: pointer;
          font-size: 0.9rem;
          transition: var(--transition);
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .edit-btn:hover {
          background: var(--success-dark);
          transform: scale(1.05);
        }

        .delete-btn {
          background: var(--danger);
          color: white;
          border: none;
          padding: 8px 15px;
          border-radius: 8px;
          cursor: pointer;
          font-size: 0.9rem;
          transition: var(--transition);
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .delete-btn:hover {
          background: var(--danger-dark);
          transform: scale(1.05);
        }

        .modal {
          display: flex;
          position: fixed;
          z-index: 1000;
          left: 0;
          top: 0;
          width: 100%;
          height: 100%;
          background-color: rgba(0, 0, 0, 0.5);
          align-items: center;
          justify-content: center;
          animation: fadeIn 0.3s ease;
        }

        .modal-content {
          background-color: white;
          padding: 40px;
          border-radius: 20px;
          width: 90%;
          max-width: 800px;
          max-height: 90vh;
          overflow-y: auto;
          position: relative;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
          animation: slideUp 0.3s ease;
        }

        @keyframes slideUp {
          from { transform: translateY(50px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }

        .close {
          position: absolute;
          top: 20px;
          left: 20px;
          font-size: 2rem;
          cursor: pointer;
          color: var(--text-secondary);
          transition: var(--transition);
        }

        .close:hover {
          color: var(--danger);
          transform: rotate(90deg);
        }

        .save-btn {
          background: var(--success);
          color: white;
          border: none;
          padding: 15px 30px;
          border-radius: 12px;
          cursor: pointer;
          font-size: 1.1rem;
          font-weight: 600;
          transition: var(--transition);
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 20px auto;
          box-shadow: var(--shadow-md);
        }

        .save-btn:hover {
          background: var(--success-dark);
          transform: translateY(-3px);
          box-shadow: 0 8px 25px rgba(56, 161, 105, 0.3);
        }

        .pagination-controls {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 25px;
          padding: 20px;
          background: white;
          border-radius: 12px;
          box-shadow: var(--shadow-sm);
        }

        .records-per-page {
          display: flex;
          align-items: center;
          gap: 10px;
          color: var(--text-secondary);
        }

        .records-per-page select {
          padding: 8px 12px;
          border: 2px solid #e2e8f0;
          border-radius: 8px;
          background: white;
          color: var(--primary);
          cursor: pointer;
        }

        .pagination-buttons {
          display: flex;
          align-items: center;
          gap: 15px;
        }

        .pagination-buttons button {
          background: var(--gradient);
          color: white;
          border: none;
          padding: 10px 15px;
          border-radius: 8px;
          cursor: pointer;
          transition: var(--transition);
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .pagination-buttons button:hover:not(.disabled) {
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(43, 108, 176, 0.3);
        }

        .pagination-buttons button.disabled {
          background: #cbd5e0;
          cursor: not-allowed;
          transform: none;
        }

        .pagination-buttons span {
          color: var(--primary);
          font-weight: 600;
          padding: 0 15px;
        }

        @media (max-width: 768px) {
          .container {
            width: 98%;
            padding: 15px;
          }

          .form-row {
            grid-template-columns: 1fr;
          }

          .filters-row {
            flex-direction: column;
            align-items: stretch;
          }

          .filter-group {
            min-width: auto;
          }

          .branch-boxes-container {
            grid-template-columns: 1fr;
          }

          .branch-checkboxes {
            grid-template-columns: 1fr;
          }

          .pagination-controls {
            flex-direction: column;
            gap: 15px;
          }

          table {
            font-size: 0.8rem;
          }

          th, td {
            padding: 8px;
          }
        }
      `}</style>
    </>
  );
}