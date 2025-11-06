'use client';
import { useState, useEffect, useCallback } from 'react';
import Swal from 'sweetalert2';
import 'sweetalert2/src/sweetalert2.scss';
import { 
  FaSave, FaSyncAlt, FaUser, FaCalendarAlt, FaMoneyBill, 
  FaTrash, FaEdit, FaCheckCircle, FaTimesCircle, 
  FaStepBackward, FaStepForward, FaAngleLeft, FaAngleRight,
  FaFilter, FaTimes, FaPlus, FaMinus, FaBuilding, FaSitemap
} from 'react-icons/fa';

const AssistantsOperation = () => {
  const [assistants, setAssistants] = useState([]);
  const [operations, setOperations] = useState([]);
  const [collectionRecords, setCollectionRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage, setRecordsPerPage] = useState(10);
  const [editingOperation, setEditingOperation] = useState(null);
  const [editingRecord, setEditingRecord] = useState(null);
  const [operationsFilter, setOperationsFilter] = useState('');
  const [recordsFilter, setRecordsFilter] = useState('');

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
      setUser(JSON.parse(storedUser));
    }
  }, []);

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

  const loadOperations = useCallback(async (filter = '') => {
    setIsLoading(true);
    try {
      const userParam = user ? encodeURIComponent(JSON.stringify(user)) : '';
      const url = filter 
        ? `/api/assistant-operations?assistant=${encodeURIComponent(filter)}&user=${userParam}` 
        : `/api/assistant-operations?user=${userParam}`;
      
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
  }, [user]);

  const loadCollectionRecords = useCallback(async (filter = '') => {
    try {
      const userParam = user ? encodeURIComponent(JSON.stringify(user)) : '';
      const url = filter 
        ? `/api/assistant-collection-records?assistant=${encodeURIComponent(filter)}&user=${userParam}` 
        : `/api/assistant-collection-records?user=${userParam}`;
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('فشل في تحميل سجلات التحصيل');
      }
      const result = await response.json();
      setCollectionRecords(result);
    } catch (error) {
      showMessage("حدث خطأ أثناء تحميل سجلات التحصيل", false);
      console.error('Error:', error);
    }
  }, [user]);

  const refreshAll = useCallback(() => {
    if (user) {
      loadAssistants();
      loadOperations(operationsFilter);
      loadCollectionRecords(recordsFilter);
    }
  }, [user, loadAssistants, loadOperations, loadCollectionRecords, operationsFilter, recordsFilter]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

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
      assistantId: e.target.assistantId.value,
      issueMonth: e.target.issueMonth.value,
      installmentDiscount: parseFloat(e.target.installmentDiscount.value) || 0,
      externalCollection: parseFloat(e.target.externalCollection.value) || 0,
      newCount: parseInt(e.target.newCount.value) || 0,
      oldCount: parseInt(e.target.oldCount.value) || 0,
      oldValue: parseFloat(e.target.oldValue.value) || 0,
      cleanlinessCount: parseInt(e.target.cleanlinessCount.value) || 0,
      daysCount: parseInt(e.target.daysCount.value) || 0,
      receivedCount: parseInt(e.target.receivedCount.value) || 0,
      issued: parseFloat(e.target.issued.value) || 0,
      notes: e.target.notes.value,
      user: {
        username: user.username,
        role: user.role,
        branch: user.branch,
        sector: user.sector
      }
    };

    try {
      const response = await fetch('/api/assistant-operations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "حدث خطأ أثناء حفظ البيانات");
      }
      
      const result = await response.json();
      showMessage(result.message, true);
      refreshAll();
      e.target.reset();
    } catch (error) {
      showMessage(error.message, false);
      console.error('Error:', error);
    }
  };

  const handleEditOperation = (operation) => {
    setEditingOperation(operation);
  };

  const handleUpdateOperation = async (e) => {
    e.preventDefault();
    
    try {
      const formData = {
        id: editingOperation.id,
        registrationDate: e.target.registrationDate.value,
        assistantId: e.target.assistantId.value,
        issueMonth: e.target.issueMonth.value,
        installmentDiscount: parseFloat(e.target.installmentDiscount.value) || 0,
        externalCollection: parseFloat(e.target.externalCollection.value) || 0,
        newCount: parseInt(e.target.newCount.value) || 0,
        oldCount: parseInt(e.target.oldCount.value) || 0,
        oldValue: parseFloat(e.target.oldValue.value) || 0,
        cleanlinessCount: parseInt(e.target.cleanlinessCount.value) || 0,
        daysCount: parseInt(e.target.daysCount.value) || 0,
        receivedCount: parseInt(e.target.receivedCount.value) || 0,
        issued: parseFloat(e.target.issued.value) || 0,
        notes: e.target.notes.value,
        user: {
          username: user.username,
          role: user.role,
          branch: user.branch,
          sector: user.sector
        }
      };

      const response = await fetch('/api/assistant-operations', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "حدث خطأ أثناء تحديث البيانات");
      }
      
      const result = await response.json();
      showMessage(result.message, true);
      setEditingOperation(null);
      refreshAll();
    } catch (error) {
      showMessage(error.message, false);
      console.error('Error:', error);
    }
  };

  const handleDeleteOperation = (id) => {
    showConfirmation('هل أنت متأكد من حذف هذه العملية؟', async () => {
      try {
        const userParam = user ? encodeURIComponent(JSON.stringify(user)) : '';
        const response = await fetch(`/api/assistant-operations?id=${id}&user=${userParam}`, {
          method: 'DELETE'
        });
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || "حدث خطأ أثناء حذف العملية");
        }
        
        const result = await response.json();
        showMessage(result.message, true);
        refreshAll();
      } catch (error) {
        showMessage(error.message, false);
        console.error('Error:', error);
      }
    });
  };

  const handleAddCollection = async (operationId, assistantName) => {
    const { value: formValues } = await Swal.fire({
      title: 'إضافة سجل تحصيل',
      html:
        '<input id="collectionDate" class="swal2-input" placeholder="تاريخ التحصيل" type="date" required>' +
        '<input id="collectedCount" class="swal2-input" placeholder="عدد محصل" type="number" required>' +
        '<input id="supply" class="swal2-input" placeholder="التوريد" type="number" step="0.01" required>' +
        '<input id="attendance" class="swal2-input" placeholder="حضور/غياب (1/0)" type="number" min="0" max="1" required>' +
        '<input id="recordNotes" class="swal2-input" placeholder="الملاحظات">',
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'إضافة',
      cancelButtonText: 'إلغاء',
      preConfirm: () => {
        return {
          collectionDate: document.getElementById('collectionDate').value,
          collectedCount: document.getElementById('collectedCount').value,
          supply: document.getElementById('supply').value,
          attendance: document.getElementById('attendance').value,
          notes: document.getElementById('recordNotes').value
        };
      }
    });

    if (formValues) {
      try {
        const response = await fetch('/api/assistant-collection-records', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            operationId,
            ...formValues,
            user: {
              username: user.username,
              role: user.role,
              branch: user.branch,
              sector: user.sector
            }
          })
        });
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || "حدث خطأ أثناء إضافة السجل");
        }
        
        showMessage("تم إضافة سجل التحصيل بنجاح", true);
        refreshAll();
      } catch (error) {
        showMessage(error.message, false);
        console.error('Error:', error);
      }
    }
  };

  const handleEditRecord = (record) => {
    setEditingRecord(record);
  };

  const handleUpdateRecord = async (e) => {
    e.preventDefault();
    
    try {
      const formData = {
        id: editingRecord.id,
        operationId: e.target.operationId.value,
        collectionDate: e.target.collectionDate.value,
        collectedCount: parseInt(e.target.collectedCount.value) || 0,
        supply: parseFloat(e.target.supply.value) || 0,
        attendance: parseInt(e.target.attendance.value) || 0,
        notes: e.target.notes.value,
        user: {
          username: user.username,
          role: user.role,
          branch: user.branch,
          sector: user.sector
        }
      };

      const response = await fetch('/api/assistant-collection-records', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "حدث خطأ أثناء تحديث السجل");
      }
      
      const result = await response.json();
      showMessage(result.message, true);
      setEditingRecord(null);
      refreshAll();
    } catch (error) {
      showMessage(error.message, false);
      console.error('Error:', error);
    }
  };

  const handleDeleteRecord = (id) => {
    showConfirmation('هل أنت متأكد من حذف هذا السجل؟', async () => {
      try {
        const userParam = user ? encodeURIComponent(JSON.stringify(user)) : '';
        const response = await fetch(`/api/assistant-collection-records?id=${id}&user=${userParam}`, {
          method: 'DELETE'
        });
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || "حدث خطأ أثناء حذف السجل");
        }
        
        const result = await response.json();
        showMessage(result.message, true);
        refreshAll();
      } catch (error) {
        showMessage(error.message, false);
        console.error('Error:', error);
      }
    });
  };

  const calculateOperationStats = (operation) => {
    const installmentDiscount = parseFloat(operation.installment_discount) || 0;
    const externalCollection = parseFloat(operation.external_collection) || 0;
    const issued = parseFloat(operation.issued) || 0;
    const receivedCount = parseInt(operation.received_count) || 0;
    const daysCount = parseInt(operation.days_count) || 0;

    const totalSupply = collectionRecords
      .filter(r => r.operation_id === operation.id)
      .reduce((sum, r) => sum + (parseFloat(r.supply) || 0), 0);

    const totalCollectedCount = collectionRecords
      .filter(r => r.operation_id === operation.id)
      .reduce((sum, r) => sum + (parseInt(r.collected_count) || 0), 0);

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

  const totalStats = operations.reduce((acc, op) => {
    const stats = calculateOperationStats(op);
    return {
      totalIssued: (acc.totalIssued || 0) + (parseFloat(op.issued) || 0),
      totalInstallmentDiscount: (acc.totalInstallmentDiscount || 0) + (parseFloat(op.installment_discount) || 0),
      totalExternalCollection: (acc.totalExternalCollection || 0) + (parseFloat(op.external_collection) || 0),
      totalIssuedAfterDiscount: (acc.totalIssuedAfterDiscount || 0) + parseFloat(stats.issuedAfterDiscount),
      totalSupply: (acc.totalSupply || 0) + parseFloat(stats.totalSupply),
      totalRemaining: (acc.totalRemaining || 0) + parseFloat(stats.remaining),
      totalReceivedCount: (acc.totalReceivedCount || 0) + (parseInt(op.received_count) || 0),
      totalCollectedCount: (acc.totalCollectedCount || 0) + stats.totalCollectedCount,
      totalNewCount: (acc.totalNewCount || 0) + (parseInt(op.new_count) || 0),
      totalOldCount: (acc.totalOldCount || 0) + (parseInt(op.old_count) || 0),
      totalOldValue: (acc.totalOldValue || 0) + (parseFloat(op.old_value) || 0),
      totalCleanlinessCount: (acc.totalCleanlinessCount || 0) + (parseInt(op.cleanliness_count) || 0),
      totalDaysCount: (acc.totalDaysCount || 0) + (parseInt(op.days_count) || 0)
    };
  }, {});

  totalStats.collectionRate = totalStats.totalIssuedAfterDiscount > 0 
    ? ((totalStats.totalSupply / totalStats.totalIssuedAfterDiscount) * 100).toFixed(2) 
    : 0;
  totalStats.countRate = totalStats.totalReceivedCount > 0 
    ? ((totalStats.totalCollectedCount / totalStats.totalReceivedCount) * 100).toFixed(2) 
    : 0;

  const paginatedOperations = operations.slice(
    (currentPage - 1) * recordsPerPage,
    currentPage * recordsPerPage
  );

  const totalPages = Math.ceil(operations.length / recordsPerPage);

  return (
    <>
      <div className="container">
        <h2>
          <FaUser className="fa-icon" />
          إدارة تشغيل المساعدين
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

        <div className="form-row">
          <div className="form-group">
            <div className="input-group">
              <select 
                value={operationsFilter}
                onChange={(e) => setOperationsFilter(e.target.value)}
              >
                <option value="">جميع المساعدين</option>
                {assistants.map(assistant => (
                  <option key={assistant.id} value={assistant.id}>
                    {assistant.fullName}
                  </option>
                ))}
              </select>
              <label className="transparent-label">تصفية حسب اسم المساعد:</label>
            </div>
          </div>
          <div className="form-group">
            <button onClick={refreshAll}>
              <FaSyncAlt className="fa-icon" /> تحديث
            </button>
          </div>
        </div>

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
                <select 
                  name="assistantId" 
                  required
                >
                  <option value="" disabled>اختر المساعد</option>
                  {assistants.map(assistant => (
                    <option key={assistant.id} value={assistant.id}>
                      {assistant.fullName}
                    </option>
                  ))}
                </select>
                <label className="transparent-label">اسم المساعد:</label>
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
                  type="number" 
                  name="installmentDiscount" 
                  step="0.01" 
                />
                <label className="transparent-label">خصم الأقساط:</label>
              </div>
            </div>
            <div className="form-group">
              <div className="input-group">
                <input 
                  type="number" 
                  name="externalCollection" 
                  step="0.01" 
                />
                <label className="transparent-label">تحصيل خارجي:</label>
              </div>
            </div>
            <div className="form-group">
              <div className="input-group">
                <input 
                  type="number" 
                  name="newCount" 
                />
                <label className="transparent-label">عدد جديد:</label>
              </div>
            </div>
            <div className="form-group">
              <div className="input-group">
                <input 
                  type="number" 
                  name="oldCount" 
                />
                <label className="transparent-label">عدد قديم:</label>
              </div>
            </div>
            <div className="form-group">
              <div className="input-group">
                <input 
                  type="number" 
                  name="oldValue" 
                  step="0.01" 
                />
                <label className="transparent-label">قيمة قديم:</label>
              </div>
            </div>
            <div className="form-group">
              <div className="input-group">
                <input 
                  type="number" 
                  name="cleanlinessCount" 
                />
                <label className="transparent-label">عدد النظافة:</label>
              </div>
            </div>
            <div className="form-group">
              <div className="input-group">
                <input 
                  type="number" 
                  name="daysCount" 
                />
                <label className="transparent-label">عدد الأيام:</label>
              </div>
            </div>
            <div className="form-group">
              <div className="input-group">
                <input 
                  type="number" 
                  name="receivedCount" 
                />
                <label className="transparent-label">عدد مستلم:</label>
              </div>
            </div>
            <div className="form-group">
              <div className="input-group">
                <input 
                  type="number" 
                  name="issued" 
                  step="0.01" 
                />
                <label className="transparent-label">الصادر:</label>
              </div>
            </div>
            <div className="form-group">
              <div className="input-group">
                <textarea 
                  name="notes" 
                  rows="3"
                ></textarea>
                <label className="transparent-label">الملاحظات:</label>
              </div>
            </div>
          </div>
          <div className="form-group">
            <button type="submit" className="add-user-btn">
              <FaSave className="fa-icon" /> إضافة عملية
            </button>
          </div>
        </form>

        {editingOperation && (
          <div className="modal-overlay">
            <div className="modal-content">
              <span className="close" onClick={() => setEditingOperation(null)}>&times;</span>
              <h2>
                <FaEdit className="fa-icon" />
                تعديل عملية المساعد
              </h2>
              <form onSubmit={handleUpdateOperation}>
                <div className="form-row">
                  <div className="form-group">
                    <div className="input-group">
                      <input 
                        type="date" 
                        name="registrationDate" 
                        defaultValue={editingOperation?.registration_date || ''} 
                        required 
                      />
                      <label className="transparent-label">تاريخ التسجيل:</label>
                    </div>
                  </div>
                  <div className="form-group">
                    <div className="input-group">
                      <select 
                        name="assistantId" 
                        defaultValue={editingOperation?.assistant_id || ''} 
                        required
                      >
                        <option value="" disabled>اختر المساعد</option>
                        {assistants.map(assistant => (
                          <option key={assistant.id} value={assistant.id}>
                            {assistant.fullName}
                          </option>
                        ))}
                      </select>
                      <label className="transparent-label">اسم المساعد:</label>
                    </div>
                  </div>
                  <div className="form-group">
                    <div className="input-group">
                      <input 
                        type="month" 
                        name="issueMonth" 
                        defaultValue={editingOperation?.issue_month || ''} 
                        required 
                      />
                      <label className="transparent-label">شهر الإصدار:</label>
                    </div>
                  </div>
                  <div className="form-group">
                    <div className="input-group">
                      <input 
                        type="number" 
                        name="installmentDiscount" 
                        defaultValue={editingOperation?.installment_discount || ''} 
                        step="0.01" 
                      />
                      <label className="transparent-label">خصم الأقساط:</label>
                    </div>
                  </div>
                  <div className="form-group">
                    <div className="input-group">
                      <input 
                        type="number" 
                        name="externalCollection" 
                        defaultValue={editingOperation?.external_collection || ''} 
                        step="0.01" 
                      />
                      <label className="transparent-label">تحصيل خارجي:</label>
                    </div>
                  </div>
                  <div className="form-group">
                    <div className="input-group">
                      <input 
                        type="number" 
                        name="newCount" 
                        defaultValue={editingOperation?.new_count || ''} 
                      />
                      <label className="transparent-label">عدد جديد:</label>
                    </div>
                  </div>
                  <div className="form-group">
                    <div className="input-group">
                      <input 
                        type="number" 
                        name="oldCount" 
                        defaultValue={editingOperation?.old_count || ''} 
                      />
                      <label className="transparent-label">عدد قديم:</label>
                    </div>
                  </div>
                  <div className="form-group">
                    <div className="input-group">
                      <input 
                        type="number" 
                        name="oldValue" 
                        defaultValue={editingOperation?.old_value || ''} 
                        step="0.01" 
                      />
                      <label className="transparent-label">قيمة قديم:</label>
                    </div>
                  </div>
                  <div className="form-group">
                    <div className="input-group">
                      <input 
                        type="number" 
                        name="cleanlinessCount" 
                        defaultValue={editingOperation?.cleanliness_count || ''} 
                      />
                      <label className="transparent-label">عدد النظافة:</label>
                    </div>
                  </div>
                  <div className="form-group">
                    <div className="input-group">
                      <input 
                        type="number" 
                        name="daysCount" 
                        defaultValue={editingOperation?.days_count || ''} 
                      />
                      <label className="transparent-label">عدد الأيام:</label>
                    </div>
                  </div>
                  <div className="form-group">
                    <div className="input-group">
                      <input 
                        type="number" 
                        name="receivedCount" 
                        defaultValue={editingOperation?.received_count || ''} 
                      />
                      <label className="transparent-label">عدد مستلم:</label>
                    </div>
                  </div>
                  <div className="form-group">
                    <div className="input-group">
                      <input 
                        type="number" 
                        name="issued" 
                        defaultValue={editingOperation?.issued || ''} 
                        step="0.01" 
                      />
                      <label className="transparent-label">الصادر:</label>
                    </div>
                  </div>
                  <div className="form-group">
                    <div className="input-group">
                      <textarea 
                        name="notes" 
                        defaultValue={editingOperation?.notes || ''} 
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
                    onClick={() => setEditingOperation(null)}
                  >
                    <FaTimes className="fa-icon" /> إلغاء
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="table-container">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>تاريخ التسجيل</th>
                  <th>اسم المساعد</th>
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
                  <th>القطاع</th>
                  <th>الفرع</th>
                  <th>القائم بالإضافة</th>
                  <th>الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan="23">جاري التحميل...</td>
                  </tr>
                ) : paginatedOperations.length === 0 ? (
                  <tr>
                    <td colSpan="23">لا توجد بيانات لعرضها</td>
                  </tr>
                ) : (
                  paginatedOperations.map(operation => {
                    const stats = calculateOperationStats(operation);
                    return (
                      <tr key={operation.id}>
                        <td>{operation.registration_date}</td>
                        <td>{operation.assistant_name}</td>
                        <td>{operation.issue_month}</td>
                        <td>{operation.issued}</td>
                        <td>{operation.installment_discount}</td>
                        <td>{operation.external_collection}</td>
                        <td>{stats.issuedAfterDiscount}</td>
                        <td>{stats.totalSupply}</td>
                        <td>{stats.remaining}</td>
                        <td>{operation.received_count}</td>
                        <td>{stats.totalCollectedCount}</td>
                        <td>{stats.collectionRate}%</td>
                        <td>{stats.countRate}%</td>
                        <td>{operation.new_count}</td>
                        <td>{operation.old_count}</td>
                        <td>{operation.old_value}</td>
                        <td>{operation.cleanliness_count}</td>
                        <td>{operation.days_count}</td>
                        <td>{operation.notes}</td>
                        <td>{operation.sector}</td>
                        <td>{operation.branch}</td>
                        <td>{operation.created_by}</td>
                        <td>
                          <button 
                            className="action-btn add"
                            onClick={() => handleAddCollection(operation.id, operation.assistant_name)}
                          >
                            <FaPlus className="fa-icon" /> تحصيل
                          </button>
                          <button 
                            className="action-btn edit"
                            onClick={() => handleEditOperation(operation)}
                          >
                            <FaEdit className="fa-icon" /> تعديل
                          </button>
                          <button 
                            className="action-btn delete"
                            onClick={() => handleDeleteOperation(operation.id)}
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
                  <td>{totalStats.totalIssued?.toFixed(2)}</td>
                  <td>{totalStats.totalInstallmentDiscount?.toFixed(2)}</td>
                  <td>{totalStats.totalExternalCollection?.toFixed(2)}</td>
                  <td>{totalStats.totalIssuedAfterDiscount?.toFixed(2)}</td>
                  <td>{totalStats.totalSupply?.toFixed(2)}</td>
                  <td>{totalStats.totalRemaining?.toFixed(2)}</td>
                  <td>{totalStats.totalReceivedCount}</td>
                  <td>{totalStats.totalCollectedCount}</td>
                  <td>{totalStats.collectionRate}%</td>
                  <td>{totalStats.countRate}%</td>
                  <td>{totalStats.totalNewCount}</td>
                  <td>{totalStats.totalOldCount}</td>
                  <td>{totalStats.totalOldValue?.toFixed(2)}</td>
                  <td>{totalStats.totalCleanlinessCount}</td>
                  <td>{totalStats.totalDaysCount}</td>
                  <td colSpan="6"></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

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
              onClick={() => setCurrentPage(prev => prev - 1)} 
              disabled={currentPage === 1}
              className={currentPage === 1 ? 'disabled' : ''}
            >
              <FaAngleRight />
            </button>
            <span>{currentPage} من {totalPages}</span>
            <button 
              onClick={() => setCurrentPage(prev => prev + 1)} 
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

        <h3>
          <FaCalendarAlt className="fa-icon" />
          سجلات التحصيل
        </h3>

        <div className="form-row">
          <div className="form-group">
            <div className="input-group">
              <select 
                value={recordsFilter}
                onChange={(e) => setRecordsFilter(e.target.value)}
              >
                <option value="">جميع المساعدين</option>
                {assistants.map(assistant => (
                  <option key={assistant.id} value={assistant.id}>
                    {assistant.fullName}
                  </option>
                ))}
              </select>
              <label className="transparent-label">تصفية حسب اسم المساعد:</label>
            </div>
          </div>
          <div className="form-group">
            <button onClick={refreshAll}>
              <FaSyncAlt className="fa-icon" /> تحديث
            </button>
          </div>
        </div>

        <div className="table-container">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>تاريخ التحصيل</th>
                  <th>اسم المساعد</th>
                  <th>عدد محصل</th>
                  <th>التوريد</th>
                  <th>حضور/غياب</th>
                  <th>الملاحظات</th>
                  <th>القطاع</th>
                  <th>الفرع</th>
                  <th>القائم بالإضافة</th>
                  <th>الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {collectionRecords.length === 0 ? (
                  <tr>
                    <td colSpan="10">لا توجد سجلات تحصيل لعرضها</td>
                  </tr>
                ) : (
                  collectionRecords.map(record => (
                    <tr key={record.id}>
                      <td>{record.collection_date}</td>
                      <td>{record.assistant_name}</td>
                      <td>{record.collected_count}</td>
                      <td>{record.supply}</td>
                      <td>{record.attendance === 1 ? <FaCheckCircle /> : <FaTimesCircle />}</td>
                      <td>{record.notes}</td>
                      <td>{record.sector}</td>
                      <td>{record.branch}</td>
                      <td>{record.created_by}</td>
                      <td>
                        <button 
                          className="action-btn edit"
                          onClick={() => handleEditRecord(record)}
                        >
                          <FaEdit className="fa-icon" /> تعديل
                        </button>
                        <button 
                          className="action-btn delete"
                          onClick={() => handleDeleteRecord(record.id)}
                        >
                          <FaTrash className="fa-icon" /> حذف
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan="2">الإجمالي</td>
                  <td>
                    {collectionRecords.reduce((sum, r) => sum + (parseInt(r.collected_count) || 0), 0)}
                  </td>
                  <td>
                    {collectionRecords.reduce((sum, r) => sum + (parseFloat(r.supply) || 0), 0).toFixed(2)}
                  </td>
                  <td colSpan="7"></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {editingRecord && (
          <div className="modal-overlay">
            <div className="modal-content">
              <span className="close" onClick={() => setEditingRecord(null)}>&times;</span>
              <h2>
                <FaEdit className="fa-icon" />
                تعديل سجل التحصيل
              </h2>
              <form onSubmit={handleUpdateRecord}>
                <div className="form-row">
                  <div className="form-group">
                    <div className="input-group">
                      <select 
                        name="operationId" 
                        defaultValue={editingRecord.operation_id} 
                        required
                      >
                        <option value="" disabled>اختر العملية</option>
                        {operations.map(op => (
                          <option key={op.id} value={op.id}>
                            {op.assistant_name} - {op.issue_month}
                          </option>
                        ))}
                      </select>
                      <label className="transparent-label">العملية:</label>
                    </div>
                  </div>
                  <div className="form-group">
                    <div className="input-group">
                      <input 
                        type="date" 
                        name="collectionDate" 
                        defaultValue={editingRecord.collection_date} 
                        required 
                      />
                      <label className="transparent-label">تاريخ التحصيل:</label>
                    </div>
                  </div>
                  <div className="form-group">
                    <div className="input-group">
                      <input 
                        type="number" 
                        name="collectedCount" 
                        defaultValue={editingRecord.collected_count} 
                        required 
                      />
                      <label className="transparent-label">عدد محصل:</label>
                    </div>
                  </div>
                  <div className="form-group">
                    <div className="input-group">
                      <input 
                        type="number" 
                        name="supply" 
                        defaultValue={editingRecord.supply} 
                        step="0.01" 
                        required 
                      />
                      <label className="transparent-label">التوريد:</label>
                    </div>
                  </div>
                  <div className="form-group">
                    <div className="input-group">
                      <input 
                        type="number" 
                        name="attendance" 
                        defaultValue={editingRecord.attendance} 
                        min="0" 
                        max="1" 
                        required 
                      />
                      <label className="transparent-label">حضور/غياب (1/0):</label>
                    </div>
                  </div>
                  <div className="form-group">
                    <div className="input-group">
                      <textarea 
                        name="notes" 
                        defaultValue={editingRecord.notes} 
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
                    onClick={() => setEditingRecord(null)}
                  >
                    <FaTimes className="fa-icon" /> إلغاء
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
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
          min-width: 1500px;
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
    </>
  );
};

export default AssistantsOperation;