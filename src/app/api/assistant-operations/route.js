// assistant-operations/route.js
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
  'Collector': 'محصل',
  'assistant': 'مساعدات'
};

export async function GET(request) {
  let connection;
  try {
    const { searchParams } = new URL(request.url);
    const assistantFilter = searchParams.get('assistant');
    const userParam = searchParams.get('user');
    
    const user = userParam ? JSON.parse(userParam) : { username: 'غير معروف', role: 'ضيف' };
    const branch = user.branch || '';
    const sector = user.sector || '';
    
    connection = await mysql.createConnection(dbConfig);

    let query = `
      SELECT 
        ao.*,
        u.fullName as assistant_name,
        u.branch as assistant_branch,
        u.sector as assistant_sector
      FROM assistant_operations ao
      LEFT JOIN users u ON ao.assistant_id = u.id
      WHERE 1=1
    `;
    
    let queryParams = [];
    
    if (user.role !== 'admin') {
      if (branch && branch !== 'الكل') {
        query += ` AND ao.branch = ? `;
        queryParams.push(branch);
      }
      if (sector && sector !== 'الكل') {
        query += ` AND ao.sector = ? `;
        queryParams.push(sector);
      }
    }
    
    if (assistantFilter) {
      query += ` AND u.fullName LIKE ? `;
      queryParams.push(`%${assistantFilter}%`);
    }
    
    query += ` ORDER BY ao.registration_date DESC `;

    const [rows] = await connection.execute(query, queryParams);

    return NextResponse.json(rows);
  } catch (error) {
    console.error('Error fetching assistant operations:', error);
    return NextResponse.json(
      { status: 'error', message: 'حدث خطأ أثناء جلب بيانات عمليات المساعدين' },
      { status: 500 }
    );
  } finally {
    if (connection) await connection.end();
  }
}

