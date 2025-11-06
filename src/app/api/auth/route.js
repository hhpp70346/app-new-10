// route.js
// app/api/auth/route.js
import mysql from 'mysql2/promise';
import { NextResponse } from 'next/server';

// تكوين اتصال قاعدة البيانات
const dbConfig = {
  host: "bx3pfxrm50gusjwubkad-mysql.services.clever-cloud.com",
  user: "uwrirq5ogoshrzvd",
  password: "sQAL3kb7yfysGjY41vsY",
  database: "bx3pfxrm50gusjwubkad"
};

export async function POST(request) {
  const { action, ...data } = await request.json();

  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);

    switch (action) {
      case 'login':
        return await handleLogin(connection, data);
      case 'getSectors':
        return await getSectors(connection, data.username);
      case 'getBranchesBySector':
        return await getBranchesBySector(connection, data.sector, data.username);
      case 'getUsersBySectorBranch':
        return await getUsersBySectorBranch(connection, data.sector, data.branch);
      case 'getUserStatus':
        return await getUserStatus(connection, data.userId);
      case 'changeSectorBranch':
        return await changeUserSectorBranch(connection, data);
      default:
        return NextResponse.json(
          { success: false, message: 'Invalid action' },
          { status: 400 }
        );
    }
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  } finally {
    if (connection) connection.end();
  }
}

async function handleLogin(connection, { username, password, sector, branch }) {
  // التحقق من القطاعات المتاحة لهذا المستخدم
  const [sectors] = await connection.execute(
    "SELECT DISTINCT sector FROM users WHERE username = ?",
    [username]
  );

  const sectorNames = sectors.map(s => s.sector);

  if (sectorNames.length > 1 && !sector) {
    return NextResponse.json({
      success: false,
      multiple_sectors: true,
      sectors: sectorNames,
      message: "يرجى اختيار القطاع."
    });
  }

  // إذا كان هناك قطاع واحد، تحقق من الفروع المتاحة
  const selectedSector = sector || sectorNames[0];
  const [branches] = await connection.execute(
    "SELECT DISTINCT branch FROM users WHERE username = ? AND sector = ?",
    [username, selectedSector]
  );

  const branchNames = branches.map(b => b.branch);

  if (branchNames.length > 1 && !branch) {
    return NextResponse.json({
      success: false,
      multiple_branches: true,
      sector: selectedSector,
      branches: branchNames,
      message: "يرجى اختيار الفرع."
    });
  }

  // التحقق من بيانات الدخول
  const [users] = await connection.execute(
    "SELECT id, username, role, isActive, sector, branch FROM users WHERE username = ? AND password = ? AND sector = ? AND branch = ?",
    [username, password, selectedSector, branch || branchNames[0]]
  );

  if (users.length === 0) {
    return NextResponse.json(
      { success: false, message: "اسم المستخدم أو كلمة المرور غير صحيحة." },
      { status: 401 }
    );
  }

  const user = users[0];

  if (user.isActive === 0) {
    return NextResponse.json({
      success: false,
      message: "حسابك غير مفعل. يرجى الاتصال بالمسؤول."
    });
  }

  // تحديد الصفحة المستهدفة بناءً على الدور
  const redirect = {
    admin: '/admin',
    system_admin: '/system-admin',
    account_manager: '/account-manager',
    issue_manager: '/issue-manager',
    general_manager: '/general_manager',
    collection_manager: '/collection_manager',
    revenue_review: '/revenue-review',
    Collector: '/collector',
    assistant: '/assistant'
  }[user.role] || '/';

  return NextResponse.json({
    success: true,
    redirect,
    user: {
      id: user.id,
      username: user.username,
      role: user.role,
      sector: user.sector,
      branch: user.branch,
      isActive: user.isActive
    }
  });
}

async function getSectors(connection, username = null) {
  let query = "SELECT DISTINCT sector FROM users ORDER BY sector";
  let params = [];
  
  if (username) {
    query = "SELECT DISTINCT sector FROM users WHERE username = ? ORDER BY sector";
    params = [username];
  }
  
  const [sectors] = await connection.execute(query, params);
  return NextResponse.json(sectors.map(s => s.sector));
}

async function getBranchesBySector(connection, sector, username = null) {
  let query;
  let params = [];

  if (sector && sector !== "الكل") {
    query = "SELECT DISTINCT branch FROM users WHERE sector = ?";
    params.push(sector);
    if (username) {
      query += " AND username = ?";
      params.push(username);
    }
    query += " ORDER BY branch";
  } else {
    query = "SELECT DISTINCT branch FROM users";
    if (username) {
      query += " WHERE username = ?";
      params.push(username);
    }
    query += " ORDER BY branch";
  }

  const [branches] = await connection.execute(query, params);
  return NextResponse.json(branches.map(b => b.branch));
}

async function getUsersBySectorBranch(connection, sector, branch) {
  // استبعاد المستخدمين ذوي صلاحية "محصل" (Collector) أو "مساعد" (assistant)
  const [users] = await connection.execute(
    "SELECT username FROM users WHERE sector = ? AND branch = ? AND role NOT IN ('Collector', 'assistant') ORDER BY username",
    [sector, branch]
  );
  return NextResponse.json(users.map(u => u.username));
}

async function getUserStatus(connection, userId) {
  const [users] = await connection.execute(
    "SELECT isActive FROM users WHERE id = ?",
    [userId]
  );
  
  if (users.length === 0) {
    return NextResponse.json(
      { success: false, message: "المستخدم غير موجود" },
      { status: 404 }
    );
  }
  
  return NextResponse.json({
    success: true,
    isActive: users[0].isActive
  });
}

async function changeUserSectorBranch(connection, { username, sector, branch }) {
  // التحقق من وجود المستخدم في القطاع والفرع الجديد (مع دعم "الكل")
  let query = "SELECT id, role, isActive FROM users WHERE username = ?";
  let params = [username];

  if (sector !== "الكل") {
    query += " AND sector = ?";
    params.push(sector);
  }

  if (branch !== "الكل") {
    query += " AND branch = ?";
    params.push(branch);
  }

  query += " LIMIT 1";

  const [users] = await connection.execute(query, params);
  
  if (users.length === 0) {
    return NextResponse.json(
      { success: false, message: "المستخدم غير موجود في هذا القطاع والفرع" },
      { status: 404 }
    );
  }
  
  const user = users[0];
  
  if (user.isActive === 0) {
    return NextResponse.json(
      { success: false, message: "الحساب غير مفعل في هذا القطاع والفرع" },
      { status: 403 }
    );
  }
  
  return NextResponse.json({
    success: true,
    user: {
      id: user.id,
      username,
      role: user.role,
      sector,
      branch,
      isActive: user.isActive
    }
  });
}