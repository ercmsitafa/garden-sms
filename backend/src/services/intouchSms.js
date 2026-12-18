const SEND_URL = process.env.INTOUCHSMS_SEND_URL || "https://www.intouchsms.co.rw/api/sendsms/.json";
const STATUS_URL = process.env.INTOUCHSMS_STATUS_URL || "https://www.intouchsms.co.rw/api/getsmsstatus/.json";

function credentials() {
  const { INTOUCHSMS_USERNAME, INTOUCHSMS_PASSWORD } = process.env;
  if (!INTOUCHSMS_USERNAME || !INTOUCHSMS_PASSWORD) {
    const error = new Error("IntouchSMS credentials are not configured on the server.");
    error.statusCode = 503;
    throw error;
  }
  return { username: INTOUCHSMS_USERNAME, password: INTOUCHSMS_PASSWORD };
}

async function postForm(url, values) {
  const { username, password } = credentials();
  const body = new URLSearchParams(values);
  const auth = Buffer.from(`${username}:${password}`).toString("base64");

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json"
    },
    body,
    signal: AbortSignal.timeout(20000)
  });

  const raw = await response.text();
  let data;
  try { data = JSON.parse(raw); } catch { data = { raw }; }

  if (!response.ok) {
    const error = new Error(`IntouchSMS returned HTTP ${response.status}.`);
    error.statusCode = 502;
    error.providerResponse = data;
    throw error;
  }
  return data;
}

async function sendSms({ recipient, message, sender }) {
  const data = await postForm(SEND_URL, {
    recipients: recipient,
    message,
    sender: sender || process.env.INTOUCHSMS_SENDER || "GARDENSMS"
  });
  return data;
}

async function getSmsStatus(messageId) {
  return postForm(STATUS_URL, { messageid: String(messageId) });
}

module.exports = { sendSms, getSmsStatus };