export async function POST(request) {
  let connection;
  try {
    const data = await request.json();
    
    const user = data.user || { username: 'غير معروف', role: 'ضيف', branch: '', sector: '' };
    const added_by = user.username + " (" + (roles[user.role] || 'ضيف') + ")";
    const branch = user.branch || '';
    const sector = user.sector || '';
    
    connection = await mysql.createConnection(dbConfig);

    const {
      registrationDate,
      assistantId,
      issueMonth,
      installmentDiscount,
      externalCollection,
      newCount,
      oldCount,
      oldValue,
      cleanlinessCount,
      daysCount,
      receivedCount,
      issued,
      notes
    } = data;

    const [assistant] = await connection.execute(
      `SELECT fullName, branch, sector FROM users WHERE id = ?`,
      [assistantId]
    );
    
    const assistant_name = assistant[0]?.fullName || 'غير معروف';
    const assistant_branch = assistant[0]?.branch || '';
    const assistant_sector = assistant[0]?.sector || '';

    const [result] = await connection.execute(
      `INSERT INTO assistant_operations 
       (registration_date, assistant_id, issue_month, assistant_name, installment_discount, external_collection, 
        new_count, old_count, old_value, cleanliness_count, days_count, received_count, issued, notes, created_by, branch, sector) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        registrationDate,
        assistantId,
        issueMonth,
        assistant_name,
        installmentDiscount,
        externalCollection,
        newCount,
        oldCount,
        oldValue,
        cleanlinessCount,
        daysCount,
        receivedCount,
        issued,
        notes,
        added_by,
        branch,
        sector
      ]
    );

    return NextResponse.json({
      status: 'success',
      message: 'تم إضافة عملية المساعد بنجاح',
      operationId: result.insertId
    });
  } catch (error) {
    console.error('Error adding assistant operation:', error);
    return NextResponse.json(
      { status: 'error', message: 'حدث خطأ أثناء إضافة عملية المساعد' },
      { status: 500 }
    );
  } finally {
    if (connection) await connection.end();
  }
}

export async function PUT(request) {
  let connection;
  try {
    const data = await request.json();
    
    const user = data.user || { username: 'غير معروف', role: 'ضيف', branch: '', sector: '' };
    const branch = user.branch || '';
    const sector = user.sector || '';
    
    connection = await mysql.createConnection(dbConfig);

    const {
      id,
      registrationDate,
      assistantId,
      issueMonth,
      installmentDiscount,
      externalCollection,
      newCount,
      oldCount,
      oldValue,
      cleanlinessCount,
      daysCount,
      receivedCount,
      issued,
      notes
    } = data;

    const [assistant] = await connection.execute(
      `SELECT fullName FROM users WHERE id = ?`,
      [assistantId]
    );
    
    const assistant_name = assistant[0]?.fullName || 'غير معروف';

    let query = `
      UPDATE assistant_operations 
      SET registration_date = ?, assistant_id = ?, issue_month = ?, assistant_name = ?, 
          installment_discount = ?, external_collection = ?, new_count = ?, old_count = ?, old_value = ?,
          cleanliness_count = ?, days_count = ?, received_count = ?, issued = ?, notes = ?
      WHERE id = ?
    `;
    
    let queryParams = [
      registrationDate,
      assistantId,
      issueMonth,
      assistant_name,
      installmentDiscount,
      externalCollection,
      newCount,
      oldCount,
      oldValue,
      cleanlinessCount,
      daysCount,
      receivedCount,
      issued,
      notes,
      id
    ];
    
    if (user.role !== 'admin') {
      if (branch && branch !== 'الكل') {
        query += ` AND branch = ?`;
        queryParams.push(branch);
      }
      if (sector && sector !== 'الكل') {
        query += ` AND sector = ?`;
        queryParams.push(sector);
      }
    }

    const [result] = await connection.execute(query, queryParams);

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { status: 'error', message: 'لم يتم العثور على العملية أو ليس لديك صلاحية لتعديلها' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      status: 'success',
      message: 'تم تحديث عملية المساعد بنجاح'
    });
  } catch (error) {
    console.error('Error updating assistant operation:', error);
    return NextResponse.json(
      { status: 'error', message: 'حدث خطأ أثناء تحديث عملية المساعد' },
      { status: 500 }
    );
  } finally {
    if (connection) await connection.end();
  }
}

export async function DELETE(request) {
  let connection;
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const userParam = searchParams.get('user');
    
    const user = userParam ? JSON.parse(userParam) : { username: 'غير معروف', role: 'ضيف', branch: '', sector: '' };
    const branch = user.branch || '';
    const sector = user.sector || '';

    if (!id) {
      return NextResponse.json(
        { status: 'error', message: 'معرف العملية مطلوب' },
        { status: 400 }
      );
    }

    connection = await mysql.createConnection(dbConfig);

    let checkQuery = `
      SELECT COUNT(*) as count 
      FROM assistant_collection_records 
      WHERE operation_id = ?
    `;
    
    let checkParams = [id];
    
    if (user.role !== 'admin') {
      if (branch && branch !== 'الكل') {
        checkQuery += ` AND branch = ?`;
        checkParams.push(branch);
      }
      if (sector && sector !== 'الكل') {
        checkQuery += ` AND sector = ?`;
        checkParams.push(sector);
      }
    }

    const [records] = await connection.execute(checkQuery, checkParams);

    if (records[0].count > 0) {
      return NextResponse.json(
        { status: 'error', message: 'لا يمكن حذف العملية لأنها مرتبطة بسجلات تحصيل' },
        { status: 400 }
      );
    }

    let deleteQuery = `DELETE FROM assistant_operations WHERE id = ?`;
    let deleteParams = [id];
    
    if (user.role !== 'admin') {
      if (branch && branch !== 'الكل') {
        deleteQuery += ` AND branch = ?`;
        deleteParams.push(branch);
      }
      if (sector && sector !== 'الكل') {
        deleteQuery += ` AND sector = ?`;
        deleteParams.push(sector);
      }
    }

    const [result] = await connection.execute(deleteQuery, deleteParams);

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { status: 'error', message: 'لم يتم العثور على العملية أو ليس لديك صلاحية لحذفها' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      status: 'success',
      message: 'تم حذف عملية المساعد بنجاح'
    });
  } catch (error) {
    console.error('Error deleting assistant operation:', error);
    return NextResponse.json(
      { status: 'error', message: 'حدث خطأ أثناء حذف عملية المساعد' },
      { status: 500 }
    );
  } finally {
    if (connection) await connection.end();
  }
}