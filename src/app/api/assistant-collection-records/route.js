// assistant-collection-records/route.js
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
        acr.*, 
        ao.assistant_name, 
        ao.branch as operation_branch,
        ao.sector as operation_sector 
      FROM assistant_collection_records acr 
      LEFT JOIN assistant_operations ao ON acr.operation_id = ao.id 
      WHERE 1=1
    `;
    let queryParams = [];

    if (user.role !== 'admin') {
      if (branch && branch !== 'الكل') {
        query += ` AND acr.branch = ? `;
        queryParams.push(branch);
      }
      if (sector && sector !== 'الكل') {
        query += ` AND acr.sector = ? `;
        queryParams.push(sector);
      }
    }

    if (assistantFilter) {
      query += ` AND ao.assistant_name LIKE ? `;
      queryParams.push(`%${assistantFilter}%`);
    }

    query += ` ORDER BY acr.collection_date DESC `;

    const [rows] = await connection.execute(query, queryParams);

    return NextResponse.json(rows);
  } catch (error) {
    console.error('Error fetching assistant collection records:', error);
    return NextResponse.json(
      { status: 'error', message: 'حدث خطأ أثناء جلب سجلات تحصيل المساعدين' },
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
    const added_by = `${user.username} (${roles[user.role] || 'ضيف'})`;
    const branch = user.branch || '';
    const sector = user.sector || '';

    connection = await mysql.createConnection(dbConfig);

    const { operationId, collectionDate, collectedCount, supply, attendance, notes } = data;

    const [operationRows] = await connection.execute(
      `SELECT assistant_name, branch, sector FROM assistant_operations WHERE id = ?`,
      [operationId]
    );

    const assistant_name = operationRows[0]?.assistant_name || 'غير معروف';
    const operation_branch = operationRows[0]?.branch || '';
    const operation_sector = operationRows[0]?.sector || '';

    const [result] = await connection.execute(
      `INSERT INTO assistant_collection_records 
        (operation_id, collection_date, collected_count, supply, attendance, notes, created_by, branch, sector, assistant_name) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [operationId, collectionDate, collectedCount, supply, attendance, notes, added_by, branch, sector, assistant_name]
    );

    return NextResponse.json({
      status: 'success',
      message: 'تم إضافة سجل تحصيل المساعد بنجاح',
      recordId: result.insertId
    });
  } catch (error) {
    console.error('Error adding assistant collection record:', error);
    return NextResponse.json(
      { status: 'error', message: 'حدث خطأ أثناء إضافة سجل تحصيل المساعد' },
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

    const { id, operationId, collectionDate, collectedCount, supply, attendance, notes } = data;

    const [operationRows] = await connection.execute(
      `SELECT assistant_name FROM assistant_operations WHERE id = ?`,
      [operationId]
    );

    const assistant_name = operationRows[0]?.assistant_name || 'غير معروف';

    let query = `
      UPDATE assistant_collection_records 
      SET operation_id = ?, collection_date = ?, collected_count = ?, supply = ?, 
          attendance = ?, notes = ?, assistant_name = ? 
      WHERE id = ?
    `;
    let queryParams = [
      operationId,
      collectionDate,
      collectedCount,
      supply,
      attendance,
      notes,
      assistant_name,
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
        { status: 'error', message: 'لم يتم العثور على سجل التحصيل أو ليس لديك صلاحية لتعديله' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      status: 'success',
      message: 'تم تحديث سجل تحصيل المساعد بنجاح'
    });
  } catch (error) {
    console.error('Error updating assistant collection record:', error);
    return NextResponse.json(
      { status: 'error', message: 'حدث خطأ أثناء تحديث سجل تحصيل المساعد' },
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
        { status: 'error', message: 'معرف سجل التحصيل مطلوب' },
        { status: 400 }
      );
    }

    connection = await mysql.createConnection(dbConfig);

    let query = `DELETE FROM assistant_collection_records WHERE id = ?`;
    let queryParams = [id];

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
        { status: 'error', message: 'لم يتم العثور على سجل التحصيل أو ليس لديك صلاحية لحذفه' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      status: 'success',
      message: 'تم حذف سجل تحصيل المساعد بنجاح'
    });
  } catch (error) {
    console.error('Error deleting assistant collection record:', error);
    return NextResponse.json(
      { status: 'error', message: 'حدث خطأ أثناء حذف سجل تحصيل المساعد' },
      { status: 500 }
    );
  } finally {
    if (connection) await connection.end();
  }
}