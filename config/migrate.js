// Tự tạo các bảng bổ sung (VIP, đơn hàng, lịch sử xem) khi khởi động. Không đụng tới bảng cũ.
// Phần "@@SEED" (dữ liệu mẫu) chỉ chạy ở lần đầu, để không ghi đè thay đổi của admin sau này.
const fs = require('fs');
const path = require('path');
const db = require('./db');

const statements = (text) => text.split('\n').filter((l) => !l.trim().startsWith('--')).join('\n')
  .split(/;\s*(?:\r?\n|$)/).map((s) => s.trim())
  .filter((s) => s && !/^(USE|SET)\s/i.test(s)); // pool đã chọn DB + utf8mb4

exports.statements = statements;

exports.run = async () => {
  const [ddl, seed = ''] = fs.readFileSync(path.join(__dirname, '..', 'database', 'pro_addon.sql'), 'utf8').split(/^-- @@SEED.*$/m);
  const conn = await db.getConnection();
  try {
    const [[{ n }]] = await conn.query("SELECT COUNT(*) AS n FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = 'plans'");
    const fresh = n === 0;
    for (const stmt of statements(ddl)) await conn.query(stmt);
    if (fresh) for (const stmt of statements(seed)) await conn.query(stmt);
  } finally { conn.release(); }
};
