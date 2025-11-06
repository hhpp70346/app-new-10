// app/financial-issues/page.jsx
'use client';
import { useState, useEffect, useCallback } from 'react';
import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';
import { 
  FaSave, FaSyncAlt, FaCalendarAlt, 
  FaTrash, FaEdit, FaCheckCircle, FaTimesCircle, 
  FaStepBackward, FaStepForward, FaAngleLeft, FaAngleRight,
  FaTimes, FaPlus, FaMinus, FaBuilding, FaSitemap,
  FaFileInvoice, FaChartLine, FaSearch, FaFilter,
  FaMoneyBillWave, FaChartBar, FaPercentage, FaCalculator
} from 'react-icons/fa';

const FinancialIssues = () => {
  const [issues, setIssues] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage, setRecordsPerPage] = useState(10);
  const [editingIssue, setEditingIssue] = useState(null);
  const [filters, setFilters] = useState({
    issueMonth: '',
    areaFrom: '',
    areaTo: ''
  });

  const roles = {
    'admin': 'المدير العام',
    'system_admin': 'مدير النظام',
    'account_manager': 'إدارة الحسابات',
    'issue_manager': 'إدارة الإصدار',
    'general_manager': 'متابعة المدير العام',
    'collection_manager': 'مدير تحصيل',
    'Collector': 'محصل',
    'assistant': 'مساعدات'
  };

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error('Error parsing user data:', error);
        setUser({ username: 'غير معروف', role: 'ضيف', branch: '', sector: '' });
      }
    }
  }, []);

  const loadIssues = useCallback(async (searchFilters = {}) => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      const userParam = encodeURIComponent(JSON.stringify(user));
      let url = `/api/financial-issues?user=${userParam}`;
      
      // إضافة عوامل التصفية إلى URL
      Object.keys(searchFilters).forEach(key => {
        if (searchFilters[key]) {
          url += `&${key}=${encodeURIComponent(searchFilters[key])}`;
        }
      });
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('فشل في تحميل البيانات المالية');
      }
      const result = await response.json();
      setIssues(Array.isArray(result) ? result : []);
    } catch (error) {
      showMessage("حدث خطأ أثناء تحميل البيانات المالية", false);
      console.error('Error:', error);
      setIssues([]);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  const refreshAll = useCallback(() => {
    if (user) {
      loadIssues(filters);
    }
  }, [user, loadIssues, filters]);

  useEffect(() => {
    if (user) {
      refreshAll();
    }
  }, [refreshAll, user]);

  const showMessage = (message, isSuccess) => {
    Swal.fire({
      title: isSuccess ? 'نجاح' : 'خطأ',
      text: message,
      icon: isSuccess ? 'success' : 'error',
      confirmButtonText: 'موافق',
      confirmButtonColor: isSuccess ? '#2b6cb0' : '#e53e3e'
    });
  };

  const showConfirmation = (message, onConfirm) => {
    Swal.fire({
      title: 'تأكيد',
      text: message,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#2b6cb0',
      cancelButtonColor: '#718096',
      confirmButtonText: 'نعم',
      cancelButtonText: 'إلغاء'
    }).then((result) => {
      if (result.isConfirmed) onConfirm();
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!user) {
      showMessage("يجب تسجيل الدخول أولاً", false);
      return;
    }
    
    const formData = {
      registrationDate: e.target.registrationDate.value,
      issueMonth: e.target.issueMonth.value,
      area: e.target.area.value,
      deductedInstallments: parseFloat(e.target.deductedInstallments.value) || 0,
      oldArrears: parseFloat(e.target.oldArrears.value) || 0,
      newIssued: parseFloat(e.target.newIssued.value) || 0,
      collectedArrears: parseFloat(e.target.collectedArrears.value) || 0,
      newCollected: parseFloat(e.target.newCollected.value) || 0,
      notes: e.target.notes.value,
      user: {
        username: user.username,
        role: user.role,
        branch: user.branch,
        sector: user.sector
      }
    };

    // التحقق من البيانات المطلوبة
    if (!formData.registrationDate || !formData.issueMonth || !formData.area) {
      showMessage("يرجى ملء جميع الحقول المطلوبة", false);
      return;
    }

    try {
      const response = await fetch('/api/financial-issues', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.message || "حدث خطأ أثناء حفظ البيانات");
      }
      
      showMessage(result.message, true);
      refreshAll();
      e.target.reset();
    } catch (error) {
      showMessage(error.message, false);
      console.error('Error:', error);
    }
  };

  const handleEditIssue = (issue) => {
    setEditingIssue(issue);
  };

  const handleUpdateIssue = async (e) => {
    e.preventDefault();
    
    if (!editingIssue) return;
    
    try {
      const formData = {
        id: editingIssue.id,
        registrationDate: e.target.registrationDate.value,
        issueMonth: e.target.issueMonth.value,
        area: e.target.area.value,
        deductedInstallments: parseFloat(e.target.deductedInstallments.value) || 0,
        oldArrears: parseFloat(e.target.oldArrears.value) || 0,
        newIssued: parseFloat(e.target.newIssued.value) || 0,
        collectedArrears: parseFloat(e.target.collectedArrears.value) || 0,
        newCollected: parseFloat(e.target.newCollected.value) || 0,
        notes: e.target.notes.value,
        user: {
          username: user.username,
          role: user.role,
          branch: user.branch,
          sector: user.sector
        }
      };

      const response = await fetch('/api/financial-issues', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.message || "حدث خطأ أثناء تحديث البيانات");
      }
      
      showMessage(result.message, true);
      setEditingIssue(null);
      refreshAll();
    } catch (error) {
      showMessage(error.message, false);
      console.error('Error:', error);
    }
  };

  const handleDeleteIssue = (id) => {
    showConfirmation('هل أنت متأكد من حذف هذا السجل؟', async () => {
      try {
        const userParam = encodeURIComponent(JSON.stringify(user));
        const response = await fetch(`/api/financial-issues?id=${id}&user=${userParam}`, {
          method: 'DELETE'
        });
        
        const result = await response.json();
        
        if (!response.ok) {
          throw new Error(result.message || "حدث خطأ أثناء حذف السجل");
        }
        
        showMessage(result.message, true);
        refreshAll();
      } catch (error) {
        showMessage(error.message, false);
        console.error('Error:', error);
      }
    });
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const applyFilters = () => {
    setCurrentPage(1);
    loadIssues(filters);
  };

  const resetFilters = () => {
    setFilters({
      issueMonth: '',
      areaFrom: '',
      areaTo: ''
    });
    setCurrentPage(1);
    loadIssues({});
  };

  // دالة لحساب الإحصائيات لكل سجل
  const calculateIssueStats = (issue) => {
    const deductedInstallments = parseFloat(issue.deducted_installments) || 0;
    const oldArrears = parseFloat(issue.old_arrears) || 0;
    const newIssued = parseFloat(issue.new_issued) || 0;
    const collectedArrears = parseFloat(issue.collected_arrears) || 0;
    const newCollected = parseFloat(issue.new_collected) || 0;

    // الحسابات الأساسية
    const remainingOldArrears = Math.max(0, oldArrears - collectedArrears);
    const remainingNewIssued = Math.max(0, newIssued - newCollected);
    const totalRemaining = remainingOldArrears + remainingNewIssued;
    const totalCollected = collectedArrears + newCollected;
    const totalDisplayed = deductedInstallments + oldArrears + newIssued;
    const totalIssued = oldArrears + newIssued;

    // حساب النسب (مع تجنب القسمة على صفر)
    const oldArrearsRate = oldArrears > 0 ? (collectedArrears / oldArrears) * 100 : 0;
    const newIssuedRate = newIssued > 0 ? (newCollected / newIssued) * 100 : 0;
    const totalRate = totalIssued > 0 ? (totalCollected / totalIssued) * 100 : 0;
    const totalDisplayedRate = totalDisplayed > 0 ? (totalCollected / totalDisplayed) * 100 : 0;

    return {
      remainingOldArrears: remainingOldArrears.toFixed(2),
      remainingNewIssued: remainingNewIssued.toFixed(2),
      totalRemaining: totalRemaining.toFixed(2),
      totalCollected: totalCollected.toFixed(2),
      totalDisplayed: totalDisplayed.toFixed(2),
      totalIssued: totalIssued.toFixed(2),
      oldArrearsRate: oldArrearsRate.toFixed(2),
      newIssuedRate: newIssuedRate.toFixed(2),
      totalRate: totalRate.toFixed(2),
      totalDisplayedRate: totalDisplayedRate.toFixed(2)
    };
  };

  // حساب الإجماليات
  const totalStats = issues.reduce((acc, issue) => {
    const stats = calculateIssueStats(issue);
    return {
      totalDeductedInstallments: (acc.totalDeductedInstallments || 0) + (parseFloat(issue.deducted_installments) || 0),
      totalOldArrears: (acc.totalOldArrears || 0) + (parseFloat(issue.old_arrears) || 0),
      totalNewIssued: (acc.totalNewIssued || 0) + (parseFloat(issue.new_issued) || 0),
      totalCollectedArrears: (acc.totalCollectedArrears || 0) + (parseFloat(issue.collected_arrears) || 0),
      totalNewCollected: (acc.totalNewCollected || 0) + (parseFloat(issue.new_collected) || 0),
      totalRemainingOldArrears: (acc.totalRemainingOldArrears || 0) + parseFloat(stats.remainingOldArrears),
      totalRemainingNewIssued: (acc.totalRemainingNewIssued || 0) + parseFloat(stats.remainingNewIssued),
      totalRemaining: (acc.totalRemaining || 0) + parseFloat(stats.totalRemaining),
      totalCollected: (acc.totalCollected || 0) + parseFloat(stats.totalCollected),
      totalDisplayed: (acc.totalDisplayed || 0) + parseFloat(stats.totalDisplayed),
      totalIssued: (acc.totalIssued || 0) + parseFloat(stats.totalIssued)
    };
  }, {});

  // حساب النسب الإجمالية
  totalStats.totalOldArrearsRate = totalStats.totalOldArrears > 0 
    ? ((totalStats.totalCollectedArrears / totalStats.totalOldArrears) * 100).toFixed(2) 
    : "0.00";
  totalStats.totalNewIssuedRate = totalStats.totalNewIssued > 0 
    ? ((totalStats.totalNewCollected / totalStats.totalNewIssued) * 100).toFixed(2) 
    : "0.00";
  totalStats.totalRate = totalStats.totalIssued > 0 
    ? ((totalStats.totalCollected / totalStats.totalIssued) * 100).toFixed(2) 
    : "0.00";
  totalStats.totalDisplayedRate = totalStats.totalDisplayed > 0 
    ? ((totalStats.totalCollected / totalStats.totalDisplayed) * 100).toFixed(2) 
    : "0.00";

  // حساب الإحصائيات للبطاقات
  const calculateStatCards = () => {
    const totalDeducted = totalStats.totalDeductedInstallments || 0;
    const totalNewIssued = totalStats.totalNewIssued || 0;
    const totalCollected = totalStats.totalCollected || 0;
    const totalRemaining = totalStats.totalRemaining || 0;

    // الصادر بعد خصم الأقساط من الدورة
    const issuedAfterDeduction = Math.max(0, totalNewIssued - totalDeducted);
    
    // إجمالي المحصل
    const totalCollectedAmount = totalCollected;
    
    // إجمالي المتبقي من الدورة
    const totalRemainingFromCycle = Math.max(0, issuedAfterDeduction - totalCollectedAmount);
    
    // النسبة الكلية من الدورة
    const totalCycleRate = issuedAfterDeduction > 0 
      ? ((totalCollectedAmount / issuedAfterDeduction) * 100).toFixed(2)
      : "0.00";

    return {
      issuedAfterDeduction: issuedAfterDeduction.toFixed(2),
      totalCollectedAmount: totalCollectedAmount.toFixed(2),
      totalRemainingFromCycle: totalRemainingFromCycle.toFixed(2),
      totalCycleRate: totalCycleRate
    };
  };

  const statCards = calculateStatCards();

  const paginatedIssues = issues.slice(
    (currentPage - 1) * recordsPerPage,
    currentPage * recordsPerPage
  );

  const totalPages = Math.ceil(issues.length / recordsPerPage) || 1;

  return (
    <div className="container">
      <h2>
        <FaFileInvoice className="fa-icon" />
        إعدادات المتأخرات والصادرات المالية
      </h2>

      {/* عرض معلومات القطاع والفرع */}
      <div className="user-info-section">
        <div className="info-card">
          <FaSitemap className="info-icon" />
          <div className="info-content">
            <span className="info-label">القطاع الحالي:</span>
            <span className="info-value">{user?.sector || 'غير محدد'}</span>
          </div>
        </div>
        <div className="info-card">
          <FaBuilding className="info-icon" />
          <div className="info-content">
            <span className="info-label">الفرع الحالي:</span>
            <span className="info-value">{user?.branch || 'غير محدد'}</span>
          </div>
        </div>
      </div>

      {/* بطاقات الإحصائيات */}
      <div className="stat-cards-section">
        <div className="stat-card">
          <div className="stat-icon">
            <FaCalculator className="fa-icon" />
          </div>
          <div className="stat-content">
            <span className="stat-value">{statCards.issuedAfterDeduction}</span>
            <span className="stat-label">الصادر بعد خصم الأقساط من الدورة</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">
            <FaMoneyBillWave className="fa-icon" />
          </div>
          <div className="stat-content">
            <span className="stat-value">{statCards.totalCollectedAmount}</span>
            <span className="stat-label">إجمالي المحصل</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">
            <FaChartBar className="fa-icon" />
          </div>
          <div className="stat-content">
            <span className="stat-value">{statCards.totalRemainingFromCycle}</span>
            <span className="stat-label">إجمالي المتبقي من الدورة</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">
            <FaPercentage className="fa-icon" />
          </div>
          <div className="stat-content">
            <span className="stat-value">{statCards.totalCycleRate}%</span>
            <span className="stat-label">النسبة الكلية من الدورة</span>
          </div>
        </div>
      </div>

      {/* عوامل التصفية */}
      <div className="filters-section">
        <h3>
          <FaFilter className="fa-icon" />
          عوامل التصفية
        </h3>
        <div className="form-row">
          <div className="form-group">
            <div className="input-group">
              <input 
                type="month" 
                value={filters.issueMonth}
                onChange={(e) => handleFilterChange('issueMonth', e.target.value)}
              />
              <label className="transparent-label">شهر الإصدار:</label>
            </div>
          </div>
          <div className="form-group">
            <div className="input-group">
              <input 
                type="text" 
                value={filters.areaFrom}
                onChange={(e) => handleFilterChange('areaFrom', e.target.value)}
                placeholder="من"
              />
              <label className="transparent-label">المنطقة من:</label>
            </div>
          </div>
          <div className="form-group">
            <div className="input-group">
              <input 
                type="text" 
                value={filters.areaTo}
                onChange={(e) => handleFilterChange('areaTo', e.target.value)}
                placeholder="إلى"
              />
              <label className="transparent-label">المنطقة إلى:</label>
            </div>
          </div>
          <div className="form-group filter-buttons">
            <button type="button" onClick={applyFilters} className="filter-btn">
              <FaSearch className="fa-icon" /> تطبيق التصفية
            </button>
            <button type="button" onClick={resetFilters} className="reset-btn">
              <FaTimes className="fa-icon" /> إعادة التعيين
            </button>
          </div>
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <button type="button" onClick={refreshAll}>
            <FaSyncAlt className="fa-icon" /> تحديث
          </button>
        </div>
      </div>

      {/* نموذج الإضافة */}
      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <div className="input-group">
              <input 
                type="date" 
                name="registrationDate" 
                required 
              />
              <label className="transparent-label">تاريخ التسجيل:</label>
            </div>
          </div>
          <div className="form-group">
            <div className="input-group">
              <input 
                type="month" 
                name="issueMonth" 
                required 
              />
              <label className="transparent-label">شهر الإصدار:</label>
            </div>
          </div>
          <div className="form-group">
            <div className="input-group">
              <input 
                type="text" 
                name="area" 
                required 
              />
              <label className="transparent-label">المنطقة:</label>
            </div>
          </div>
          <div className="form-group">
            <div className="input-group">
              <input 
                type="number" 
                name="deductedInstallments" 
                step="0.01" 
                defaultValue="0"
              />
              <label className="transparent-label">الاقساط المخصومة:</label>
            </div>
          </div>
          <div className="form-group">
            <div className="input-group">
              <input 
                type="number" 
                name="oldArrears" 
                step="0.01" 
                defaultValue="0"
              />
              <label className="transparent-label">المتاخرات القديمة:</label>
            </div>
          </div>
          <div className="form-group">
            <div className="input-group">
              <input 
                type="number" 
                name="newIssued" 
                step="0.01" 
                defaultValue="0"
              />
              <label className="transparent-label">صادر جديد:</label>
            </div>
          </div>
          <div className="form-group">
            <div className="input-group">
              <input 
                type="number" 
                name="collectedArrears" 
                step="0.01" 
                defaultValue="0"
              />
              <label className="transparent-label">محصل متاخرات:</label>
            </div>
          </div>
          <div className="form-group">
            <div className="input-group">
              <input 
                type="number" 
                name="newCollected" 
                step="0.01" 
                defaultValue="0"
              />
              <label className="transparent-label">محصل جديد:</label>
            </div>
          </div>
          <div className="form-group full-width">
            <div className="input-group">
              <textarea 
                name="notes" 
                rows="3"
                placeholder="أدخل الملاحظات هنا..."
              ></textarea>
              <label className="transparent-label">الملاحظات:</label>
            </div>
          </div>
        </div>
        <div className="form-group">
          <button type="submit" className="add-user-btn">
            <FaSave className="fa-icon" /> إضافة سجل
          </button>
        </div>
      </form>

      {/* نافذة التعديل */}
      {editingIssue && (
        <div className="modal-overlay">
          <div className="modal-content">
            <span className="close" onClick={() => setEditingIssue(null)}>&times;</span>
            <h2>
              <FaEdit className="fa-icon" />
              تعديل السجل المالي
            </h2>
            <form onSubmit={handleUpdateIssue}>
              <div className="form-row">
                <div className="form-group">
                  <div className="input-group">
                    <input 
                      type="date" 
                      name="registrationDate" 
                      defaultValue={editingIssue.registration_date || ''} 
                      required 
                    />
                    <label className="transparent-label">تاريخ التسجيل:</label>
                  </div>
                </div>
                <div className="form-group">
                  <div className="input-group">
                    <input 
                      type="month" 
                      name="issueMonth" 
                      defaultValue={editingIssue.issue_month || ''} 
                      required 
                    />
                    <label className="transparent-label">شهر الإصدار:</label>
                  </div>
                </div>
                <div className="form-group">
                  <div className="input-group">
                    <input 
                      type="text" 
                      name="area" 
                      defaultValue={editingIssue.area || ''} 
                      required 
                    />
                    <label className="transparent-label">المنطقة:</label>
                  </div>
                </div>
                <div className="form-group">
                  <div className="input-group">
                    <input 
                      type="number" 
                      name="deductedInstallments" 
                      defaultValue={editingIssue.deducted_installments || '0'} 
                      step="0.01" 
                    />
                    <label className="transparent-label">الاقساط المخصومة:</label>
                  </div>
                </div>
                <div className="form-group">
                  <div className="input-group">
                    <input 
                      type="number" 
                      name="oldArrears" 
                      defaultValue={editingIssue.old_arrears || '0'} 
                      step="0.01" 
                    />
                    <label className="transparent-label">المتاخرات القديمة:</label>
                  </div>
                </div>
                <div className="form-group">
                  <div className="input-group">
                    <input 
                      type="number" 
                      name="newIssued" 
                      defaultValue={editingIssue.new_issued || '0'} 
                      step="0.01" 
                    />
                    <label className="transparent-label">صادر جديد:</label>
                  </div>
                </div>
                <div className="form-group">
                  <div className="input-group">
                    <input 
                      type="number" 
                      name="collectedArrears" 
                      defaultValue={editingIssue.collected_arrears || '0'} 
                      step="0.01" 
                    />
                    <label className="transparent-label">محصل متاخرات:</label>
                  </div>
                </div>
                <div className="form-group">
                  <div className="input-group">
                    <input 
                      type="number" 
                      name="newCollected" 
                      defaultValue={editingIssue.new_collected || '0'} 
                      step="0.01" 
                    />
                    <label className="transparent-label">محصل جديد:</label>
                  </div>
                </div>
                <div className="form-group full-width">
                  <div className="input-group">
                    <textarea 
                      name="notes" 
                      defaultValue={editingIssue.notes || ''} 
                      rows="3"
                    ></textarea>
                    <label className="transparent-label">الملاحظات:</label>
                  </div>
                </div>
              </div>
              <div className="modal-actions">
                <button type="submit" className="save-btn">
                  <FaSave className="fa-icon" /> حفظ التعديلات
                </button>
                <button 
                  type="button" 
                  className="cancel-btn"
                  onClick={() => setEditingIssue(null)}
                >
                  <FaTimes className="fa-icon" /> إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* الجدول */}
      <div className="table-container">
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th rowSpan="2">التاريخ</th>
                <th rowSpan="2">الشهر</th>
                <th rowSpan="2">المنطقة</th>
                <th rowSpan="2">الاقساط المخصومة</th>
                <th rowSpan="2">المتاخرات القديمة</th>
                <th rowSpan="2">صادر جديد</th>
                <th rowSpan="2">محصل متاخرات</th>
                <th rowSpan="2">محصل جديد</th>
                <th colSpan="3">المتبقي</th>
                <th colSpan="5">النسب والإجماليات</th>
                <th rowSpan="2">ملاحظات</th>
                <th rowSpan="2">القطاع</th>
                <th rowSpan="2">الفرع</th>
                <th rowSpan="2">المستخدم</th>
                <th rowSpan="2">الإجراءات</th>
              </tr>
              <tr>
                <th>قديم</th>
                <th>جديد</th>
                <th>الإجمالي</th>
                <th>نسبة قديم</th>
                <th>نسبة جديد</th>
                <th>إجمالي النسبة</th>
                <th>النسبة المعروضة</th>
                <th>إجمالي المحصل</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan="21">جاري التحميل...</td>
                </tr>
              ) : paginatedIssues.length === 0 ? (
                <tr>
                  <td colSpan="21">لا توجد بيانات لعرضها</td>
                </tr>
              ) : (
                paginatedIssues.map(issue => {
                  const stats = calculateIssueStats(issue);
                  return (
                    <tr key={issue.id}>
                      <td>{issue.registration_date}</td>
                      <td>{issue.issue_month}</td>
                      <td>{issue.area}</td>
                      <td>{parseFloat(issue.deducted_installments || 0).toFixed(2)}</td>
                      <td>{parseFloat(issue.old_arrears || 0).toFixed(2)}</td>
                      <td>{parseFloat(issue.new_issued || 0).toFixed(2)}</td>
                      <td>{parseFloat(issue.collected_arrears || 0).toFixed(2)}</td>
                      <td>{parseFloat(issue.new_collected || 0).toFixed(2)}</td>
                      <td>{stats.remainingOldArrears}</td>
                      <td>{stats.remainingNewIssued}</td>
                      <td>{stats.totalRemaining}</td>
                      <td>{stats.oldArrearsRate}%</td>
                      <td>{stats.newIssuedRate}%</td>
                      <td>{stats.totalRate}%</td>
                      <td>{stats.totalDisplayedRate}%</td>
                      <td>{stats.totalCollected}</td>
                      <td>{issue.notes}</td>
                      <td>{issue.sector}</td>
                      <td>{issue.branch}</td>
                      <td>{issue.created_by}</td>
                      <td>
                        <button 
                          className="action-btn edit"
                          onClick={() => handleEditIssue(issue)}
                        >
                          <FaEdit className="fa-icon" /> تعديل
                        </button>
                        <button 
                          className="action-btn delete"
                          onClick={() => handleDeleteIssue(issue.id)}
                        >
                          <FaTrash className="fa-icon" /> حذف
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan="3">الإجمالي</td>
                <td>{totalStats.totalDeductedInstallments?.toFixed(2) || '0.00'}</td>
                <td>{totalStats.totalOldArrears?.toFixed(2) || '0.00'}</td>
                <td>{totalStats.totalNewIssued?.toFixed(2) || '0.00'}</td>
                <td>{totalStats.totalCollectedArrears?.toFixed(2) || '0.00'}</td>
                <td>{totalStats.totalNewCollected?.toFixed(2) || '0.00'}</td>
                <td>{totalStats.totalRemainingOldArrears?.toFixed(2) || '0.00'}</td>
                <td>{totalStats.totalRemainingNewIssued?.toFixed(2) || '0.00'}</td>
                <td>{totalStats.totalRemaining?.toFixed(2) || '0.00'}</td>
                <td>{totalStats.totalOldArrearsRate}%</td>
                <td>{totalStats.totalNewIssuedRate}%</td>
                <td>{totalStats.totalRate}%</td>
                <td>{totalStats.totalDisplayedRate}%</td>
                <td>{totalStats.totalCollected?.toFixed(2) || '0.00'}</td>
                <td colSpan="6"></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* عناصر التحكم في الصفحات */}
      <div className="pagination-controls">
        <div className="records-per-page">
          <span>عدد السجلات لكل صفحة:</span>
          <select 
            value={recordsPerPage}
            onChange={(e) => {
              setRecordsPerPage(parseInt(e.target.value));
              setCurrentPage(1);
            }}
          >
            <option value="10">10</option>
            <option value="25">25</option>
            <option value="50">50</option>
            <option value="100">100</option>
          </select>
        </div>
        <div className="pagination-buttons">
          <button 
            onClick={() => setCurrentPage(1)} 
            disabled={currentPage === 1}
            className={currentPage === 1 ? 'disabled' : ''}
          >
            <FaStepBackward />
          </button>
          <button 
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))} 
            disabled={currentPage === 1}
            className={currentPage === 1 ? 'disabled' : ''}
          >
            <FaAngleRight />
          </button>
          <span>{currentPage} من {totalPages}</span>
          <button 
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))} 
            disabled={currentPage === totalPages}
            className={currentPage === totalPages ? 'disabled' : ''}
          >
            <FaAngleLeft />
          </button>
          <button 
            onClick={() => setCurrentPage(totalPages)} 
            disabled={currentPage === totalPages}
            className={currentPage === totalPages ? 'disabled' : ''}
          >
            <FaStepForward />
          </button>
        </div>
      </div>

      <style jsx>{`
        .user-info-section {
          display: flex;
          gap: 20px;
          margin-bottom: 30px;
          justify-content: center;
        }

        .info-card {
          display: flex;
          align-items: center;
          gap: 15px;
          padding: 15px 25px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border-radius: 12px;
          color: white;
          box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
          min-width: 200px;
        }

        .info-icon {
          font-size: 1.5rem;
        }

        .info-content {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .info-label {
          font-size: 0.85rem;
          opacity: 0.9;
        }

        .info-value {
          font-size: 1.1rem;
          font-weight: bold;
        }

        /* بطاقات الإحصائيات */
        .stat-cards-section {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;
          margin-bottom: 30px;
        }

        .stat-card {
          display: flex;
          align-items: center;
          gap: 15px;
          padding: 20px;
          background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
          border-radius: 12px;
          color: white;
          box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }

        .stat-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
        }

        .stat-card:nth-child(2) {
          background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
        }

        .stat-card:nth-child(3) {
          background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
        }

        .stat-card:nth-child(4) {
          background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%);
          color: #2b6cb0;
        }

        .stat-icon {
          font-size: 2rem;
          opacity: 0.8;
        }

        .stat-content {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .stat-value {
          font-size: 1.5rem;
          font-weight: bold;
        }

        .stat-label {
          font-size: 0.85rem;
          opacity: 0.9;
        }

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
          --scrollbar-thumb: #c1c1c1;
          --scrollbar-track: #f1f1f1;
          --scrollbar-width: 8px;
          --scrollbar-height: 8px;
        }

        body {
          direction: rtl;
          font-family: 'Segoe UI', Arial, sans-serif;
          margin: 0;
          padding: 0;
          overflow-x: hidden;
        }

        .container {
          width: 95%;
          margin: 30px auto;
          padding: 25px;
          border-radius: 15px;
          box-shadow: 0 5px 15px rgba(0, 0, 0, 0.05);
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
        .input-group select,
        .input-group textarea {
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
        .input-group select:focus,
        .input-group textarea:focus {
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
        .input-group textarea:not(:placeholder-shown) ~ .transparent-label,
        .input-group input:focus ~ .transparent-label,
        .input-group select:focus ~ .transparent-label,
        .input-group textarea:focus ~ .transparent-label {
          top: -10px;
          right: 10px;
          font-size: 0.8rem;
          color: var(--primary);
          font-weight: 600;
          opacity: 1;
        }

        button {
          padding: 12px 24px;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          font-size: 1rem;
          color: #fff;
          border: none;
          transition: var(--transition);
          box-shadow: var(--shadow-sm);
          background: var(--gradient);
        }

        button:hover {
          transform: translateY(-2px);
          box-shadow: var(--shadow-md);
          background: linear-gradient(135deg, var(--secondary), var(--primary));
        }

        .action-btn {
          padding: 6px 12px;
          margin: 0 3px;
          font-size: 0.85rem;
        }

        .action-btn.add {
          background: var(--success);
        }

        .action-btn.edit {
          background: var(--warning);
        }

        .action-btn.delete {
          background: var(--danger);
        }

        .table-container {
          width: 100%;
          margin-top: 25px;
          overflow: hidden;
          border-radius: 10px;
          box-shadow: var(--shadow-sm);
        }

        .table-wrapper {
          width: 100%;
          overflow-x: auto;
          position: relative;
          border-radius: 10px;
        }

        .table-wrapper::-webkit-scrollbar {
          height: var(--scrollbar-height);
          width: var(--scrollbar-width);
        }

        .table-wrapper::-webkit-scrollbar-track {
          background: var(--scrollbar-track);
          border-radius: 10px;
        }

        .table-wrapper::-webkit-scrollbar-thumb {
          background: var(--scrollbar-thumb);
          border-radius: 10px;
          transition: all 0.3s ease;
        }

        .table-wrapper::-webkit-scrollbar-thumb:hover {
          background: var(--primary);
        }

        table {
          width: 100%;
          border-collapse: separate;
          border-spacing: 0;
          font-size: 0.95rem;
          background: transparent;
          min-width: 1400px;
        }

        table th,
        table td {
          padding: 14px;
          text-align: center;
          transition: background-color 0.3s ease;
          color: var(--primary);
          white-space: nowrap;
        }

        table th {
          background: var(--gradient);
          color: #fff;
          font-weight: 600;
          font-size: 1rem;
          cursor: pointer;
          position: sticky;
          top: 0;
          z-index: 10;
        }

        table tr:nth-child(even) {
          background: transparent;
          box-shadow: inset 0 0 5px rgba(160, 174, 192, 0.2);
        }

        table tr:nth-child(odd) {
          background: transparent;
          box-shadow: inset 0 0 5px rgba(160, 174, 192, 0.1);
        }

        table tr:hover {
          background: rgba(237, 242, 247, 0.3);
        }

        table tfoot tr {
          background: rgba(43, 108, 176, 0.1) !important;
          font-weight: bold;
        }

        .pagination-controls {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 20px;
          padding: 15px;
          background: ;
          border-radius: 10px;
          box-shadow: var(--shadow-sm);
        }

        .records-per-page {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .records-per-page select {
          padding: 8px 15px;
          border-radius: 8px;
          border: 2px solid #e2e8f0;
          background: transparent;
          color: var(--primary);
          font-weight: 500;
        }

        .pagination-buttons {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .pagination-buttons button {
          width: 40px;
          height: 40px;
          padding: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          background: var(--gradient);
          color: white;
          font-size: 1.2rem;
        }

        .pagination-buttons button.disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .pagination-buttons span {
          font-weight: 600;
          color: var(--primary);
          margin: 0 15px;
        }

        .fa-icon {
          margin-left: 5px;
          color: #fff;
        }

        .add-user-btn {
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(0, 0, 0, 0.7);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 1000;
          padding: 20px;
        }

        .modal-content {
          background-color: #fff;
          border-radius: 12px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
          width: 90%;
          max-width: 800px;
          max-height: 90vh;
          overflow-y: auto;
          padding: 25px;
          position: relative;
          animation: modalFadeIn 0.3s ease;
        }

        .modal-content h2 {
          margin-bottom: 20px;
          font-size: 1.8rem;
          color: var(--primary);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
        }

        .modal-content .close {
          position: absolute;
          top: 15px;
          left: 15px;
          font-size: 28px;
          font-weight: bold;
          cursor: pointer;
          color: var(--text-secondary);
          transition: var(--transition);
        }

        .modal-content .close:hover {
          color: var(--danger);
        }

        .modal-actions {
          display: flex;
          justify-content: center;
          gap: 15px;
          margin-top: 20px;
        }

        .save-btn {
          background: var(--success);
        }

        .save-btn:hover {
          background: var(--success-dark);
        }

        .cancel-btn {
          background: var(--danger);
        }

        .cancel-btn:hover {
          background: var(--danger-dark);
        }

        @keyframes modalFadeIn {
          from {
            opacity: 0;
            transform: translateY(-50px) scale(0.9);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @media (max-width: 768px) {
          .user-info-section {
            flex-direction: column;
            align-items: center;
          }

          .stat-cards-section {
            grid-template-columns: 1fr;
          }

          .info-card {
            width: 100%;
            max-width: 300px;
          }

          .form-row {
            grid-template-columns: 1fr;
          }

          .container {
            padding: 15px;
            width: 98%;
          }

          h2 {
            font-size: 1.8rem;
          }

          .table-container {
            border-radius: 8px;
          }

          table th, 
          table td {
            padding: 10px 8px;
            font-size: 0.85rem;
          }

          .pagination-controls {
            flex-direction: column;
            gap: 15px;
          }

          .modal-content {
            width: 95%;
            padding: 20px 15px;
          }

          .modal-content h2 {
            font-size: 1.5rem;
          }

          .modal-actions {
            flex-direction: column;
          }
        }

        @media (prefers-color-scheme: dark) {
          :root {
            --text-primary: #ebf4ff;
            --text-secondary: #cbd5e0;
            --scrollbar-thumb: #4a5568;
            --scrollbar-track: #2d3748;
          }

          .input-group input,
          .input-group select,
          .input-group textarea {
            color: var(--text-primary);
          }

          .transparent-label {
            color: var(--text-primary);
          }

          table tr:nth-child(even) {
            background-color: rgba(74, 85, 104, 0.1);
          }

          table tr:nth-child(odd) {
            background-color: rgba(45, 55, 72, 0.1);
          }

          table tr:hover {
            background-color: rgba(74, 85, 104, 0.3);
          }

          .modal-content {
            background-color: ;
            color: var(--text-primary);
          }
        }
      `}</style>
    </div>
  );
};

export default FinancialIssues;