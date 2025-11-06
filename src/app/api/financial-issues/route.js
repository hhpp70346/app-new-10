// app/api/financial-issues/route.js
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
    const userParam = searchParams.get('user');
    const issueMonth = searchParams.get('issueMonth');
    const areaFrom = searchParams.get('areaFrom');
    const areaTo = searchParams.get('areaTo');
    
    const user = userParam ? JSON.parse(decodeURIComponent(userParam)) : { username: 'غير معروف', role: 'ضيف' };
    const branch = user.branch || '';
    const sector = user.sector || '';
    
    connection = await mysql.createConnection(dbConfig);

    let query = `
      SELECT 
        id,
        registration_date,
        sector,
        branch,
        issue_month,
        area,
        deducted_installments,
        old_arrears,
        new_issued,
        collected_arrears,
        new_collected,
        created_by,
        notes,
        created_at,
        updated_at
      FROM financial_issues
      WHERE 1=1
    `;
    
    let queryParams = [];
    
    // تطبيق صلاحيات المستخدم
    if (user.role !== 'admin') {
      if (branch && branch !== 'الكل') {
        query += ` AND branch = ? `;
        queryParams.push(branch);
      }
      if (sector && sector !== 'الكل') {
        query += ` AND sector = ? `;
        queryParams.push(sector);
      }
    }
    
    // تطبيق عوامل التصفية
    if (issueMonth) {
      query += ` AND issue_month LIKE ? `;
      queryParams.push(`%${issueMonth}%`);
    }
    
    if (areaFrom && areaTo) {
      query += ` AND area BETWEEN ? AND ? `;
      queryParams.push(areaFrom, areaTo);
    }
    
    query += ` ORDER BY registration_date DESC, issue_month DESC `;

    const [rows] = await connection.execute(query, queryParams);

    return NextResponse.json(rows);
  } catch (error) {
    console.error('Error fetching financial issues:', error);
    return NextResponse.json(
      { status: 'error', message: 'حدث خطأ أثناء جلب البيانات المالية' },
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
    
    if (!data.user) {
      return NextResponse.json(
        { status: 'error', message: 'بيانات المستخدم مطلوبة' },
        { status: 400 }
      );
    }
    
    const user = data.user;
    const added_by = user.username + " (" + (roles[user.role] || 'ضيف') + ")";
    const branch = user.branch || '';
    const sector = user.sector || '';
    
    connection = await mysql.createConnection(dbConfig);

    const {
      registrationDate,
      issueMonth,
      area,
      deductedInstallments = 0,
      oldArrears = 0,
      newIssued = 0,
      collectedArrears = 0,
      newCollected = 0,
      notes = ''
    } = data;

    // التحقق من البيانات المطلوبة
    if (!registrationDate || !issueMonth || !area) {
      return NextResponse.json(
        { status: 'error', message: 'جميع الحقول المطلوبة يجب ملؤها' },
        { status: 400 }
      );
    }

    const [result] = await connection.execute(
      `INSERT INTO financial_issues 
       (registration_date, sector, branch, issue_month, area, deducted_installments, 
        old_arrears, new_issued, collected_arrears, new_collected, notes, created_by) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        registrationDate,
        sector,
        branch,
        issueMonth,
        area,
        parseFloat(deductedInstallments) || 0,
        parseFloat(oldArrears) || 0,
        parseFloat(newIssued) || 0,
        parseFloat(collectedArrears) || 0,
        parseFloat(newCollected) || 0,
        notes,
        added_by
      ]
    );

    return NextResponse.json({
      status: 'success',
      message: 'تم إضافة البيانات المالية بنجاح',
      issueId: result.insertId
    });
  } catch (error) {
    console.error('Error adding financial issue:', error);
    return NextResponse.json(
      { status: 'error', message: 'حدث خطأ أثناء إضافة البيانات المالية' },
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
    
    if (!data.user) {
      return NextResponse.json(
        { status: 'error', message: 'بيانات المستخدم مطلوبة' },
        { status: 400 }
      );
    }
    
    const user = data.user;
    const branch = user.branch || '';
    const sector = user.sector || '';
    
    connection = await mysql.createConnection(dbConfig);

    const {
      id,
      registrationDate,
      issueMonth,
      area,
      deductedInstallments = 0,
      oldArrears = 0,
      newIssued = 0,
      collectedArrears = 0,
      newCollected = 0,
      notes = ''
    } = data;

    if (!id) {
      return NextResponse.json(
        { status: 'error', message: 'معرف السجل مطلوب' },
        { status: 400 }
      );
    }

    let query = `
      UPDATE financial_issues 
      SET registration_date = ?, issue_month = ?, area = ?, 
          deducted_installments = ?, old_arrears = ?, new_issued = ?,
          collected_arrears = ?, new_collected = ?, notes = ?
      WHERE id = ?
    `;
    
    let queryParams = [
      registrationDate,
      issueMonth,
      area,
      parseFloat(deductedInstallments) || 0,
      parseFloat(oldArrears) || 0,
      parseFloat(newIssued) || 0,
      parseFloat(collectedArrears) || 0,
      parseFloat(newCollected) || 0,
      notes,
      id
    ];
    
    // تطبيق صلاحيات المستخدم في التحديث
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
        { status: 'error', message: 'لم يتم العثور على السجل أو ليس لديك صلاحية لتعديله' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      status: 'success',
      message: 'تم تحديث البيانات المالية بنجاح'
    });
  } catch (error) {
    console.error('Error updating financial issue:', error);
    return NextResponse.json(
      { status: 'error', message: 'حدث خطأ أثناء تحديث البيانات المالية' },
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
    
    if (!id) {
      return NextResponse.json(
        { status: 'error', message: 'معرف السجل مطلوب' },
        { status: 400 }
      );
    }

    if (!userParam) {
      return NextResponse.json(
        { status: 'error', message: 'بيانات المستخدم مطلوبة' },
        { status: 400 }
      );
    }
    
    const user = JSON.parse(decodeURIComponent(userParam));
    const branch = user.branch || '';
    const sector = user.sector || '';

    connection = await mysql.createConnection(dbConfig);

    let deleteQuery = `DELETE FROM financial_issues WHERE id = ?`;
    let deleteParams = [id];
    
    // تطبيق صلاحيات المستخدم في الحذف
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
        { status: 'error', message: 'لم يتم العثور على السجل أو ليس لديك صلاحية لحذفه' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      status: 'success',
      message: 'تم حذف السجل المالي بنجاح'
    });
  } catch (error) {
    console.error('Error deleting financial issue:', error);
    return NextResponse.json(
      { status: 'error', message: 'حدث خطأ أثناء حذف السجل المالي' },
      { status: 500 }
    );
  } finally {
    if (connection) await connection.end();
  }
}