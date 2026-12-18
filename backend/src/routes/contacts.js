const express = require("express");
const pool = require("../config/db");
const router = express.Router();

function validPhone(phone) {
  return /^\+?[1-9]\d{7,14}$/.test(String(phone || "").replace(/[\s()-]/g, ""));
}

router.get("/", async (req, res, next) => {
  try {
    const limit = Math.min(Math.max(Number(req.query.limit) || 50, 1), 100);
    const [rows] = await pool.execute(
      "SELECT id, name, phone, group_name, created_at FROM contacts ORDER BY created_at DESC LIMIT ?",
      [limit]
    );
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
});

router.post("/", async (req, res, next) => {
  try {
    const { name, phone, group_name = "General" } = req.body || {};
    if (!name || typeof name !== "string" || name.trim().length > 120) {
      return res.status(400).json({ success: false, message: "A contact name (up to 120 characters) is required." });
    }
    if (!validPhone(phone)) {
      return res.status(400).json({ success: false, message: "Enter a valid international phone number, e.g. +2507XXXXXXXX." });
    }
    const normalized = String(phone).replace(/[\s()-]/g, "");
    const [result] = await pool.execute(
      "INSERT INTO contacts (name, phone, group_name) VALUES (?, ?, ?)",
      [name.trim(), normalized, String(group_name).trim().slice(0, 80) || "General"]
    );
    res.status(201).json({ success: true, data: { id: result.insertId, name: name.trim(), phone: normalized, group_name } });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") return res.status(409).json({ success: false, message: "That phone number is already saved." });
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) return res.status(400).json({ success: false, message: "Invalid contact id." });
    const [result] = await pool.execute("DELETE FROM contacts WHERE id = ?", [id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: "Contact not found." });
    res.json({ success: true, message: "Contact deleted." });
  } catch (error) { next(error); }
});

module.exports = router;
