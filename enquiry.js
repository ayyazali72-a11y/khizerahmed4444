// Vercel Serverless Function: POST /api/enquiry
// Validates the enquiry and emails it to the consultant via Resend (https://resend.com).
// Required environment variables (set in Vercel > Project > Settings > Environment Variables):
//   RESEND_API_KEY        - Resend API key
//   ENQUIRY_TO_EMAIL      - inbox that receives enquiries, e.g. khizer@yourdomain.com
//   ENQUIRY_FROM_EMAIL    - verified sender on your domain, e.g. "Website <enquiries@khizerahmed.online>"

const BUDGETS = ["Below AED 1 Million", "AED 1M - AED 2M", "AED 2M - AED 5M", "AED 5M - AED 10M", "AED 10M+"];
const INTERESTS = [
  "Off-Plan Properties", "Ready Properties", "Commercial Properties", "Investment Buildings",
  "The Grounds by Aldar", "Deniz Projects", "Property Residency Programmes", "General Consultation"
];

// Best-effort, per-instance rate limit (serverless instances are not shared).
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const max = 5;
  const entry = (hits.get(ip) || []).filter((t) => now - t < windowMs);
  entry.push(now);
  hits.set(ip, entry);
  if (hits.size > 5000) hits.clear();
  return entry.length > max;
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const clean = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed." });
  }

  const ip = (req.headers["x-forwarded-for"] || "").split(",")[0].trim() || req.socket?.remoteAddress || "unknown";
  if (rateLimited(ip)) {
    return res.status(429).json({ ok: false, error: "Too many enquiries from this connection. Please try again later or message Khizer on WhatsApp." });
  }

  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { body = null; }
  }
  if (!body || typeof body !== "object") {
    return res.status(400).json({ ok: false, error: "Invalid request." });
  }

  // Honeypot: real users never fill this field.
  if (body.website) {
    return res.status(200).json({ ok: true });
  }

  const data = {
    name: clean(body.name, 120),
    email: clean(body.email, 160),
    whatsapp: clean(body.whatsapp, 30),
    country: clean(body.country, 80),
    budget: clean(body.budget, 60),
    interest: clean(body.interest, 80),
    message: clean(body.message, 2000),
    page: clean(body.page, 200)
  };

  const errors = [];
  if (data.name.length < 2) errors.push("name");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) errors.push("email");
  if (!/^\+?[0-9\s()-]{7,20}$/.test(data.whatsapp)) errors.push("WhatsApp number");
  if (data.country.length < 2) errors.push("country");
  if (!BUDGETS.includes(data.budget)) errors.push("budget");
  if (!INTERESTS.includes(data.interest)) errors.push("interest");
  if (data.message.length < 10) errors.push("message");
  if (body.consent !== true) errors.push("consent");
  if (errors.length) {
    return res.status(400).json({ ok: false, error: "Please check: " + errors.join(", ") + "." });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.ENQUIRY_TO_EMAIL;
  const from = process.env.ENQUIRY_FROM_EMAIL;
  if (!apiKey || !to || !from) {
    console.error("Enquiry service not configured: missing RESEND_API_KEY, ENQUIRY_TO_EMAIL or ENQUIRY_FROM_EMAIL");
    return res.status(503).json({ ok: false, error: "Our enquiry form is temporarily unavailable. Please message Khizer on WhatsApp." });
  }

  const rows = [
    ["Full name", data.name], ["Email", data.email], ["WhatsApp", data.whatsapp],
    ["Country of residence", data.country], ["Investment budget", data.budget],
    ["Interested in", data.interest], ["Page", data.page || "/contact"]
  ];
  const html = `<h2>New website enquiry</h2><table cellpadding="6" style="font-family:Arial,sans-serif;font-size:14px">` +
    rows.map(([k, v]) => `<tr><td style="color:#666;vertical-align:top">${esc(k)}</td><td><strong>${esc(v)}</strong></td></tr>`).join("") +
    `</table><p style="font-family:Arial,sans-serif;font-size:14px"><strong>Message</strong><br>${esc(data.message).replace(/\n/g, "<br>")}</p>`;

  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: data.email,
        subject: `New enquiry: ${data.interest} - ${data.name}`,
        html
      })
    });
    if (!r.ok) {
      console.error("Resend error", r.status, await r.text());
      return res.status(502).json({ ok: false, error: "We could not send your enquiry right now. Please try again or message Khizer on WhatsApp." });
    }
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("Enquiry send failed", err);
    return res.status(502).json({ ok: false, error: "We could not send your enquiry right now. Please try again or message Khizer on WhatsApp." });
  }
};
