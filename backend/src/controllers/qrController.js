const jwt = require("jsonwebtoken");
const QRCode = require("qrcode");
const pool = require("../config/db");
const crypto = require("crypto");
const { Console } = require("console");

const JWT_SECRET = "ondirect_super_secret_key_2024_secure_!@#$";

// 1. Generate QR (Existing Function)

async function generateQR(req, res) {
  const { emp_id } = req.body;

  if (!emp_id) {
    return res.status(400).json({
      success: false,
      message: "Employee ID required",
    });
  }

  try {
    // 🔹 Step 1: Check employee
    const [empRows] = await pool.query(
      "SELECT * FROM employees WHERE emp_id = ?",
      [emp_id],
    );

    if (empRows.length === 0) {
      return res.json({
        success: false,
        message: "Employee not found",
      });
    }

    const employee = empRows[0];
    const employeeDbId = employee.id;

    // 🔹 Step 2: Expire OLD tokens (only expired ones)
    await pool.query(
      `UPDATE qr_tokens 
       SET status = 'expired'
       WHERE employee_id = ?
       AND status = 'active'
       AND expires_at <= NOW()`,
      [employeeDbId],
    );

    // 🔹 Step 3: Generate NEW token
    const token = crypto.randomBytes(16).toString("hex");
    const expires_at = new Date(Date.now() + 30 * 1000);

    // 🔹 Step 4: Insert NEW row (always)
    await pool.query(
      `INSERT INTO qr_tokens 
      (employee_id, token, status, expires_at, created_at)
      VALUES (?, ?, 'active', ?, NOW())`,
      [employeeDbId, token, expires_at],
    );

    // ✅ Response
    return res.json({
      success: true,
      token,
      expires_at,
    });
  } catch (error) {
    console.error("Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}

// 2. NEW: Verify QR Scan & Log Entry
async function verifyQRScan(req, res) {
  console.log("pratik", req.body);
  const { token, gate_number } = req.body;

  if (!token) {
    return res.status(400).json({
      success: false,
      message: "Token is required",
    });
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // 🔹 Step 1: Auto-expire old tokens (important 🔥)
    await connection.execute(
      `UPDATE qr_tokens 
       SET status = 'expired'
       WHERE status = 'active'
       AND expires_at <= NOW()`,
    );

    // 🔹 Step 2: Validate token
    const [tokenRows] = await connection.execute(
      `SELECT * FROM qr_tokens 
       WHERE token = ? 
       AND status = 'active' 
       AND expires_at > NOW()
       LIMIT 1`,
      [token],
    );

    if (tokenRows.length === 0) {
      await connection.rollback();
      return res.json({
        success: false,
        message: "Invalid, expired, or already used QR",
      });
    }

    const tokenData = tokenRows[0];
    const employeeDbId = tokenData.employee_id;

    // 🔹 Step 3: Get employee details
    const [empRows] = await connection.execute(
      `SELECT emp_id, name, department, photo 
       FROM employees WHERE id = ?`,
      [employeeDbId],
    );

    if (empRows.length === 0) {
      await connection.rollback();
      return res.json({
        success: false,
        message: "Employee not found",
      });
    }

    const employee = empRows[0];

    // 🔹 Step 4: Insert entry log
    await connection.execute(
      `INSERT INTO entry_logs 
       (employee_id, gate_code,   verification_method, status, entry_time) 
       VALUES (?, ?,  'QR Code', 'entered', NOW())`,
      [employeeDbId, token],
    );

    // 🔹 Step 5: Mark ONLY this token as used
    await connection.execute(
      `UPDATE qr_tokens 
       SET status = 'used' 
       WHERE id = ?`,
      [tokenData.id],
    );

    // 🔹 Commit
    await connection.commit();

    return res.json({
      success: true,
      message: "Entry Verified Successfully",
      employee: {
        emp_id: employee.emp_id,
        name: employee.name,
        department: employee.department,
        photo: employee.photo,
      },
    });
  } catch (error) {
    await connection.rollback();
    console.error("Verify Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  } finally {
    connection.release();
  }
}

async function entrystatusQR(req, res) {
  const { token, status, Entry_gate_no } = req.body;

  console.log("EntryStatus:", req.body);

  if (!token || !status) {
    return res.status(400).json({
      success: false,
      message: "Token and status required",
    });
  }

  try {
    // 🔹 Step 1: Find token
    const [tokenRows] = await pool.query(
      `SELECT * FROM qr_tokens WHERE token = ? LIMIT 1`,
      [token],
    );

    if (tokenRows.length === 0) {
      return res.json({
        success: false,
        message: "Invalid token",
      });
    }

    const tokenData = tokenRows[0];
    console.log("todal data", tokenData);
    const employeeDbId = tokenData.employee_id;

    // 🔹 Step 2: Get employee (optional check)
    const [empRows] = await pool.query(`SELECT * FROM employees WHERE id = ?`, [
      employeeDbId,
    ]);

    if (empRows.length === 0) {
      return res.json({
        success: false,
        message: "Employee not found",
      });
    }

    // 🔹 Step 3: Update entry_logs status
    await pool.query(
      `UPDATE entry_logs 
       SET status = ? ,Entry_gate_no = ?
       WHERE employee_id = ? 
       ORDER BY id DESC 
       LIMIT 1`,
      [status, Entry_gate_no, employeeDbId],
    );

    return res.json({
      success: true,
      message: `Entry ${status} successfully`,
    });
  } catch (error) {
    console.error("EntryStatus Error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}

async function entrystatus(req, res) {
  const { emp_id, status, Entry_gate_no } = req.body;

  console.log("EntryStatus:", req.body);

  if (!emp_id || !status) {
    return res.status(400).json({
      success: false,
      message: "emp_id and status required",
    });
  }

  try {
    const [empRows] = await pool.query(
      `SELECT * FROM employees WHERE emp_id = ?`,
      [emp_id],
    );

    if (empRows.length === 0) {
      return res.json({
        success: false,
        message: "Employee not found",
      });
    }

    const employeeIdDB = empRows[0].id;

    await pool.query(
      `UPDATE entry_logs 
       SET status = ? , Entry_gate_no = ?
       WHERE employee_id = ? 
       
       ORDER BY id DESC 
       LIMIT 1`,
      [status, Entry_gate_no, employeeIdDB],
    );

    // 🔥 SEND SOCKET BACK TO USER
    const io = req.app.get("socketio");

    io.emit("entry-status-updated", {
      emp_id,
      status,
    });

    return res.json({
      success: true,
      message: `Entry ${status} successfully`,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}

module.exports = {
  generateQR,
  verifyQRScan,
  entrystatusQR,
  entrystatus,
};
