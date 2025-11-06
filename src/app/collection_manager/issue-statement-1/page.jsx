// app/financial-issues-report/page.jsx
'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';
import { 
  FaPrint, FaFileExport, FaFilter, FaTimes, 
  FaCalendarAlt, FaSyncAlt, FaSearch,
  FaFilePdf, FaFileExcel, FaMoneyBill, FaArrowUp, FaArrowDown,
  FaChartLine, FaChartBar, FaPercentage, FaClipboardCheck,
  FaCalendarDay, FaCoins, FaReceipt, FaFileInvoiceDollar, 
  FaBalanceScale, FaHandHoldingUsd, FaCheckCircle, FaTimesCircle,
  FaExchangeAlt, FaSitemap, FaBuilding, FaMapMarkerAlt, FaCity,
  FaFileInvoice, FaCalculator, FaMoneyBillWave
} from 'react-icons/fa';
import * as XLSX from 'xlsx';

const FinancialIssuesReport = () => {
  const [issues, setIssues] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [filters, setFilters] = useState({
    comparisonType: 'annual', // 'annual' or 'monthly'
    year1: new Date().getFullYear(),
    year2: new Date().getFullYear() - 1,
    month1: new Date().getMonth() + 1,
    month2: new Date().getMonth() + 1,
    sector: 'all',
    branch: 'all'
  });
  const [availableSectors, setAvailableSectors] = useState([]);
  const [availableBranches, setAvailableBranches] = useState([]);
  const reportRef = useRef();

  const months = [
    'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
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

  const indicators = [
    { key: 'deductedInstallments', label: 'الاقساط المخصومة', type: 'money' },
    { key: 'oldArrears', label: 'المتاخرات القديمة', type: 'money' },
    { key: 'newIssued', label: 'صادر جديد', type: 'money' },
    { key: 'collectedArrears', label: 'محصل متاخرات', type: 'money' },
    { key: 'newCollected', label: 'محصل جديد', type: 'money' },
    { key: 'remainingOldArrears', label: 'المتبقي قديم', type: 'money' },
    { key: 'remainingNewIssued', label: 'المتبقي جديد', type: 'money' },
    { key: 'totalRemaining', label: 'إجمالي المتبقي', type: 'money' },
    { key: 'totalCollected', label: 'إجمالي المحصل', type: 'money' },
    { key: 'totalDisplayed', label: 'إجمالي المعروض', type: 'money' },
    { key: 'totalIssued', label: 'إجمالي الصادر', type: 'money' },
    { key: 'oldArrearsRate', label: 'نسبة المتأخرات القديمة', type: 'percentage' },
    { key: 'newIssuedRate', label: 'نسبة الصادر الجديد', type: 'percentage' },
    { key: 'totalRate', label: 'النسبة الإجمالية', type: 'percentage' },
    { key: 'totalDisplayedRate', label: 'النسبة المعروضة', type: 'percentage' }
  ];

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const userData = JSON.parse(storedUser);
      setUser(userData);
      extractSectorsAndBranches();
    }
  }, []);

  const extractSectorsAndBranches = () => {
    // في التطبيق الحقيقي، سيتم جلب هذه البيانات من API
    const branches = [
      'الرحاب', 'القطاميه', 'التجمع الخامس', 'التجمع الاول', 'العباسيه', 'الظاهر',
      'شروق م.نصر', 'مدينه نصر', 'الزهراء', 'العبور', 'السلام', 'النهضه', 'عرابى',
      'النزهه', 'مصر الجديده', 'الحدائق', 'الاميريه', 'المطريه', 'الزيتون', 'عين شمس',
      'الخصوص', 'شبرا الخيمه', 'بيجام', 'منشيه الحريه', 'بهتيم', 'شبرا مصر', 'روض الفرج',
      'الشرابيه', 'الزاويه', 'القناطر', 'منشيه عبدالمنعم رياض', 'مسطرد', 'المرج',
      'قباء', 'عزبة النخل', 'الخانكه', 'ابو زعبل', 'تجريبي', '1تجريبي'
    ];

    const sectors = [
      'قطاع مدينة نصر', 'قطاع مصر الجديدة', 'قطاع الحلمية', 
      'قطاع شبرا', 'قطاع المرج', 'تجريبي'
    ];
    
    setAvailableSectors(sectors);
    setAvailableBranches(branches);
  };

  const loadIssues = useCallback(async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      const userParam = encodeURIComponent(JSON.stringify(user));
      let url = `/api/financial-issues?user=${userParam}`;
      
      // إضافة عوامل التصفية إلى URL
      Object.keys(filters).forEach(key => {
        if (filters[key] && filters[key] !== 'all') {
          url += `&${key}=${encodeURIComponent(filters[key])}`;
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
  }, [user, filters]);

  useEffect(() => {
    if (user) {
      loadIssues();
    }
  }, [user, loadIssues]);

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
      sector: 'all',
      branch: 'all'
    });
  };

  const printReport = () => {
    const printContent = reportRef.current.innerHTML;
    const originalContent = document.body.innerHTML;
    
    document.body.innerHTML = `
      <div dir="rtl">
        <h1 style="text-align: center; margin-bottom: 20px;">${filters.comparisonType === 'annual' ? 'تقرير المقارنة السنوية للمتأخرات والصادرات' : 'تقرير المقارنة الشهرية للمتأخرات والصادرات'}</h1>
        <div>${printContent}</div>
      </div>
    `;
    
    window.print();
    document.body.innerHTML = originalContent;
    window.location.reload();
  };

  const formatValue = (value, type) => {
    if (value == null || value === 0) {
      return type === 'percentage' ? '0.00%' : '0.00';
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
    const buildSheetDataByBranch = (statsByBranch1, statsByBranch2, title1, title2) => {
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
        let sectorTotal1 = {};
        let sectorTotal2 = {};

        // إضافة بيانات الفروع
        sectorKeys.forEach(key => {
          const [sectorName, branch] = key.split('-');
          const stats1 = statsByBranch1[key] || {};
          const stats2 = statsByBranch2[key] || {};
          
          // تحديث إجمالي القطاع
          indicators.forEach(ind => {
            if (!sectorTotal1[ind.key]) sectorTotal1[ind.key] = 0;
            if (!sectorTotal2[ind.key]) sectorTotal2[ind.key] = 0;
            
            sectorTotal1[ind.key] += stats1[ind.key] || 0;
            sectorTotal2[ind.key] += stats2[ind.key] || 0;
          });
          
          indicators.forEach(ind => {
            const val1 = stats1[ind.key] || 0;
            const val2 = stats2[ind.key] || 0;
            const formattedVal1 = formatValue(val1, ind.type);
            const formattedVal2 = formatValue(val2, ind.type);
            const absDiff = calculateAbsoluteDiff(val1, val2, ind.type);
            const relChange = calculateRelativeChange(val1, val2);
            rows.push([sectorName, branch, ind.label, formattedVal1, formattedVal2, absDiff, relChange]);
          });
        });

        // إضافة إجمالي القطاع
        indicators.forEach(ind => {
          const val1 = sectorTotal1[ind.key] || 0;
          const val2 = sectorTotal2[ind.key] || 0;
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
    
    const statsByBranch1 = calculateStatsByBranch(filteredIssues1);
    const statsByBranch2 = calculateStatsByBranch(filteredIssues2);
    
    const title1 = filters.comparisonType === 'annual' 
      ? `المتأخرات والصادرات ${filters.year1}` 
      : `المتأخرات والصادرات ${months[filters.month1 - 1]} ${filters.year1}`;
      
    const title2 = filters.comparisonType === 'annual' 
      ? `المتأخرات والصادرات ${filters.year2}` 
      : `المتأخرات والصادرات ${months[filters.month2 - 1]} ${filters.year2}`;
    
    const wsData = buildSheetDataByBranch(statsByBranch1, statsByBranch2, title1, title2);
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    XLSX.utils.book_append_sheet(wb, ws, 'المتأخرات والصادرات');
    
    XLSX.writeFile(wb, 'تقرير_المتأخرات_والصادرات.xlsx');
  };

  const handleRefresh = () => {
    loadIssues();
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
      deductedInstallments,
      oldArrears,
      newIssued,
      collectedArrears,
      newCollected,
      remainingOldArrears,
      remainingNewIssued,
      totalRemaining,
      totalCollected,
      totalDisplayed,
      totalIssued,
      oldArrearsRate,
      newIssuedRate,
      totalRate,
      totalDisplayedRate
    };
  };

  // حساب الإحصائيات حسب القطاع والفرع
  const calculateStatsByBranch = (issuesList) => {
    const statsByKey = {};
    
    issuesList.forEach(issue => {
      const key = `${issue.sector}-${issue.branch}`;
      if (!statsByKey[key]) {
        statsByKey[key] = {
          sector: issue.sector,
          branch: issue.branch
        };
        
        // تهيئة جميع المؤشرات بصفر
        indicators.forEach(ind => {
          statsByKey[key][ind.key] = 0;
        });
      }
      
      const stats = calculateIssueStats(issue);
      
      // جمع القيم لكل مؤشر
      indicators.forEach(ind => {
        statsByKey[key][ind.key] += stats[ind.key] || 0;
      });
    });
    
    return statsByKey;
  };

  // حساب الإجماليات
  const calculateTotalStats = (issuesList) => {
    const totals = {};
    
    // تهيئة جميع المؤشرات بصفر
    indicators.forEach(ind => {
      totals[ind.key] = 0;
    });
    
    issuesList.forEach(issue => {
      const stats = calculateIssueStats(issue);
      
      // جمع القيم لكل مؤشر
      indicators.forEach(ind => {
        totals[ind.key] += stats[ind.key] || 0;
      });
    });
    
    return totals;
  };

  // تصفية البيانات حسب الفترة
  const filterByPeriod = (issuesList, year, month = null) => {
    return issuesList.filter(issue => {
      const issueDate = new Date(issue.registration_date);
      const yearMatch = issueDate.getFullYear() === year;
      const monthMatch = month ? issueDate.getMonth() + 1 === month : true;
      return yearMatch && monthMatch;
    }).filter(issue => 
      (filters.sector === 'all' || issue.sector === filters.sector) &&
      (filters.branch === 'all' || issue.branch === filters.branch)
    );
  };

  const filteredIssues1 = filterByPeriod(
    issues, 
    parseInt(filters.year1), 
    filters.comparisonType === 'monthly' ? parseInt(filters.month1) : null
  );

  const filteredIssues2 = filterByPeriod(
    issues, 
    parseInt(filters.year2), 
    filters.comparisonType === 'monthly' ? parseInt(filters.month2) : null
  );

  const totalStats1 = calculateTotalStats(filteredIssues1);
  const totalStats2 = calculateTotalStats(filteredIssues2);

  const statsByBranch1 = calculateStatsByBranch(filteredIssues1);
  const statsByBranch2 = calculateStatsByBranch(filteredIssues2);

  // حساب الإحصائيات للبطاقات
  const calculateStatCards = (stats) => {
    const totalDeducted = stats.deductedInstallments || 0;
    const totalNewIssued = stats.newIssued || 0;
    const totalCollected = stats.totalCollected || 0;
    const totalRemaining = stats.totalRemaining || 0;

    // الصادر بعد خصم الأقساط من الدورة
    const issuedAfterDeduction = Math.max(0, totalNewIssued - totalDeducted);
    
    // إجمالي المحصل
    const totalCollectedAmount = totalCollected;
    
    // إجمالي المتبقي من الدورة
    const totalRemainingFromCycle = Math.max(0, issuedAfterDeduction - totalCollectedAmount);
    
    // النسبة الكلية من الدورة
    const totalCycleRate = issuedAfterDeduction > 0 
      ? ((totalCollectedAmount / issuedAfterDeduction) * 100)
      : 0;

    return {
      issuedAfterDeduction,
      totalCollectedAmount,
      totalRemainingFromCycle,
      totalCycleRate
    };
  };

  const statCards1 = calculateStatCards(totalStats1);
  const statCards2 = calculateStatCards(totalStats2);

  // حساب الاختلافات
  const calculateDifferences = (stats1, stats2) => {
    const differences = {};
    indicators.forEach(ind => {
      differences[ind.key] = (stats1[ind.key] || 0) - (stats2[ind.key] || 0);
    });
    return differences;
  };

  const totalDifferences = calculateDifferences(totalStats1, totalStats2);
  const statCardsDifferences = {
    issuedAfterDeduction: statCards1.issuedAfterDeduction - statCards2.issuedAfterDeduction,
    totalCollectedAmount: statCards1.totalCollectedAmount - statCards2.totalCollectedAmount,
    totalRemainingFromCycle: statCards1.totalRemainingFromCycle - statCards2.totalRemainingFromCycle,
    totalCycleRate: statCards1.totalCycleRate - statCards2.totalCycleRate
  };

  const currentDate = new Date().toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  // دالة لإنشاء صفوف الجدول مع تجميع القطاعات والفروع
  const renderTableBodyWithGrouping = (statsByBranch1, statsByBranch2) => {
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
      let sectorTotal1 = {};
      let sectorTotal2 = {};

      // إضافة صفوف الفروع
      sectorBranches.forEach(branch => {
        const key = `${sector}-${branch}`;
        const stats1 = statsByBranch1[key] || {};
        const stats2 = statsByBranch2[key] || {};

        // تحديث إجمالي القطاع
        indicators.forEach(ind => {
          if (!sectorTotal1[ind.key]) sectorTotal1[ind.key] = 0;
          if (!sectorTotal2[ind.key]) sectorTotal2[ind.key] = 0;
          
          sectorTotal1[ind.key] += stats1[ind.key] || 0;
          sectorTotal2[ind.key] += stats2[ind.key] || 0;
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
              <td className="diff-cell">{calculateAbsoluteDiff(stats1[ind.key] || 0, stats2[ind.key] || 0, ind.type)}</td>
              <td className="change-cell">{calculateRelativeChange(stats1[ind.key] || 0, stats2[ind.key] || 0)}</td>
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
      <h2>
        <FaFileInvoice className="fa-icon" />
        تقرير المتأخرات والصادرات المالية
      </h2>
      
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
                  <FaCalendarAlt className="fa-icon" /> الشهر الأول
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
                  <FaCalendarAlt className="fa-icon" /> الشهر الثاني
                </label>
              </div>
            </div>
          )}

          <div className="form-group">
            <div className="input-group">
              <select 
                name="sector" 
                value={filters.sector}
                onChange={handleFilterChange}
              >
                <option value="all">جميع القطاعات</option>
                {availableSectors.map(sector => (
                  <option key={sector} value={sector}>
                    {sector}
                  </option>
                ))}
              </select>
              <label className="transparent-label">
                <FaSitemap className="fa-icon" /> القطاع
              </label>
            </div>
          </div>

          <div className="form-group">
            <div className="input-group">
              <select 
                name="branch" 
                value={filters.branch}
                onChange={handleFilterChange}
              >
                <option value="all">جميع الفروع</option>
                {availableBranches.map(branch => (
                  <option key={branch} value={branch}>
                    {branch}
                  </option>
                ))}
              </select>
              <label className="transparent-label">
                <FaBuilding className="fa-icon" /> الفرع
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
        </div>
      </div>

      <div ref={reportRef}>
        <div className="report-header">
          <h3>{filters.comparisonType === 'annual' ? 'تقرير المقارنة السنوية للمتأخرات والصادرات' : 'تقرير المقارنة الشهرية للمتأخرات والصادرات'}</h3>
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
                <FaCalculator />
              </div>
              <div className="stat-info">
                <h3>الصادر بعد خصم الأقساط</h3>
                <span className="stat-value">{statCards1.issuedAfterDeduction.toFixed(2)}</span>
                <div className={`stat-trend ${statCardsDifferences.issuedAfterDeduction >= 0 ? 'positive' : 'negative'}`}>
                  {statCardsDifferences.issuedAfterDeduction >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                  {statCards2.issuedAfterDeduction > 0 ? Math.abs((statCardsDifferences.issuedAfterDeduction / statCards2.issuedAfterDeduction * 100)).toFixed(2) : '0.00'}%
                </div>
                <div className="stat-comparison">
                  vs {statCards2.issuedAfterDeduction.toFixed(2)} ({period2Label})
                </div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon supply">
                <FaMoneyBillWave />
              </div>
              <div className="stat-info">
                <h3>إجمالي المحصل</h3>
                <span className="stat-value">{statCards1.totalCollectedAmount.toFixed(2)}</span>
                <div className={`stat-trend ${statCardsDifferences.totalCollectedAmount >= 0 ? 'positive' : 'negative'}`}>
                  {statCardsDifferences.totalCollectedAmount >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                  {statCards2.totalCollectedAmount > 0 ? Math.abs((statCardsDifferences.totalCollectedAmount / statCards2.totalCollectedAmount * 100)).toFixed(2) : '0.00'}%
                </div>
                <div className="stat-comparison">
                  vs {statCards2.totalCollectedAmount.toFixed(2)} ({period2Label})
                </div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon remaining">
                <FaChartBar />
              </div>
              <div className="stat-info">
                <h3>المتبقي من الدورة</h3>
                <span className="stat-value">{statCards1.totalRemainingFromCycle.toFixed(2)}</span>
                <div className={`stat-trend ${statCardsDifferences.totalRemainingFromCycle >= 0 ? 'positive' : 'negative'}`}>
                  {statCardsDifferences.totalRemainingFromCycle >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                  {statCards2.totalRemainingFromCycle > 0 ? Math.abs((statCardsDifferences.totalRemainingFromCycle / statCards2.totalRemainingFromCycle * 100)).toFixed(2) : '0.00'}%
                </div>
                <div className="stat-comparison">
                  vs {statCards2.totalRemainingFromCycle.toFixed(2)} ({period2Label})
                </div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon collection-percentage">
                <FaPercentage />
              </div>
              <div className="stat-info">
                <h3>النسبة الكلية من الدورة</h3>
                <span className="stat-value">{statCards1.totalCycleRate.toFixed(2)}%</span>
                <div className={`stat-trend ${statCardsDifferences.totalCycleRate >= 0 ? 'positive' : 'negative'}`}>
                  {statCardsDifferences.totalCycleRate >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                  {Math.abs(statCardsDifferences.totalCycleRate).toFixed(2)}%
                </div>
                <div className="stat-comparison">
                  vs {statCards2.totalCycleRate.toFixed(2)}% ({period2Label})
                </div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon old">
                <FaBalanceScale />
              </div>
              <div className="stat-info">
                <h3>المتأخرات القديمة</h3>
                <span className="stat-value">{totalStats1.oldArrears?.toFixed(2) || '0.00'}</span>
                <div className={`stat-trend ${totalDifferences.oldArrears >= 0 ? 'positive' : 'negative'}`}>
                  {totalDifferences.oldArrears >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                  {totalStats2.oldArrears > 0 ? Math.abs((totalDifferences.oldArrears / totalStats2.oldArrears * 100)).toFixed(2) : '0.00'}%
                </div>
                <div className="stat-comparison">
                  vs {totalStats2.oldArrears?.toFixed(2) || '0.00'} ({period2Label})
                </div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon new">
                <FaFileInvoiceDollar />
              </div>
              <div className="stat-info">
                <h3>الصادر الجديد</h3>
                <span className="stat-value">{totalStats1.newIssued?.toFixed(2) || '0.00'}</span>
                <div className={`stat-trend ${totalDifferences.newIssued >= 0 ? 'positive' : 'negative'}`}>
                  {totalDifferences.newIssued >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                  {totalStats2.newIssued > 0 ? Math.abs((totalDifferences.newIssued / totalStats2.newIssued * 100)).toFixed(2) : '0.00'}%
                </div>
                <div className="stat-comparison">
                  vs {totalStats2.newIssued?.toFixed(2) || '0.00'} ({period2Label})
                </div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon discount">
                <FaCoins />
              </div>
              <div className="stat-info">
                <h3>الأقساط المخصومة</h3>
                <span className="stat-value">{totalStats1.deductedInstallments?.toFixed(2) || '0.00'}</span>
                <div className={`stat-trend ${totalDifferences.deductedInstallments >= 0 ? 'positive' : 'negative'}`}>
                  {totalDifferences.deductedInstallments >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                  {totalStats2.deductedInstallments > 0 ? Math.abs((totalDifferences.deductedInstallments / totalStats2.deductedInstallments * 100)).toFixed(2) : '0.00'}%
                </div>
                <div className="stat-comparison">
                  vs {totalStats2.deductedInstallments?.toFixed(2) || '0.00'} ({period2Label})
                </div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon external">
                <FaHandHoldingUsd />
              </div>
              <div className="stat-info">
                <h3>إجمالي المحصل</h3>
                <span className="stat-value">{totalStats1.totalCollected?.toFixed(2) || '0.00'}</span>
                <div className={`stat-trend ${totalDifferences.totalCollected >= 0 ? 'positive' : 'negative'}`}>
                  {totalDifferences.totalCollected >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                  {totalStats2.totalCollected > 0 ? Math.abs((totalDifferences.totalCollected / totalStats2.totalCollected * 100)).toFixed(2) : '0.00'}%
                </div>
                <div className="stat-comparison">
                  vs {totalStats2.totalCollected?.toFixed(2) || '0.00'} ({period2Label})
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="report-section">
          <h3>مقارنة المتأخرات والصادرات المالية</h3>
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
                  {renderTableBodyWithGrouping(statsByBranch1, statsByBranch2)}
                </tbody>
              </table>
            </div>
          </div>
        </div>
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
        .stat-icon.supply { background: linear-gradient(135deg, #10b981, #059669); }
        .stat-icon.remaining { background: linear-gradient(135deg, #ef4444, #dc2626); }
        .stat-icon.collection-percentage { background: linear-gradient(135deg, #f43f5e, #e11d48); }
        .stat-icon.old { background: linear-gradient(135deg, #f59e0b, #d97706); }
        .stat-icon.new { background: linear-gradient(135deg, #8b5cf6, #7c3aed); }
        .stat-icon.discount { background: linear-gradient(135deg, #84cc16, #65a30d); }
        .stat-icon.external { background: linear-gradient(135deg, #06b6d4, #0891b2); }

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

export default FinancialIssuesReport;