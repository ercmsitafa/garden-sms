require("dotenv").config();
const app = require("./app");
const pool = require("./config/db");

const port = Number(process.env.PORT || 5000);
const server = app.listen(port, () => {
  console.log(`Garden SMS API listening on port ${port}`);
});

async function shutdown(signal) {
  console.log(`${signal} received. Shutting down...`);
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10000).unref();
}
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
