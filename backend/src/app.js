const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const healthRoutes = require("./routes/health");
const contactRoutes = require("./routes/contacts");
const messageRoutes = require("./routes/messages");

const app = express();
app.disable("x-powered-by");
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(",").map(value => value.trim()) : false
}));
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: false, limit: "100kb" }));
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 200, standardHeaders: "draft-7", legacyHeaders: false }));

app.get("/", (_req, res) => res.json({ name: "Garden SMS API", version: "1.0.0", docs: "See backend/README.md" }));
app.use("/api/health", healthRoutes);
app.use("/api/contacts", contactRoutes);
app.use("/api/messages", messageRoutes);

app.use((_req, res) => res.status(404).json({ success: false, message: "API route not found." }));
app.use((error, _req, res, _next) => {
  const status = Number(error.statusCode) || 500;
  if (process.env.NODE_ENV !== "production") console.error(error);
  res.status(status).json({
    success: false,
    message: status >= 500 ? (status === 503 ? error.message : "The server could not complete the request.") : error.message,
    ...(process.env.NODE_ENV !== "production" && error.providerResponse ? { providerResponse: error.providerResponse } : {})
  });
});

module.exports = app;
