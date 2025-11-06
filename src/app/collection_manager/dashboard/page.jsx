'use client';
import { useState, useEffect } from 'react';
import { 
  FaUser, FaCalendarAlt, FaMoneyBill, FaChartLine, 
  FaChartBar, FaChartPie, FaArrowUp, FaArrowDown,
  FaSyncAlt, FaFilter, FaDownload, FaPrint, FaFileExcel,
  FaCoins, FaReceipt, FaUsers, FaClipboardCheck, FaCalendarDay,
  FaPercentage, FaFileInvoiceDollar, FaBalanceScale, FaHandHoldingUsd,
  FaUserFriends, FaUserTie, FaDatabase, FaEye, FaEyeSlash,
  FaBuilding, FaSitemap
} from 'react-icons/fa';
import { Bar, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import * as XLSX from 'xlsx';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const OperationsDashboard = () => {
  const [collectorsOperations, setCollectorsOperations] = useState([]);
  const [assistantsOperations, setAssistantsOperations] = useState([]);
  const [collectorsRecords, setCollectorsRecords] = useState([]);
  const [assistantsRecords, setAssistantsRecords] = useState([]);
  const [collectors, setCollectors] = useState([]);
  const [assistants, setAssistants] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCollector, setSelectedCollector] = useState('all');
  const [selectedAssistant, setSelectedAssistant] = useState('all');
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [filterType, setFilterType] = useState('both'); // 'both', 'collectors', 'assistants'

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

  // Load user data from localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  // Fetch data from API
  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      setIsLoading(true);
      try {
        const userParam = encodeURIComponent(JSON.stringify(user));
        const [collectorsOpsRes, assistantsOpsRes, collectorsRecsRes, assistantsRecsRes, collectorsRes, assistantsRes] = await Promise.all([
          fetch(`/api/collector-operations?user=${userParam}`),
          fetch(`/api/assistant-operations?user=${userParam}`),
          fetch(`/api/collection-records?user=${userParam}`),
          fetch(`/api/assistant-collection-records?user=${userParam}`),
          fetch(`/api/collectors?user=${userParam}`),
          fetch(`/api/assistants?user=${userParam}`)
        ]);
        if (!collectorsOpsRes.ok || !assistantsOpsRes.ok || !collectorsRecsRes.ok || !assistantsRecsRes.ok || !collectorsRes.ok || !assistantsRes.ok) {
          throw new Error('فشل في جلب البيانات');
        }
        const [collectorsOpsData, assistantsOpsData, collectorsRecsData, assistantsRecsData, collectorsData, assistantsData] = await Promise.all([
          collectorsOpsRes.json(),
          assistantsOpsRes.json(),
          collectorsRecsRes.json(),
          assistantsRecsRes.json(),
          collectorsRes.json(),
          assistantsRes.json()
        ]);
        setCollectorsOperations(collectorsOpsData);
        setAssistantsOperations(assistantsOpsData);
        setCollectorsRecords(collectorsRecsData);
        setAssistantsRecords(assistantsRecsData);
        setCollectors(collectorsData);
        setAssistants(assistantsData);
      } catch (error) {
        console.error('خطأ في جلب البيانات:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [user]);

  // Filter data based on selections and filterType
  const filteredCollectorsOperations = collectorsOperations.filter(op => {
    if (filterType === 'assistants') return false;
    const collectorMatch = selectedCollector === 'all' || op.collector_id == selectedCollector;
    const monthMatch = selectedMonth === 'all' || op.issue_month === selectedMonth;
    return collectorMatch && monthMatch;
  });

  const filteredAssistantsOperations = assistantsOperations.filter(op => {
    if (filterType === 'collectors') return false;
    const assistantMatch = selectedAssistant === 'all' || op.assistant_id == selectedAssistant;
    const monthMatch = selectedMonth === 'all' || op.issue_month === selectedMonth;
    return assistantMatch && monthMatch;
  });

  const filteredCollectorsRecords = collectorsRecords.filter(record => {
    if (filterType === 'assistants') return false;
    const operation = collectorsOperations.find(op => op.id === record.operation_id);
    if (!operation) return false;
    const collectorMatch = selectedCollector === 'all' || operation.collector_id == selectedCollector;
    const monthMatch = selectedMonth === 'all' || operation.issue_month === selectedMonth;
    return collectorMatch && monthMatch;
  });

  const filteredAssistantsRecords = assistantsRecords.filter(record => {
    if (filterType === 'collectors') return false;
    const operation = assistantsOperations.find(op => op.id === record.operation_id);
    if (!operation) return false;
    const assistantMatch = selectedAssistant === 'all' || operation.assistant_id == selectedAssistant;
    const monthMatch = selectedMonth === 'all' || operation.issue_month === selectedMonth;
    return assistantMatch && monthMatch;
  });

  // Get unique months
  const allOperations = [...collectorsOperations, ...assistantsOperations];
  const uniqueMonths = [...new Set(allOperations.map(op => op.issue_month))].filter(month => month);

  // Calculate collectors statistics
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

  // Calculate assistants statistics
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

  // Calculate combined statistics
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

  const collectorsStats = calculateCollectorsStats();
  const assistantsStats = calculateAssistantsStats();
  const combinedStats = calculateCombinedStats();

  // Prepare chart data based on filterType
  const barChartData = {
    labels: filterType === 'both' ? ['محصلين', 'مساعدين', 'الإجمالي'] : 
            filterType === 'collectors' ? ['محصلين'] : ['مساعدين'],
    datasets: [
      {
        label: 'إجمالي الصادر',
        data: filterType === 'both' ? [
          collectorsStats.issued,
          assistantsStats.issued,
          combinedStats.issued
        ] : filterType === 'collectors' ? [collectorsStats.issued] : [assistantsStats.issued],
        backgroundColor: 'rgba(54, 162, 235, 0.7)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 1,
      },
      {
        label: 'إجمالي التوريد',
        data: filterType === 'both' ? [
          collectorsStats.supply,
          assistantsStats.supply,
          combinedStats.supply
        ] : filterType === 'collectors' ? [collectorsStats.supply] : [assistantsStats.supply],
        backgroundColor: 'rgba(75, 192, 192, 0.7)',
        borderColor: 'rgba(75, 192, 192, 1)',
        borderWidth: 1,
      },
    ],
  };

  const pieChartData = {
    labels: ['خصم الأقساط', 'التحصيل الخارجي', 'التوريد', 'المتبقي'],
    datasets: [{
      data: [
        combinedStats.installmentDiscount,
        combinedStats.externalCollection,
        combinedStats.supply,
        Math.max(combinedStats.remaining, 0)
      ],
      backgroundColor: [
        'rgba(255, 206, 86, 0.7)',
        'rgba(75, 192, 192, 0.7)',
        'rgba(54, 162, 235, 0.7)',
        'rgba(255, 99, 132, 0.7)'
      ],
      borderColor: [
        'rgba(255, 206, 86, 1)',
        'rgba(75, 192, 192, 1)',
        'rgba(54, 162, 235, 1)',
        'rgba(255, 99, 132, 1)'
      ],
      borderWidth: 1,
    }],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
        rtl: true,
      },
      title: {
        display: true,
        text: 'إحصائيات تشغيل المحصلين والمساعدين',
        font: { size: 16 }
      },
    },
    scales: {
      y: { beginAtZero: true },
    },
  };

  // Refresh data
  const handleRefresh = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const userParam = encodeURIComponent(JSON.stringify(user));
      const [collectorsOpsRes, assistantsOpsRes, collectorsRecsRes, assistantsRecsRes, collectorsRes, assistantsRes] = await Promise.all([
        fetch(`/api/collector-operations?user=${userParam}`),
        fetch(`/api/assistant-operations?user=${userParam}`),
        fetch(`/api/collection-records?user=${userParam}`),
        fetch(`/api/assistant-collection-records?user=${userParam}`),
        fetch(`/api/collectors?user=${userParam}`),
        fetch(`/api/assistants?user=${userParam}`)
      ]);
      if (!collectorsOpsRes.ok || !assistantsOpsRes.ok || !collectorsRecsRes.ok || !assistantsRecsRes.ok || !collectorsRes.ok || !assistantsRes.ok) {
        throw new Error('فشل في جلب البيانات');
      }
      const [collectorsOpsData, assistantsOpsData, collectorsRecsData, assistantsRecsData, collectorsData, assistantsData] = await Promise.all([
        collectorsOpsRes.json(),
        assistantsOpsRes.json(),
        collectorsRecsRes.json(),
        assistantsRecsRes.json(),
        collectorsRes.json(),
        assistantsRes.json()
      ]);
      setCollectorsOperations(collectorsOpsData);
      setAssistantsOperations(assistantsOpsData);
      setCollectorsRecords(collectorsRecsData);
      setAssistantsRecords(assistantsRecsData);
      setCollectors(collectorsData);
      setAssistants(assistantsData);
    } catch (error) {
      console.error('خطأ في تحديث البيانات:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Export to Excel مع إضافة سطر إجمالي في كل شيت
  const exportToExcel = () => {
    // دالة مساعدة لبناء بيانات الشيت مع صف الإجمالي
    const buildSheetData = ({ operations, records, nameField, sheetLabel }) => {
      const rows = operations.map(op => {
        const recs = records.filter(r => r.operation_id === op.id);
        const supply = recs.reduce((sum, r) => sum + (parseFloat(r.supply) || 0), 0);
        const collectedCount = recs.reduce((sum, r) => sum + (parseInt(r.collected_count) || 0), 0);
        const discountedIssued = (parseFloat(op.issued) || 0) -
                                 (parseFloat(op.installment_discount) || 0) -
                                 (parseFloat(op.external_collection) || 0);
        return {
          [nameField]: op[nameField === 'اسم المحصل' ? 'collector_name' : 'assistant_name'] || '',
          'شهر الإصدار': op.issue_month || '',
          'الصادر': parseFloat(op.issued) || 0,
          'خصم الأقساط': parseFloat(op.installment_discount) || 0,
          'تحصيل خارجي': parseFloat(op.external_collection) || 0,
          'التوريد': supply,
          'المتبقي': discountedIssued - supply,
          'عدد مستلم': parseInt(op.received_count) || 0,
          'عدد محصل': collectedCount,
          // النسب نحفظها كمئة (%) بشكل نصي مصفّى إلى خانتين عشريتين
          'نسبة التحصيل': discountedIssued > 0 ? ((supply / discountedIssued) * 100).toFixed(2) + '%' : '0.00%',
          'نسبة العدد': parseInt(op.received_count) > 0 ? ((collectedCount / parseInt(op.received_count)) * 100).toFixed(2) + '%' : '0.00%',
          'عدد النظافة': parseInt(op.cleanliness_count) || 0,
          'عدد الأيام': parseInt(op.days_count) || 0,
          // الحقول الخاصة بالمساعدين ستكون موجودة أو تظل 0 إن لم تكن موجودة
          'عدد جديد': parseInt(op.new_count) || 0,
          'عدد قديم': parseInt(op.old_count) || 0,
          'قيمة قديم': parseFloat(op.old_value) || 0
        };
      });
      // حساب الإجماليات عبر كل الصفوف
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
        tot['عدد جديد'] += Number(row['عدد جديد'] || 0);
        tot['عدد قديم'] += Number(row['عدد قديم'] || 0);
        tot['قيمة قديم'] += Number(row['قيمة قديم'] || 0);
        return tot;
      }, {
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
      // حساب النسب الإجمالية من المجاميع (نسبة التحصيل و نسبة العدد)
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
      // صف الإجمالي النهائي (سيظهر بعد كل السجلات)
      const totalRow = {
        [nameField]: 'الإجمالي',
        'شهر الإصدار': '',
        'الصادر': Number(totals['الصادر'].toFixed(2)),
        'خصم الأقساط': Number(totals['خصم الأقساط'].toFixed(2)),
        'تحصيل خارجي': Number(totals['تحصيل خارجي'].toFixed(2)),
        'التوريد': Number(totals['التوريد'].toFixed(2)),
        'المتبقي': Number(totals['المتبقي'].toFixed(2)),
        'عدد مستلم': parseInt(totals['عدد مستلم'], 10),
        'عدد محصل': parseInt(totals['عدد محصل'], 10),
        'نسبة التحصيل': overallCollectionRate.toFixed(2) + '%',
        'نسبة العدد': overallCountRate.toFixed(2) + '%',
        'عدد النظافة': parseInt(totals['عدد النظافة'], 10),
        'عدد الأيام': parseInt(totals['عدد الأيام'], 10),
        'عدد جديد': parseInt(totals['عدد جديد'], 10),
        'عدد قديم': parseInt(totals['عدد قديم'], 10),
        'قيمة قديم': Number(totals['قيمة قديم'].toFixed(2))
      };
      // إرجاع المصفوفة مع إضافة صف الإجمالي في النهاية
      return rows.concat([totalRow]);
    };
    // بيانات كل شيت (مهم: تأكد أن المتغيرات filteredCollectorsOperations, filteredCollectorsRecords, filteredAssistantsOperations, filteredAssistantsRecords معرفة في النطاق)
    const data = [
      {
        sheet: 'المحصلين',
        data: buildSheetData({
          operations: filteredCollectorsOperations,
          records: filteredCollectorsRecords,
          nameField: 'اسم المحصل',
          sheetLabel: 'المحصلين'
        })
      },
      {
        sheet: 'المساعدين',
        data: buildSheetData({
          operations: filteredAssistantsOperations,
          records: filteredAssistantsRecords,
          nameField: 'اسم المساعد',
          sheetLabel: 'المساعدين'
        })
      }
    ];
    // إنشاء ملف Excel
    const wb = XLSX.utils.book_new();
    data.forEach(({ sheet, data }) => {
      const ws = XLSX.utils.json_to_sheet(data);
      // تحسين: نجعل الصف الأخير (الإجمالي) غامق أو له تنسيق — ولكن تنسيق الخلايا المتقدم يتطلب مكتبة أو تعليمات إضافية، هنا نكتفي بإضافة الصف.
      XLSX.utils.book_append_sheet(wb, ws, sheet);
    });
    XLSX.writeFile(wb, 'إحصائيات_التشغيل.xlsx');
  };

  // Handle print
  const handlePrint = () => {
    window.print();
  };

  if (isLoading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>جار التحميل...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1><FaChartLine /> لوحة تحكم التشغيل</h1>
        <div className="header-controls">
          <div className="filter-group">
            <select
              className="filter-select"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="both">عرض المحصلين والمساعدين</option>
              <option value="collectors">عرض المحصلين فقط</option>
              <option value="assistants">عرض المساعدين فقط</option>
            </select>
            
            {filterType !== 'assistants' && (
              <select
                className="filter-select"
                value={selectedCollector}
                onChange={(e) => setSelectedCollector(e.target.value)}
              >
                <option value="all">جميع المحصلين</option>
                {collectors.map(collector => (
                  <option key={collector.id} value={collector.id}>
                    {collector.fullName}
                  </option>
                ))}
              </select>
            )}
            
            {filterType !== 'collectors' && (
              <select
                className="filter-select"
                value={selectedAssistant}
                onChange={(e) => setSelectedAssistant(e.target.value)}
              >
                <option value="all">جميع المساعدين</option>
                {assistants.map(assistant => (
                  <option key={assistant.id} value={assistant.id}>
                    {assistant.fullName}
                  </option>
                ))}
              </select>
            )}
            
            <select
              className="filter-select"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
            >
              <option value="all">جميع الأشهر</option>
              {uniqueMonths.map(month => (
                <option key={month} value={month}>{month}</option>
              ))}
            </select>
          </div>
          <div className="action-buttons">
            <button className="btn-secondary" onClick={handleRefresh}>
              <FaSyncAlt /> تحديث
            </button>
            <button className="btn-secondary" onClick={exportToExcel}>
              <FaFileExcel /> تصدير إلى Excel
            </button>
            <button className="btn-secondary" onClick={handlePrint}>
              <FaPrint /> طباعة
            </button>
          </div>
        </div>
      </div>

      {/* عرض معلومات القطاع والفرع - تم نقله من المكونات الأخرى */}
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

      <div className="tabs-container">
        <div className="tabs">
          <button
            className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <FaDatabase /> الإجمالي المجمع
          </button>
          {filterType !== 'assistants' && (
            <button
              className={`tab ${activeTab === 'collectors' ? 'active' : ''}`}
              onClick={() => setActiveTab('collectors')}
            >
              <FaUserTie /> المحصلين
            </button>
          )}
          {filterType !== 'collectors' && (
            <button
              className={`tab ${activeTab === 'assistants' ? 'active' : ''}`}
              onClick={() => setActiveTab('assistants')}
            >
              <FaUserFriends /> المساعدين
            </button>
          )}
        </div>
      </div>

      {activeTab === 'overview' && (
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
          {filterType !== 'collectors' && (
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
      )}

      {activeTab === 'collectors' && filterType !== 'assistants' && (
        <div className="stats-cards">
          <div className="stat-card">
            <div className="stat-icon issued">
              <FaChartLine />
            </div>
            <div className="stat-info">
              <h3>إجمالي الصادر (محصلين)</h3>
              <span className="stat-value">{collectorsStats.issued.toFixed(2)}</span>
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
              <h3>الصادر بعد الخصم (محصلين)</h3>
              <span className="stat-value">{collectorsStats.discountedIssued.toFixed(2)}</span>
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
              <h3>إجمالي التوريد (محصلين)</h3>
              <span className="stat-value">{collectorsStats.supply.toFixed(2)}</span>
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
              <h3>خصم الأقساط (محصلين)</h3>
              <span className="stat-value">{collectorsStats.installmentDiscount.toFixed(2)}</span>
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
              <h3>التحصيل الخارجي (محصلين)</h3>
              <span className="stat-value">{collectorsStats.externalCollection.toFixed(2)}</span>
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
              <h3>المتبقي (محصلين)</h3>
              <span className="stat-value">{collectorsStats.remaining.toFixed(2)}</span>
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
              <h3>عدد مستلم (محصلين)</h3>
              <span className="stat-value">{collectorsStats.receivedCount}</span>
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
              <h3>عدد محصل (محصلين)</h3>
              <span className="stat-value">{collectorsStats.collectedCount}</span>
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
              <h3>نسبة التحصيل (محصلين)</h3>
              <span className="stat-value">{collectorsStats.collectionPercentage.toFixed(2)}%</span>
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
              <h3>نسبة العدد (محصلين)</h3>
              <span className="stat-value">{collectorsStats.countPercentage.toFixed(2)}%</span>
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
              <h3>عدد النظافة (محصلين)</h3>
              <span className="stat-value">{collectorsStats.cleanlinessCount}</span>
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
              <h3>عدد الأيام (محصلين)</h3>
              <span className="stat-value">{collectorsStats.daysCount}</span>
              <div className="stat-trend positive">
                <FaArrowUp /> 1.5%
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'assistants' && filterType !== 'collectors' && (
        <div className="stats-cards">
          <div className="stat-card">
            <div className="stat-icon issued">
              <FaChartLine />
            </div>
            <div className="stat-info">
              <h3>إجمالي الصادر (مساعدين)</h3>
              <span className="stat-value">{assistantsStats.issued.toFixed(2)}</span>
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
              <h3>الصادر بعد الخصم (مساعدين)</h3>
              <span className="stat-value">{assistantsStats.discountedIssued.toFixed(2)}</span>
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
              <h3>إجمالي التوريد (مساعدين)</h3>
              <span className="stat-value">{assistantsStats.supply.toFixed(2)}</span>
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
              <h3>خصم الأقساط (مساعدين)</h3>
              <span className="stat-value">{assistantsStats.installmentDiscount.toFixed(2)}</span>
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
              <h3>التحصيل الخارجي (مساعدين)</h3>
              <span className="stat-value">{assistantsStats.externalCollection.toFixed(2)}</span>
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
              <h3>المتبقي (مساعدين)</h3>
              <span className="stat-value">{assistantsStats.remaining.toFixed(2)}</span>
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
              <h3>عدد مستلم (مساعدين)</h3>
              <span className="stat-value">{assistantsStats.receivedCount}</span>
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
              <h3>عدد محصل (مساعدين)</h3>
              <span className="stat-value">{assistantsStats.collectedCount}</span>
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
              <h3>نسبة التحصيل (مساعدين)</h3>
              <span className="stat-value">{assistantsStats.collectionPercentage.toFixed(2)}%</span>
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
              <h3>نسبة العدد (مساعدين)</h3>
              <span className="stat-value">{assistantsStats.countPercentage.toFixed(2)}%</span>
              <div className="stat-trend positive">
                <FaArrowUp /> 3.2%
              </div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon new">
              <FaUserFriends />
            </div>
            <div className="stat-info">
              <h3>عدد جديد (مساعدين)</h3>
              <span className="stat-value">{assistantsStats.newCount}</span>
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
              <h3>عدد قديم (مساعدين)</h3>
              <span className="stat-value">{assistantsStats.oldCount}</span>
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
              <h3>قيمة قديم (مساعدين)</h3>
              <span className="stat-value">{assistantsStats.oldValue.toFixed(2)}</span>
              <div className="stat-trend positive">
                <FaArrowUp /> 4.5%
              </div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon cleanliness">
              <FaClipboardCheck />
            </div>
            <div className="stat-info">
              <h3>عدد النظافة (مساعدين)</h3>
              <span className="stat-value">{assistantsStats.cleanlinessCount}</span>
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
              <h3>عدد الأيام (مساعدين)</h3>
              <span className="stat-value">{assistantsStats.daysCount}</span>
              <div className="stat-trend positive">
                <FaArrowUp /> 1.5%
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="charts-grid">
        <div className="chart-container">
          <h3>إحصائيات الصادر والتوريد</h3>
          <Bar data={barChartData} options={chartOptions} />
        </div>
        <div className="chart-container">
          <h3>توزيع القيم المالية</h3>
          <Pie data={pieChartData} options={chartOptions} />
        </div>
      </div>

      <style jsx>{`
        .dashboard-container {
          padding: 20px;
          background: #f5f7f9;
          min-height: 100vh;
          direction: rtl;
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
        .dashboard-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
          flex-wrap: wrap;
          gap: 20px;
        }
        .dashboard-header h1 {
          color: #2b6cb0;
          font-size: 28px;
          font-weight: 700;
          margin: 0;
        }
        .header-controls {
          display: flex;
          gap: 15px;
          align-items: center;
          flex-wrap: wrap;
        }
        .filter-group {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }
        .filter-select {
          padding: 10px 15px;
          border-radius: 8px;
          border: 1px solid #ddd;
          background: white;
          color: #333;
          font-size: 14px;
        }
        .action-buttons {
          display: flex;
          gap: 10px;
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

        /* أنماط قسم معلومات القطاع والفرع - تم نقلها من المكونات الأخرى */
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

        .tabs-container {
          margin-bottom: 30px;
        }
        .tabs {
          display: flex;
          background: white;
          border-radius: 12px;
          padding: 8px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
        }
        .tab {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 20px;
          border-radius: 8px;
          border: none;
          background: transparent;
          cursor: pointer;
          transition: all 0.3s;
          font-size: 14px;
          color: #6b7280;
        }
        .tab.active {
          background: #2b6cb0;
          color: white;
        }
        .tab:hover:not(.active) {
          background: #f0f5ff;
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
        .charts-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          margin-bottom: 30px;
        }
        .chart-container {
          background: white;
          border-radius: 12px;
          padding: 20px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
        }
        .chart-container h3 {
          margin: 0 0 15px 0;
          color: #374151;
          font-size: 18px;
        }
        @media (max-width: 1024px) {
          .charts-grid {
            grid-template-columns: 1fr;
          }
          .stats-cards {
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          }
        }
        @media (max-width: 768px) {
          .dashboard-header {
            flex-direction: column;
            align-items: flex-start;
          }
          .header-controls {
            width: 100%;
            justify-content: space-between;
          }
          .stats-cards {
            grid-template-columns: 1fr;
          }
          .filter-group {
            flex-direction: column;
            width: 100%;
          }
          .tabs {
            flex-direction: column;
          }
          .user-info-section {
            flex-direction: column;
            align-items: center;
          }
          .info-card {
            width: 100%;
            max-width: 300px;
          }
        }
        @media print {
          .dashboard-container {
            padding: 0;
            background: white;
          }
          .header-controls, .action-buttons, .tabs-container {
            display: none;
          }
          .stat-card, .chart-container {
            break-inside: avoid;
            box-shadow: none;
            border: 1px solid #ddd;
          }
          .charts-grid {
            display: block;
          }
          .chart-container {
            margin-bottom: 20px;
          }
        }
      `}</style>
    </div>
  );
};

export default OperationsDashboard;