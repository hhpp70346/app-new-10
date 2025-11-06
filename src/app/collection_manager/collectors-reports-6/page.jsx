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
  FaChartArea, FaCalendar, FaExchangeAlt,
  FaSitemap, FaBuilding, FaMapMarkerAlt, FaCity
} from 'react-icons/fa';
import * as XLSX from 'xlsx';

const ComparisonReports = () => {
  const [collectors, setCollectors] = useState([]);
  const [assistants, setAssistants] = useState([]);
  const [collectorsOperations, setCollectorsOperations] = useState([]);
  const [assistantsOperations, setAssistantsOperations] = useState([]);
  const [collectorsRecords, setCollectorsRecords] = useState([]);
  const [assistantsRecords, setAssistantsRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [collectorMap, setCollectorMap] = useState({});
  const [assistantMap, setAssistantMap] = useState({});
  const [filters, setFilters] = useState({
    comparisonType: 'annual', // 'annual' or 'monthly'
    year1: new Date().getFullYear(),
    year2: new Date().getFullYear() - 1,
    month1: new Date().getMonth() + 1,
    month2: new Date().getMonth() + 1,
    selectedCollector: 'all',
    selectedAssistant: 'all',
    filterType: 'both'
  });
  const [expandedSections, setExpandedSections] = useState({});
  const [availableSectors, setAvailableSectors] = useState([]);
  const [availableBranches, setAvailableBranches] = useState([]);
  const reportRef = useRef();

  const defaultStats = {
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
    daysCount: 0,
    newCount: 0,
    oldCount: 0,
    oldValue: 0
  };

  const months = [
    'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
  ];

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

  const collectorsIndicators = [
    { key: 'issued', label: 'إجمالي الصادر', type: 'money' },
    { key: 'installmentDiscount', label: 'خصم الأقساط', type: 'money' },
    { key: 'externalCollection', label: 'تحصيل خارجي', type: 'money' },
    { key: 'supply', label: 'التوريد', type: 'money' },
    { key: 'remaining', label: 'المتبقي', type: 'money' },
    { key: 'receivedCount', label: 'عدد مستلم', type: 'count' },
    { key: 'collectedCount', label: 'عدد محصل', type: 'count' },
    { key: 'collectionPercentage', label: 'نسبة التحصيل', type: 'percentage' },
    { key: 'countPercentage', label: 'نسبة العدد', type: 'percentage' },
    { key: 'cleanlinessCount', label: 'عدد النظافة', type: 'count' },
    { key: 'daysCount', label: 'عدد الأيام', type: 'count' }
  ];

  const assistantsIndicators = [
    ...collectorsIndicators,
    { key: 'newCount', label: 'عدد جديد', type: 'count' },
    { key: 'oldCount', label: 'عدد قديم', type: 'count' },
    { key: 'oldValue', label: 'قيمة قديم', type: 'money' }
  ];

  // ألوان القطاعات
  const sectorColors = {
    'قطاع مدينة نصر': '#4f46e5',
    'قطاع مصر الجديدة': '#dc2626',
    'قطاع الحلمية': '#059669',
    'قطاع شبرا': '#d97706',
    'قطاع المرج': '#7c3aed',
    'تجريبي': '#475569'
  };

  // ألوان الفروع
  const branchColors = {
    'الرحاب': '#6366f1',
    'القطاميه': '#8b5cf6',
    'التجمع الخامس': '#ec4899',
    'التجمع الاول': '#f59e0b',
    'العباسيه': '#10b981',
    'الظاهر': '#ef4444',
    'شروق م.نصر': '#3b82f6',
    'مدينه نصر': '#f97316',
    'الزهراء': '#06b6d4',
    'العبور': '#84cc16',
    'السلام': '#eab308',
    'النهضه': '#14b8a6',
    'عرابى': '#f43f5e',
    'النزهه': '#a855f7',
    'مصر الجديده': '#0ea5e9',
    'الحدائق': '#22c55e',
    'الاميريه': '#e11d48',
    'المطريه': '#7e22ce',
    'الزيتون': '#0d9488',
    'عين شمس': '#ca8a04',
    'الخصوص': '#dc2626',
    'شبرا الخيمه': '#4338ca',
    'بيجام': '#b45309',
    'منشيه الحريه': '#15803d',
    'بهتيم': '#be123c',
    'شبرا مصر': '#6d28d9',
    'روض الفرج': '#0f766e',
    'الشرابيه': '#c2410c',
    'الزاويه': '#1d4ed8',
    'القناطر': '#047857',
    'منشيه عبدالمنعم رياض': '#be185d',
    'مسطرد': '#7c2d12',
    'المرج': '#3730a3',
    'قباء': '#0d9488',
    'عزبة النخل': '#b91c1c',
    'الخانكه': '#831843',
    'ابو زعبل': '#1e40af',
    'تجريبي': '#475569',
    '1تجريبي': '#64748b'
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

  useEffect(() => {
    if (collectors.length > 0) {
      const map = {};
      collectors.forEach(c => {
        if (c.sector && c.branch) {
          map[c.id] = { sector: c.sector, branch: c.branch };
        }
      });
      setCollectorMap(map);
    }
  }, [collectors]);

  useEffect(() => {
    if (assistants.length > 0) {
      const map = {};
      assistants.forEach(a => {
        if (a.sector && a.branch) {
          map[a.id] = { sector: a.sector, branch: a.branch };
        }
      });
      setAssistantMap(map);
    }
  }, [assistants]);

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
      [name]: name.includes('year') || name.includes('month') ? parseInt(value) || '' : value
    }));
  };

  const clearFilters = () => {
    setFilters({
      comparisonType: 'annual',
      year1: new Date().getFullYear(),
      year2: new Date().getFullYear() - 1,
      month1: new Date().getMonth() + 1,
      month2: new Date().getMonth() + 1,
      selectedCollector: 'all',
      selectedAssistant: 'all',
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

  const printReport = () => {
    const printContent = reportRef.current.innerHTML;
    const originalContent = document.body.innerHTML;
    
    document.body.innerHTML = `
      <div dir="rtl">
        <h1 style="text-align: center; margin-bottom: 20px;">${filters.comparisonType === 'annual' ? 'تقرير المقارنة السنوية' : 'تقرير المقارنة الشهرية'}</h1>
        <div>${printContent}</div>
      </div>
    `;
    
    window.print();
    document.body.innerHTML = originalContent;
    window.location.reload();
  };

  const formatValue = (value, type) => {
    if (value == null || value === 0) {
      return type === 'percentage' ? '0.00%' : '0';
    }
    if (type === 'percentage') {
      return value.toFixed(2) + '%';
    }
    if (type === 'money') {
      return parseFloat(value).toFixed(2);
    }
    return Math.round(value);
  };

  const calculateAbsoluteDiff = (v1, v2, type) => {
    const diff = v1 - v2;
    return formatValue(diff, type);
  };

  const calculateRelativeChange = (v1, v2) => {
    if (v2 === 0) return '0.00%';
    const change = ((v1 - v2) / v2) * 100;
    return change.toFixed(2) + '%';
  };

  const exportToPDF = () => {
    showMessage("سيتم تنفيذ التصدير إلى PDF في النسخة القادمة", true);
  };

  const exportToExcel = () => {
    const buildSheetDataByBranch = (statsByBranch1, statsByBranch2, title1, title2, indicators) => {
      const headers = [
        'القطاع',
        'الفرع',
        'المؤشر',
        title1,
        title2,
        'التغيير المطلق',
        'نسبة التغيير'
      ];
      
      const rows = [];
      
      // تجميع البيانات حسب القطاع والفرع
      const groupedBySector = {};
      
      const allKeys = [...new Set([...Object.keys(statsByBranch1), ...Object.keys(statsByBranch2)])];
      allKeys.sort((a, b) => {
        const [s1, br1] = a.split('-');
        const [s2, br2] = b.split('-');
        if (s1 !== s2) return s1.localeCompare(s2);
        return br1.localeCompare(br2);
      });

      // تجميع حسب القطاع
      allKeys.forEach(key => {
        const [sector, branch] = key.split('-');
        if (!groupedBySector[sector]) {
          groupedBySector[sector] = [];
        }
        groupedBySector[sector].push(key);
      });

      // إضافة البيانات مع الإجماليات
      Object.keys(groupedBySector).sort().forEach(sector => {
        const sectorKeys = groupedBySector[sector];
        let sectorTotal1 = { ...defaultStats };
        let sectorTotal2 = { ...defaultStats };

        // إضافة بيانات الفروع
        sectorKeys.forEach(key => {
          const [sectorName, branch] = key.split('-');
          const stats1 = { ...defaultStats, ...statsByBranch1[key] };
          const stats2 = { ...defaultStats, ...statsByBranch2[key] };
          
          // تحديث إجمالي القطاع
          Object.keys(defaultStats).forEach(stat => {
            sectorTotal1[stat] += stats1[stat];
            sectorTotal2[stat] += stats2[stat];
          });
          
          indicators.forEach(ind => {
            const val1 = stats1[ind.key];
            const val2 = stats2[ind.key];
            const formattedVal1 = formatValue(val1, ind.type);
            const formattedVal2 = formatValue(val2, ind.type);
            const absDiff = calculateAbsoluteDiff(val1, val2, ind.type);
            const relChange = calculateRelativeChange(val1, val2);
            rows.push([sectorName, branch, ind.label, formattedVal1, formattedVal2, absDiff, relChange]);
          });
        });

        // إضافة إجمالي القطاع
        indicators.forEach(ind => {
          const val1 = sectorTotal1[ind.key];
          const val2 = sectorTotal2[ind.key];
          const formattedVal1 = formatValue(val1, ind.type);
          const formattedVal2 = formatValue(val2, ind.type);
          const absDiff = calculateAbsoluteDiff(val1, val2, ind.type);
          const relChange = calculateRelativeChange(val1, val2);
          rows.push([sector, 'إجمالي القطاع', ind.label, formattedVal1, formattedVal2, absDiff, relChange]);
        });
      });
      
      return [headers, ...rows];
    };

    const wb = XLSX.utils.book_new();
    
    if (filters.filterType !== 'assistants') {
      const collectorsStatsByBranch1 = calculateCollectorsStatsByBranch(filteredCollectorsOperations1, filteredCollectorsRecords1);
      const collectorsStatsByBranch2 = calculateCollectorsStatsByBranch(filteredCollectorsOperations2, filteredCollectorsRecords2);
      
      const title1 = filters.comparisonType === 'annual' 
        ? `المحصلين ${filters.year1}` 
        : `المحصلين ${months[filters.month1 - 1]} ${filters.year1}`;
        
      const title2 = filters.comparisonType === 'annual' 
        ? `المحصلين ${filters.year2}` 
        : `المحصلين ${months[filters.month2 - 1]} ${filters.year2}`;
      
      const wsCollectors = XLSX.utils.aoa_to_sheet(buildSheetDataByBranch(collectorsStatsByBranch1, collectorsStatsByBranch2, title1, title2, collectorsIndicators));
      XLSX.utils.book_append_sheet(wb, wsCollectors, 'المحصلين');
    }
    
    if (filters.filterType !== 'collectors') {
      const assistantsStatsByBranch1 = calculateAssistantsStatsByBranch(filteredAssistantsOperations1, filteredAssistantsRecords1);
      const assistantsStatsByBranch2 = calculateAssistantsStatsByBranch(filteredAssistantsOperations2, filteredAssistantsRecords2);
      
      const title1 = filters.comparisonType === 'annual' 
        ? `المساعدين ${filters.year1}` 
        : `المساعدين ${months[filters.month1 - 1]} ${filters.year1}`;
        
      const title2 = filters.comparisonType === 'annual' 
        ? `المساعدين ${filters.year2}` 
        : `المساعدين ${months[filters.month2 - 1]} ${filters.year2}`;
      
      const wsAssistants = XLSX.utils.aoa_to_sheet(buildSheetDataByBranch(assistantsStatsByBranch1, assistantsStatsByBranch2, title1, title2, assistantsIndicators));
      XLSX.utils.book_append_sheet(wb, wsAssistants, 'المساعدين');
    }
    
    XLSX.writeFile(wb, 'تقارير_المقارنة.xlsx');
  };

  const handleRefresh = () => {
    loadCollectorsOperations();
    loadAssistantsOperations();
    loadCollectorsRecords();
    loadAssistantsRecords();
  };

  const calculateCollectorsTotalStats = (operations, records) => {
    const totals = { ...defaultStats };
    
    operations.forEach(op => {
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
    
    records.forEach(record => {
      totals.collectedCount += parseInt(record.collected_count) || 0;
      totals.supply += parseFloat(record.supply) || 0;
    });
    
    totals.remaining = totals.discountedIssued - totals.supply;
    totals.collectionPercentage = totals.discountedIssued > 0 ? (totals.supply / totals.discountedIssued) * 100 : 0;
    totals.countPercentage = totals.receivedCount > 0 ? (totals.collectedCount / totals.receivedCount) * 100 : 0;
    
    return totals;
  };

  const calculateCollectorsStatsByBranch = useCallback((operations, records) => {
    const statsByKey = {};
    
    operations.forEach(op => {
      const collectorInfo = collectorMap[op.collector_id];
      if (!collectorInfo) return;
      const key = `${collectorInfo.sector}-${collectorInfo.branch}`;
      if (!statsByKey[key]) {
        statsByKey[key] = {
          sector: collectorInfo.sector,
          branch: collectorInfo.branch,
          ...{ ...defaultStats }
        };
      }
      const stats = statsByKey[key];
      stats.issued += parseFloat(op.issued) || 0;
      stats.installmentDiscount += parseFloat(op.installment_discount) || 0;
      stats.externalCollection += parseFloat(op.external_collection) || 0;
      stats.cleanlinessCount += parseInt(op.cleanliness_count) || 0;
      stats.daysCount += parseInt(op.days_count) || 0;
      stats.receivedCount += parseInt(op.received_count) || 0;
      const discountedIssued = (parseFloat(op.issued) || 0) - (parseFloat(op.installment_discount) || 0) - (parseFloat(op.external_collection) || 0);
      stats.discountedIssued += discountedIssued;
    });
    
    records.forEach(record => {
      const op = operations.find(o => o.id === record.operation_id);
      if (!op) return;
      const collectorInfo = collectorMap[op.collector_id];
      if (!collectorInfo) return;
      const key = `${collectorInfo.sector}-${collectorInfo.branch}`;
      if (!statsByKey[key]) {
        statsByKey[key] = {
          sector: collectorInfo.sector,
          branch: collectorInfo.branch,
          ...{ ...defaultStats }
        };
      }
      const stats = statsByKey[key];
      stats.collectedCount += parseInt(record.collected_count) || 0;
      stats.supply += parseFloat(record.supply) || 0;
    });
    
    Object.values(statsByKey).forEach(stats => {
      stats.remaining = stats.discountedIssued - stats.supply;
      stats.collectionPercentage = stats.discountedIssued > 0 ? (stats.supply / stats.discountedIssued) * 100 : 0;
      stats.countPercentage = stats.receivedCount > 0 ? (stats.collectedCount / stats.receivedCount) * 100 : 0;
    });
    
    return statsByKey;
  }, [collectorMap]);

  const calculateAssistantsTotalStats = (operations, records) => {
    const totals = { ...defaultStats };
    
    operations.forEach(op => {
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
    
    records.forEach(record => {
      totals.collectedCount += parseInt(record.collected_count) || 0;
      totals.supply += parseFloat(record.supply) || 0;
    });
    
    totals.remaining = totals.discountedIssued - totals.supply;
    totals.collectionPercentage = totals.discountedIssued > 0 ? (totals.supply / totals.discountedIssued) * 100 : 0;
    totals.countPercentage = totals.receivedCount > 0 ? (totals.collectedCount / totals.receivedCount) * 100 : 0;
    
    return totals;
  };

  const calculateAssistantsStatsByBranch = useCallback((operations, records) => {
    const statsByKey = {};
    
    operations.forEach(op => {
      const assistantInfo = assistantMap[op.assistant_id];
      if (!assistantInfo) return;
      const key = `${assistantInfo.sector}-${assistantInfo.branch}`;
      if (!statsByKey[key]) {
        statsByKey[key] = {
          sector: assistantInfo.sector,
          branch: assistantInfo.branch,
          ...{ ...defaultStats }
        };
      }
      const stats = statsByKey[key];
      stats.issued += parseFloat(op.issued) || 0;
      stats.installmentDiscount += parseFloat(op.installment_discount) || 0;
      stats.externalCollection += parseFloat(op.external_collection) || 0;
      stats.newCount += parseInt(op.new_count) || 0;
      stats.oldCount += parseInt(op.old_count) || 0;
      stats.oldValue += parseFloat(op.old_value) || 0;
      stats.cleanlinessCount += parseInt(op.cleanliness_count) || 0;
      stats.daysCount += parseInt(op.days_count) || 0;
      stats.receivedCount += parseInt(op.received_count) || 0;
      const discountedIssued = (parseFloat(op.issued) || 0) - (parseFloat(op.installment_discount) || 0) - (parseFloat(op.external_collection) || 0);
      stats.discountedIssued += discountedIssued;
    });
    
    records.forEach(record => {
      const op = operations.find(o => o.id === record.operation_id);
      if (!op) return;
      const assistantInfo = assistantMap[op.assistant_id];
      if (!assistantInfo) return;
      const key = `${assistantInfo.sector}-${assistantInfo.branch}`;
      if (!statsByKey[key]) {
        statsByKey[key] = {
          sector: assistantInfo.sector,
          branch: assistantInfo.branch,
          ...{ ...defaultStats }
        };
      }
      const stats = statsByKey[key];
      stats.collectedCount += parseInt(record.collected_count) || 0;
      stats.supply += parseFloat(record.supply) || 0;
    });
    
    Object.values(statsByKey).forEach(stats => {
      stats.remaining = stats.discountedIssued - stats.supply;
      stats.collectionPercentage = stats.discountedIssued > 0 ? (stats.supply / stats.discountedIssued) * 100 : 0;
      stats.countPercentage = stats.receivedCount > 0 ? (stats.collectedCount / stats.receivedCount) * 100 : 0;
    });
    
    return statsByKey;
  }, [assistantMap]);

  const filterByPeriod = (operations, records, year, month = null) => {
    return operations.filter(op => {
      const opDate = new Date(op.registration_date);
      const yearMatch = opDate.getFullYear() === year;
      const monthMatch = month ? opDate.getMonth() + 1 === month : true;
      return yearMatch && monthMatch;
    });
  };

  const filterRecordsByOperations = (records, operations) => {
    const operationIds = operations.map(op => op.id);
    return records.filter(record => operationIds.includes(record.operation_id));
  };

  const filteredCollectorsOperations1 = filterByPeriod(
    collectorsOperations, 
    collectorsRecords, 
    parseInt(filters.year1), 
    filters.comparisonType === 'monthly' ? parseInt(filters.month1) : null
  ).filter(op => 
    (filters.selectedCollector === 'all' || op.collector_id === filters.selectedCollector) &&
    (filters.filterType !== 'assistants')
  );

  const filteredCollectorsOperations2 = filterByPeriod(
    collectorsOperations, 
    collectorsRecords, 
    parseInt(filters.year2), 
    filters.comparisonType === 'monthly' ? parseInt(filters.month2) : null
  ).filter(op => 
    (filters.selectedCollector === 'all' || op.collector_id === filters.selectedCollector) &&
    (filters.filterType !== 'assistants')
  );

  const filteredAssistantsOperations1 = filterByPeriod(
    assistantsOperations, 
    assistantsRecords, 
    parseInt(filters.year1), 
    filters.comparisonType === 'monthly' ? parseInt(filters.month1) : null
  ).filter(op => 
    (filters.selectedAssistant === 'all' || op.assistant_id === filters.selectedAssistant) &&
    (filters.filterType !== 'collectors')
  );

  const filteredAssistantsOperations2 = filterByPeriod(
    assistantsOperations, 
    assistantsRecords, 
    parseInt(filters.year2), 
    filters.comparisonType === 'monthly' ? parseInt(filters.month2) : null
  ).filter(op => 
    (filters.selectedAssistant === 'all' || op.assistant_id === filters.selectedAssistant) &&
    (filters.filterType !== 'collectors')
  );

  const filteredCollectorsRecords1 = filterRecordsByOperations(collectorsRecords, filteredCollectorsOperations1);
  const filteredCollectorsRecords2 = filterRecordsByOperations(collectorsRecords, filteredCollectorsOperations2);
  const filteredAssistantsRecords1 = filterRecordsByOperations(assistantsRecords, filteredAssistantsOperations1);
  const filteredAssistantsRecords2 = filterRecordsByOperations(assistantsRecords, filteredAssistantsOperations2);

  const collectorsStats1 = calculateCollectorsTotalStats(filteredCollectorsOperations1, filteredCollectorsRecords1);
  const collectorsStats2 = calculateCollectorsTotalStats(filteredCollectorsOperations2, filteredCollectorsRecords2);
  const assistantsStats1 = calculateAssistantsTotalStats(filteredAssistantsOperations1, filteredAssistantsRecords1);
  const assistantsStats2 = calculateAssistantsTotalStats(filteredAssistantsOperations2, filteredAssistantsRecords2);

  const collectorsStatsByBranch1 = calculateCollectorsStatsByBranch(filteredCollectorsOperations1, filteredCollectorsRecords1);
  const collectorsStatsByBranch2 = calculateCollectorsStatsByBranch(filteredCollectorsOperations2, filteredCollectorsRecords2);
  const assistantsStatsByBranch1 = calculateAssistantsStatsByBranch(filteredAssistantsOperations1, filteredAssistantsRecords1);
  const assistantsStatsByBranch2 = calculateAssistantsStatsByBranch(filteredAssistantsOperations2, filteredAssistantsRecords2);

  const combinedStats1 = {
    issued: collectorsStats1.issued + assistantsStats1.issued,
    installmentDiscount: collectorsStats1.installmentDiscount + assistantsStats1.installmentDiscount,
    externalCollection: collectorsStats1.externalCollection + assistantsStats1.externalCollection,
    supply: collectorsStats1.supply + assistantsStats1.supply,
    remaining: collectorsStats1.remaining + assistantsStats1.remaining,
    discountedIssued: collectorsStats1.discountedIssued + assistantsStats1.discountedIssued,
    receivedCount: collectorsStats1.receivedCount + assistantsStats1.receivedCount,
    collectedCount: collectorsStats1.collectedCount + assistantsStats1.collectedCount,
    collectionPercentage: (collectorsStats1.discountedIssued + assistantsStats1.discountedIssued) > 0 
      ? ((collectorsStats1.supply + assistantsStats1.supply) / (collectorsStats1.discountedIssued + assistantsStats1.discountedIssued)) * 100 
      : 0,
    countPercentage: (collectorsStats1.receivedCount + assistantsStats1.receivedCount) > 0 
      ? ((collectorsStats1.collectedCount + assistantsStats1.collectedCount) / (collectorsStats1.receivedCount + assistantsStats1.receivedCount)) * 100 
      : 0,
    cleanlinessCount: collectorsStats1.cleanlinessCount + assistantsStats1.cleanlinessCount,
    daysCount: collectorsStats1.daysCount + assistantsStats1.daysCount,
    newCount: assistantsStats1.newCount,
    oldCount: assistantsStats1.oldCount,
    oldValue: assistantsStats1.oldValue
  };

  const combinedStats2 = {
    issued: collectorsStats2.issued + assistantsStats2.issued,
    installmentDiscount: collectorsStats2.installmentDiscount + assistantsStats2.installmentDiscount,
    externalCollection: collectorsStats2.externalCollection + assistantsStats2.externalCollection,
    supply: collectorsStats2.supply + assistantsStats2.supply,
    remaining: collectorsStats2.remaining + assistantsStats2.remaining,
    discountedIssued: collectorsStats2.discountedIssued + assistantsStats2.discountedIssued,
    receivedCount: collectorsStats2.receivedCount + assistantsStats2.receivedCount,
    collectedCount: collectorsStats2.collectedCount + assistantsStats2.collectedCount,
    collectionPercentage: (collectorsStats2.discountedIssued + assistantsStats2.discountedIssued) > 0 
      ? ((collectorsStats2.supply + assistantsStats2.supply) / (collectorsStats2.discountedIssued + assistantsStats2.discountedIssued)) * 100 
      : 0,
    countPercentage: (collectorsStats2.receivedCount + assistantsStats2.receivedCount) > 0 
      ? ((collectorsStats2.collectedCount + assistantsStats2.collectedCount) / (collectorsStats2.receivedCount + assistantsStats2.receivedCount)) * 100 
      : 0,
    cleanlinessCount: collectorsStats2.cleanlinessCount + assistantsStats2.cleanlinessCount,
    daysCount: collectorsStats2.daysCount + assistantsStats2.daysCount,
    newCount: assistantsStats2.newCount,
    oldCount: assistantsStats2.oldCount,
    oldValue: assistantsStats2.oldValue
  };

  const calculateDifferences = (stats1, stats2) => {
    return {
      issued: stats1.issued - stats2.issued,
      installmentDiscount: stats1.installmentDiscount - stats2.installmentDiscount,
      externalCollection: stats1.externalCollection - stats2.externalCollection,
      supply: stats1.supply - stats2.supply,
      remaining: stats1.remaining - stats2.remaining,
      discountedIssued: stats1.discountedIssued - stats2.discountedIssued,
      receivedCount: stats1.receivedCount - stats2.receivedCount,
      collectedCount: stats1.collectedCount - stats2.collectedCount,
      collectionPercentage: stats1.collectionPercentage - stats2.collectionPercentage,
      countPercentage: stats1.countPercentage - stats2.countPercentage,
      cleanlinessCount: stats1.cleanlinessCount - stats2.cleanlinessCount,
      daysCount: stats1.daysCount - stats2.daysCount,
      newCount: stats1.newCount - stats2.newCount,
      oldCount: stats1.oldCount - stats2.oldCount,
      oldValue: stats1.oldValue - stats2.oldValue
    };
  };

  const combinedDifferences = calculateDifferences(combinedStats1, combinedStats2);
  const collectorsDifferences = calculateDifferences(collectorsStats1, collectorsStats2);
  const assistantsDifferences = calculateDifferences(assistantsStats1, assistantsStats2);

  const currentDate = new Date().toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  // دالة لإنشاء صفوف الجدول مع تجميع القطاعات والفروع
  const renderTableBodyWithGrouping = (statsByBranch1, statsByBranch2, indicators) => {
    const allKeys = [...new Set([...Object.keys(statsByBranch1), ...Object.keys(statsByBranch2)])];
    
    // تجميع المفاتيح حسب القطاع
    const groupedBySector = {};
    allKeys.forEach(key => {
      const [sector, branch] = key.split('-');
      if (!groupedBySector[sector]) {
        groupedBySector[sector] = [];
      }
      if (!groupedBySector[sector].includes(branch)) {
        groupedBySector[sector].push(branch);
      }
    });

    const rows = [];
    const sortedSectors = Object.keys(groupedBySector).sort();

    sortedSectors.forEach(sector => {
      const sectorBranches = groupedBySector[sector].sort();
      let sectorTotal1 = { ...defaultStats };
      let sectorTotal2 = { ...defaultStats };

      // إضافة صفوف الفروع
      sectorBranches.forEach(branch => {
        const key = `${sector}-${branch}`;
        const stats1 = { ...defaultStats, ...statsByBranch1[key] };
        const stats2 = { ...defaultStats, ...statsByBranch2[key] };

        // تحديث إجمالي القطاع
        Object.keys(defaultStats).forEach(stat => {
          sectorTotal1[stat] += stats1[stat];
          sectorTotal2[stat] += stats2[stat];
        });

        indicators.forEach((ind, index) => {
          const isFirstRow = index === 0;
          rows.push(
            <tr key={`${key}-${ind.key}`} className="branch-row">
              {isFirstRow && (
                <>
                  <td 
                    rowSpan={indicators.length} 
                    className="sector-cell"
                    style={{ 
                      backgroundColor: `${sectorColors[sector] || '#6b7280'}15`,
                      borderLeft: `4px solid ${sectorColors[sector] || '#6b7280'}`,
                      fontWeight: 'bold'
                    }}
                  >
                    {sector}
                  </td>
                  <td 
                    rowSpan={indicators.length}
                    className="branch-cell"
                    style={{ 
                      backgroundColor: `${branchColors[branch] || '#9ca3af'}15`,
                      borderLeft: `4px solid ${branchColors[branch] || '#9ca3af'}`,
                      fontWeight: '600'
                    }}
                  >
                    {branch}
                  </td>
                </>
              )}
              <td className="indicator-cell">{ind.label}</td>
              <td className="value-cell">{formatValue(stats1[ind.key], ind.type)}</td>
              <td className="value-cell">-</td>
              <td className="value-cell">{formatValue(stats2[ind.key], ind.type)}</td>
              <td className="value-cell">-</td>
              <td className="diff-cell">{calculateAbsoluteDiff(stats1[ind.key], stats2[ind.key], ind.type)}</td>
              <td className="change-cell">{calculateRelativeChange(stats1[ind.key], stats2[ind.key])}</td>
            </tr>
          );
        });
        // إضافة خط فاصل بعد كل فرع
        rows.push(
          <tr key={`${key}-separator`} className="separator-row">
            <td colSpan="9" style={{ backgroundColor: `${branchColors[branch] || '#9ca3af'}33`, height: '2px', padding: '0' }}></td>
          </tr>
        );
      });

      // إضافة صفوف إجمالي القطاع
      indicators.forEach((ind, index) => {
        const isFirstRow = index === 0;
        rows.push(
          <tr key={`${sector}-total-${ind.key}`} className="sector-total-row">
            {isFirstRow && (
              <>
                <td 
                  rowSpan={indicators.length}
                  className="sector-total-cell"
                  style={{ 
                    backgroundColor: `${sectorColors[sector] || '#6b7280'}25`,
                    borderLeft: `4px solid ${sectorColors[sector] || '#6b7280'}`,
                    fontWeight: 'bold',
                    fontSize: '1.05em'
                  }}
                >
                  {sector}
                </td>
                <td 
                  rowSpan={indicators.length}
                  className="sector-total-label"
                  style={{ 
                    backgroundColor: `${sectorColors[sector] || '#6b7280'}25`,
                    fontWeight: 'bold',
                    fontStyle: 'italic'
                  }}
                >
                  إجمالي القطاع
                </td>
              </>
            )}
            <td className="indicator-cell total-indicator">{ind.label}</td>
            <td className="value-cell total-value">{formatValue(sectorTotal1[ind.key], ind.type)}</td>
            <td className="value-cell total-value">-</td>
            <td className="value-cell total-value">{formatValue(sectorTotal2[ind.key], ind.type)}</td>
            <td className="value-cell total-value">-</td>
            <td className="diff-cell total-diff">{calculateAbsoluteDiff(sectorTotal1[ind.key], sectorTotal2[ind.key], ind.type)}</td>
            <td className="change-cell total-change">{calculateRelativeChange(sectorTotal1[ind.key], sectorTotal2[ind.key])}</td>
          </tr>
        );
      });
      // إضافة خط فاصل بعد إجمالي القطاع
      rows.push(
        <tr key={`${sector}-sector-separator`} className="sector-separator-row">
          <td colSpan="9" style={{ backgroundColor: `${sectorColors[sector] || '#6b7280'}33`, height: '3px', padding: '0' }}></td>
        </tr>
      );
    });

    return rows;
  };

  if (isLoading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>جار التحميل...</p>
      </div>
    );
  }

  const period1Label = filters.comparisonType === 'annual' ? filters.year1 : `${months[filters.month1 - 1]} ${filters.year1}`;
  const period2Label = filters.comparisonType === 'annual' ? filters.year2 : `${months[filters.month2 - 1]} ${filters.year2}`;

  return (
    <div className="container">
      <h2>تقارير المقارنة</h2>
      
      <div className="filters-section">
        <div className="form-row">
          <div className="form-group">
            <div className="input-group">
              <select 
                name="comparisonType" 
                value={filters.comparisonType}
                onChange={handleFilterChange}
              >
                <option value="annual">مقارنة سنوية</option>
                <option value="monthly">مقارنة شهرية</option>
              </select>
              <label className="transparent-label">
                <FaExchangeAlt className="fa-icon" /> نوع المقارنة
              </label>
            </div>
          </div>

          <div className="form-group">
            <div className="input-group">
              <input 
                type="number"
                name="year1" 
                value={filters.year1}
                onChange={handleFilterChange}
                min="1900"
                max={new Date().getFullYear()}
                placeholder="السنة الأولى"
              />
              <label className="transparent-label">
                <FaCalendarAlt className="fa-icon" /> السنة الأولى
              </label>
            </div>
          </div>

          {filters.comparisonType === 'monthly' && (
            <div className="form-group">
              <div className="input-group">
                <input 
                  type="number"
                  name="month1" 
                  value={filters.month1}
                  onChange={handleFilterChange}
                  min="1"
                  max="12"
                  placeholder="الشهر الأول"
                />
                <label className="transparent-label">
                  <FaCalendar className="fa-icon" /> الشهر الأول
                </label>
              </div>
            </div>
          )}

          <div className="form-group">
            <div className="input-group">
              <input 
                type="number"
                name="year2" 
                value={filters.year2}
                onChange={handleFilterChange}
                min="1900"
                max={new Date().getFullYear()}
                placeholder="السنة الثانية"
              />
              <label className="transparent-label">
                <FaCalendarAlt className="fa-icon" /> السنة الثانية
              </label>
            </div>
          </div>

          {filters.comparisonType === 'monthly' && (
            <div className="form-group">
              <div className="input-group">
                <input 
                  type="number"
                  name="month2" 
                  value={filters.month2}
                  onChange={handleFilterChange}
                  min="1"
                  max="12"
                  placeholder="الشهر الثاني"
                />
                <label className="transparent-label">
                  <FaCalendar className="fa-icon" /> الشهر الثاني
                </label>
              </div>
            </div>
          )}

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
        </div>
      </div>

      <div ref={reportRef}>
        <div className="report-header">
          <h3>{filters.comparisonType === 'annual' ? 'تقرير المقارنة السنوية' : 'تقرير المقارنة الشهرية'}</h3>
          <p>التاريخ: {currentDate}</p>
          <p>
            {filters.comparisonType === 'annual' 
              ? `مقارنة بين سنة ${filters.year1} وسنة ${filters.year2}`
              : `مقارنة بين ${months[filters.month1 - 1]} ${filters.year1} و${months[filters.month2 - 1]} ${filters.year2}`
            }
          </p>
          
          {/* شبكة معلومات القطاع والفرع */}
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
          <h3>إحصائيات المقارنة</h3>
          <div className="stats-cards">
            <div className="stat-card">
              <div className="stat-icon issued">
                <FaChartLine />
              </div>
              <div className="stat-info">
                <h3>إجمالي الصادر</h3>
                <span className="stat-value">{combinedStats1.issued.toFixed(2)}</span>
                <div className={`stat-trend ${combinedDifferences.issued >= 0 ? 'positive' : 'negative'}`}>
                  {combinedDifferences.issued >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                  {combinedStats2.issued > 0 ? Math.abs((combinedDifferences.issued / combinedStats2.issued * 100)).toFixed(2) : '0.00'}%
                </div>
                <div className="stat-comparison">
                  vs {combinedStats2.issued.toFixed(2)} ({period2Label})
                </div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon discounted">
                <FaFileInvoiceDollar />
              </div>
              <div className="stat-info">
                <h3>الصادر بعد الخصم</h3>
                <span className="stat-value">{combinedStats1.discountedIssued.toFixed(2)}</span>
                <div className={`stat-trend ${combinedDifferences.discountedIssued >= 0 ? 'positive' : 'negative'}`}>
                  {combinedDifferences.discountedIssued >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                  {combinedStats2.discountedIssued > 0 ? Math.abs((combinedDifferences.discountedIssued / combinedStats2.discountedIssued * 100)).toFixed(2) : '0.00'}%
                </div>
                <div className="stat-comparison">
                  vs {combinedStats2.discountedIssued.toFixed(2)} ({period2Label})
                </div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon supply">
                <FaMoneyBill />
              </div>
              <div className="stat-info">
                <h3>إجمالي التوريد</h3>
                <span className="stat-value">{combinedStats1.supply.toFixed(2)}</span>
                <div className={`stat-trend ${combinedDifferences.supply >= 0 ? 'positive' : 'negative'}`}>
                  {combinedDifferences.supply >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                  {combinedStats2.supply > 0 ? Math.abs((combinedDifferences.supply / combinedStats2.supply * 100)).toFixed(2) : '0.00'}%
                </div>
                <div className="stat-comparison">
                  vs {combinedStats2.supply.toFixed(2)} ({period2Label})
                </div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon discount">
                <FaCoins />
              </div>
              <div className="stat-info">
                <h3>خصم الأقساط</h3>
                <span className="stat-value">{combinedStats1.installmentDiscount.toFixed(2)}</span>
                <div className={`stat-trend ${combinedDifferences.installmentDiscount >= 0 ? 'positive' : 'negative'}`}>
                  {combinedDifferences.installmentDiscount >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                  {combinedStats2.installmentDiscount > 0 ? Math.abs((combinedDifferences.installmentDiscount / combinedStats2.installmentDiscount * 100)).toFixed(2) : '0.00'}%
                </div>
                <div className="stat-comparison">
                  vs {combinedStats2.installmentDiscount.toFixed(2)} ({period2Label})
                </div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon external">
                <FaHandHoldingUsd />
              </div>
              <div className="stat-info">
                <h3>التحصيل الخارجي</h3>
                <span className="stat-value">{combinedStats1.externalCollection.toFixed(2)}</span>
                <div className={`stat-trend ${combinedDifferences.externalCollection >= 0 ? 'positive' : 'negative'}`}>
                  {combinedDifferences.externalCollection >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                  {combinedStats2.externalCollection > 0 ? Math.abs((combinedDifferences.externalCollection / combinedStats2.externalCollection * 100)).toFixed(2) : '0.00'}%
                </div>
                <div className="stat-comparison">
                  vs {combinedStats2.externalCollection.toFixed(2)} ({period2Label})
                </div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon remaining">
                <FaBalanceScale />
              </div>
              <div className="stat-info">
                <h3>المتبقي</h3>
                <span className="stat-value">{combinedStats1.remaining.toFixed(2)}</span>
                <div className={`stat-trend ${combinedDifferences.remaining >= 0 ? 'positive' : 'negative'}`}>
                  {combinedDifferences.remaining >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                  {combinedStats2.remaining > 0 ? Math.abs((combinedDifferences.remaining / combinedStats2.remaining * 100)).toFixed(2) : '0.00'}%
                </div>
                <div className="stat-comparison">
                  vs {combinedStats2.remaining.toFixed(2)} ({period2Label})
                </div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon received">
                <FaUsers />
              </div>
              <div className="stat-info">
                <h3>عدد مستلم</h3>
                <span className="stat-value">{combinedStats1.receivedCount}</span>
                <div className={`stat-trend ${combinedDifferences.receivedCount >= 0 ? 'positive' : 'negative'}`}>
                  {combinedDifferences.receivedCount >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                  {combinedStats2.receivedCount > 0 ? Math.abs((combinedDifferences.receivedCount / combinedStats2.receivedCount * 100)).toFixed(2) : '0.00'}%
                </div>
                <div className="stat-comparison">
                  vs {combinedStats2.receivedCount} ({period2Label})
                </div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon collected">
                <FaUser />
              </div>
              <div className="stat-info">
                <h3>عدد محصل</h3>
                <span className="stat-value">{combinedStats1.collectedCount}</span>
                <div className={`stat-trend ${combinedDifferences.collectedCount >= 0 ? 'positive' : 'negative'}`}>
                  {combinedDifferences.collectedCount >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                  {combinedStats2.collectedCount > 0 ? Math.abs((combinedDifferences.collectedCount / combinedStats2.collectedCount * 100)).toFixed(2) : '0.00'}%
                </div>
                <div className="stat-comparison">
                  vs {combinedStats2.collectedCount} ({period2Label})
                </div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon collection-percentage">
                <FaChartBar />
              </div>
              <div className="stat-info">
                <h3>نسبة التحصيل</h3>
                <span className="stat-value">{combinedStats1.collectionPercentage.toFixed(2)}%</span>
                <div className={`stat-trend ${combinedDifferences.collectionPercentage >= 0 ? 'positive' : 'negative'}`}>
                  {combinedDifferences.collectionPercentage >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                  {Math.abs(combinedDifferences.collectionPercentage).toFixed(2)}%
                </div>
                <div className="stat-comparison">
                  vs {combinedStats2.collectionPercentage.toFixed(2)}% ({period2Label})
                </div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon count-percentage">
                <FaPercentage />
              </div>
              <div className="stat-info">
                <h3>نسبة العدد</h3>
                <span className="stat-value">{combinedStats1.countPercentage.toFixed(2)}%</span>
                <div className={`stat-trend ${combinedDifferences.countPercentage >= 0 ? 'positive' : 'negative'}`}>
                  {combinedDifferences.countPercentage >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                  {Math.abs(combinedDifferences.countPercentage).toFixed(2)}%
                </div>
                <div className="stat-comparison">
                  vs {combinedStats2.countPercentage.toFixed(2)}% ({period2Label})
                </div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon cleanliness">
                <FaClipboardCheck />
              </div>
              <div className="stat-info">
                <h3>عدد النظافة</h3>
                <span className="stat-value">{combinedStats1.cleanlinessCount}</span>
                <div className={`stat-trend ${combinedDifferences.cleanlinessCount >= 0 ? 'positive' : 'negative'}`}>
                  {combinedDifferences.cleanlinessCount >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                  {combinedStats2.cleanlinessCount > 0 ? Math.abs((combinedDifferences.cleanlinessCount / combinedStats2.cleanlinessCount * 100)).toFixed(2) : '0.00'}%
                </div>
                <div className="stat-comparison">
                  vs {combinedStats2.cleanlinessCount} ({period2Label})
                </div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon days">
                <FaCalendarDay />
              </div>
              <div className="stat-info">
                <h3>عدد الأيام</h3>
                <span className="stat-value">{combinedStats1.daysCount}</span>
                <div className={`stat-trend ${combinedDifferences.daysCount >= 0 ? 'positive' : 'negative'}`}>
                  {combinedDifferences.daysCount >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                  {combinedStats2.daysCount > 0 ? Math.abs((combinedDifferences.daysCount / combinedStats2.daysCount * 100)).toFixed(2) : '0.00'}%
                </div>
                <div className="stat-comparison">
                  vs {combinedStats2.daysCount} ({period2Label})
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
                    <span className="stat-value">{combinedStats1.newCount}</span>
                    <div className={`stat-trend ${combinedDifferences.newCount >= 0 ? 'positive' : 'negative'}`}>
                      {combinedDifferences.newCount >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                      {combinedStats2.newCount > 0 ? Math.abs((combinedDifferences.newCount / combinedStats2.newCount * 100)).toFixed(2) : '0.00'}%
                    </div>
                    <div className="stat-comparison">
                      vs {combinedStats2.newCount} ({period2Label})
                    </div>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon old">
                    <FaUserFriends />
                  </div>
                  <div className="stat-info">
                    <h3>عدد قديم</h3>
                    <span className="stat-value">{combinedStats1.oldCount}</span>
                    <div className={`stat-trend ${combinedDifferences.oldCount >= 0 ? 'positive' : 'negative'}`}>
                      {combinedDifferences.oldCount >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                      {combinedStats2.oldCount > 0 ? Math.abs((combinedDifferences.oldCount / combinedStats2.oldCount * 100)).toFixed(2) : '0.00'}%
                    </div>
                    <div className="stat-comparison">
                      vs {combinedStats2.oldCount} ({period2Label})
                    </div>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon old-value">
                    <FaMoneyBill />
                  </div>
                  <div className="stat-info">
                    <h3>قيمة قديم</h3>
                    <span className="stat-value">{combinedStats1.oldValue.toFixed(2)}</span>
                    <div className={`stat-trend ${combinedDifferences.oldValue >= 0 ? 'positive' : 'negative'}`}>
                      {combinedDifferences.oldValue >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                      {combinedStats2.oldValue > 0 ? Math.abs((combinedDifferences.oldValue / combinedStats2.oldValue * 100)).toFixed(2) : '0.00'}%
                    </div>
                    <div className="stat-comparison">
                      vs {combinedStats2.oldValue.toFixed(2)} ({period2Label})
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {filters.filterType !== 'assistants' && (
          <div className="report-section">
            <h3>مقارنة المحصلين</h3>
            <div className="table-container">
              <div className="table-wrapper">
                <table className="grouped-table">
                  <thead>
                    <tr>
                      <th rowSpan="2">القطاع</th>
                      <th rowSpan="2">الفرع</th>
                      <th rowSpan="2">المؤشر</th>
                      <th colSpan="2">{period1Label}</th>
                      <th colSpan="2">{period2Label}</th>
                      <th colSpan="2">التغيير</th>
                    </tr>
                    <tr>
                      <th>القيمة</th>
                      <th>النسبة</th>
                      <th>القيمة</th>
                      <th>النسبة</th>
                      <th>المطلق</th>
                      <th>النسبي</th>
                    </tr>
                  </thead>
                  <tbody>
                    {renderTableBodyWithGrouping(collectorsStatsByBranch1, collectorsStatsByBranch2, collectorsIndicators)}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {filters.filterType !== 'collectors' && (
          <div className="report-section">
            <h3>مقارنة المساعدين</h3>
            <div className="table-container">
              <div className="table-wrapper">
                <table className="grouped-table">
                  <thead>
                    <tr>
                      <th rowSpan="2">القطاع</th>
                      <th rowSpan="2">الفرع</th>
                      <th rowSpan="2">المؤشر</th>
                      <th colSpan="2">{period1Label}</th>
                      <th colSpan="2">{period2Label}</th>
                      <th colSpan="2">التغيير</th>
                    </tr>
                    <tr>
                      <th>القيمة</th>
                      <th>النسبة</th>
                      <th>القيمة</th>
                      <th>النسبة</th>
                      <th>المطلق</th>
                      <th>النسبي</th>
                    </tr>
                  </thead>
                  <tbody>
                    {renderTableBodyWithGrouping(assistantsStatsByBranch1, assistantsStatsByBranch2, assistantsIndicators)}
                  </tbody>
                </table>
              </div>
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

        /* شبكة معلومات القطاع والفرع */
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

        /* تحسينات الجدول مع التجميع */
        .grouped-table {
          width: 100%;
          border-collapse: separate;
          border-spacing: 0;
          font-size: 0.95rem;
          background: transparent;
          min-width: 1600px;
          border: 2px solid #e2e8f0;
          border-radius: 10px;
          overflow: hidden;
        }

        .grouped-table th,
        .grouped-table td {
          padding: 14px;
          text-align: center;
          transition: background-color 0.3s ease;
          color: var(--primary);
          white-space: nowrap;
          border-bottom: 1px solid #e2e8f0;
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }

        .grouped-table th {
          background: var(--gradient);
          color: #fff;
          font-weight: 600;
          font-size: 1rem;
          cursor: pointer;
          position: sticky;
          top: 0;
          z-index: 10;
          border: none;
        }

        /* خلايا القطاع والفرع */
        .sector-cell, .sector-total-cell {
          font-weight: bold !important;
          font-size: 1.05em !important;
          position: relative;
        }

        .branch-cell {
          font-weight: 600 !important;
          position: relative;
        }

        .sector-total-label {
          font-weight: bold !important;
          font-style: italic !important;
          color: #1e40af !important;
        }

        /* صفوف الفروع */
        .branch-row {
          background: rgba(255, 255, 255, 0.7);
          transition: all 0.3s ease;
        }

        .branch-row:hover {
          background: rgba(237, 242, 247, 0.9);
          transform: scale(1.002);
        }

        /* صفوف إجمالي القطاع */
        .sector-total-row {
          background: rgba(248, 250, 252, 0.9);
          font-weight: 600;
          border-top: 2px solid #cbd5e0;
          border-bottom: 2px solid #cbd5e0;
        }

        .sector-total-row:hover {
          background: rgba(226, 232, 240, 0.9);
        }

        /* تحسينات الخلايا */
        .indicator-cell {
          text-align: right;
          font-weight: 500;
          color: #4a5568;
        }

        .value-cell {
          font-family: 'Courier New', monospace;
          font-weight: 600;
          color: #2d3748;
        }

        .diff-cell, .change-cell {
          font-family: 'Courier New', monospace;
          font-weight: 600;
        }

        .total-indicator {
          font-weight: 600 !important;
          color: #2b6cb0 !important;
        }

        .total-value, .total-diff, .total-change {
          font-weight: 700 !important;
          color: #1e40af !important;
          background: rgba(59, 130, 246, 0.1) !important;
        }

        /* خطوط فاصلة بين المجموعات */
        .branch-row:last-child {
          border-bottom: 1px solid #cbd5e0;
        }

        .sector-total-row:first-child {
          border-top: 2px solid #a0aec0;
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

        .stat-comparison {
          font-size: 11px;
          color: #6b7280;
          margin-top: 5px;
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

          .grouped-table {
            font-size: 0.8rem;
          }
          
          .grouped-table th,
          .grouped-table td {
            padding: 8px;
          }
        }

        @media print {
          .filters-section, .action-buttons {
            display: none;
          }
          
          .grouped-table {
            border: 1px solid #000;
          }
          
          .sector-total-row {
            background: #f0f0f0 !important;
            -webkit-print-color-adjust: exact;
          }
        }
      `}</style>
    </div>
  );
};

export default ComparisonReports;
