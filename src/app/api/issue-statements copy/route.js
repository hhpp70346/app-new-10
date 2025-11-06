// app/api/issue-statements/route.js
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
    
    const user = userParam ? JSON.parse(userParam) : { username: 'غير معروف', role: 'ضيف' };
    const branch = user.branch || '';
    const sector = user.sector || '';
    
    connection = await mysql.createConnection(dbConfig);

    let query = `
      SELECT 
        *
      FROM issue_statements
      WHERE 1=1
    `;
    
    let queryParams = [];
    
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
    
    query += ` ORDER BY registration_date DESC, issue_month DESC `;

    const [rows] = await connection.execute(query, queryParams);

    return NextResponse.json(rows);
  } catch (error) {
    console.error('Error fetching issue statements:', error);
    return NextResponse.json(
      { status: 'error', message: 'حدث خطأ أثناء جلب بيانات بيان الإصدار' },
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
      issueMonth,
      area,
      newReceivedCount,
      newCollectedCount,
      oldReceivedCount,
      oldCollectedCount,
      oldIssued,
      newIssued,
      oldCollectedValue,
      newCollectedValue,
      notes
    } = data;

    const [result] = await connection.execute(
      `INSERT INTO issue_statements 
       (registration_date, sector, branch, issue_month, area, new_received_count, new_collected_count, 
        old_received_count, old_collected_count, old_issued, new_issued, old_collected_value, 
        new_collected_value, notes, created_by) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        registrationDate,
        sector,
        branch,
        issueMonth,
        area,
        newReceivedCount,
        newCollectedCount,
        oldReceivedCount,
        oldCollectedCount,
        oldIssued,
        newIssued,
        oldCollectedValue,
        newCollectedValue,
        notes,
        added_by
      ]
    );

    return NextResponse.json({
      status: 'success',
      message: 'تم إضافة بيان الإصدار بنجاح',
      statementId: result.insertId
    });
  } catch (error) {
    console.error('Error adding issue statement:', error);
    return NextResponse.json(
      { status: 'error', message: 'حدث خطأ أثناء إضافة بيان الإصدار' },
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
      issueMonth,
      area,
      newReceivedCount,
      newCollectedCount,
      oldReceivedCount,
      oldCollectedCount,
      oldIssued,
      newIssued,
      oldCollectedValue,
      newCollectedValue,
      notes
    } = data;

    let query = `
      UPDATE issue_statements 
      SET registration_date = ?, issue_month = ?, area = ?, 
          new_received_count = ?, new_collected_count = ?, old_received_count = ?, 
          old_collected_count = ?, old_issued = ?, new_issued = ?, 
          old_collected_value = ?, new_collected_value = ?, notes = ?
      WHERE id = ?
    `;
    
    let queryParams = [
      registrationDate,
      issueMonth,
      area,
      newReceivedCount,
      newCollectedCount,
      oldReceivedCount,
      oldCollectedCount,
      oldIssued,
      newIssued,
      oldCollectedValue,
      newCollectedValue,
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
        { status: 'error', message: 'لم يتم العثور على البيان أو ليس لديك صلاحية لتعديله' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      status: 'success',
      message: 'تم تحديث بيان الإصدار بنجاح'
    });
  } catch (error) {
    console.error('Error updating issue statement:', error);
    return NextResponse.json(
      { status: 'error', message: 'حدث خطأ أثناء تحديث بيان الإصدار' },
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
        { status: 'error', message: 'معرف البيان مطلوب' },
        { status: 400 }
      );
    }

    connection = await mysql.createConnection(dbConfig);

    let deleteQuery = `DELETE FROM issue_statements WHERE id = ?`;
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
        { status: 'error', message: 'لم يتم العثور على البيان أو ليس لديك صلاحية لحذفه' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      status: 'success',
      message: 'تم حذف بيان الإصدار بنجاح'
    });
  } catch (error) {
    console.error('Error deleting issue statement:', error);
    return NextResponse.json(
      { status: 'error', message: 'حدث خطأ أثناء حذف بيان الإصدار' },
      { status: 500 }
    );
  } finally {
    if (connection) await connection.end();
  }
}