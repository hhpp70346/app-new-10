import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root', // غيرها حسب إعداداتك
  password: '', // غيرها حسب إعداداتك
  database: 'a1',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

export default pool;