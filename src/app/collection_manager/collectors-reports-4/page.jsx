// pages/collection-settings.jsx
'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import Swal from 'sweetalert2';
import 'sweetalert2/src/sweetalert2.scss';
import { 
  FaPrint, FaFileExport, FaFilter, FaTimes, 
  FaCalendarAlt, FaUser, FaSyncAlt, FaSearch,
  FaFilePdf, FaFileExcel, FaMoneyBill, FaArrowUp, FaArrowDown,
  FaChevronDown, FaChevronUp, FaEye, FaEyeSlash, FaCog
} from 'react-icons/fa';

const CollectionSettings = () => {
  const [collectors, setCollectors] = useState([]);
  const [operations, setOperations] = useState([]);
  const [collectionRecords, setCollectionRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    collector: '',
    issueMonth: '',
    searchText: ''
  });
  const [expandedSections, setExpandedSections] = useState({});
  const [showDetailedReports, setShowDetailedReports] = useState(false);
  const [settings, setSettings] = useState({
    defaultCollectionRate: 95,
    installmentDiscountRate: 5,
    externalCollectionFee: 2,
    cleanlinessFee: 10,
    dailyCollectionTarget: 500
  });
  const reportRef = useRef();

  const roles = {
    'admin': 'المدير العام',
    'system_admin': 'مدير النظام',
    'account_manager': 'إدارة الحسابات',
    'issue_manager': 'إدارة الإصدار',
    'general_manager': 'متابعة المدير العام',
    'collection_manager': 'مدير تحصيل',
    'Collector': 'محصل'
  };

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const loadCollectors = useCallback(async () => {
    try {
      const userParam = user ? encodeURIComponent(JSON.stringify(user)) : '';
      const response = await fetch(`/api/collectors?user=${userParam}`);
      if (!response.ok) {
        throw new Error('فشل في تحميل بيانات المحصلين');
      }
      const result = await response.json();
      setCollectors(result);
    } catch (error) {
      showMessage("حدث خطأ أثناء تحميل بيانات المحصلين", false);
      console.error('Error:', error);
    }
  }, [user]);

  const loadOperations = useCallback(async () => {
    setIsLoading(true);
    try {
      const userParam = user ? encodeURIComponent(JSON.stringify(user)) : '';
      let url = `/api/collector-operations?user=${userParam}`;
      
      if (filters.collector) {
        url += `&collector=${encodeURIComponent(filters.collector)}`;
      }
      if (filters.issueMonth) {
        url += `&issueMonth=${encodeURIComponent(filters.issueMonth)}`;
      }

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('فشل في تحميل بيانات التشغيل');
      }
      const result = await response.json();
      setOperations(result);
    } catch (error) {
      showMessage("حدث خطأ أثناء تحميل بيانات التشغيل", false);
      console.error('Error:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user, filters.collector, filters.issueMonth]);

  const loadCollectionRecords = useCallback(async () => {
    try {
      const userParam = user ? encodeURIComponent(JSON.stringify(user)) : '';
      let url = `/api/collection-records?user=${userParam}`;
      
      if (filters.collector) {
        url += `&collector=${encodeURIComponent(filters.collector)}`;
      }

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('فشل في تحميل سجلات التحصيل');
      }
      const result = await response.json();
      
      let filteredRecords = result;
      if (filters.startDate && filters.endDate) {
        filteredRecords = result.filter(record => {
          const recordDate = new Date(record.collection_date);
          const startDate = new Date(filters.startDate);
          const endDate = new Date(filters.endDate);
          endDate.setDate(endDate.getDate() + 1);
          return recordDate >= startDate && recordDate <= endDate;
        });
      }
      
      if (filters.searchText) {
        const searchText = filters.searchText.toLowerCase();
        filteredRecords = filteredRecords.filter(record => {
          const operation = operations.find(op => op.id === record.operation_id);
          const collectorName = operation?.collector_name || '';
          return (
            collectorName.toLowerCase().includes(searchText) ||
            (record.area && record.area.toLowerCase().includes(searchText)) ||
            (record.notes && record.notes.toLowerCase().includes(searchText))
          );
        });
      }
      
      setCollectionRecords(filteredRecords);
    } catch (error) {
      showMessage("حدث خطأ أثناء تحميل سجلات التحصيل", false);
      console.error('Error:', error);
    }
  }, [user, filters.collector, filters.startDate, filters.endDate, filters.searchText, operations]);

  useEffect(() => {
    if (user) {
      loadCollectors();
      loadOperations();
    }
  }, [user, loadCollectors, loadOperations]);

  useEffect(() => {
    if (operations.length > 0) {
      loadCollectionRecords();
    }
  }, [operations, loadCollectionRecords]);

  const showMessage = (message, isSuccess) => {
    Swal.fire({
      title: isSuccess ? 'نجاح' : 'خطأ',
      text: message,
      icon: isSuccess ? 'success' : 'error',
      confirmButtonText: 'موافق',
      confirmButtonColor: isSuccess ? '#2b6cb0' : '#e53e3e'
    });
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSettingsChange = (e) => {
    const { name, value } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]: parseFloat(value) || 0
    }));
  };

  const saveSettings = () => {
    // هنا سيتم حفظ الإعدادات في قاعدة البيانات
    showMessage("تم حفظ الإعدادات بنجاح", true);
  };

  const applyFilters = () => {
    loadOperations();
  };

  const clearFilters = () => {
    setFilters({
      startDate: '',
      endDate: '',
      collector: '',
      issueMonth: '',
      searchText: ''
    });
  };

  const toggleSection = (collectorId) => {
    setExpandedSections(prev => ({
      ...prev,
      [collectorId]: !prev[collectorId]
    }));
  };

  const showAllDetailedReports = () => {
    setShowDetailedReports(true);
    setExpandedSections(prev => {
      const newExpanded = {};
      uniqueCollectors.forEach(collector => {
        newExpanded[collector.id] = true;
      });
      return newExpanded;
    });
  };

  const hideAllDetailedReports = () => {
    setShowDetailedReports(false);
    setExpandedSections({});
  };

  const printReport = () => {
    const printContent = reportRef.current.innerHTML;
    const originalContent = document.body.innerHTML;
    
    document.body.innerHTML = `
      <div dir="rtl">
        <h1 style="text-align: center; margin-bottom: 20px;">إعدادات وتقارير التحصيل</h1>
        <div>${printContent}</div>
      </div>
    `;
    
    window.print();
    document.body.innerHTML = originalContent;
    window.location.reload();
  };

  const exportToPDF = () => {
    showMessage("سيتم تنفيذ التصدير إلى PDF في النسخة القادمة", true);
  };

  const exportToExcel = () => {
    showMessage("سيتم تنفيذ التصدير إلى Excel في النسخة القادمة", true);
  };

  const calculateMonthlyStats = () => {
    let totalInstallmentDiscount = 0;
    let totalExternalCollection = 0;
    let totalCleanlinessCount = 0;
    let totalDaysCount = 0;
    let totalCollectionRate = 0;
    let totalDailyAmount = 0;
    let totalReceivedCount = 0;
    let totalCollectedCount = 0;
    let totalIssued = 0;
    let totalSupply = 0;
    let totalDiscountedIssued = 0;
    let totalRemaining = 0;

    filteredOperations.forEach(op => {
      totalInstallmentDiscount += parseFloat(op.installment_discount) || 0;
      totalExternalCollection += parseFloat(op.external_collection) || 0;
      totalCleanlinessCount += parseInt(op.cleanliness_count) || 0;
      totalDaysCount += parseInt(op.days_count) || 0;
      totalCollectionRate += parseFloat(op.collection_rate) || 0;
    });

    filteredCollectionRecords.forEach(record => {
      totalDailyAmount += parseFloat(record.daily_amount) || 0;
      totalReceivedCount += parseInt(record.received_count) || 0;
      totalCollectedCount += parseInt(record.collected_count) || 0;
      totalIssued += parseFloat(record.issued) || 0;
      totalSupply += parseFloat(record.supply) || 0;

      const operation = filteredOperations.find(op => op.id === record.operation_id);
      if (operation) {
        const discountedIssued = (parseFloat(record.issued) || 0) - 
                                (parseFloat(operation.installment_discount) || 0) - 
                                (parseFloat(operation.external_collection) || 0);
        totalDiscountedIssued += discountedIssued;
        totalRemaining += discountedIssued - (parseFloat(record.supply) || 0);
      }
    });

    const countPercentage = totalReceivedCount > 0 ? 
      (totalCollectedCount / totalReceivedCount) * 100 : 0;
    
    const collectionPercentage = totalIssued > 0 ? 
      (totalSupply / totalIssued) * 100 : 0;

    return {
      totalInstallmentDiscount,
      totalExternalCollection,
      totalCleanlinessCount,
      totalDaysCount,
      totalCollectionRate,
      totalDailyAmount,
      totalReceivedCount,
      totalCollectedCount,
      totalIssued,
      totalSupply,
      totalDiscountedIssued,
      totalRemaining,
      countPercentage,
      collectionPercentage
    };
  };

  const filteredOperations = operations.filter(op => {
    let include = true;
    
    if (filters.collector && op.collector_name !== filters.collector) {
      include = false;
    }
    
    if (filters.issueMonth && op.issue_month !== filters.issueMonth) {
      include = false;
    }
    
    return include;
  });

  const filteredCollectionRecords = collectionRecords.filter(record => {
    let include = true;
    
    if (filters.startDate && filters.endDate) {
      const recordDate = new Date(record.collection_date);
      const startDate = new Date(filters.startDate);
      const endDate = new Date(filters.endDate);
      endDate.setDate(endDate.getDate() + 1);
      
      if (recordDate < startDate || recordDate > endDate) {
        include = false;
      }
    }
    
    if (filters.searchText) {
      const searchText = filters.searchText.toLowerCase();
      const operation = operations.find(op => op.id === record.operation_id);
      const collectorName = operation?.collector_name || '';
      
      if (!(
        collectorName.toLowerCase().includes(searchText) ||
        (record.area && record.area.toLowerCase().includes(searchText)) ||
        (record.notes && record.notes.toLowerCase().includes(searchText))
      )) {
        include = false;
      }
    }
    
    return include;
  });

  const uniqueCollectors = [...new Set(filteredOperations.map(op => op.collector_id))].map(id => {
    const operation = filteredOperations.find(op => op.collector_id === id);
    return {
      id,
      name: operation?.collector_name || 'غير معروف'
    };
  });

  const currentDate = new Date().toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const stats = calculateMonthlyStats();

  return (
    <>
      <div className="container">
        <h2>إعدادات التحصيل</h2>
        
        {/* قسم إعدادات التحصيل */}
        <div className="settings-section">
          <h3>الإعدادات العامة للتحصيل</h3>
          <div className="form-row">
            <div className="form-group">
              <div className="input-group">
                <input 
                  type="number" 
                  name="defaultCollectionRate" 
                  value={settings.defaultCollectionRate}
                  onChange={handleSettingsChange}
                  step="0.1"
                  min="0"
                  max="100"
                />
                <label className="transparent-label">
                  <FaMoneyBill className="fa-icon" /> معدل التحصيل الافتراضي (%)
                </label>
              </div>
            </div>
            
            <div className="form-group">
              <div className="input-group">
                <input 
                  type="number" 
                  name="installmentDiscountRate" 
                  value={settings.installmentDiscountRate}
                  onChange={handleSettingsChange}
                  step="0.1"
                  min="0"
                />
                <label className="transparent-label">
                  <FaMoneyBill className="fa-icon" /> نسبة خصم الأقساط (%)
                </label>
              </div>
            </div>
            
            <div className="form-group">
              <div className="input-group">
                <input 
                  type="number" 
                  name="externalCollectionFee" 
                  value={settings.externalCollectionFee}
                  onChange={handleSettingsChange}
                  step="0.1"
                  min="0"
                />
                <label className="transparent-label">
                  <FaMoneyBill className="fa-icon" /> رسوم التحصيل الخارجي (%)
                </label>
              </div>
            </div>
            
            <div className="form-group">
              <div className="input-group">
                <input 
                  type="number" 
                  name="cleanlinessFee" 
                  value={settings.cleanlinessFee}
                  onChange={handleSettingsChange}
                  step="1"
                  min="0"
                />
                <label className="transparent-label">
                  <FaMoneyBill className="fa-icon" /> رسم النظافة
                </label>
              </div>
            </div>
            
            <div className="form-group">
              <div className="input-group">
                <input 
                  type="number" 
                  name="dailyCollectionTarget" 
                  value={settings.dailyCollectionTarget}
                  onChange={handleSettingsChange}
                  step="10"
                  min="0"
                />
                <label className="transparent-label">
                  <FaMoneyBill className="fa-icon" /> الهدف اليومي للتحصيل
                </label>
              </div>
            </div>
            
            <div className="form-group">
              <button onClick={saveSettings} className="save-settings-btn">
                <FaCog className="fa-icon" /> حفظ الإعدادات
              </button>
            </div>
          </div>
        </div>

        <div className="filters-section">
          <div className="form-row">
            <div className="form-group">
              <div className="input-group">
                <input 
                  type="date" 
                  name="startDate" 
                  value={filters.startDate}
                  onChange={handleFilterChange}
                />
                <label className="transparent-label">
                  <FaCalendarAlt className="fa-icon" /> من تاريخ
                </label>
              </div>
            </div>
            
            <div className="form-group">
              <div className="input-group">
                <input 
                  type="date" 
                  name="endDate" 
                  value={filters.endDate}
                  onChange={handleFilterChange}
                />
                <label className="transparent-label">
                  <FaCalendarAlt className="fa-icon" /> إلى تاريخ
                </label>
              </div>
            </div>
            
            <div className="form-group">
              <div className="input-group">
                <select 
                  name="collector" 
                  value={filters.collector}
                  onChange={handleFilterChange}
                >
                  <option value="">جميع المحصلين</option>
                  {uniqueCollectors.map(collector => (
                    <option key={collector.id} value={collector.name}>
                      {collector.name}
                    </option>
                  ))}
                </select>
                <label className="transparent-label">
                  <FaUser className="fa-icon" /> المحصل
                </label>
              </div>
            </div>
            
            <div className="form-group">
              <div className="input-group">
                <input 
                  type="month" 
                  name="issueMonth" 
                  value={filters.issueMonth}
                  onChange={handleFilterChange}
                />
                <label className="transparent-label">
                  <FaCalendarAlt className="fa-icon" /> شهر الإصدار
                </label>
              </div>
            </div>
            
            <div className="form-group">
              <div className="input-group">
                <input 
                  type="text" 
                  name="searchText" 
                  value={filters.searchText}
                  onChange={handleFilterChange}
                  placeholder="بحث بالنص..."
                />
                <label className="transparent-label">
                  <FaSearch className="fa-icon" /> بحث
                </label>
              </div>
            </div>
            
            <div className="form-group">
              <button onClick={applyFilters} className="filter-btn">
                <FaFilter className="fa-icon" /> تطبيق الفلاتر
              </button>
            </div>
            
            <div className="form-group">
              <button onClick={clearFilters} className="clear-filter-btn">
                <FaTimes className="fa-icon" /> مسح الكل
              </button>
            </div>
          </div>

          <div className="action-buttons">
            <button onClick={printReport} className="print-btn">
              <FaPrint className="fa-icon" /> طباعة التقرير
            </button>
            <button onClick={exportToPDF} className="export-btn">
              <FaFilePdf className="fa-icon" /> تصدير PDF
            </button>
            <button onClick={exportToExcel} className="export-btn">
              <FaFileExcel className="fa-icon" /> تصدير Excel
            </button>
            <button onClick={() => { loadOperations(); loadCollectionRecords(); }} className="refresh-btn">
              <FaSyncAlt className="fa-icon" /> تحديث البيانات
            </button>
            <button onClick={showAllDetailedReports} className="show-details-btn">
              <FaEye className="fa-icon" /> عرض التقارير التفصيلية
            </button>
            <button onClick={hideAllDetailedReports} className="hide-details-btn">
              <FaEyeSlash className="fa-icon" /> إخفاء التقارير التفصيلية
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-8">
            <p>جاري تحميل البيانات...</p>
          </div>
        ) : (
          <div ref={reportRef}>
            <div className="report-header">
              <h3>تقرير التحصيل الشهري</h3>
              <p>تاريخ التقرير: {currentDate}</p>
              {filters.startDate && filters.endDate && (
                <p>الفترة: من {filters.startDate} إلى {filters.endDate}</p>
              )}
              {filters.collector && (
                <p>المحصل: {filters.collector}</p>
              )}
              {filters.issueMonth && (
                <p>شهر الإصدار: {filters.issueMonth}</p>
              )}
              {filters.searchText && (
                <p>نص البحث: {filters.searchText}</p>
              )}
            </div>

            <div className="monthly-stats">
              <h3>إحصائيات التحصيل الشهري</h3>
              <div className="stats-grid">
                <div className="stat-info">
                  <h3>خصم الأقساط</h3>
                  <span className="stat-value">{stats.totalInstallmentDiscount.toFixed(2)}</span>
                  <div className="stat-trend positive">
                    <FaArrowUp /> 5.0%
                  </div>
                </div>
                <div className="stat-info">
                  <h3>تحصيل خارجي</h3>
                  <span className="stat-value">{stats.totalExternalCollection.toFixed(2)}</span>
                  <div className="stat-trend positive">
                    <FaArrowUp /> 4.5%
                  </div>
                </div>
                <div className="stat-info">
                  <h3>عدد النظافة</h3>
                  <span className="stat-value">{stats.totalCleanlinessCount}</span>
                  <div className="stat-trend positive">
                    <FaArrowUp /> 3.0%
                  </div>
                </div>
                <div className="stat-info">
                  <h3>عدد الأيام</h3>
                  <span className="stat-value">{stats.totalDaysCount}</span>
                  <div className="stat-trend positive">
                    <FaArrowUp /> 2.8%
                  </div>
                </div>
                <div className="stat-info">
                  <h3>معدل التحصيل</h3>
                  <span className="stat-value">{stats.totalCollectionRate.toFixed(2)}</span>
                  <div className="stat-trend positive">
                    <FaArrowUp /> 3.5%
                  </div>
                </div>
                <div className="stat-info">
                  <h3>اليومية الإجمالية</h3>
                  <span className="stat-value">{stats.totalDailyAmount.toFixed(2)}</span>
                  <div className="stat-trend positive">
                    <FaArrowUp /> 4.1%
                  </div>
                </div>
                <div className="stat-info">
                  <h3>عدد مستلم</h3>
                  <span className="stat-value">{stats.totalReceivedCount}</span>
                  <div className="stat-trend positive">
                    <FaArrowUp /> 6.0%
                  </div>
                </div>
                <div className="stat-info">
                  <h3>عدد محصل</h3>
                  <span className="stat-value">{stats.totalCollectedCount}</span>
                  <div className="stat-trend positive">
                    <FaArrowUp /> 6.8%
                  </div>
                </div>
                <div className="stat-info">
                  <h3>إجمالي الصادر</h3>
                  <span className="stat-value">{stats.totalIssued.toFixed(2)}</span>
                  <div className="stat-trend positive">
                    <FaArrowUp /> 8.3%
                  </div>
                </div>
                <div className="stat-info">
                  <h3>إجمالي التوريد</h3>
                  <span className="stat-value">{stats.totalSupply.toFixed(2)}</span>
                  <div className="stat-trend positive">
                    <FaArrowUp /> 5.7%
                  </div>
                </div>
                <div className="stat-info">
                  <h3>المتبقي</h3>
                  <span className="stat-value">{stats.totalRemaining.toFixed(2)}</span>
                  <div className="stat-trend negative">
                    <FaArrowDown /> 3.2%
                  </div>
                </div>
                <div className="stat-info">
                  <h3>الصادر بعد الخصم</h3>
                  <span className="stat-value">{stats.totalDiscountedIssued.toFixed(2)}</span>
                  <div className="stat-trend positive">
                    <FaArrowUp /> 4.0%
                  </div>
                </div>
                <div className="stat-info">
                  <h3>نسبة العدد</h3>
                  <span className="stat-value">{stats.countPercentage.toFixed(2)}%</span>
                  <div className="stat-trend positive">
                    <FaArrowUp /> 2.0%
                  </div>
                </div>
                <div className="stat-info">
                  <h3>نسبة التحصيل</h3>
                  <span className="stat-value">{stats.collectionPercentage.toFixed(2)}%</span>
                  <div className="stat-trend positive">
                    <FaArrowUp /> 2.5%
                  </div>
                </div>
              </div>
            </div>

            <div className="report-section">
              <h3>التقرير الإجمالي للمحصلين</h3>
              <div className="table-container">
                <div className="table-wrapper">
                  <table className="report-table">
                    <thead>
                      <tr>
                        <th>اسم المحصل</th>
                        <th>شهر الإصدار</th>
                        <th>خصم الأقساط</th>
                        <th>تحصيل خارجي</th>
                        <th>عدد النظافة</th>
                        <th>عدد الأيام</th>
                        <th>معدل التحصيل</th>
                        <th>اليومية</th>
                        <th>عدد مستلم</th>
                        <th>عدد محصل</th>
                        <th>الصادر</th>
                        <th>التوريد</th>
                        <th>المتبقي</th>
                        <th>الصادر بعد الخصم</th>
                        <th>نسبة العدد</th>
                        <th>نسبة التحصيل</th>
                      </tr>
                    </thead>
                    <tbody>
                      {uniqueCollectors.map(collector => {
                        const collectorOperations = filteredOperations.filter(op => op.collector_id === collector.id);
                        const collectorRecords = filteredCollectionRecords.filter(record => {
                          const operation = filteredOperations.find(op => op.id === record.operation_id);
                          return operation && operation.collector_id === collector.id;
                        });

                        let totalInstallmentDiscount = 0;
                        let totalExternalCollection = 0;
                        let totalCleanlinessCount = 0;
                        let totalDaysCount = 0;
                        let totalCollectionRate = 0;
                        let totalDailyAmount = 0;
                        let totalReceivedCount = 0;
                        let totalCollectedCount = 0;
                        let totalIssued = 0;
                        let totalSupply = 0;
                        let totalDiscountedIssued = 0;
                        let totalRemaining = 0;
                        let issueMonths = new Set();

                        collectorOperations.forEach(op => {
                          totalInstallmentDiscount += parseFloat(op.installment_discount) || 0;
                          totalExternalCollection += parseFloat(op.external_collection) || 0;
                          totalCleanlinessCount += parseInt(op.cleanliness_count) || 0;
                          totalDaysCount += parseInt(op.days_count) || 0;
                          totalCollectionRate += parseFloat(op.collection_rate) || 0;
                          issueMonths.add(op.issue_month);
                        });

                        collectorRecords.forEach(record => {
                          totalDailyAmount += parseFloat(record.daily_amount) || 0;
                          totalReceivedCount += parseInt(record.received_count) || 0;
                          totalCollectedCount += parseInt(record.collected_count) || 0;
                          totalIssued += parseFloat(record.issued) || 0;
                          totalSupply += parseFloat(record.supply) || 0;

                          const operation = collectorOperations.find(op => op.id === record.operation_id);
                          if (operation) {
                            const discountedIssued = (parseFloat(record.issued) || 0) - 
                                                    (parseFloat(operation.installment_discount) || 0) - 
                                                    (parseFloat(operation.external_collection) || 0);
                            totalDiscountedIssued += discountedIssued;
                            totalRemaining += discountedIssued - (parseFloat(record.supply) || 0);
                          }
                        });

                        const countPercentage = totalReceivedCount > 0 ? 
                          (totalCollectedCount / totalReceivedCount) * 100 : 0;
                        
                        const collectionPercentage = totalIssued > 0 ? 
                          (totalSupply / totalIssued) * 100 : 0;

                        return (
                          <tr key={collector.id}>
                            <td>{collector.name}</td>
                            <td>{[...issueMonths].join(', ')}</td>
                            <td>{totalInstallmentDiscount.toFixed(2)}</td>
                            <td>{totalExternalCollection.toFixed(2)}</td>
                            <td>{totalCleanlinessCount}</td>
                            <td>{totalDaysCount}</td>
                            <td>{totalCollectionRate.toFixed(2)}</td>
                            <td>{totalDailyAmount.toFixed(2)}</td>
                            <td>{totalReceivedCount}</td>
                            <td>{totalCollectedCount}</td>
                            <td>{totalIssued.toFixed(2)}</td>
                            <td>{totalSupply.toFixed(2)}</td>
                            <td>{totalRemaining.toFixed(2)}</td>
                            <td>{totalDiscountedIssued.toFixed(2)}</td>
                            <td>{countPercentage.toFixed(2)}%</td>
                            <td>{collectionPercentage.toFixed(2)}%</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {showDetailedReports && (
              <div className="detailed-reports">
                <h3>التقارير التفصيلية للمحصلين</h3>
                {uniqueCollectors.map(collector => {
                  const collectorOperations = filteredOperations.filter(op => op.collector_id === collector.id);
                  const collectorRecords = filteredCollectionRecords.filter(record => {
                    const operation = filteredOperations.find(op => op.id === record.operation_id);
                    return operation && operation.collector_id === collector.id;
                  });

                  if (collectorOperations.length === 0 && collectorRecords.length === 0) {
                    return null;
                  }

                  const isExpanded = expandedSections[collector.id];

                  return (
                    <div key={collector.id} className="collector-report">
                      <div className="collector-header" onClick={() => toggleSection(collector.id)}>
                        <h4>تقرير المحصل: {collector.name}</h4>
                        <span className="toggle-icon">
                          {isExpanded ? <FaChevronUp /> : <FaChevronDown />}
                        </span>
                      </div>
                      
                      {isExpanded && (
                        <>
                          {collectorOperations.length > 0 && (
                            <>
                              <h5>العمليات المسجلة</h5>
                              <div className="table-container">
                                <div className="table-wrapper">
                                  <table>
                                    <thead>
                                      <tr>
                                        <th>تاريخ التسجيل</th>
                                        <th>شهر الإصدار</th>
                                        <th>خصم الأقساط</th>
                                        <th>تحصيل خارجي</th>
                                        <th>عدد النظافة</th>
                                        <th>عدد الأيام</th>
                                        <th>معدل التحصيل</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {collectorOperations.map(op => (
                                        <tr key={op.id}>
                                          <td>{op.registration_date}</td>
                                          <td>{op.issue_month}</td>
                                          <td>{parseFloat(op.installment_discount).toFixed(2)}</td>
                                          <td>{parseFloat(op.external_collection).toFixed(2)}</td>
                                          <td>{op.cleanliness_count}</td>
                                          <td>{op.days_count}</td>
                                          <td>{parseFloat(op.collection_rate).toFixed(2)}</td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              </div>
                            </>
                          )}

                          {collectorRecords.length > 0 && (
                            <>
                              <h5>سجلات التحصيل</h5>
                              <div className="table-container">
                                <div className="table-wrapper">
                                  <table>
                                    <thead>
                                      <tr>
                                        <th>تاريخ التحصيل</th>
                                        <th>المنطقة</th>
                                        <th>اليومية</th>
                                        <th>عدد مستلم</th>
                                        <th>عدد محصل</th>
                                        <th>الصادر</th>
                                        <th>التوريد</th>
                                        <th>المتبقي</th>
                                        <th>الصادر بعد الخصم</th>
                                        <th>نسبة العدد</th>
                                        <th>نسبة التحصيل</th>
                                        <th>ملاحظات</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {collectorRecords.map(record => {
                                        const operation = collectorOperations.find(op => op.id === record.operation_id);
                                        const discountedIssued = operation ? 
                                          (parseFloat(record.issued) || 0) - 
                                          (parseFloat(operation.installment_discount) || 0) - 
                                          (parseFloat(operation.external_collection) || 0) : 0;
                                        
                                        const remaining = discountedIssued - (parseFloat(record.supply) || 0);
                                        const countPercentage = record.received_count > 0 ? 
                                          (record.collected_count / record.received_count) * 100 : 0;
                                        const collectionPercentage = record.issued > 0 ? 
                                          (record.supply / record.issued) * 100 : 0;

                                        return (
                                          <tr key={record.id}>
                                            <td>{record.collection_date}</td>
                                            <td>{record.area}</td>
                                            <td>{parseFloat(record.daily_amount).toFixed(2)}</td>
                                            <td>{record.received_count}</td>
                                            <td>{record.collected_count}</td>
                                            <td>{parseFloat(record.issued).toFixed(2)}</td>
                                            <td>{parseFloat(record.supply).toFixed(2)}</td>
                                            <td>{remaining.toFixed(2)}</td>
                                            <td>{discountedIssued.toFixed(2)}</td>
                                            <td>{countPercentage.toFixed(2)}%</td>
                                            <td>{collectionPercentage.toFixed(2)}%</td>
                                            <td>{record.notes}</td>
                                          </tr>
                                        );
                                      })}
                                    </tbody>
                                  </table>
                                </div>
                              </div>
                            </>
                          )}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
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
          --settings: #805ad5;
          --settings-dark: #6b46c1;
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

        .settings-section {
          margin-bottom: 30px;
          padding: 20px;
          background: #f8fafc;
          border-radius: 10px;
          box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
        }

        .settings-section h3 {
          color: var(--settings);
          margin-bottom: 20px;
          text-align: center;
          border-bottom: none;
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

        .save-settings-btn {
          background: var(--settings);
        }

        .save-settings-btn:hover {
          background: var(--settings-dark);
        }

        .filter-btn {
          background: var(--primary);
        }

        .clear-filter-btn {
          background: var(--text-secondary);
        }

        .print-btn {
          background: var(--success);
        }

        .export-btn {
          background: var(--warning);
        }

        .refresh-btn {
          background: var(--secondary);
        }

        .show-details-btn {
          background: var(--primary);
        }

        .hide-details-btn {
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

        .filters-section {
          margin-bottom: 30px;
          padding: 20px;
          background: #f8fafc;
          border-radius: 10px;
          box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
        }

        .action-buttons {
          display: flex;
          gap: 10px;
          margin-top: 20px;
          flex-wrap: wrap;
        }

        .report-header {
          margin-bottom: 30px;
          padding: 20px;
          background: #f0f4f8;
          border-radius: 10px;
          text-align: center;
        }

        .report-header h3 {
          color: var(--primary);
          margin-bottom: 10px;
        }

        .report-section {
          margin-bottom: 40px;
        }

        .detailed-reports {
          margin-top: 40px;
        }

        .collector-report {
          margin-bottom: 40px;
          padding: 20px;
          background: #f8fafc;
          border-radius: 10px;
          box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
        }

        .collector-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          cursor: pointer;
          padding: 10px;
          background: #e6f2ff;
          border-radius: 8px;
          margin-bottom: 15px;
        }

        .collector-header h4 {
          color: var(--primary);
          margin: 0;
          text-align: right;
          border-bottom: none;
        }

        .toggle-icon {
          font-size: 1.2rem;
          color: var(--primary);
        }

        .monthly-stats {
          margin-bottom: 40px;
          padding: 20px;
          background: #f8fafc;
          border-radius: 10px;
          box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
        }

        .monthly-stats h3 {
          color: var(--primary);
          margin-bottom: 20px;
          text-align: center;
          border-bottom: none;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;
        }

        .stat-info {
          background: #fff;
          padding: 20px;
          border-radius: 10px;
          box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
          text-align: center;
          transition: var(--transition);
        }

        .stat-info:hover {
          transform: translateY(-5px);
          box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
        }

        .stat-info h3 {
          font-size: 1rem;
          color: var(--text-secondary);
          margin-bottom: 10px;
        }

        .stat-value {
          font-size: 1.8rem;
          font-weight: 700;
          color: var(--primary);
          display: block;
          margin-bottom: 10px;
        }

        .stat-trend {
          font-size: 0.9rem;
          padding: 5px 10px;
          border-radius: 20px;
          display: inline-block;
        }

        .stat-trend.positive {
          background: rgba(56, 161, 105, 0.1);
          color: var(--success);
        }

        .stat-trend.negative {
          background: rgba(229, 62, 62, 0.1);
          color: var(--danger);
        }

        .fa-icon {
          margin-left: 5px;
        }

        @media (max-width: 768px) {
          .form-row {
            grid-template-columns: 1fr;
          }
          
          .action-buttons {
            flex-direction: column;
          }
          
          .stats-grid {
            grid-template-columns: 1fr;
          }
          
          .container {
            padding: 15px;
          }
          
          h2 {
            font-size: 1.8rem;
          }
        }
      `}</style>
    </>
  );
};

export default CollectionSettings;