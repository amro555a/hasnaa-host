const { Pool } = require('pg');

let pool;

if (process.env.DATABASE_URL) {
  // Production: PostgreSQL
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });
} else {
  // Development: SQLite fallback
  const Database = require('better-sqlite3');
  const path = require('path');
  const db = new Database(path.join(__dirname, 'hasnaa.db'));
  db.pragma('journal_mode = WAL');
  
  // Wrap SQLite to mimic pg interface
  pool = {
    query: async (text, params) => {
      try {
        if (text.trim().toUpperCase().startsWith('SELECT')) {
          const stmt = db.prepare(text);
          const result = params ? stmt.all(...params) : stmt.all();
          return { rows: result };
        } else {
          const stmt = db.prepare(text);
          const info = params ? stmt.run(...params) : stmt.run();
          return { rows: [], rowCount: info.changes };
        }
      } catch (e) {
        return { rows: [] };
      }
    }
  };
}

// Helper to make queries
async function query(text, params) {
  return pool.query(text, params);
}

async function init() {
  const isPostgres = !!process.env.DATABASE_URL;
  const idType = isPostgres ? 'SERIAL PRIMARY KEY' : 'INTEGER PRIMARY KEY AUTOINCREMENT';
  const tsType = isPostgres ? 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP' : 'DATETIME DEFAULT CURRENT_TIMESTAMP';
  
  await query(`
    CREATE TABLE IF NOT EXISTS admins (
      id ${idType},
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      created_at ${tsType}
    )
  `);
  
  await query(`
    CREATE TABLE IF NOT EXISTS plans (
      id ${idType},
      name TEXT NOT NULL,
      price REAL NOT NULL,
      period TEXT DEFAULT 'شهر',
      storage TEXT,
      bandwidth TEXT,
      websites TEXT,
      email TEXT,
      support TEXT,
      features TEXT,
      popular INTEGER DEFAULT 0,
      icon TEXT DEFAULT '🚀',
      color TEXT DEFAULT '#a855f7',
      order_num INTEGER DEFAULT 0,
      created_at ${tsType}
    )
  `);
  
  await query(`
    CREATE TABLE IF NOT EXISTS services (
      id ${idType},
      title TEXT NOT NULL,
      description TEXT,
      icon TEXT,
      color TEXT,
      order_num INTEGER DEFAULT 0
    )
  `);
  
  await query(`
    CREATE TABLE IF NOT EXISTS testimonials (
      id ${idType},
      name TEXT NOT NULL,
      role TEXT,
      message TEXT,
      avatar TEXT,
      rating INTEGER DEFAULT 5
    )
  `);
  
  await query(`
    CREATE TABLE IF NOT EXISTS features (
      id ${idType},
      title TEXT NOT NULL,
      description TEXT,
      icon TEXT,
      color TEXT
    )
  `);
  
  await query(`
    CREATE TABLE IF NOT EXISTS messages (
      id ${idType},
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT,
      message TEXT NOT NULL,
      read INTEGER DEFAULT 0,
      created_at ${tsType}
    )
  `);
  
  await query(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT
    )
  `);

  // Check admin
  const adminCheck = await query('SELECT COUNT(*) as count FROM admins');
  if (parseInt(adminCheck.rows[0].count) === 0) {
    const bcrypt = require('bcryptjs');
    const hashed = bcrypt.hashSync('admin123', 10);
    await query('INSERT INTO admins (username, password) VALUES ($1, $2)', ['admin', hashed]);
    console.log('✅ Admin created: admin / admin123');
  }
  
  // Check plans
  const plansCheck = await query('SELECT COUNT(*) as count FROM plans');
  if (parseInt(plansCheck.rows[0].count) === 0) {
    const defaultPlans = [
      { name: 'الخطة الأساسية', price: 5, storage: '10 GB SSD', bandwidth: '100 GB', websites: '1', email: '5', support: '24/7', features: ['شهادة SSL مجانية', 'حماية DDoS', 'لوحة تحكم cPanel', 'نسخ احتياطي أسبوعي'], popular: 0, icon: '⚡', color: '#06b6d4', order_num: 1 },
      { name: 'خطة احترافية', price: 15, storage: '50 GB NVMe', bandwidth: '500 GB', websites: '10', email: '50', support: '24/7 أولوية', features: ['كل مميزات الأساسية', 'دومين مجاني', 'CDN عالمي', 'نسخ احتياطي يومي', 'دعم أولوية'], popular: 1, icon: '🚀', color: '#a855f7', order_num: 2 },
      { name: 'خطة المشاريع', price: 35, storage: '200 GB NVMe', bandwidth: 'غير محدود', websites: 'غير محدود', email: 'غير محدود', support: '24/7 VIP', features: ['كل مميزات الاحترافية', 'IP مخصص', 'موارد مخصصة', 'سيرفر خاص', 'استشارة تقنية'], popular: 0, icon: '💎', color: '#ec4899', order_num: 3 }
    ];
    
    for (const p of defaultPlans) {
      await query(
        `INSERT INTO plans (name, price, storage, bandwidth, websites, email, support, features, popular, icon, color, order_num) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
        [p.name, p.price, p.storage, p.bandwidth, p.websites, p.email, p.support, JSON.stringify(p.features), p.popular, p.icon, p.color, p.order_num]
      );
    }
  }
  
  // Default services
  const servicesCheck = await query('SELECT COUNT(*) as count FROM services');
  if (parseInt(servicesCheck.rows[0].count) === 0) {
    const services = [
      { title: 'استضافة مشتركة', description: 'استضافة سريعة وموثوقة لمواقعك', icon: '🌐', color: '#a855f7', order_num: 1 },
      { title: 'سيرفرات VPS', description: 'موارد مخصصة وأداء عالي', icon: '🖥️', color: '#06b6d4', order_num: 2 },
      { title: 'سيرفرات ألعاب', description: 'سيرفرات مخصصة للألعاب مع ping منخفض', icon: '🎮', color: '#ec4899', order_num: 3 },
      { title: 'دومينات', description: 'تسجيل دومينات بأسعار منافسة', icon: '🏷️', color: '#10b981', order_num: 4 }
    ];
    for (const s of services) {
      await query('INSERT INTO services (title, description, icon, color, order_num) VALUES ($1, $2, $3, $4, $5)', [s.title, s.description, s.icon, s.color, s.order_num]);
    }
  }
  
  // Default features
  const featuresCheck = await query('SELECT COUNT(*) as count FROM features');
  if (parseInt(featuresCheck.rows[0].count) === 0) {
    const features = [
      { title: 'سرعة خارقة', description: 'أقراص NVMe SSD وأحدث التقنيات', icon: '⚡', color: '#fbbf24' },
      { title: 'حماية متقدمة', description: 'حماية DDoS وSSL مجاني', icon: '🛡️', color: '#a855f7' },
      { title: 'دعم فني 24/7', description: 'فريق دعم متخصص متواجد دائماً', icon: '💬', color: '#06b6d4' },
      { title: 'ضمان 99.9%', description: 'وقت تشغيل مضمون لموقعك', icon: '✅', color: '#10b981' }
    ];
    for (const f of features) {
      await query('INSERT INTO features (title, description, icon, color) VALUES ($1, $2, $3, $4)', [f.title, f.description, f.icon, f.color]);
    }
  }
  
  // Default testimonials
  const testimonialsCheck = await query('SELECT COUNT(*) as count FROM testimonials');
  if (parseInt(testimonialsCheck.rows[0].count) === 0) {
    const testimonials = [
      { name: 'أحمد محمد', role: 'مطور ويب', message: 'أفضل استضافة استخدمتها! السرعة خيالية والدعم ممتاز.', avatar: '👨‍💻', rating: 5 },
      { name: 'سارة علي', role: 'صاحبة متجر إلكتروني', message: 'منذ أن انتقلت لحسناء Host، موقعي صار سريع جداً.', avatar: '👩‍💼', rating: 5 },
      { name: 'خالد يوسف', role: 'لاعب محترف', message: 'سيرفر الألعاب عندهم مذهل، ping منخفض واستقرار تام.', avatar: '🎮', rating: 5 }
    ];
    for (const t of testimonials) {
      await query('INSERT INTO testimonials (name, role, message, avatar, rating) VALUES ($1, $2, $3, $4, $5)', [t.name, t.role, t.message, t.avatar, t.rating]);
    }
  }
  
  // Default settings
  const setSetting = async (key, value) => {
    if (process.env.DATABASE_URL) {
      await query('INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING', [key, value]);
    } else {
      try { await query('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)', [key, value]); } catch(e) {}
    }
  };
  
  await setSetting('site_name', 'حسناء Host');
  await setSetting('site_tagline', 'استضافة احترافية بلمسة سحرية ✨');
  await setSetting('hero_title', 'استضافة مواقع <span class="gradient-text">من المستقبل</span>');
  await setSetting('hero_subtitle', 'أداء خارق، حماية متقدمة، ودعم فني لا ينام.');
  await setSetting('contact_email', 'info@hasnaa-host.com');
  await setSetting('contact_phone', '+966 50 000 0000');
  await setSetting('discord', 'https://discord.gg/hasnaa');
  await setSetting('twitter', 'https://twitter.com/hasnaahost');
  await setSetting('instagram', 'https://instagram.com/hasnaahost');
}

module.exports = { query, init };
