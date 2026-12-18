const express = require("express");
const pool = require("../config/db");
const router = express.Router();

router.get("/", async (_req, res, next) => {
  try {
    await pool.query("SELECT 1");
    res.json({ success: true, service: "Garden SMS API", database: "connected", timestamp: new Date().toISOString() });
  } catch (error) {
    error.statusCode = 503;
    next(error);
  }
});

module.exports = router;
