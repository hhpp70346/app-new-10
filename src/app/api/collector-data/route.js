import { NextResponse } from 'next/server';
import mysql from 'mysql2/promise';

const dbConfig = {
  host: "bx3pfxrm50gusjwubkad-mysql.services.clever-cloud.com",
  user: "uwrirq5ogoshrzvd",
  password: "sQAL3kb7yfysGjY41vsY",
  database: "bx3pfxrm50gusjwubkad"
};

const roles = {
  'admin': 'المدير العام',
  'system_admin': 'مدير النظام',
  'account_manager': 'إدارة الحسابات',
  'issue_manager': 'إدارة الإصدار',
  'general_manager': 'متابعة المدير العام',
  'collection_manager': 'مدير تحصيل',
  'Collector': 'محصل'
};

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const collectorFilter = searchParams.get('collector');
    const userParam = searchParams.get('user');
    
    const user = userParam ? JSON.parse(userParam) : { username: 'غير معروف', role: 'ضيف', branch: '' };
    const added_by = user.username + " (" + (roles[user.role] || 'ضيف') + ")";
    const branch = user.branch || '';
    
    const connection = await mysql.createConnection(dbConfig);

    if (type === 'collectors') {
      let query = "SELECT id, fullName, username, branch FROM users WHERE role = 'Collector' AND isActive = 1";
      let queryParams = [];
      if (user.role !== 'admin' && branch) {
        query += " AND branch = ?";
        queryParams.push(branch);
      }
      query += " ORDER BY fullName";
      const [rows] = await connection.execute(query, queryParams);
      connection.end();
      return NextResponse.json(rows);
    } else if (type === 'operations') {
      let query = `
        SELECT 
          co.*,
          u.fullName as collector_name,
          u.branch as collector_branch
        FROM collector_operations co
        LEFT JOIN users u ON co.collector_id = u.id
        WHERE 1=1
      `;
      let queryParams = [];
      if (user.role !== 'admin' && branch) {
        query += ` AND co.branch = ? `;
        queryParams.push(branch);
      }
      if (collectorFilter) {
        query += ` AND u.fullName LIKE ? `;
        queryParams.push(`%${collectorFilter}%`);
      }
      query += ` ORDER BY co.registration_date DESC `;
      const [rows] = await connection.execute(query, queryParams);
      connection.end();
      return NextResponse.json(rows);
    } else if (type === 'records') {
      let query = `
        SELECT 
          cr.*,
          co.collector_name,
          co.branch as operation_branch
        FROM collection_records cr
        LEFT JOIN collector_operations co ON cr.operation_id = co.id
        WHERE 1=1
      `;
      let queryParams = [];
      if (user.role !== 'admin' && branch) {
        query += ` AND cr.branch = ? `;
        queryParams.push(branch);
      }
      if (collectorFilter) {
        query += ` AND co.collector_name LIKE ? `;
        queryParams.push(`%${collectorFilter}%`);
      }
      query += ` ORDER BY cr.collection_date DESC `;
      const [rows] = await connection.execute(query, queryParams);
      connection.end();
      return NextResponse.json(rows);
    } else {
      connection.end();
      return NextResponse.json(
        { status: 'error', message: 'نوع الطلب غير محدد' },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json(
      { status: 'error', message: 'حدث خطأ أثناء جلب البيانات' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const data = await request.json();
    const user = data.user || { username: 'غير معروف', role: 'ضيف', branch: '' };
    const added_by = user.username + " (" + (roles[user.role] || 'ضيف') + ")";
    const branch = user.branch || '';
    const connection = await mysql.createConnection(dbConfig);

    if (data.type === 'operation') {
      const {
        registrationDate, collectorId, issueMonth, notes, issued, receivedCount,
        installmentDiscount, externalCollection, cleanlinessCount, daysCount,
        collectionDays, collectionRate, countPercentage, remaining
      } = data;
      const [collector] = await connection.execute(
        `SELECT fullName FROM users WHERE id = ?`,
        [collectorId]
      );
      const collector_name = collector[0]?.fullName || 'غير معروف';
      const [result] = await connection.execute(
        `INSERT INTO collector_operations 
         (registration_date, collector_id, collector_name, issue_month, notes, issued, 
          received_count, installment_discount, external_collection, cleanliness_count, 
          days_count, collection_days, collection_rate, count_percentage, remaining, 
          created_by, branch) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          registrationDate, collectorId, collector_name, issueMonth, notes, issued,
          receivedCount, installmentDiscount, externalCollection, cleanlinessCount,
          daysCount, collectionDays, collectionRate, countPercentage, remaining,
          added_by, branch
        ]
      );
      connection.end();
      return NextResponse.json({
        status: 'success',
        message: 'تم إضافة عملية المحصل بنجاح',
        operationId: result.insertId
      });
    } else if (data.type === 'record') {
      const { operationId, collectionDate, collectedCount, supply, notes, attendance } = data;
      const [operation] = await connection.execute(
        `SELECT collector_name FROM collector_operations WHERE id = ?`,
        [operationId]
      );
      const collector_name = operation[0]?.collector_name || 'غير معروف';
      const [result] = await connection.execute(
        `INSERT INTO collection_records 
         (operation_id, collection_date, collector_name, collected_count, supply, 
          notes, attendance, created_by, branch) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [operationId, collectionDate, collector_name, collectedCount, supply, notes,
         attendance, added_by, branch]
      );
      connection.end();
      return NextResponse.json({
        status: 'success',
        message: 'تم إضافة سجل التحصيل بنجاح',
        recordId: result.insertId
      });
    } else {
      connection.end();
      return NextResponse.json(
        { status: 'error', message: 'نوع الطلب غير محدد' },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Error adding:', error);
    return NextResponse.json(
      { status: 'error', message: 'حدث خطأ أثناء إضافة البيانات' },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const data = await request.json();
    const user = data.user || { username: 'غير معروف', role: 'ضيف', branch: '' };
    const branch = user.branch || '';
    const connection = await mysql.createConnection(dbConfig);

    if (data.type === 'operation') {
      const {
        id, registrationDate, collectorId, issueMonth, notes, issued, receivedCount,
        installmentDiscount, externalCollection, cleanlinessCount, daysCount,
        collectionDays, collectionRate, countPercentage, remaining
      } = data;
      const [collector] = await connection.execute(
        `SELECT fullName FROM users WHERE id = ?`,
        [collectorId]
      );
      const collector_name = collector[0]?.fullName || 'غير معروف';
      let query = `
        UPDATE collector_operations 
        SET registration_date = ?, collector_id = ?, collector_name = ?, issue_month = ?, 
            notes = ?, issued = ?, received_count = ?, installment_discount = ?, 
            external_collection = ?, cleanliness_count = ?, days_count = ?, 
            collection_days = ?, collection_rate = ?, count_percentage = ?, 
            remaining = ?, updated_by = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `;
      let queryParams = [
        registrationDate, collectorId, collector_name, issueMonth, notes, issued,
        receivedCount, installmentDiscount, externalCollection, cleanlinessCount,
        daysCount, collectionDays, collectionRate, countPercentage, remaining,
        user.username + " (" + (roles[user.role] || 'ضيف') + ")", id
      ];
      if (user.role !== 'admin' && branch) {
        query += ` AND branch = ?`;
        queryParams.push(branch);
      }
      const [result] = await connection.execute(query, queryParams);
      connection.end();
      if (result.affectedRows === 0) {
        return NextResponse.json(
          { status: 'error', message: 'لم يتم العثور على العملية أو ليس لديك صلاحية لتعديلها' },
          { status: 404 }
        );
      }
      return NextResponse.json({
        status: 'success',
        message: 'تم تحديث عملية المحصل بنجاح'
      });
    } else if (data.type === 'record') {
      const { id, operationId, collectionDate, collectedCount, supply, notes, attendance } = data;
      const [operation] = await connection.execute(
        `SELECT collector_name FROM collector_operations WHERE id = ?`,
        [operationId]
      );
      const collector_name = operation[0]?.collector_name || 'غير معروف';
      let query = `
        UPDATE collection_records 
        SET operation_id = ?, collection_date = ?, collector_name = ?, collected_count = ?, 
            supply = ?, notes = ?, attendance = ?, updated_by = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `;
      let queryParams = [
        operationId, collectionDate, collector_name, collectedCount, supply, notes,
        attendance, user.username + " (" + (roles[user.role] || 'ضيف') + ")", id
      ];
      if (user.role !== 'admin' && branch) {
        query += ` AND branch = ?`;
        queryParams.push(branch);
      }
      const [result] = await connection.execute(query, queryParams);
      connection.end();
      if (result.affectedRows === 0) {
        return NextResponse.json(
          { status: 'error', message: 'لم يتم العثور على سجل التحصيل أو ليس لديك صلاحية لتعديله' },
          { status: 404 }
        );
      }
      return NextResponse.json({
        status: 'success',
        message: 'تم تحديث سجل التحصيل بنجاح'
      });
    } else {
      connection.end();
      return NextResponse.json(
        { status: 'error', message: 'نوع الطلب غير محدد' },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Error updating:', error);
    return NextResponse.json(
      { status: 'error', message: 'حدث خطأ أثناء تحديث البيانات' },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const type = searchParams.get('type');
    const userParam = searchParams.get('user');
    const user = userParam ? JSON.parse(userParam) : { username: 'غير معروف', role: 'ضيف', branch: '' };
    const branch = user.branch || '';

    if (!id || !type) {
      return NextResponse.json(
        { status: 'error', message: 'معرف العملية أو نوع الطلب مطلوب' },
        { status: 400 }
      );
    }

    const connection = await mysql.createConnection(dbConfig);

    if (type === 'operation') {
      const [records] = await connection.execute(
        `SELECT COUNT(*) as count FROM collection_records WHERE operation_id = ?${user.role !== 'admin' && branch ? ' AND branch = ?' : ''}`,
        user.role !== 'admin' && branch ? [id, branch] : [id]
      );
      if (records[0].count > 0) {
        connection.end();
        return NextResponse.json(
          { status: 'error', message: 'لا يمكن حذف العملية لأنها مرتبطة بسجلات تحصيل' },
          { status: 400 }
        );
      }
      let query = `DELETE FROM collector_operations WHERE id = ?`;
      let queryParams = [id];
      if (user.role !== 'admin' && branch) {
        query += ` AND branch = ?`;
        queryParams.push(branch);
      }
      const [result] = await connection.execute(query, queryParams);
      connection.end();
      if (result.affectedRows === 0) {
        return NextResponse.json(
          { status: 'error', message: 'لم يتم العثور على العملية أو ليس لديك صلاحية لحذفها' },
          { status: 404 }
        );
      }
      return NextResponse.json({
        status: 'success',
        message: 'تم حذف عملية المحصل بنجاح'
      });
    } else if (type === 'record') {
      let query = `DELETE FROM collection_records WHERE id = ?`;
      let queryParams = [id];
      if (user.role !== 'admin' && branch) {
        query += ` AND branch = ?`;
        queryParams.push(branch);
      }
      const [result] = await connection.execute(query, queryParams);
      connection.end();
      if (result.affectedRows === 0) {
        return NextResponse.json(
          { status: 'error', message: 'لم يتم العثور على سجل التحصيل أو ليس لديك صلاحية لحذفه' },
          { status: 404 }
        );
      }
      return NextResponse.json({
        status: 'success',
        message: 'تم حذف سجل التحصيل بنجاح'
      });
    } else {
      connection.end();
      return NextResponse.json(
        { status: 'error', message: 'نوع الطلب غير محدد' },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Error deleting:', error);
    return NextResponse.json(
      { status: 'error', message: 'حدث خطأ أثناء حذف البيانات' },
      { status: 500 }
    );
  }
}