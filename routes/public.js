const express = require('express');
const router = express.Router();
const { query } = require('../data/db');

router.get('/', async (req, res) => {
  try {
    const plansRes = await query('SELECT * FROM plans ORDER BY order_num');
    const servicesRes = await query('SELECT * FROM services ORDER BY order_num');
    const featuresRes = await query('SELECT * FROM features LIMIT 4');
    const testimonialsRes = await query('SELECT * FROM testimonials');
    const settingsRes = await query('SELECT * FROM settings');
    
    const settings = settingsRes.rows.reduce((acc, s) => {
      acc[s.key] = s.value;
      return acc;
    }, {});
    
    res.render('public/index', { 
      plans: plansRes.rows, 
      services: servicesRes.rows, 
      features: featuresRes.rows, 
      testimonials: testimonialsRes.rows, 
      settings,
      path: req.path 
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error: ' + err.message);
  }
});

router.post('/contact', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;
    await query('INSERT INTO messages (name, email, subject, message) VALUES ($1, $2, $3, $4)', [name, email, subject, message]);
    res.redirect('/?sent=1#contact');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error: ' + err.message);
  }
});

module.exports = router;
