const express = require('express');
const router = express.Router();
const { query } = require('../data/db');

router.get('/plans', async (req, res) => {
  try {
    const result = await query('SELECT * FROM plans ORDER BY order_num');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/services', async (req, res) => {
  try {
    const result = await query('SELECT * FROM services ORDER BY order_num');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
