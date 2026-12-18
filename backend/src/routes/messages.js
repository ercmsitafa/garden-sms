const express = require("express");
const pool = require("../config/db");
const { sendSms, getSmsStatus } = require("../services/intouchSms");
const router = express.Router();

function normalizePhone(value) {
  return String(value || "").replace(/[\s()-]/g, "");
}
function isValidPhone(value) {
  return /^\+?[1-9]\d{7,14}$/.test(value);
}

router.get("/", async (req, res, next) => {
  try {
    const limit = Math.min(Math.max(Number(req.query.limit) || 50, 1), 100);
    const [rows] = await pool.execute(
      "SELECT id, recipient, message, sender, status, provider_message_id, provider_response, created_at FROM messages ORDER BY created_at DESC LIMIT ?",
      [limit]
    );
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
});

router.post("/send", async (req, res, next) => {
  let messageRecordId;
  try {
    const recipient = normalizePhone(req.body?.recipient);
    const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
    const sender = typeof req.body?.sender === "string" ? req.body.sender.trim() : undefined;

    if (!isValidPhone(recipient)) return res.status(400).json({ success: false, message: "Use a valid international recipient number, e.g. +2507XXXXXXXX." });
    if (!message || message.length > 1000) return res.status(400).json({ success: false, message: "Message is required and must be at most 1000 characters." });
    if (sender && !/^[A-Za-z0-9]{1,11}$/.test(sender)) return res.status(400).json({ success: false, message: "Sender ID must be 1–11 letters or numbers." });

    const [insert] = await pool.execute(
      "INSERT INTO messages (recipient, message, sender, status) VALUES (?, ?, ?, 'queued')",
      [recipient, message, sender || process.env.INTOUCHSMS_SENDER || "GARDENSMS"]
    );
    messageRecordId = insert.insertId;

    const providerResponse = await sendSms({ recipient, message, sender });
    const details = Array.isArray(providerResponse?.details) ? providerResponse.details : [];
    const first = details[0] || {};
    const providerMessageId = first.messageid || first.message_id || first.id || null;
    const providerStatus = first.status || (providerResponse?.success ? "P" : "unknown");
    const accepted = providerResponse?.success === true || details.length > 0 || providerStatus === "P" || providerStatus === "Q" || providerStatus === "S";

    await pool.execute(
      "UPDATE messages SET status = ?, provider_message_id = ?, provider_response = ? WHERE id = ?",
      [accepted ? "submitted" : "failed", providerMessageId, JSON.stringify(providerResponse), messageRecordId]
    );

    res.status(accepted ? 202 : 502).json({
      success: accepted,
      message: accepted ? "Message submitted to IntouchSMS. This does not guarantee handset delivery." : "IntouchSMS did not accept the message.",
      data: { id: messageRecordId, providerMessageId, providerStatus, providerResponse }
    });
  } catch (error) {
    if (messageRecordId) {
      await pool.execute("UPDATE messages SET status = 'failed', provider_response = ? WHERE id = ?", [JSON.stringify({ error: error.message }), messageRecordId]).catch(() => {});
    }
    next(error);
  }
});

router.get("/:id/status", async (req, res, next) => {
  try {
    const [rows] = await pool.execute("SELECT id, provider_message_id FROM messages WHERE id = ? LIMIT 1", [Number(req.params.id)]);
    if (!rows.length) return res.status(404).json({ success: false, message: "Message not found." });
    if (!rows[0].provider_message_id) return res.status(409).json({ success: false, message: "No provider message ID is stored for this message." });
    const providerResponse = await getSmsStatus(rows[0].provider_message_id);
    const providerStatus = providerResponse?.results?.status || "unknown";
    const map = { D: "delivered", P: "processing", Q: "queued", E: "errored", S: "sent_to_carrier", U: "undelivered" };
    const status = map[providerStatus] || "unknown";
    await pool.execute("UPDATE messages SET status = ?, provider_response = ? WHERE id = ?", [status, JSON.stringify(providerResponse), rows[0].id]);
    res.json({ success: true, data: { id: rows[0].id, status, providerResponse } });
  } catch (error) { next(error); }
});

module.exports = router;
