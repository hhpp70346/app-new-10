// assistants/route.js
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
    const url = new URL(request.url);
    const userParam = url.searchParams.get('user');
    const user = userParam ? JSON.parse(userParam) : { username: 'غير معروف', role: 'ضيف' };
    
    const branch = user.branch || '';
    const sector = user.sector || '';

    connection = await mysql.createConnection(dbConfig);

    let query = "SELECT id, fullName, username, branch, sector FROM users WHERE role = 'assistant' AND isActive = 1";
    let queryParams = [];

    if (user.role !== 'admin') {
      if (branch && branch !== 'الكل') {
        query += " AND branch = ?";
        queryParams.push(branch);
      }
      if (sector && sector !== 'الكل') {
        query += " AND sector = ?";
        queryParams.push(sector);
      }
    }

    query += " ORDER BY fullName";

    const [rows] = await connection.execute(query, queryParams);

    return NextResponse.json(rows);
  } catch (error) {
    console.error('Error fetching assistants:', error);
    return NextResponse.json(
      { status: 'error', message: 'حدث خطأ أثناء جلب بيانات المساعدين' },
      { status: 500 }
    );
  } finally {
    if (connection) await connection.end();
  }
}