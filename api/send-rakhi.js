// Vercel serverless function.
// Install: npm install nodemailer
// Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS in Vercel environment variables.
// Never put these credentials in React/Vite client code.

import nodemailer from "nodemailer";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  try {
    const { to, subject, body, imageDataUrl } = req.body || {};
    if (!to || !subject || !body || !imageDataUrl) {
      return res.status(400).json({ error: "Missing email fields or image." });
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    });

    const base64 = imageDataUrl.replace(/^data:image\/png;base64,/, "");

    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject,
      text: body,
      attachments: [{ filename: "Naveen-Rakhi-Acceptance.png", content: Buffer.from(base64, "base64"), contentType: "image/png" }]
    });

    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Email service failed." });
  }
}