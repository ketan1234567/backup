// backend/src/controllers/statsController.js
const pool = require('../config/db');

async function getStats(req, res, next) {
  try {
     
    const { gate } = req.body;  

    const [rows] = await pool.execute(
      `
     SELECT 
  SUM(status = 'verified') AS approved_entries,
  SUM(status = 'declined') AS denied_entries,
  SUM(Entry_gate_no = ?) AS gate_entries
FROM entry_logs;`,
      [gate]
    );

    res.json({
      success: true,
      data: rows[0],
    });

  } catch (err) {
    next(err);
  }
}

module.exports = { getStats };