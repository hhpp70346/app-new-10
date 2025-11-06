'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import Swal from 'sweetalert2';
import 'sweetalert2/src/sweetalert2.scss';
import { 
  FaPrint, FaFileExport, FaFilter, FaTimes, 
  FaCalendarAlt, FaUser, FaSyncAlt, FaSearch,
  FaFilePdf, FaFileExcel, FaMoneyBill, FaArrowUp, FaArrowDown,
  FaChevronDown, FaChevronUp, FaEye, FaEyeSlash, FaChartLine,
  FaChartBar, FaPercentage, FaClipboardCheck, FaCalendarDay,
  FaCoins, FaReceipt, FaUsers, FaFileInvoiceDollar, FaBalanceScale,
  FaHandHoldingUsd, FaUserFriends, FaCheckCircle, FaTimesCircle,
  FaUserCheck, FaUserTimes, FaSitemap, FaBuilding, FaMapMarkerAlt, FaCity
} from 'react-icons/fa';
import * as XLSX from 'xlsx';

const DailyCollectionReport = () => {
  const [collectors, setCollectors] = useState([]);
  const [assistants, setAssistants] = useState([]);
  const [collectorsRecords, setCollectorsRecords] = useState([]);
  const [assistantsRecords, setAssistantsRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [filters, setFilters] = useState({
    selectedDate: new Date().toISOString().split('T')[0],
    selectedCollector: 'all',
    selectedAssistant: 'all',
    selectedMonth: 'all',
    filterType: 'both' // 'both', 'collectors', 'assistants'
  });
  const [expandedSections, setExpandedSections] = useState({});
  const [showDetailedReports, setShowDetailedReports] = useState(false);
  const [availableSectors, setAvailableSectors] = useState([]);
  const [availableBranches, setAvailableBranches] = useState([]);
  const reportRef = useRef();

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const userData = JSON.parse(storedUser);
      setUser(userData);
      
      // استخراج القطاعات والفروع المتاحة من بيانات المحصلين والمساعدين
      extractSectorsAndBranches(userData);
    }
  }, []);

  const extractSectorsAndBranches = (userData) => {
    // في التطبيق الحقيقي، سيتم جلب هذه البيانات من API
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
    
    setAvailableSectors(Object.keys(sectors));
    setAvailableBranches(branches);
  };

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

  const loadAssistants = useCallback(async () => {
    try {
      const userParam = user ? encodeURIComponent(JSON.stringify(user)) : '';
      const response = await fetch(`/api/assistants?user=${userParam}`);
      if (!response.ok) {
        throw new Error('فشل في تحميل بيانات المساعدين');
      }
      const result = await response.json();
      setAssistants(result);
    } catch (error) {
      showMessage("حدث خطأ أثناء تحميل بيانات المساعدين", false);
      console.error('Error:', error);
    }
  }, [user]);

  const loadCollectorsRecords = useCallback(async () => {
    setIsLoading(true);
    try {
      const userParam = user ? encodeURIComponent(JSON.stringify(user)) : '';
      const response = await fetch(`/api/collection-records?user=${userParam}`);
      if (!response.ok) {
        throw new Error('فشل في تحميل سجلات التحصيل للمحصلين');
      }
      const result = await response.json();
      setCollectorsRecords(result);
    } catch (error) {
      showMessage("حدث خطأ أثناء تحميل سجلات التحصيل للمحصلين", false);
      console.error('Error:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  const loadAssistantsRecords = useCallback(async () => {
    setIsLoading(true);
    try {
      const userParam = user ? encodeURIComponent(JSON.stringify(user)) : '';
      const response = await fetch(`/api/assistant-collection-records?user=${userParam}`);
      if (!response.ok) {
        throw new Error('فشل في تحميل سجلات التحصيل للمساعدين');
      }
      const result = await response.json();
      setAssistantsRecords(result);
    } catch (error) {
      showMessage("حدث خطأ أثناء تحميل سجلات التحصيل للمساعدين", false);
      console.error('Error:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      loadCollectors();
      loadAssistants();
      loadCollectorsRecords();
      loadAssistantsRecords();
    }
  }, [user, loadCollectors, loadAssistants, loadCollectorsRecords, loadAssistantsRecords]);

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

  const clearFilters = () => {
    setFilters({
      selectedDate: new Date().toISOString().split('T')[0],
      selectedCollector: 'all',
      selectedAssistant: 'all',
      selectedMonth: 'all',
      filterType: 'both'
    });
  };

  const toggleSection = (id, type) => {
    const key = `${type}-${id}`;
    setExpandedSections(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const showAllDetailedReports = () => {
    setShowDetailedReports(true);
    const newExpanded = {};
    uniqueCollectors.forEach(collector => {
      newExpanded[`collector-${collector.id}`] = true;
    });
    uniqueAssistants.forEach(assistant => {
      newExpanded[`assistant-${assistant.id}`] = true;
    });
    setExpandedSections(newExpanded);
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
        <h1 style="text-align: center; margin-bottom: 20px;">تقرير التحصيل اليومي</h1>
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
    const buildSheetData = (records, isAssistant = false) => {
      const rows = records.map(record => {
        return {
          'التاريخ': record.collection_date,
          'الاسم': isAssistant ? record.assistant_name : record.collector_name,
          'القطاع': record.sector || 'غير محدد',
          'الفرع': record.branch || 'غير محدد',
          'عدد محصل': parseInt(record.collected_count) || 0,
          'التوريد': parseFloat(record.supply) || 0,
          'الحضور': record.attendance === 1 ? 'حاضر' : 'غائب',
          'الملاحظات': record.notes || '',
          'القائم بالإضافة': record.created_by || ''
        };
      });
      
      // حساب الإجماليات
      const totals = rows.reduce((tot, row) => {
        tot['عدد محصل'] += Number(row['عدد محصل'] || 0);
        tot['التوريد'] += Number(row['التوريد'] || 0);
        return tot;
      }, {
        'عدد محصل': 0,
        'التوريد': 0
      });
      
      const totalRow = {
        'التاريخ': 'الإجمالي',
        'الاسم': '',
        'القطاع': '',
        'الفرع': '',
        'عدد محصل': totals['عدد محصل'],
        'التوريد': Number(totals['التوريد'].toFixed(2)),
        'الحضور': '',
        'الملاحظات': '',
        'القائم بالإضافة': ''
      };
      
      return rows.concat([totalRow]);
    };
    
    const data = [];
    if (filters.filterType !== 'assistants' && filteredCollectorsRecords.length > 0) {
      data.push({
        sheet: 'المحصلين',
        data: buildSheetData(filteredCollectorsRecords, false)
      });
    }
    
    if (filters.filterType !== 'collectors' && filteredAssistantsRecords.length > 0) {
      data.push({
        sheet: 'المساعدين',
        data: buildSheetData(filteredAssistantsRecords, true)
      });
    }
    
    if (data.length === 0) {
      showMessage("لا توجد بيانات للتصدير", false);
      return;
    }
    
    const wb = XLSX.utils.book_new();
    data.forEach(({ sheet, data }) => {
      const ws = XLSX.utils.json_to_sheet(data);
      XLSX.utils.book_append_sheet(wb, ws, sheet);
    });
    XLSX.writeFile(wb, `تقرير_التحصيل_اليومي_${filters.selectedDate}.xlsx`);
  };

  const handleRefresh = () => {
    loadCollectorsRecords();
    loadAssistantsRecords();
  };

  // تصفية سجلات المحصلين حسب الفلاتر
  const filteredCollectorsRecords = collectorsRecords.filter(record => {
    if (filters.filterType === 'assistants') return false;
    
    const recordDate = new Date(record.collection_date).toISOString().split('T')[0];
    const dateMatch = recordDate === filters.selectedDate;
    
    const collectorMatch = filters.selectedCollector === 'all' || record.collector_id == filters.selectedCollector;
    
    return dateMatch && collectorMatch;
  });

  // تصفية سجلات المساعدين حسب الفلاتر
  const filteredAssistantsRecords = assistantsRecords.filter(record => {
    if (filters.filterType === 'collectors') return false;
    
    const recordDate = new Date(record.collection_date).toISOString().split('T')[0];
    const dateMatch = recordDate === filters.selectedDate;
    
    const assistantMatch = filters.selectedAssistant === 'all' || record.assistant_id == filters.selectedAssistant;
    
    return dateMatch && assistantMatch;
  });

  // حساب إحصائيات الحضور والغياب
  const calculateAttendanceStats = (records) => {
    const present = records.filter(r => r.attendance === 1).length;
    const absent = records.filter(r => r.attendance === 0).length;
    const total = records.length;
    const attendanceRate = total > 0 ? (present / total) * 100 : 0;
    
    return {
      present,
      absent,
      total,
      attendanceRate
    };
  };

  const collectorsStats = calculateAttendanceStats(filteredCollectorsRecords);
  const assistantsStats = calculateAttendanceStats(filteredAssistantsRecords);
  
  // حساب إجمالي التوريد
  const calculateTotalSupply = (records) => {
    return records.reduce((total, record) => total + (parseFloat(record.supply) || 0), 0);
  };
  
  const collectorsSupply = calculateTotalSupply(filteredCollectorsRecords);
  const assistantsSupply = calculateTotalSupply(filteredAssistantsRecords);
  const totalSupply = collectorsSupply + assistantsSupply;

  // الحصول على المحصلين والمساعدين الفريدين
  const uniqueCollectors = [...new Set(filteredCollectorsRecords.map(r => r.collector_id))].map(id => {
    const record = filteredCollectorsRecords.find(r => r.collector_id === id);
    return {
      id,
      name: record?.collector_name || 'غير معروف'
    };
  });

  const uniqueAssistants = [...new Set(filteredAssistantsRecords.map(r => r.assistant_id))].map(id => {
    const record = filteredAssistantsRecords.find(r => r.assistant_id === id);
    return {
      id,
      name: record?.assistant_name || 'غير معروف'
    };
  });

  // الحصول على أشهر الإصدار المتاحة
  const allRecords = [...collectorsRecords, ...assistantsRecords];
  const uniqueMonths = [...new Set(allRecords.map(r => {
    const date = new Date(r.collection_date);
    return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
  }))].sort().reverse();

  const currentDate = new Date().toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  if (isLoading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>جار التحميل...</p>
      </div>
    );
  }

  return (
    <div className="container">
      <h2>تقرير التحصيل اليومي</h2>
      
      <div className="filters-section">
        <div className="form-row">
          <div className="form-group">
            <div className="input-group">
              <input 
                type="date" 
                name="selectedDate" 
                value={filters.selectedDate}
                onChange={handleFilterChange}
              />
              <label className="transparent-label">
                <FaCalendarAlt className="fa-icon" /> تاريخ التقرير
              </label>
            </div>
          </div>
          
          <div className="form-group">
            <div className="input-group">
              <select 
                name="filterType" 
                value={filters.filterType}
                onChange={handleFilterChange}
              >
                <option value="both">عرض الكل</option>
                <option value="collectors">عرض المحصلين فقط</option>
                <option value="assistants">عرض المساعدين فقط</option>
              </select>
              <label className="transparent-label">
                <FaFilter className="fa-icon" /> نوع العرض
              </label>
            </div>
          </div>

          {filters.filterType !== 'assistants' && (
            <div className="form-group">
              <div className="input-group">
                <select 
                  name="selectedCollector" 
                  value={filters.selectedCollector}
                  onChange={handleFilterChange}
                >
                  <option value="all">جميع المحصلين</option>
                  {collectors.map(collector => (
                    <option key={collector.id} value={collector.id}>
                      {collector.fullName}
                    </option>
                  ))}
                </select>
                <label className="transparent-label">
                  <FaUser className="fa-icon" /> المحصل
                </label>
              </div>
            </div>
          )}
          
          {filters.filterType !== 'collectors' && (
            <div className="form-group">
              <div className="input-group">
                <select 
                  name="selectedAssistant" 
                  value={filters.selectedAssistant}
                  onChange={handleFilterChange}
                >
                  <option value="all">جميع المساعدين</option>
                  {assistants.map(assistant => (
                    <option key={assistant.id} value={assistant.id}>
                      {assistant.fullName}
                    </option>
                  ))}
                </select>
                <label className="transparent-label">
                  <FaUser className="fa-icon" /> المساعد
                </label>
              </div>
            </div>
          )}
          
          <div className="form-group">
            <div className="input-group">
              <select 
                name="selectedMonth" 
                value={filters.selectedMonth}
                onChange={handleFilterChange}
              >
                <option value="all">جميع الأشهر</option>
                {uniqueMonths.map(month => {
                  const [year, monthNum] = month.split('-');
                  const monthName = new Date(year, monthNum - 1).toLocaleDateString('ar-EG', { month: 'long', year: 'numeric' });
                  return <option key={month} value={month}>{monthName}</option>;
                })}
              </select>
              <label className="transparent-label">
                <FaCalendarAlt className="fa-icon" /> شهر الإصدار
              </label>
            </div>
          </div>
        </div>

        <div className="action-buttons">
          <button className="btn-secondary clear-filter-btn" onClick={clearFilters}>
            <FaTimes /> مسح الفلاتر
          </button>
          <button className="btn-secondary refresh-btn" onClick={handleRefresh}>
            <FaSyncAlt /> تحديث
          </button>
          <button className="btn-secondary print-btn" onClick={printReport}>
            <FaPrint /> طباعة
          </button>
          <button className="btn-secondary export-btn" onClick={exportToExcel}>
            <FaFileExcel /> تصدير إلى Excel
          </button>
          <button className="btn-secondary export-btn" onClick={exportToPDF}>
            <FaFilePdf /> تصدير إلى PDF
          </button>
          <button className="btn-secondary" onClick={showDetailedReports ? hideAllDetailedReports : showAllDetailedReports}>
            {showDetailedReports ? <FaEyeSlash /> : <FaEye />} {showDetailedReports ? 'إخفاء التفاصيل' : 'عرض التفاصيل'}
          </button>
        </div>
      </div>

      <div ref={reportRef}>
        <div className="report-header">
          <h3>تقرير التحصيل اليومي</h3>
          <p>تاريخ التقرير: {new Date(filters.selectedDate).toLocaleDateString('ar-EG')}</p>
          <p>تاريخ الإنشاء: {currentDate}</p>
          
          <div className="location-info-grid">
            <div className="location-info-card sector-card">
              <div className="location-icon">
                <FaSitemap />
              </div>
              <div className="location-content">
                <span className="location-label">القطاع الحالي:</span>
                <span className="location-value">{user?.sector || 'غير محدد'}</span>
              </div>
              <div className="location-badge">
                <FaMapMarkerAlt />
              </div>
            </div>
            
            <div className="location-info-card branch-card">
              <div className="location-icon">
                <FaBuilding />
              </div>
              <div className="location-content">
                <span className="location-label">الفرع الحالي:</span>
                <span className="location-value">{user?.branch || 'غير محدد'}</span>
              </div>
              <div className="location-badge">
                <FaCity />
              </div>
            </div>
            
            <div className="location-info-card region-card">
              <div className="location-icon">
                <FaMapMarkerAlt />
              </div>
              <div className="location-content">
                <span className="location-label">المنطقة:</span>
                <span className="location-value">المنطقة {user?.sector ? user.sector.includes('الشرقي') ? 'الشرقية' : user.sector.includes('الغربي') ? 'الغربية' : 'الوسطى' : 'غير محددة'}</span>
              </div>
              <div className="location-badge">
                <FaMapMarkerAlt />
              </div>
            </div>
            
            <div className="location-info-card status-card">
              <div className="location-icon">
                <FaClipboardCheck />
              </div>
              <div className="location-content">
                <span className="location-label">حالة التقرير:</span>
                <span className="location-value">محدث</span>
              </div>
              <div className="location-badge">
                <FaCheckCircle />
              </div>
            </div>
          </div>
        </div>

        <div className="daily-stats">
          <h3>إحصائيات اليوم</h3>
          <div className="stats-cards">
            <div className="stat-card">
              <div className="stat-icon total-supply">
                <FaMoneyBill />
              </div>
              <div className="stat-info">
                <h3>إجمالي التوريد</h3>
                <span className="stat-value">{totalSupply.toFixed(2)}</span>
              </div>
            </div>
            
            {filters.filterType !== 'assistants' && (
              <>
                <div className="stat-card">
                  <div className="stat-icon collector-supply">
                    <FaUser />
                  </div>
                  <div className="stat-info">
                    <h3>توريد المحصلين</h3>
                    <span className="stat-value">{collectorsSupply.toFixed(2)}</span>
                  </div>
                </div>
                
                <div className="stat-card">
                  <div className="stat-icon collector-present">
                    <FaUserCheck />
                  </div>
                  <div className="stat-info">
                    <h3>حضور المحصلين</h3>
                    <span className="stat-value">{collectorsStats.present}</span>
                    <div className="stat-trend">
                      {collectorsStats.attendanceRate.toFixed(1)}%
                    </div>
                  </div>
                </div>
                
                <div className="stat-card">
                  <div className="stat-icon collector-absent">
                    <FaUserTimes />
                  </div>
                  <div className="stat-info">
                    <h3>غياب المحصلين</h3>
                    <span className="stat-value">{collectorsStats.absent}</span>
                  </div>
                </div>
              </>
            )}
            
            {filters.filterType !== 'collectors' && (
              <>
                <div className="stat-card">
                  <div className="stat-icon assistant-supply">
                    <FaUserFriends />
                  </div>
                  <div className="stat-info">
                    <h3>توريد المساعدين</h3>
                    <span className="stat-value">{assistantsSupply.toFixed(2)}</span>
                  </div>
                </div>
                
                <div className="stat-card">
                  <div className="stat-icon assistant-present">
                    <FaUserCheck />
                  </div>
                  <div className="stat-info">
                    <h3>حضور المساعدين</h3>
                    <span className="stat-value">{assistantsStats.present}</span>
                    <div className="stat-trend">
                      {assistantsStats.attendanceRate.toFixed(1)}%
                    </div>
                  </div>
                </div>
                
                <div className="stat-card">
                  <div className="stat-icon assistant-absent">
                    <FaUserTimes />
                  </div>
                  <div className="stat-info">
                    <h3>غياب المساعدين</h3>
                    <span className="stat-value">{assistantsStats.absent}</span>
                  </div>
                </div>
              </>
            )}
            
            <div className="stat-card">
              <div className="stat-icon total-present">
                <FaUserCheck />
              </div>
              <div className="stat-info">
                <h3>إجمالي الحضور</h3>
                <span className="stat-value">{collectorsStats.present + assistantsStats.present}</span>
                <div className="stat-trend">
                  {((collectorsStats.present + assistantsStats.present) / (collectorsStats.total + assistantsStats.total) * 100).toFixed(1)}%
                </div>
              </div>
            </div>
            
            <div className="stat-card">
              <div className="stat-icon total-absent">
                <FaUserTimes />
              </div>
              <div className="stat-info">
                <h3>إجمالي الغياب</h3>
                <span className="stat-value">{collectorsStats.absent + assistantsStats.absent}</span>
              </div>
            </div>
          </div>
        </div>

        {filters.filterType !== 'assistants' && filteredCollectorsRecords.length > 0 && (
          <div className="report-section">
            <h3>تقرير المحصلين</h3>
            <div className="table-container">
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>اسم المحصل</th>
                      <th>القطاع</th>
                      <th>الفرع</th>
                      <th>عدد محصل</th>
                      <th>التوريد</th>
                      <th>الحضور/الغياب</th>
                      <th>الملاحظات</th>
                      <th>القائم بالإضافة</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCollectorsRecords.map(record => (
                      <tr key={record.id}>
                        <td>{record.collector_name}</td>
                        <td>{record.sector || 'غير محدد'}</td>
                        <td>{record.branch || 'غير محدد'}</td>
                        <td>{record.collected_count}</td>
                        <td>{parseFloat(record.supply).toFixed(2)}</td>
                        <td>
                          {record.attendance === 1 ? (
                            <span className="present-badge">حاضر</span>
                          ) : (
                            <span className="absent-badge">غائب</span>
                          )}
                        </td>
                        <td>{record.notes}</td>
                        <td>{record.created_by}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {filters.filterType !== 'collectors' && filteredAssistantsRecords.length > 0 && (
          <div className="report-section">
            <h3>تقرير المساعدين</h3>
            <div className="table-container">
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>اسم المساعد</th>
                      <th>القطاع</th>
                      <th>الفرع</th>
                      <th>عدد محصل</th>
                      <th>التوريد</th>
                      <th>الحضور/الغياب</th>
                      <th>الملاحظات</th>
                      <th>القائم بالإضافة</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAssistantsRecords.map(record => (
                      <tr key={record.id}>
                        <td>{record.assistant_name}</td>
                        <td>{record.sector || 'غير محدد'}</td>
                        <td>{record.branch || 'غير محدد'}</td>
                        <td>{record.collected_count}</td>
                        <td>{parseFloat(record.supply).toFixed(2)}</td>
                        <td>
                          {record.attendance === 1 ? (
                            <span className="present-badge">حاضر</span>
                          ) : (
                            <span className="absent-badge">غائب</span>
                          )}
                        </td>
                        <td>{record.notes}</td>
                        <td>{record.created_by}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {filteredCollectorsRecords.length === 0 && filteredAssistantsRecords.length === 0 && (
          <div className="no-data">
            <p>لا توجد بيانات للعرض حسب الفلاتر المحددة</p>
          </div>
        )}

        {showDetailedReports && (
          <div className="detailed-reports">
            <h3>التقارير التفصيلية</h3>
            {filters.filterType !== 'assistants' && uniqueCollectors.map(collector => {
              const collectorRecords = filteredCollectorsRecords.filter(record => record.collector_id === collector.id);

              if (collectorRecords.length === 0) return null;

              const isExpanded = expandedSections[`collector-${collector.id}`];

              return (
                <div key={collector.id} className="collector-report">
                  <div className="collector-header" onClick={() => toggleSection(collector.id, 'collector')}>
                    <h4>تقرير المحصل: {collector.name}</h4>
                    <span className="toggle-icon">
                      {isExpanded ? <FaChevronUp /> : <FaChevronDown />}
                    </span>
                  </div>
                  
                  {isExpanded && (
                    <>
                      {collectorRecords.length > 0 && (
                        <>
                          <h5>سجلات التحصيل التفصيلية</h5>
                          <div className="table-container">
                            <div className="table-wrapper">
                              <table>
                                <thead>
                                  <tr>
                                    <th>تاريخ التحصيل</th>
                                    <th>اسم المحصل</th>
                                    <th>القطاع</th>
                                    <th>الفرع</th>
                                    <th>عدد محصل</th>
                                    <th>التوريد</th>
                                    <th>حضور/غياب</th>
                                    <th>الملاحظات</th>
                                    <th>القائم بالإضافة</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {collectorRecords.map(record => (
                                    <tr key={record.id}>
                                      <td>{record.collection_date}</td>
                                      <td>{record.collector_name}</td>
                                      <td>{record.sector || 'غير محدد'}</td>
                                      <td>{record.branch || 'غير محدد'}</td>
                                      <td>{record.collected_count}</td>
                                      <td>{parseFloat(record.supply).toFixed(2)}</td>
                                      <td>
                                        {record.attendance === 1 ? (
                                          <span className="present-badge">حاضر</span>
                                        ) : (
                                          <span className="absent-badge">غائب</span>
                                        )}
                                      </td>
                                      <td>{record.notes}</td>
                                      <td>{record.created_by}</td>
                                    </tr>
                                  ))}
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

            {filters.filterType !== 'collectors' && uniqueAssistants.map(assistant => {
              const assistantRecords = filteredAssistantsRecords.filter(record => record.assistant_id === assistant.id);

              if (assistantRecords.length === 0) return null;

              const isExpanded = expandedSections[`assistant-${assistant.id}`];

              return (
                <div key={assistant.id} className="collector-report">
                  <div className="collector-header" onClick={() => toggleSection(assistant.id, 'assistant')}>
                    <h4>تقرير المساعد: {assistant.name}</h4>
                    <span className="toggle-icon">
                      {isExpanded ? <FaChevronUp /> : <FaChevronDown />}
                    </span>
                  </div>
                  
                  {isExpanded && (
                    <>
                      {assistantRecords.length > 0 && (
                        <>
                          <h5>سجلات التحصيل التفصيلية</h5>
                          <div className="table-container">
                            <div className="table-wrapper">
                              <table>
                                <thead>
                                  <tr>
                                    <th>تاريخ التحصيل</th>
                                    <th>اسم المساعد</th>
                                    <th>القطاع</th>
                                    <th>الفرع</th>
                                    <th>عدد محصل</th>
                                    <th>التوريد</th>
                                    <th>حضور/غياب</th>
                                    <th>الملاحظات</th>
                                    <th>القائم بالإضافة</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {assistantRecords.map(record => (
                                    <tr key={record.id}>
                                      <td>{record.collection_date}</td>
                                      <td>{record.assistant_name}</td>
                                      <td>{record.sector || 'غير محدد'}</td>
                                      <td>{record.branch || 'غير محدد'}</td>
                                      <td>{record.collected_count}</td>
                                      <td>{parseFloat(record.supply).toFixed(2)}</td>
                                      <td>
                                        {record.attendance === 1 ? (
                                          <span className="present-badge">حاضر</span>
                                        ) : (
                                          <span className="absent-badge">غائب</span>
                                        )}
                                      </td>
                                      <td>{record.notes}</td>
                                      <td>{record.created_by}</td>
                                    </tr>
                                  ))}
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

        .dashboard-loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100vh;
          gap: 20px;
        }
        .loading-spinner {
          width: 50px;
          height: 50px;
          border: 5px solid #f3f3f3;
          border-top: 5px solid #2b6cb0;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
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

        .location-info-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 20px;
          margin: 30px 0;
        }

        .location-info-card {
          display: flex;
          align-items: center;
          padding: 20px;
          border-radius: 16px;
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
          position: relative;
          overflow: hidden;
          transition: all 0.3s ease;
          border: 1px solid rgba(255, 255, 255, 0.2);
        }

        .location-info-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 12px 35px rgba(0, 0, 0, 0.15);
        }

        .location-info-card::before {
          content: '';
          position: absolute;
          top: 0;
          right: 0;
          width: 100%;
          height: 100%;
          background: linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 100%);
          z-index: 1;
        }

        .sector-card {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
        }

        .branch-card {
          background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
          color: white;
        }

        .region-card {
          background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
          color: white;
        }

        .status-card {
          background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
          color: white;
        }

        .location-icon {
          font-size: 2.5rem;
          margin-left: 15px;
          opacity: 0.9;
          z-index: 2;
        }

        .location-content {
          flex: 1;
          z-index: 2;
        }

        .location-label {
          display: block;
          font-size: 0.9rem;
          opacity: 0.9;
          margin-bottom: 5px;
          font-weight: 500;
        }

        .location-value {
          display: block;
          font-size: 1.3rem;
          font-weight: bold;
        }

        .location-badge {
          position: absolute;
          top: 10px;
          left: 10px;
          background: rgba(255, 255, 255, 0.2);
          border-radius: 50%;
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.2rem;
          z-index: 2;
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
        .input-group input:focus ~ .transparent-label,
        .input-group select:focus ~ .transparent-label {
          top: -10px;
          right: 10px;
          font-size: 0.8rem;
          color: var(--primary);
          font-weight: 600;
          opacity: 1;
        }

        .btn-secondary {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 15px;
          background: white;
          border: 1px solid #ddd;
          border-radius: 8px;
          color: #2b6cb0;
          cursor: pointer;
          transition: all 0.3s;
        }
        .btn-secondary:hover {
          background: #f0f5ff;
          border-color: #2b6cb0;
        }

        .action-buttons {
          display: flex;
          gap: 10px;
          margin-top: 20px;
          flex-wrap: wrap;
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

        .daily-stats {
          margin-bottom: 40px;
          padding: 20px;
          background: #f8fafc;
          border-radius: 10px;
          box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
        }

        .daily-stats h3 {
          color: var(--primary);
          margin-bottom: 20px;
          text-align: center;
          border-bottom: none;
        }

        .stats-cards {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;
          margin-bottom: 30px;
        }

        .stat-card {
          background: white;
          border-radius: 12px;
          padding: 20px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
          display: flex;
          align-items: center;
          gap: 15px;
          transition: transform 0.3s;
        }

        .stat-card:hover {
          transform: translateY(-5px);
        }

        .stat-icon {
          width: 60px;
          height: 60px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 24px;
          color: white;
        }

        .stat-icon.total-supply { background: linear-gradient(135deg, #10b981, #059669); }
        .stat-icon.collector-supply { background: linear-gradient(135deg, #3b82f6, #2563eb); }
        .stat-icon.assistant-supply { background: linear-gradient(135deg, #8b5cf6, #7c3aed); }
        .stat-icon.collector-present { background: linear-gradient(135deg, #10b981, #059669); }
        .stat-icon.assistant-present { background: linear-gradient(135deg, #10b981, #059669); }
        .stat-icon.total-present { background: linear-gradient(135deg, #10b981, #059669); }
        .stat-icon.collector-absent { background: linear-gradient(135deg, #ef4444, #dc2626); }
        .stat-icon.assistant-absent { background: linear-gradient(135deg, #ef4444, #dc2626); }
        .stat-icon.total-absent { background: linear-gradient(135deg, #ef4444, #dc2626); }

        .stat-info h3 {
          margin: 0 0 8px 0;
          font-size: 14px;
          color: #6b7280;
          border-bottom: none;
        }

        .stat-value {
          font-size: 24px;
          font-weight: 700;
          color: #1f2937;
          display: block;
          margin-bottom: 5px;
        }

        .stat-trend {
          font-size: 12px;
          display: flex;
          align-items: center;
          gap: 4px;
          color: #10b981;
        }

        .present-badge {
          background: #c6f6d5;
          color: #22543d;
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 12px;
          font-weight: bold;
        }

        .absent-badge {
          background: #fed7d7;
          color: #742a2a;
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 12px;
          font-weight: bold;
        }

        .no-data {
          text-align: center;
          padding: 40px;
          color: #718096;
          font-size: 18px;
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
          
          .stats-cards {
            grid-template-columns: 1fr;
          }
          
          .container {
            padding: 15px;
          }
          
          h2 {
            font-size: 1.8rem;
          }

          .location-info-grid {
            grid-template-columns: 1fr;
          }
          
          .location-info-card {
            flex-direction: column;
            text-align: center;
            padding: 15px;
          }
          
          .location-icon {
            margin-left: 0;
            margin-bottom: 10px;
          }
          
          .location-badge {
            position: relative;
            top: auto;
            left: auto;
            margin-bottom: 10px;
          }
        }

        @media print {
          .filters-section, .action-buttons {
            display: none;
          }
        }
      `}</style>
    </div>
  );
};

export default DailyCollectionReport;