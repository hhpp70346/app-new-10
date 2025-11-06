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
    const collectorFilter = searchParams.get('collector');
    const userParam = searchParams.get('user');

    const user = userParam ? JSON.parse(userParam) : { username: 'غير معروف', role: 'ضيف' };
    const branch = user.branch || '';
    const sector = user.sector || '';

    connection = await mysql.createConnection(dbConfig);

    let query = `
      SELECT 
        cr.*, 
        co.collector_name, 
        co.branch as operation_branch,
        co.sector as operation_sector
      FROM collection_records cr 
      LEFT JOIN collector_operations co ON cr.operation_id = co.id 
      WHERE 1=1
    `;
    let queryParams = [];

    if (user.role !== 'admin') {
      if (branch && branch !== 'الكل') {
        query += ` AND cr.branch = ? `;
        queryParams.push(branch);
      }
      if (sector && sector !== 'الكل') {
        query += ` AND cr.sector = ? `;
        queryParams.push(sector);
      }
    }

    if (collectorFilter) {
      query += ` AND co.collector_name LIKE ? `;
      queryParams.push(`%${collectorFilter}%`);
    }

    query += ` ORDER BY cr.collection_date DESC `;

    const [rows] = await connection.execute(query, queryParams);

    return NextResponse.json(rows);
  } catch (error) {
    console.error('Error fetching collection records:', error);
    return NextResponse.json(
      { status: 'error', message: 'حدث خطأ أثناء جلب سجلات التحصيل' },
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
      `SELECT collector_name, branch, sector FROM collector_operations WHERE id = ?`,
      [operationId]
    );

    const collector_name = operationRows[0]?.collector_name || 'غير معروف';
    const operation_branch = operationRows[0]?.branch || '';
    const operation_sector = operationRows[0]?.sector || '';

    const [result] = await connection.execute(
      `INSERT INTO collection_records 
        (operation_id, collection_date, collected_count, supply, attendance, notes, created_by, branch, sector, collector_name) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [operationId, collectionDate, collectedCount, supply, attendance, notes, added_by, branch, sector, collector_name]
    );

    return NextResponse.json({
      status: 'success',
      message: 'تم إضافة سجل التحصيل بنجاح',
      recordId: result.insertId
    });
  } catch (error) {
    console.error('Error adding collection record:', error);
    return NextResponse.json(
      { status: 'error', message: 'حدث خطأ أثناء إضافة سجل التحصيل' },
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
      `SELECT collector_name FROM collector_operations WHERE id = ?`,
      [operationId]
    );

    const collector_name = operationRows[0]?.collector_name || 'غير معروف';

    let query = `
      UPDATE collection_records 
      SET operation_id = ?, collection_date = ?, collected_count = ?, supply = ?, 
          attendance = ?, notes = ?, collector_name = ? 
      WHERE id = ?
    `;
    let queryParams = [
      operationId,
      collectionDate,
      collectedCount,
      supply,
      attendance,
      notes,
      collector_name,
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
      message: 'تم تحديث سجل التحصيل بنجاح'
    });
  } catch (error) {
    console.error('Error updating collection record:', error);
    return NextResponse.json(
      { status: 'error', message: 'حدث خطأ أثناء تحديث سجل التحصيل' },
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

    let query = `DELETE FROM collection_records WHERE id = ?`;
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
      message: 'تم حذف سجل التحصيل بنجاح'
    });
  } catch (error) {
    console.error('Error deleting collection record:', error);
    return NextResponse.json(
      { status: 'error', message: 'حدث خطأ أثناء حذف سجل التحصيل' },
      { status: 500 }
    );
  } finally {
    if (connection) await connection.end();
  }
}