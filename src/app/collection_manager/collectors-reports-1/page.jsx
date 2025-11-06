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
  FaSitemap, FaBuilding, FaMapMarkerAlt, FaCity
} from 'react-icons/fa';
import * as XLSX from 'xlsx';

const MonthlyCollectionReports = () => {
  const [collectors, setCollectors] = useState([]);
  const [assistants, setAssistants] = useState([]);
  const [collectorsOperations, setCollectorsOperations] = useState([]);
  const [assistantsOperations, setAssistantsOperations] = useState([]);
  const [collectorsRecords, setCollectorsRecords] = useState([]);
  const [assistantsRecords, setAssistantsRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    selectedCollector: 'all',
    selectedAssistant: 'all',
    selectedMonth: 'all',
    searchText: '',
    filterType: 'both'
  });
  const [expandedSections, setExpandedSections] = useState({});
  const [showDetailedReports, setShowDetailedReports] = useState(false);
  const [availableSectors, setAvailableSectors] = useState([]);
  const [availableBranches, setAvailableBranches] = useState([]);
  const reportRef = useRef();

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

  const loadCollectorsOperations = useCallback(async () => {
    setIsLoading(true);
    try {
      const userParam = user ? encodeURIComponent(JSON.stringify(user)) : '';
      const response = await fetch(`/api/collector-operations?user=${userParam}`);
      if (!response.ok) {
        throw new Error('فشل في تحميل بيانات التشغيل للمحصلين');
      }
      const result = await response.json();
      setCollectorsOperations(result);
    } catch (error) {
      showMessage("حدث خطأ أثناء تحميل بيانات التشغيل للمحصلين", false);
      console.error('Error:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  const loadAssistantsOperations = useCallback(async () => {
    setIsLoading(true);
    try {
      const userParam = user ? encodeURIComponent(JSON.stringify(user)) : '';
      const response = await fetch(`/api/assistant-operations?user=${userParam}`);
      if (!response.ok) {
        throw new Error('فشل في تحميل بيانات التشغيل للمساعدين');
      }
      const result = await response.json();
      setAssistantsOperations(result);
    } catch (error) {
      showMessage("حدث خطأ أثناء تحميل بيانات التشغيل للمساعدين", false);
      console.error('Error:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  const loadCollectorsRecords = useCallback(async () => {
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
    }
  }, [user]);

  const loadAssistantsRecords = useCallback(async () => {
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
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      loadCollectors();
      loadAssistants();
      loadCollectorsOperations();
      loadAssistantsOperations();
      loadCollectorsRecords();
      loadAssistantsRecords();
    }
  }, [user, loadCollectors, loadAssistants, loadCollectorsOperations, loadAssistantsOperations, loadCollectorsRecords, loadAssistantsRecords]);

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
      startDate: '',
      endDate: '',
      selectedCollector: 'all',
      selectedAssistant: 'all',
      selectedMonth: 'all',
      searchText: '',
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
        <h1 style="text-align: center; margin-bottom: 20px;">تقرير التحصيل الشهري</h1>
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
    const buildSheetData = ({ operations, records, nameField, isAssistant = false }) => {
      const rows = operations.map(op => {
        const recs = records.filter(r => r.operation_id === op.id);
        const supply = recs.reduce((sum, r) => sum + (parseFloat(r.supply) || 0), 0);
        const collectedCount = recs.reduce((sum, r) => sum + (parseInt(r.collected_count) || 0), 0);
        const discountedIssued = (parseFloat(op.issued) || 0) -
                                 (parseFloat(op.installment_discount) || 0) -
                                 (parseFloat(op.external_collection) || 0);
        const row = {
          [nameField]: op[nameField === 'اسم المحصل' ? 'collector_name' : 'assistant_name'] || '',
          'القطاع': op.sector || 'غير محدد',
          'الفرع': op.branch || 'غير محدد',
          'شهر الإصدار': op.issue_month || '',
          'الصادر': parseFloat(op.issued) || 0,
          'خصم الأقساط': parseFloat(op.installment_discount) || 0,
          'تحصيل خارجي': parseFloat(op.external_collection) || 0,
          'التوريد': supply,
          'المتبقي': discountedIssued - supply,
          'عدد مستلم': parseInt(op.received_count) || 0,
          'عدد محصل': collectedCount,
          'نسبة التحصيل': discountedIssued > 0 ? ((supply / discountedIssued) * 100).toFixed(2) + '%' : '0.00%',
          'نسبة العدد': parseInt(op.received_count) > 0 ? ((collectedCount / parseInt(op.received_count)) * 100).toFixed(2) + '%' : '0.00%',
          'عدد النظافة': parseInt(op.cleanliness_count) || 0,
          'عدد الأيام': parseInt(op.days_count) || 0
        };
        if (isAssistant) {
          row['عدد جديد'] = parseInt(op.new_count) || 0;
          row['عدد قديم'] = parseInt(op.old_count) || 0;
          row['قيمة قديم'] = parseFloat(op.old_value) || 0;
        }
        return row;
      });
      const totals = rows.reduce((tot, row) => {
        tot['الصادر'] += Number(row['الصادر'] || 0);
        tot['خصم الأقساط'] += Number(row['خصم الأقساط'] || 0);
        tot['تحصيل خارجي'] += Number(row['تحصيل خارجي'] || 0);
        tot['التوريد'] += Number(row['التوريد'] || 0);
        tot['المتبقي'] += Number(row['المتبقي'] || 0);
        tot['عدد مستلم'] += Number(row['عدد مستلم'] || 0);
        tot['عدد محصل'] += Number(row['عدد محصل'] || 0);
        tot['عدد النظافة'] += Number(row['عدد النظافة'] || 0);
        tot['عدد الأيام'] += Number(row['عدد الأيام'] || 0);
        if (isAssistant) {
          tot['عدد جديد'] += Number(row['عدد جديد'] || 0);
          tot['عدد قديم'] += Number(row['عدد قديم'] || 0);
          tot['قيمة قديم'] += Number(row['قيمة قديم'] || 0);
        }
        return tot;
      }, {
        'القطاع': '',
        'الفرع': '',
        'الصادر': 0,
        'خصم الأقساط': 0,
        'تحصيل خارجي': 0,
        'التوريد': 0,
        'المتبقي': 0,
        'عدد مستلم': 0,
        'عدد محصل': 0,
        'عدد النظافة': 0,
        'عدد الأيام': 0,
        'عدد جديد': 0,
        'عدد قديم': 0,
        'قيمة قديم': 0
      });
      const overallDiscountedIssued = totals['الصادر'] - totals['خصم الأقساط'] - totals['تحصيل خارجي'];
      const overallSupply = totals['التوريد'];
      const overallCollectedCount = totals['عدد محصل'];
      const overallReceivedCount = totals['عدد مستلم'];
      const overallCollectionRate = overallDiscountedIssued > 0
        ? (overallSupply / overallDiscountedIssued) * 100
        : 0;
      const overallCountRate = overallReceivedCount > 0
        ? (overallCollectedCount / overallReceivedCount) * 100
        : 0;
      const totalRow = {
        [nameField]: 'الإجمالي',
        'القطاع': '',
        'الفرع': '',
        'شهر الإصدار': '',
        'الصادر': Number(totals['الصادر'].toFixed(2)),
        'خصم الأقساط': Number(totals['خصم الأقساط'].toFixed(2)),
        'تحصيل خارجي': Number(totals['تحصيل خارجي'].toFixed(2)),
        'التوريد': Number(totals['التوريد'].toFixed(2)),
        'المتبقي': Number(totals['المتبقي'].toFixed(2)),
        'عدد مستلم': totals['عدد مستلم'],
        'عدد محصل': totals['عدد محصل'],
        'نسبة التحصيل': overallCollectionRate.toFixed(2) + '%',
        'نسبة العدد': overallCountRate.toFixed(2) + '%',
        'عدد النظافة': totals['عدد النظافة'],
        'عدد الأيام': totals['عدد الأيام']
      };
      if (isAssistant) {
        totalRow['عدد جديد'] = totals['عدد جديد'];
        totalRow['عدد قديم'] = totals['عدد قديم'];
        totalRow['قيمة قديم'] = Number(totals['قيمة قديم'].toFixed(2));
      }
      return rows.concat([totalRow]);
    };
    const data = [];
    if (filters.filterType !== 'assistants') {
      data.push({
        sheet: 'المحصلين',
        data: buildSheetData({
          operations: filteredCollectorsOperations,
          records: filteredCollectorsRecords,
          nameField: 'اسم المحصل',
          isAssistant: false
        })
      });
    }
    if (filters.filterType !== 'collectors') {
      data.push({
        sheet: 'المساعدين',
        data: buildSheetData({
          operations: filteredAssistantsOperations,
          records: filteredAssistantsRecords,
          nameField: 'اسم المساعد',
          isAssistant: true
        })
      });
    }
    const wb = XLSX.utils.book_new();
    data.forEach(({ sheet, data }) => {
      const ws = XLSX.utils.json_to_sheet(data);
      XLSX.utils.book_append_sheet(wb, ws, sheet);
    });
    XLSX.writeFile(wb, 'إحصائيات_التشغيل.xlsx');
  };

  const handleRefresh = () => {
    loadCollectorsOperations();
    loadAssistantsOperations();
    loadCollectorsRecords();
    loadAssistantsRecords();
  };

  const calculateCollectorsStats = () => {
    const totals = {
      issued: 0,
      installmentDiscount: 0,
      externalCollection: 0,
      supply: 0,
      remaining: 0,
      discountedIssued: 0,
      receivedCount: 0,
      collectedCount: 0,
      collectionPercentage: 0,
      countPercentage: 0,
      cleanlinessCount: 0,
      daysCount: 0
    };
    filteredCollectorsOperations.forEach(op => {
      totals.issued += parseFloat(op.issued) || 0;
      totals.installmentDiscount += parseFloat(op.installment_discount) || 0;
      totals.externalCollection += parseFloat(op.external_collection) || 0;
      totals.cleanlinessCount += parseInt(op.cleanliness_count) || 0;
      totals.daysCount += parseInt(op.days_count) || 0;
      totals.receivedCount += parseInt(op.received_count) || 0;
      const discountedIssued = (parseFloat(op.issued) || 0) - 
                              (parseFloat(op.installment_discount) || 0) - 
                              (parseFloat(op.external_collection) || 0);
      totals.discountedIssued += discountedIssued;
    });
    filteredCollectorsRecords.forEach(record => {
      totals.collectedCount += parseInt(record.collected_count) || 0;
      totals.supply += parseFloat(record.supply) || 0;
    });
    totals.remaining = totals.discountedIssued - totals.supply;
    totals.collectionPercentage = totals.discountedIssued > 0 ? (totals.supply / totals.discountedIssued) * 100 : 0;
    totals.countPercentage = totals.receivedCount > 0 ? (totals.collectedCount / totals.receivedCount) * 100 : 0;
    return totals;
  };

  const calculateAssistantsStats = () => {
    const totals = {
      issued: 0,
      installmentDiscount: 0,
      externalCollection: 0,
      supply: 0,
      remaining: 0,
      discountedIssued: 0,
      receivedCount: 0,
      collectedCount: 0,
      collectionPercentage: 0,
      countPercentage: 0,
      newCount: 0,
      oldCount: 0,
      oldValue: 0,
      cleanlinessCount: 0,
      daysCount: 0
    };
    filteredAssistantsOperations.forEach(op => {
      totals.issued += parseFloat(op.issued) || 0;
      totals.installmentDiscount += parseFloat(op.installment_discount) || 0;
      totals.externalCollection += parseFloat(op.external_collection) || 0;
      totals.newCount += parseInt(op.new_count) || 0;
      totals.oldCount += parseInt(op.old_count) || 0;
      totals.oldValue += parseFloat(op.old_value) || 0;
      totals.cleanlinessCount += parseInt(op.cleanliness_count) || 0;
      totals.daysCount += parseInt(op.days_count) || 0;
      totals.receivedCount += parseInt(op.received_count) || 0;
      const discountedIssued = (parseFloat(op.issued) || 0) - 
                              (parseFloat(op.installment_discount) || 0) - 
                              (parseFloat(op.external_collection) || 0);
      totals.discountedIssued += discountedIssued;
    });
    filteredAssistantsRecords.forEach(record => {
      totals.collectedCount += parseInt(record.collected_count) || 0;
      totals.supply += parseFloat(record.supply) || 0;
    });
    totals.remaining = totals.discountedIssued - totals.supply;
    totals.collectionPercentage = totals.discountedIssued > 0 ? (totals.supply / totals.discountedIssued) * 100 : 0;
    totals.countPercentage = totals.receivedCount > 0 ? (totals.collectedCount / totals.receivedCount) * 100 : 0;
    return totals;
  };

  const calculateCombinedStats = () => {
    const collectorsStats = calculateCollectorsStats();
    const assistantsStats = calculateAssistantsStats();
    return {
      issued: collectorsStats.issued + assistantsStats.issued,
      installmentDiscount: collectorsStats.installmentDiscount + assistantsStats.installmentDiscount,
      externalCollection: collectorsStats.externalCollection + assistantsStats.externalCollection,
      supply: collectorsStats.supply + assistantsStats.supply,
      remaining: collectorsStats.remaining + assistantsStats.remaining,
      discountedIssued: collectorsStats.discountedIssued + assistantsStats.discountedIssued,
      receivedCount: collectorsStats.receivedCount + assistantsStats.receivedCount,
      collectedCount: collectorsStats.collectedCount + assistantsStats.collectedCount,
      collectionPercentage: (collectorsStats.discountedIssued + assistantsStats.discountedIssued) > 0 
        ? ((collectorsStats.supply + assistantsStats.supply) / (collectorsStats.discountedIssued + assistantsStats.discountedIssued)) * 100 
        : 0,
      countPercentage: (collectorsStats.receivedCount + assistantsStats.receivedCount) > 0 
        ? ((collectorsStats.collectedCount + assistantsStats.collectedCount) / (collectorsStats.receivedCount + assistantsStats.receivedCount)) * 100 
        : 0,
      cleanlinessCount: collectorsStats.cleanlinessCount + assistantsStats.cleanlinessCount,
      daysCount: collectorsStats.daysCount + assistantsStats.daysCount,
      newCount: assistantsStats.newCount,
      oldCount: assistantsStats.oldCount,
      oldValue: assistantsStats.oldValue
    };
  };

  const filteredCollectorsOperations = collectorsOperations.filter(op => {
    if (filters.filterType === 'assistants') return false;
    const collectorMatch = filters.selectedCollector === 'all' || op.collector_id == filters.selectedCollector;
    const monthMatch = filters.selectedMonth === 'all' || op.issue_month === filters.selectedMonth;
    return collectorMatch && monthMatch;
  });

  const filteredAssistantsOperations = assistantsOperations.filter(op => {
    if (filters.filterType === 'collectors') return false;
    const assistantMatch = filters.selectedAssistant === 'all' || op.assistant_id == filters.selectedAssistant;
    const monthMatch = filters.selectedMonth === 'all' || op.issue_month === filters.selectedMonth;
    return assistantMatch && monthMatch;
  });

  const filteredCollectorsRecords = collectorsRecords.filter(record => {
    const operation = collectorsOperations.find(op => op.id === record.operation_id);
    if (!operation) return false;
    if (filters.filterType === 'assistants') return false;
    const collectorMatch = filters.selectedCollector === 'all' || operation.collector_id == filters.selectedCollector;
    const monthMatch = filters.selectedMonth === 'all' || operation.issue_month === filters.selectedMonth;
    const recordDate = new Date(record.collection_date);
    const startDate = filters.startDate ? new Date(filters.startDate) : null;
    const endDate = filters.endDate ? new Date(filters.endDate) : null;
    if (endDate) endDate.setDate(endDate.getDate() + 1);
    const dateMatch = (!startDate || recordDate >= startDate) && (!endDate || recordDate < endDate);
    const searchText = filters.searchText.toLowerCase();
    const searchMatch = !searchText || 
      (operation.collector_name.toLowerCase().includes(searchText) ||
      (record.notes && record.notes.toLowerCase().includes(searchText)));
    return collectorMatch && monthMatch && dateMatch && searchMatch;
  });

  const filteredAssistantsRecords = assistantsRecords.filter(record => {
    const operation = assistantsOperations.find(op => op.id === record.operation_id);
    if (!operation) return false;
    if (filters.filterType === 'collectors') return false;
    const assistantMatch = filters.selectedAssistant === 'all' || operation.assistant_id == filters.selectedAssistant;
    const monthMatch = filters.selectedMonth === 'all' || operation.issue_month === filters.selectedMonth;
    const recordDate = new Date(record.collection_date);
    const startDate = filters.startDate ? new Date(filters.startDate) : null;
    const endDate = filters.endDate ? new Date(filters.endDate) : null;
    if (endDate) endDate.setDate(endDate.getDate() + 1);
    const dateMatch = (!startDate || recordDate >= startDate) && (!endDate || recordDate < endDate);
    const searchText = filters.searchText.toLowerCase();
    const searchMatch = !searchText || 
      (operation.assistant_name.toLowerCase().includes(searchText) ||
      (record.notes && record.notes.toLowerCase().includes(searchText)));
    return assistantMatch && monthMatch && dateMatch && searchMatch;
  });

  const allOperations = [...collectorsOperations, ...assistantsOperations];
  const uniqueMonths = [...new Set(allOperations.map(op => op.issue_month))].filter(month => month).sort();

  const uniqueCollectors = [...new Set(filteredCollectorsOperations.map(op => op.collector_id))].map(id => {
    const operation = filteredCollectorsOperations.find(op => op.collector_id === id);
    return {
      id,
      name: operation?.collector_name || 'غير معروف'
    };
  });

  const uniqueAssistants = [...new Set(filteredAssistantsOperations.map(op => op.assistant_id))].map(id => {
    const operation = filteredAssistantsOperations.find(op => op.assistant_id === id);
    return {
      id,
      name: operation?.assistant_name || 'غير معروف'
    };
  });

  const calculateOperationStats = (op, records) => {
    const installmentDiscount = parseFloat(op.installment_discount) || 0;
    const externalCollection = parseFloat(op.external_collection) || 0;
    const issued = parseFloat(op.issued) || 0;
    const receivedCount = parseInt(op.received_count) || 0;
    const daysCount = parseInt(op.days_count) || 0;

    const opRecords = records.filter(r => r.operation_id === op.id);
    const totalSupply = opRecords.reduce((sum, r) => sum + (parseFloat(r.supply) || 0), 0);
    const totalCollectedCount = opRecords.reduce((sum, r) => sum + (parseInt(r.collected_count) || 0), 0);

    const issuedAfterDiscount = issued - installmentDiscount - externalCollection;
    const remaining = issuedAfterDiscount - totalSupply;
    const collectionRate = issuedAfterDiscount > 0 ? (totalSupply / issuedAfterDiscount) * 100 : 0;
    const countRate = receivedCount > 0 ? (totalCollectedCount / receivedCount) * 100 : 0;

    return {
      issuedAfterDiscount: issuedAfterDiscount.toFixed(2),
      remaining: remaining.toFixed(2),
      totalSupply: totalSupply.toFixed(2),
      collectionRate: collectionRate.toFixed(2),
      countRate: countRate.toFixed(2),
      totalCollectedCount
    };
  };

  const currentDate = new Date().toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const collectorsStats = calculateCollectorsStats();
  const assistantsStats = calculateAssistantsStats();
  const combinedStats = calculateCombinedStats();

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
      <h2>تقرير التحصيل الشهري</h2>
      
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
                {uniqueMonths.map(month => (
                  <option key={month} value={month}>{month}</option>
                ))}
              </select>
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
                placeholder=" "
              />
              <label className="transparent-label">
                <FaSearch className="fa-icon" /> بحث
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
            {showDetailedReports ? <FaEyeSlash /> : <FaEye />} {showDetailedReports ? 'إخفاء التقارير التفصيلية' : 'عرض التقارير التفصيلية'}
          </button>
        </div>
      </div>

      <div ref={reportRef}>
        <div className="report-header">
          <h3>تقرير التحصيل الشهري</h3>
          <p>التاريخ: {currentDate}</p>
          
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

        <div className="monthly-stats">
          <h3>إحصائيات التحصيل الشهري</h3>
          <div className="stats-cards">
            <div className="stat-card">
              <div className="stat-icon issued">
                <FaChartLine />
              </div>
              <div className="stat-info">
                <h3>إجمالي الصادر</h3>
                <span className="stat-value">{combinedStats.issued.toFixed(2)}</span>
                <div className="stat-trend positive">
                  <FaArrowUp /> 8.3%
                </div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon discounted">
                <FaFileInvoiceDollar />
              </div>
              <div className="stat-info">
                <h3>الصادر بعد الخصم</h3>
                <span className="stat-value">{combinedStats.discountedIssued.toFixed(2)}</span>
                <div className="stat-trend positive">
                  <FaArrowUp /> 7.5%
                </div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon supply">
                <FaMoneyBill />
              </div>
              <div className="stat-info">
                <h3>إجمالي التوريد</h3>
                <span className="stat-value">{combinedStats.supply.toFixed(2)}</span>
                <div className="stat-trend positive">
                  <FaArrowUp /> 12.5%
                </div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon discount">
                <FaCoins />
              </div>
              <div className="stat-info">
                <h3>خصم الأقساط</h3>
                <span className="stat-value">{combinedStats.installmentDiscount.toFixed(2)}</span>
                <div className="stat-trend positive">
                  <FaArrowUp /> 5.7%
                </div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon external">
                <FaHandHoldingUsd />
              </div>
              <div className="stat-info">
                <h3>التحصيل الخارجي</h3>
                <span className="stat-value">{combinedStats.externalCollection.toFixed(2)}</span>
                <div className="stat-trend positive">
                  <FaArrowUp /> 7.2%
                </div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon remaining">
                <FaBalanceScale />
              </div>
              <div className="stat-info">
                <h3>المتبقي</h3>
                <span className="stat-value">{combinedStats.remaining.toFixed(2)}</span>
                <div className="stat-trend negative">
                  <FaArrowDown /> 2.1%
                </div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon received">
                <FaUsers />
              </div>
              <div className="stat-info">
                <h3>عدد مستلم</h3>
                <span className="stat-value">{combinedStats.receivedCount}</span>
                <div className="stat-trend positive">
                  <FaArrowUp /> 4.1%
                </div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon collected">
                <FaUser />
              </div>
              <div className="stat-info">
                <h3>عدد محصل</h3>
                <span className="stat-value">{combinedStats.collectedCount}</span>
                <div className="stat-trend positive">
                  <FaArrowUp /> 6.3%
                </div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon collection-percentage">
                <FaChartBar />
              </div>
              <div className="stat-info">
                <h3>نسبة التحصيل</h3>
                <span className="stat-value">{combinedStats.collectionPercentage.toFixed(2)}%</span>
                <div className="stat-trend negative">
                  <FaArrowDown /> 1.8%
                </div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon count-percentage">
                <FaPercentage />
              </div>
              <div className="stat-info">
                <h3>نسبة العدد</h3>
                <span className="stat-value">{combinedStats.countPercentage.toFixed(2)}%</span>
                <div className="stat-trend positive">
                  <FaArrowUp /> 3.2%
                </div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon cleanliness">
                <FaClipboardCheck />
              </div>
              <div className="stat-info">
                <h3>عدد النظافة</h3>
                <span className="stat-value">{combinedStats.cleanlinessCount}</span>
                <div className="stat-trend positive">
                  <FaArrowUp /> 2.5%
                </div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon days">
                <FaCalendarDay />
              </div>
              <div className="stat-info">
                <h3>عدد الأيام</h3>
                <span className="stat-value">{combinedStats.daysCount}</span>
                <div className="stat-trend positive">
                  <FaArrowUp /> 1.5%
                </div>
              </div>
            </div>
            {filters.filterType !== 'collectors' && (
              <>
                <div className="stat-card">
                  <div className="stat-icon new">
                    <FaUserFriends />
                  </div>
                  <div className="stat-info">
                    <h3>عدد جديد</h3>
                    <span className="stat-value">{combinedStats.newCount}</span>
                    <div className="stat-trend positive">
                      <FaArrowUp /> 5.0%
                    </div>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon old">
                    <FaUserFriends />
                  </div>
                  <div className="stat-info">
                    <h3>عدد قديم</h3>
                    <span className="stat-value">{combinedStats.oldCount}</span>
                    <div className="stat-trend positive">
                      <FaArrowUp /> 3.0%
                    </div>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon old-value">
                    <FaMoneyBill />
                  </div>
                  <div className="stat-info">
                    <h3>قيمة قديم</h3>
                    <span className="stat-value">{combinedStats.oldValue.toFixed(2)}</span>
                    <div className="stat-trend positive">
                      <FaArrowUp /> 4.5%
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {filters.filterType !== 'assistants' && (
          <div className="report-section">
            <h3>التقرير الإجمالي للمحصلين</h3>
            <div className="table-container">
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>اسم المحصل</th>
                      <th>القطاع</th>
                      <th>الفرع</th>
                      <th>أشهر الإصدار</th>
                      <th>إجمالي الصادر</th>
                      <th>خصم الأقساط</th>
                      <th>تحصيل خارجي</th>
                      <th>الصادر بعد الخصم</th>
                      <th>التوريد</th>
                      <th>المتبقي</th>
                      <th>عدد مستلم</th>
                      <th>عدد محصل</th>
                      <th>نسبة التحصيل</th>
                      <th>نسبة العدد</th>
                      <th>عدد النظافة</th>
                      <th>عدد الأيام</th>
                    </tr>
                  </thead>
                  <tbody>
                    {uniqueCollectors.map(collector => {
                      const collectorOperations = filteredCollectorsOperations.filter(op => op.collector_id === collector.id);
                      const collectorRecords = filteredCollectorsRecords.filter(r => collectorOperations.some(op => op.id === r.operation_id));
                      const issueMonths = new Set(collectorOperations.map(op => op.issue_month));
                      let totalIssued = 0;
                      let totalInstallmentDiscount = 0;
                      let totalExternalCollection = 0;
                      let totalDiscountedIssued = 0;
                      let totalSupply = 0;
                      let totalRemaining = 0;
                      let totalReceivedCount = 0;
                      let totalCollectedCount = 0;
                      let totalCleanlinessCount = 0;
                      let totalDaysCount = 0;
                      const sector = collectorOperations[0]?.sector || 'غير محدد';
                      const branch = collectorOperations[0]?.branch || 'غير محدد';

                      collectorOperations.forEach(op => {
                        totalIssued += parseFloat(op.issued) || 0;
                        totalInstallmentDiscount += parseFloat(op.installment_discount) || 0;
                        totalExternalCollection += parseFloat(op.external_collection) || 0;
                        totalReceivedCount += parseInt(op.received_count) || 0;
                        totalCleanlinessCount += parseInt(op.cleanliness_count) || 0;
                        totalDaysCount += parseInt(op.days_count) || 0;
                        const discounted = (parseFloat(op.issued) || 0) - (parseFloat(op.installment_discount) || 0) - (parseFloat(op.external_collection) || 0);
                        totalDiscountedIssued += discounted;
                      });

                      collectorRecords.forEach(r => {
                        totalSupply += parseFloat(r.supply) || 0;
                        totalCollectedCount += parseInt(r.collected_count) || 0;
                      });

                      totalRemaining = totalDiscountedIssued - totalSupply;
                      const collectionPercentage = totalDiscountedIssued > 0 ? (totalSupply / totalDiscountedIssued) * 100 : 0;
                      const countPercentage = totalReceivedCount > 0 ? (totalCollectedCount / totalReceivedCount) * 100 : 0;

                      return (
                        <tr key={collector.id}>
                          <td>{collector.name}</td>
                          <td>{sector}</td>
                          <td>{branch}</td>
                          <td>{[...issueMonths].join(', ')}</td>
                          <td>{totalIssued.toFixed(2)}</td>
                          <td>{totalInstallmentDiscount.toFixed(2)}</td>
                          <td>{totalExternalCollection.toFixed(2)}</td>
                          <td>{totalDiscountedIssued.toFixed(2)}</td>
                          <td>{totalSupply.toFixed(2)}</td>
                          <td>{totalRemaining.toFixed(2)}</td>
                          <td>{totalReceivedCount}</td>
                          <td>{totalCollectedCount}</td>
                          <td>{collectionPercentage.toFixed(2)}%</td>
                          <td>{countPercentage.toFixed(2)}%</td>
                          <td>{totalCleanlinessCount}</td>
                          <td>{totalDaysCount}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {filters.filterType !== 'collectors' && (
          <div className="report-section">
            <h3>التقرير الإجمالي للمساعدين</h3>
            <div className="table-container">
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>اسم المساعد</th>
                      <th>القطاع</th>
                      <th>الفرع</th>
                      <th>أشهر الإصدار</th>
                      <th>إجمالي الصادر</th>
                      <th>خصم الأقساط</th>
                      <th>تحصيل خارجي</th>
                      <th>الصادر بعد الخصم</th>
                      <th>التوريد</th>
                      <th>المتبقي</th>
                      <th>عدد مستلم</th>
                      <th>عدد محصل</th>
                      <th>نسبة التحصيل</th>
                      <th>نسبة العدد</th>
                      <th>عدد جديد</th>
                      <th>عدد قديم</th>
                      <th>قيمة قديم</th>
                      <th>عدد النظافة</th>
                      <th>عدد الأيام</th>
                    </tr>
                  </thead>
                  <tbody>
                    {uniqueAssistants.map(assistant => {
                      const assistantOperations = filteredAssistantsOperations.filter(op => op.assistant_id === assistant.id);
                      const assistantRecords = filteredAssistantsRecords.filter(r => assistantOperations.some(op => op.id === r.operation_id));
                      const issueMonths = new Set(assistantOperations.map(op => op.issue_month));
                      let totalIssued = 0;
                      let totalInstallmentDiscount = 0;
                      let totalExternalCollection = 0;
                      let totalDiscountedIssued = 0;
                      let totalSupply = 0;
                      let totalRemaining = 0;
                      let totalReceivedCount = 0;
                      let totalCollectedCount = 0;
                      let totalNewCount = 0;
                      let totalOldCount = 0;
                      let totalOldValue = 0;
                      let totalCleanlinessCount = 0;
                      let totalDaysCount = 0;
                      const sector = assistantOperations[0]?.sector || 'غير محدد';
                      const branch = assistantOperations[0]?.branch || 'غير محدد';

                      assistantOperations.forEach(op => {
                        totalIssued += parseFloat(op.issued) || 0;
                        totalInstallmentDiscount += parseFloat(op.installment_discount) || 0;
                        totalExternalCollection += parseFloat(op.external_collection) || 0;
                        totalReceivedCount += parseInt(op.received_count) || 0;
                        totalNewCount += parseInt(op.new_count) || 0;
                        totalOldCount += parseInt(op.old_count) || 0;
                        totalOldValue += parseFloat(op.old_value) || 0;
                        totalCleanlinessCount += parseInt(op.cleanliness_count) || 0;
                        totalDaysCount += parseInt(op.days_count) || 0;
                        const discounted = (parseFloat(op.issued) || 0) - (parseFloat(op.installment_discount) || 0) - (parseFloat(op.external_collection) || 0);
                        totalDiscountedIssued += discounted;
                      });

                      assistantRecords.forEach(r => {
                        totalSupply += parseFloat(r.supply) || 0;
                        totalCollectedCount += parseInt(r.collected_count) || 0;
                      });

                      totalRemaining = totalDiscountedIssued - totalSupply;
                      const collectionPercentage = totalDiscountedIssued > 0 ? (totalSupply / totalDiscountedIssued) * 100 : 0;
                      const countPercentage = totalReceivedCount > 0 ? (totalCollectedCount / totalReceivedCount) * 100 : 0;

                      return (
                        <tr key={assistant.id}>
                          <td>{assistant.name}</td>
                          <td>{sector}</td>
                          <td>{branch}</td>
                          <td>{[...issueMonths].join(', ')}</td>
                          <td>{totalIssued.toFixed(2)}</td>
                          <td>{totalInstallmentDiscount.toFixed(2)}</td>
                          <td>{totalExternalCollection.toFixed(2)}</td>
                          <td>{totalDiscountedIssued.toFixed(2)}</td>
                          <td>{totalSupply.toFixed(2)}</td>
                          <td>{totalRemaining.toFixed(2)}</td>
                          <td>{totalReceivedCount}</td>
                          <td>{totalCollectedCount}</td>
                          <td>{collectionPercentage.toFixed(2)}%</td>
                          <td>{countPercentage.toFixed(2)}%</td>
                          <td>{totalNewCount}</td>
                          <td>{totalOldCount}</td>
                          <td>{totalOldValue.toFixed(2)}</td>
                          <td>{totalCleanlinessCount}</td>
                          <td>{totalDaysCount}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {showDetailedReports && (
          <div className="detailed-reports">
            <h3>التقارير التفصيلية</h3>
            {filters.filterType !== 'assistants' && uniqueCollectors.map(collector => {
              const collectorOperations = filteredCollectorsOperations.filter(op => op.collector_id === collector.id);
              const collectorRecords = filteredCollectorsRecords.filter(record => {
                const operation = filteredCollectorsOperations.find(op => op.id === record.operation_id);
                return operation && operation.collector_id === collector.id;
              });

              if (collectorOperations.length === 0 && collectorRecords.length === 0) return null;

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
                      {collectorOperations.length > 0 && (
                        <>
                          <h5>العمليات المسجلة</h5>
                          <div className="table-container">
                            <div className="table-wrapper">
                              <table>
                                <thead>
                                  <tr>
                                    <th>تاريخ التسجيل</th>
                                    <th>اسم المحصل</th>
                                    <th>القطاع</th>
                                    <th>الفرع</th>
                                    <th>شهر الإصدار</th>
                                    <th>الصادر</th>
                                    <th>خصم الأقساط</th>
                                    <th>تحصيل خارجي</th>
                                    <th>الصادر بعد الخصم</th>
                                    <th>التوريد</th>
                                    <th>المتبقي</th>
                                    <th>عدد مستلم</th>
                                    <th>عدد محصل</th>
                                    <th>نسبة التحصيل</th>
                                    <th>نسبة العدد</th>
                                    <th>عدد النظافة</th>
                                    <th>عدد الأيام</th>
                                    <th>الملاحظات</th>
                                    <th>القائم بالإضافة</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {collectorOperations.map(op => {
                                    const stats = calculateOperationStats(op, collectorRecords);
                                    return (
                                      <tr key={op.id}>
                                        <td>{op.registration_date}</td>
                                        <td>{op.collector_name}</td>
                                        <td>{op.sector || 'غير محدد'}</td>
                                        <td>{op.branch || 'غير محدد'}</td>
                                        <td>{op.issue_month}</td>
                                        <td>{op.issued}</td>
                                        <td>{op.installment_discount}</td>
                                        <td>{op.external_collection}</td>
                                        <td>{stats.issuedAfterDiscount}</td>
                                        <td>{stats.totalSupply}</td>
                                        <td>{stats.remaining}</td>
                                        <td>{op.received_count}</td>
                                        <td>{stats.totalCollectedCount}</td>
                                        <td>{stats.collectionRate}%</td>
                                        <td>{stats.countRate}%</td>
                                        <td>{op.cleanliness_count}</td>
                                        <td>{op.days_count}</td>
                                        <td>{op.notes}</td>
                                        <td>{op.created_by}</td>
                                      </tr>
                                    );
                                  })}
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
                                  {collectorRecords.map(record => {
                                    const operation = collectorOperations.find(op => op.id === record.operation_id);
                                    const collectorName = operation ? operation.collector_name : 'غير معروف';
                                    const sector = operation ? operation.sector : 'غير محدد';
                                    const branch = operation ? operation.branch : 'غير محدد';
                                    return (
                                      <tr key={record.id}>
                                        <td>{record.collection_date}</td>
                                        <td>{collectorName}</td>
                                        <td>{sector}</td>
                                        <td>{branch}</td>
                                        <td>{record.collected_count}</td>
                                        <td>{record.supply}</td>
                                        <td>{record.attendance === 1 ? <FaCheckCircle /> : <FaTimesCircle />}</td>
                                        <td>{record.notes}</td>
                                        <td>{record.created_by}</td>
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

            {filters.filterType !== 'collectors' && uniqueAssistants.map(assistant => {
              const assistantOperations = filteredAssistantsOperations.filter(op => op.assistant_id === assistant.id);
              const assistantRecords = filteredAssistantsRecords.filter(record => {
                const operation = filteredAssistantsOperations.find(op => op.id === record.operation_id);
                return operation && operation.assistant_id === assistant.id;
              });

              if (assistantOperations.length === 0 && assistantRecords.length === 0) return null;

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
                      {assistantOperations.length > 0 && (
                        <>
                          <h5>العمليات المسجلة</h5>
                          <div className="table-container">
                            <div className="table-wrapper">
                              <table>
                                <thead>
                                  <tr>
                                    <th>تاريخ التسجيل</th>
                                    <th>اسم المساعد</th>
                                    <th>القطاع</th>
                                    <th>الفرع</th>
                                    <th>شهر الإصدار</th>
                                    <th>الصادر</th>
                                    <th>خصم الأقساط</th>
                                    <th>تحصيل خارجي</th>
                                    <th>الصادر بعد الخصم</th>
                                    <th>التوريد</th>
                                    <th>المتبقي</th>
                                    <th>عدد مستلم</th>
                                    <th>عدد محصل</th>
                                    <th>نسبة التحصيل</th>
                                    <th>نسبة العدد</th>
                                    <th>عدد جديد</th>
                                    <th>عدد قديم</th>
                                    <th>قيمة قديم</th>
                                    <th>عدد النظافة</th>
                                    <th>عدد الأيام</th>
                                    <th>الملاحظات</th>
                                    <th>القائم بالإضافة</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {assistantOperations.map(op => {
                                    const stats = calculateOperationStats(op, assistantRecords);
                                    return (
                                      <tr key={op.id}>
                                        <td>{op.registration_date}</td>
                                        <td>{op.assistant_name}</td>
                                        <td>{op.sector || 'غير محدد'}</td>
                                        <td>{op.branch || 'غير محدد'}</td>
                                        <td>{op.issue_month}</td>
                                        <td>{op.issued}</td>
                                        <td>{op.installment_discount}</td>
                                        <td>{op.external_collection}</td>
                                        <td>{stats.issuedAfterDiscount}</td>
                                        <td>{stats.totalSupply}</td>
                                        <td>{stats.remaining}</td>
                                        <td>{op.received_count}</td>
                                        <td>{stats.totalCollectedCount}</td>
                                        <td>{stats.collectionRate}%</td>
                                        <td>{stats.countRate}%</td>
                                        <td>{op.new_count}</td>
                                        <td>{op.old_count}</td>
                                        <td>{op.old_value}</td>
                                        <td>{op.cleanliness_count}</td>
                                        <td>{op.days_count}</td>
                                        <td>{op.notes}</td>
                                        <td>{op.created_by}</td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        </>
                      )}

                      {assistantRecords.length > 0 && (
                        <>
                          <h5>سجلات التحصيل</h5>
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
                                  {assistantRecords.map(record => {
                                    const operation = assistantOperations.find(op => op.id === record.operation_id);
                                    const assistantName = operation ? operation.assistant_name : 'غير معروف';
                                    const sector = operation ? operation.sector : 'غير محدد';
                                    const branch = operation ? operation.branch : 'غير محدد';
                                    return (
                                      <tr key={record.id}>
                                        <td>{record.collection_date}</td>
                                        <td>{assistantName}</td>
                                        <td>{sector}</td>
                                        <td>{branch}</td>
                                        <td>{record.collected_count}</td>
                                        <td>{record.supply}</td>
                                        <td>{record.attendance === 1 ? <FaCheckCircle /> : <FaTimesCircle />}</td>
                                        <td>{record.notes}</td>
                                        <td>{record.created_by}</td>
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

        .stat-icon.issued { background: linear-gradient(135deg, #3b82f6, #2563eb); }
        .stat-icon.discounted { background: linear-gradient(135deg, #84cc16, #65a30d); }
        .stat-icon.supply { background: linear-gradient(135deg, #10b981, #059669); }
        .stat-icon.discount { background: linear-gradient(135deg, #f59e0b, #d97706); }
        .stat-icon.external { background: linear-gradient(135deg, #8b5cf6, #7c3aed); }
        .stat-icon.cleanliness { background: linear-gradient(135deg, #ec4899, #db2777); }
        .stat-icon.days { background: linear-gradient(135deg, #14b8a6, #0d9488); }
        .stat-icon.received { background: linear-gradient(135deg, #f97316, #ea580c); }
        .stat-icon.collected { background: linear-gradient(135deg, #06b6d4, #0891b2); }
        .stat-icon.remaining { background: linear-gradient(135deg, #ef4444, #dc2626); }
        .stat-icon.count-percentage { background: linear-gradient(135deg, #a855f7, #9333ea); }
        .stat-icon.collection-percentage { background: linear-gradient(135deg, #f43f5e, #e11d48); }
        .stat-icon.new { background: linear-gradient(135deg, #10b981, #059669); }
        .stat-icon.old { background: linear-gradient(135deg, #f59e0b, #d97706); }
        .stat-icon.old-value { background: linear-gradient(135deg, #3b82f6, #2563eb); }

        .stat-info h3 {
          margin: 0 0 8px 0;
          font-size: 14px;
          color: #6b7280;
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
        }

        .stat-trend.positive { color: #10b981; }
        .stat-trend.negative { color: #ef4444; }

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

export default MonthlyCollectionReports;