// pages/collectors-operations.js
'use client';
import { useState, useEffect, useCallback } from 'react';
import Swal from 'sweetalert2';
import 'sweetalert2/src/sweetalert2.scss';
import { 
  FaSave, FaSyncAlt, FaUser, FaCalendarAlt, FaMoneyBill, 
  FaTrash, FaEdit, FaCheckCircle, FaTimesCircle, 
  FaStepBackward, FaStepForward, FaAngleLeft, FaAngleRight 
} from 'react-icons/fa';

const CollectorsOperation = () => {
  const [collectors, setCollectors] = useState([]);
  const [operations, setOperations] = useState([]);
  const [collectionRecords, setCollectionRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage, setRecordsPerPage] = useState(10);
  const [editingId, setEditingId] = useState(null);

  // تحميل بيانات المستخدم من localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  // تحميل بيانات المحصلين من API
  const loadCollectors = useCallback(async () => {
    try {
      const response = await fetch('/api/collectors');
      if (!response.ok) {
        throw new Error('فشل في تحميل بيانات المحصلين');
      }
      const result = await response.json();
      setCollectors(result);
    } catch (error) {
      showMessage("حدث خطأ أثناء تحميل بيانات المحصلين", false);
      console.error('Error:', error);
    }
  }, []);

  // تحميل بيانات التشغيل من API
  const loadOperations = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/collector-operations');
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
  }, []);

  // تحميل سجلات التحصيل من API
  const loadCollectionRecords = useCallback(async () => {
    try {
      const response = await fetch('/api/collection-records');
      if (!response.ok) {
        throw new Error('فشل في تحميل سجلات التحصيل');
      }
      const result = await response.json();
      setCollectionRecords(result);
    } catch (error) {
      showMessage("حدث خطأ أثناء تحميل سجلات التحصيل", false);
      console.error('Error:', error);
    }
  }, []);

  useEffect(() => {
    loadCollectors();
    loadOperations();
    loadCollectionRecords();
  }, [loadCollectors, loadOperations, loadCollectionRecords]);

  // عرض رسالة للمستخدم
  const showMessage = (message, isSuccess) => {
    Swal.fire({
      title: isSuccess ? 'نجاح' : 'خطأ',
      text: message,
      icon: isSuccess ? 'success' : 'error',
      confirmButtonText: 'موافق',
      confirmButtonColor: isSuccess ? '#2b6cb0' : '#e53e3e'
    });
  };

  // عرض رسالة تأكيد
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

  // إرسال النموذج
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!user) {
      showMessage("يجب تسجيل الدخول أولاً", false);
      return;
    }
    
    const formData = {
      registrationDate: e.target.registrationDate.value,
      collectorId: e.target.collectorId.value,
      installmentDiscount: parseFloat(e.target.installmentDiscount.value) || 0,
      externalCollection: parseFloat(e.target.externalCollection.value) || 0,
      cleanlinessCount: parseInt(e.target.cleanlinessCount.value) || 0,
      daysCount: parseInt(e.target.daysCount.value) || 0,
      collectionRate: parseFloat(e.target.collectionRate.value) || 0,
      user: {
        username: user.username,
        role: user.role,
        branch: user.branch
      }
    };

    try {
      const response = await fetch('/api/collector-operations', {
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
      loadOperations();
      e.target.reset();
    } catch (error) {
      showMessage(error.message, false);
      console.error('Error:', error);
    }
  };

  // إضافة سجل تحصيل جديد
  const handleAddCollection = async (operationId, collectorName) => {
    const { value: formValues } = await Swal.fire({
      title: 'إضافة سجل تحصيل',
      html:
        '<input id="collectionDate" class="swal2-input" placeholder="تاريخ التحصيل" type="date">' +
        '<input id="area" class="swal2-input" placeholder="المنطقة">' +
        '<input id="dailyAmount" class="swal2-input" placeholder="اليومية" type="number">' +
        '<input id="receivedCount" class="swal2-input" placeholder="عدد مستلم" type="number">' +
        '<input id="collectedCount" class="swal2-input" placeholder="عدد محصل" type="number">' +
        '<input id="issued" class="swal2-input" placeholder="الصادر" type="number">' +
        '<input id="supply" class="swal2-input" placeholder="التوريد" type="number">' +
        '<input id="notes" class="swal2-input" placeholder="الملاحظات">',
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'إضافة',
      cancelButtonText: 'إلغاء',
      preConfirm: () => {
        return {
          collectionDate: document.getElementById('collectionDate').value,
          area: document.getElementById('area').value,
          dailyAmount: document.getElementById('dailyAmount').value,
          receivedCount: document.getElementById('receivedCount').value,
          collectedCount: document.getElementById('collectedCount').value,
          issued: document.getElementById('issued').value,
          supply: document.getElementById('supply').value,
          notes: document.getElementById('notes').value
        };
      }
    });

    if (formValues) {
      try {
        const response = await fetch('/api/collection-records', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            operationId,
            ...formValues,
            user: {
              username: user.username,
              role: user.role,
              branch: user.branch
            }
          })
        });
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || "حدث خطأ أثناء إضافة السجل");
        }
        
        showMessage("تم إضافة سجل التحصيل بنجاح", true);
        loadCollectionRecords();
      } catch (error) {
        showMessage(error.message, false);
        console.error('Error:', error);
      }
    }
  };

  // حساب الإجماليات
  const calculateTotals = () => {
    const totals = {
      installmentDiscount: 0,
      externalCollection: 0,
      cleanlinessCount: 0,
      daysCount: 0,
      collectionRate: 0,
      dailyAmount: 0,
      receivedCount: 0,
      collectedCount: 0,
      issued: 0,
      supply: 0,
      remaining: 0,
      discountedIssued: 0
    };
    
    operations.forEach(op => {
      totals.installmentDiscount += parseFloat(op.installment_discount) || 0;
      totals.externalCollection += parseFloat(op.external_collection) || 0;
      totals.cleanlinessCount += parseInt(op.cleanliness_count) || 0;
      totals.daysCount += parseInt(op.days_count) || 0;
      totals.collectionRate += parseFloat(op.collection_rate) || 0;
    });
    
    collectionRecords.forEach(record => {
      totals.dailyAmount += parseFloat(record.daily_amount) || 0;
      totals.receivedCount += parseInt(record.received_count) || 0;
      totals.collectedCount += parseInt(record.collected_count) || 0;
      totals.issued += parseFloat(record.issued) || 0;
      totals.supply += parseFloat(record.supply) || 0;
      
      // البحث عن العملية المرتبطة بهذا السجل
      const operation = operations.find(op => op.id === record.operation_id);
      if (operation) {
        const discountedIssued = (parseFloat(record.issued) || 0) - 
                                (parseFloat(operation.installment_discount) || 0) - 
                                (parseFloat(operation.external_collection) || 0);
        totals.discountedIssued += discountedIssued;
        totals.remaining += discountedIssued - (parseFloat(record.supply) || 0);
      }
    });
    
    return totals;
  };

  const totals = calculateTotals();

  // حساب بيانات الصفحات
  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
  const currentRecords = operations.slice(indexOfFirstRecord, indexOfLastRecord);
  const totalPages = Math.ceil(operations.length / recordsPerPage);
  
  // تغيير الصفحة
  const paginate = (pageNumber) => setCurrentPage(pageNumber);
  
  // تغيير عدد السجلات لكل صفحة
  const handleRecordsPerPageChange = (e) => {
    setRecordsPerPage(Number(e.target.value));
    setCurrentPage(1);
  };

  return (
    <>
      <div className="container">
        <h2>تشغيل المحصلين</h2>
        
        {/* الجزء الأول: بيانات التشغيل */}
        <form id="operationForm" onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <div className="input-group">
                <input type="date" id="registrationDate" name="registrationDate" required />
                <label className="transparent-label"><FaCalendarAlt className="fa-icon" /> تاريخ التسجيل</label>
              </div>
            </div>
            
            <div className="form-group">
              <div className="input-group">
                <select id="collectorId" name="collectorId" required>
                  <option value="">اختر المحصل</option>
                  {collectors.map(collector => (
                    <option key={collector.id} value={collector.id}>
                      {collector.fullName || collector.username}
                    </option>
                  ))}
                </select>
                <label className="transparent-label"><FaUser className="fa-icon" /> اسم المحصل</label>
              </div>
            </div>
            
            <div className="form-group">
              <div className="input-group">
                <input type="number" id="installmentDiscount" name="installmentDiscount" required />
                <label className="transparent-label"><FaMoneyBill className="fa-icon" /> خصم الأقساط</label>
              </div>
            </div>
            
            <div className="form-group">
              <div className="input-group">
                <input type="number" id="externalCollection" name="externalCollection" required />
                <label className="transparent-label"><FaMoneyBill className="fa-icon" /> تحصيل خارجي</label>
              </div>
            </div>
            
            <div className="form-group">
              <div className="input-group">
                <input type="number" id="cleanlinessCount" name="cleanlinessCount" required />
                <label className="transparent-label">عدد النظافة</label>
              </div>
            </div>
            
            <div className="form-group">
              <div className="input-group">
                <input type="number" id="daysCount" name="daysCount" required />
                <label className="transparent-label">عدد الأيام</label>
              </div>
            </div>
            
            <div className="form-group">
              <div className="input-group">
                <input type="number" id="collectionRate" name="collectionRate" required step="0.01" />
                <label className="transparent-label">معدل أيام التحصيل</label>
              </div>
            </div>
            
            <div className="form-group">
              <button type="submit" className="add-user-btn">
                <FaSave className="fa-icon" /> حفظ البيانات
              </button>
            </div>
            
            <div className="form-group">
              <button type="button" onClick={() => { loadOperations(); loadCollectionRecords(); }}>
                <FaSyncAlt className="fa-icon" /> تحديث البيانات
              </button>
            </div>
          </div>
        </form>

        <h2>عرض بيانات تشغيل المحصلين</h2>
        
        {isLoading ? (
          <div className="text-center py-8">
            <p>جاري تحميل البيانات...</p>
          </div>
        ) : (
          <>
            <div className="table-container">
              <div className="table-wrapper">
                <table id="operationsTable">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>تاريخ التسجيل</th>
                      <th>اسم المحصل</th>
                      <th>خصم الأقساط</th>
                      <th>تحصيل خارجي</th>
                      <th>عدد النظافة</th>
                      <th>عدد الأيام</th>
                      <th>معدل أيام التحصيل</th>
                      <th>الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentRecords.map((operation, index) => (
                      <tr key={operation.id}>
                        <td>{index + 1 + (currentPage - 1) * recordsPerPage}</td>
                        <td>{operation.registration_date}</td>
                        <td>{operation.collectorName}</td>
                        <td>{parseFloat(operation.installment_discount).toFixed(2)}</td>
                        <td>{parseFloat(operation.external_collection).toFixed(2)}</td>
                        <td>{operation.cleanliness_count}</td>
                        <td>{operation.days_count}</td>
                        <td>{parseFloat(operation.collection_rate).toFixed(2)}</td>
                        <td>
                          <button 
                            className="action-btn add" 
                            onClick={() => handleAddCollection(operation.id, operation.collectorName)}
                            title="إضافة سجل تحصيل"
                          >
                            إضافة تحصيل
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="totals">
                      <td colSpan="3"><strong>الإجماليات</strong></td>
                      <td>{totals.installmentDiscount.toFixed(2)}</td>
                      <td>{totals.externalCollection.toFixed(2)}</td>
                      <td>{totals.cleanlinessCount}</td>
                      <td>{totals.daysCount}</td>
                      <td>{totals.collectionRate.toFixed(2)}</td>
                      <td></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* الجزء الثاني: سجلات التحصيل */}
            <h2>سجلات التحصيل</h2>
            <div className="table-container">
              <div className="table-wrapper">
                <table id="collectionsTable">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>اسم المحصل</th>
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
                      <th>الملاحظات</th>
                      <th>الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {collectionRecords.map((record, idx) => {
                      // البحث عن العملية المرتبطة بهذا السجل
                      const operation = operations.find(op => op.id === record.operation_id);
                      if (!operation) return null;
                      
                      const discountedIssued = (parseFloat(record.issued) || 0) - 
                                              (parseFloat(operation.installment_discount) || 0) - 
                                              (parseFloat(operation.external_collection) || 0);
                      const remaining = discountedIssued - (parseFloat(record.supply) || 0);
                      const countPercentage = record.received_count > 0 ? 
                                              (record.collected_count / record.received_count) * 100 : 0;
                      const collectionPercentage = record.issued > 0 ? 
                                                  (record.supply / record.issued) * 100 : 0;
                      
                      return (
                        <tr key={record.id}>
                          <td>{idx + 1}</td>
                          <td>{operation.collectorName}</td>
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
                          <td>
                            <button className="action-btn edit" title="تعديل">
                              <FaEdit />
                            </button>
                            <button className="action-btn delete" title="حذف">
                              <FaTrash />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="totals">
                      <td colSpan="4"><strong>إجمالي سجلات التحصيل</strong></td>
                      <td>{totals.dailyAmount.toFixed(2)}</td>
                      <td>{totals.receivedCount}</td>
                      <td>{totals.collectedCount}</td>
                      <td>{totals.issued.toFixed(2)}</td>
                      <td>{totals.supply.toFixed(2)}</td>
                      <td>{totals.remaining.toFixed(2)}</td>
                      <td>{totals.discountedIssued.toFixed(2)}</td>
                      <td colSpan="5"></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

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
                  <FaStepBackward />
                </button>
                
                <button 
                  onClick={() => paginate(currentPage - 1)} 
                  disabled={currentPage === 1}
                  className={currentPage === 1 ? 'disabled' : ''}
                >
                  <FaAngleRight />
                </button>
                
                <span>
                  الصفحة {currentPage} من {totalPages}
                </span>
                
                <button 
                  onClick={() => paginate(currentPage + 1)} 
                  disabled={currentPage === totalPages || totalPages === 0}
                  className={currentPage === totalPages || totalPages === 0 ? 'disabled' : ''}
                >
                  <FaAngleLeft />
                </button>
                
                <button 
                  onClick={() => paginate(totalPages)} 
                  disabled={currentPage === totalPages || totalPages === 0}
                  className={currentPage === totalPages || totalPages === 0 ? 'disabled' : ''}
                >
                  <FaStepForward />
                </button>
              </div>
            </div>
          </>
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
          min-width: 1200px;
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

        @media (max-width: 768px) {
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
        }
      `}</style>
    </>
  );
};

export default CollectorsOperation;