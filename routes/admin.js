const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { query } = require('../data/db');

function isAuth(req, res, next) {
  if (req.session.admin) {
    next();
  } else {
    res.redirect('/admin/login');
  }
}

router.get('/login', (req, res) => {
  res.render('admin/login', { error: null });
});

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const result = await query('SELECT * FROM admins WHERE username = $1', [username]);
    const admin = result.rows[0];
    
    if (admin && bcrypt.compareSync(password, admin.password)) {
      req.session.admin = { id: admin.id, username: admin.username };
      res.redirect('/admin/dashboard');
    } else {
      res.render('admin/login', { error: 'اسم المستخدم أو كلمة المرور غلط' });
    }
  } catch (err) {
    res.status(500).send('Error: ' + err.message);
  }
});

router.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/admin/login');
});

router.get('/dashboard', isAuth, async (req, res) => {
  try {
    const stats = {
      plans: parseInt((await query('SELECT COUNT(*) as count FROM plans')).rows[0].count),
      services: parseInt((await query('SELECT COUNT(*) as count FROM services')).rows[0].count),
      messages: parseInt((await query('SELECT COUNT(*) as count FROM messages')).rows[0].count),
      unread: parseInt((await query('SELECT COUNT(*) as count FROM messages WHERE read = 0')).rows[0].count)
    };
    const recentMessages = (await query('SELECT * FROM messages ORDER BY created_at DESC LIMIT 5')).rows;
    res.render('admin/dashboard', { admin: req.session.admin, stats, recentMessages });
  } catch (err) {
    res.status(500).send('Error: ' + err.message);
  }
});

router.get('/plans', isAuth, async (req, res) => {
  try {
    const plans = (await query('SELECT * FROM plans ORDER BY order_num')).rows;
    res.render('admin/plans', { admin: req.session.admin, plans });
  } catch (err) {
    res.status(500).send('Error: ' + err.message);
  }
});

router.post('/plans/add', isAuth, async (req, res) => {
  try {
    const { name, price, storage, bandwidth, websites, email, support, features, popular, icon, color } = req.body;
    const maxRes = await query('SELECT MAX(order_num) as m FROM plans');
    const max = parseInt(maxRes.rows[0].m) || 0;
    await query(
      `INSERT INTO plans (name, price, storage, bandwidth, websites, email, support, features, popular, icon, color, order_num) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
      [name, price, storage, bandwidth, websites, email, support, JSON.stringify(features.split(',')), popular ? 1 : 0, icon, color, max + 1]
    );
    res.redirect('/admin/plans');
  } catch (err) {
    res.status(500).send('Error: ' + err.message);
  }
});

router.post('/plans/edit/:id', isAuth, async (req, res) => {
  try {
    const { name, price, storage, bandwidth, websites, email, support, features, popular, icon, color } = req.body;
    await query(
      `UPDATE plans SET name=$1, price=$2, storage=$3, bandwidth=$4, websites=$5, email=$6, support=$7, features=$8, popular=$9, icon=$10, color=$11 WHERE id=$12`,
      [name, price, storage, bandwidth, websites, email, support, JSON.stringify(features.split(',')), popular ? 1 : 0, icon, color, req.params.id]
    );
    res.redirect('/admin/plans');
  } catch (err) {
    res.status(500).send('Error: ' + err.message);
  }
});

router.post('/plans/delete/:id', isAuth, async (req, res) => {
  try {
    await query('DELETE FROM plans WHERE id = $1', [req.params.id]);
    res.redirect('/admin/plans');
  } catch (err) {
    res.status(500).send('Error: ' + err.message);
  }
});

router.get('/services', isAuth, async (req, res) => {
  try {
    const services = (await query('SELECT * FROM services ORDER BY order_num')).rows;
    res.render('admin/services', { admin: req.session.admin, services });
  } catch (err) {
    res.status(500).send('Error: ' + err.message);
  }
});

router.post('/services/add', isAuth, async (req, res) => {
  try {
    const { title, description, icon, color } = req.body;
    const maxRes = await query('SELECT MAX(order_num) as m FROM services');
    const max = parseInt(maxRes.rows[0].m) || 0;
    await query('INSERT INTO services (title, description, icon, color, order_num) VALUES ($1, $2, $3, $4, $5)', [title, description, icon, color, max + 1]);
    res.redirect('/admin/services');
  } catch (err) {
    res.status(500).send('Error: ' + err.message);
  }
});

router.post('/services/edit/:id', isAuth, async (req, res) => {
  try {
    const { title, description, icon, color } = req.body;
    await query('UPDATE services SET title=$1, description=$2, icon=$3, color=$4 WHERE id=$5', [title, description, icon, color, req.params.id]);
    res.redirect('/admin/services');
  } catch (err) {
    res.status(500).send('Error: ' + err.message);
  }
});

router.post('/services/delete/:id', isAuth, async (req, res) => {
  try {
    await query('DELETE FROM services WHERE id = $1', [req.params.id]);
    res.redirect('/admin/services');
  } catch (err) {
    res.status(500).send('Error: ' + err.message);
  }
});

router.get('/messages', isAuth, async (req, res) => {
  try {
    const messages = (await query('SELECT * FROM messages ORDER BY created_at DESC')).rows;
    await query('UPDATE messages SET read = 1');
    res.render('admin/messages', { admin: req.session.admin, messages });
  } catch (err) {
    res.status(500).send('Error: ' + err.message);
  }
});

router.post('/messages/delete/:id', isAuth, async (req, res) => {
  try {
    await query('DELETE FROM messages WHERE id = $1', [req.params.id]);
    res.redirect('/admin/messages');
  } catch (err) {
    res.status(500).send('Error: ' + err.message);
  }
});

router.get('/settings', isAuth, async (req, res) => {
  try {
    const settingsRes = await query('SELECT * FROM settings');
    const settings = settingsRes.rows.reduce((acc, s) => {
      acc[s.key] = s.value;
      return acc;
    }, {});
    res.render('admin/settings', { admin: req.session.admin, settings });
  } catch (err) {
    res.status(500).send('Error: ' + err.message);
  }
});

router.post('/settings', isAuth, async (req, res) => {
  try {
    for (const key of Object.keys(req.body)) {
      if (process.env.DATABASE_URL) {
        await query('INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = $2', [key, req.body[key]]);
      }
    }
    res.redirect('/admin/settings?saved=1');
  } catch (err) {
    res.status(500).send('Error: ' + err.message);
  }
});

module.exports = router;
