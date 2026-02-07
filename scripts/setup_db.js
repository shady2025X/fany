/*
 Node.js script to create MySQL database, run schema and seed sample data.
 Usage:
   DB_HOST=localhost DB_USER=root DB_PASS=yourpass node scripts/setup_db.js
*/

const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

const DB_HOST = process.env.DB_HOST || '127.0.0.1';
const DB_PORT = process.env.DB_PORT || 3306;
const DB_USER = process.env.DB_USER || 'root';
const DB_PASS = process.env.DB_PASS || '';
const DB_NAME = process.env.DB_NAME || 'nova_store';

async function run() {
  const schemaPath = path.join(__dirname, '..', 'sql', 'schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');

  // connect without database to create DB if needed
  const conn = await mysql.createConnection({ host: DB_HOST, port: DB_PORT, user: DB_USER, password: DB_PASS, multipleStatements: true });
  try {
    console.log('Running schema...');
    await conn.query(sql);
    console.log('Schema executed.');

    // seed sample data
    const pool = await mysql.createPool({ host: DB_HOST, port: DB_PORT, user: DB_USER, password: DB_PASS, database: DB_NAME, waitForConnections: true, connectionLimit: 5, queueLimit: 0 });

    // insert categories
    const [cats] = await pool.query("SELECT COUNT(*) as c FROM categories");
    if (cats[0].c === 0) {
      console.log('Seeding categories...');
      await pool.query("INSERT INTO categories (name, slug) VALUES ?", [[
        ['الملابس','clothes'],
        ['الهواتف','phones'],
        ['الإلكترونيات','electronics'],
        ['المنزل','home'],
        ['الجمال','beauty']
      ]]);
    }

    // insert products
    const [pcount] = await pool.query("SELECT COUNT(*) as c FROM products");
    if (pcount[0].c === 0) {
      console.log('Seeding products...');
      // find category ids
      const [rows] = await pool.query("SELECT id, slug FROM categories");
      const map = {};
      rows.forEach(r => map[r.slug] = r.id);
      const prods = [
        ['قميص رجالي أنيق','قميص عالي الجودة',199.00, map['clothes'] || null, 'https://source.unsplash.com/800x800/?shirt,clothing'],
        ['هاتف ذكي حديث','مواصفات حديثة وكاميرا ممتازة',2499.00, map['phones'] || null, 'https://source.unsplash.com/800x800/?smartphone,phone'],
        ['لابتوب احترافي','أداء قوي للمحترفين',4999.00, map['electronics'] || null, 'https://source.unsplash.com/800x800/?laptop,computer'],
        ['حذاء رياضي','مريح للتمارين اليومية',349.00, map['home'] || null, 'https://source.unsplash.com/800x800/?shoes,sneakers']
      ];
      await pool.query("INSERT INTO products (name, description, price, category_id, image_url) VALUES ?", [prods]);
    }

    // insert admin user
    const [uc] = await pool.query("SELECT COUNT(*) as c FROM users WHERE role='admin'");
    if (uc[0].c === 0) {
      console.log('Seeding admin user...');
      await pool.query("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'admin')", ['مدير النظام', 'shady2@gmail.com', '12345678']);
    }

    console.log('Seeding completed.');
    await pool.end();
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await conn.end();
  }
}

run();
