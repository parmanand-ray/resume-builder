// Email bhejne ka helper (nodemailer). SMTP configured na ho to null return.
import nodemailer from "nodemailer";
import env from "../configs/env.js";

const transporter = env.mailEnabled
  ? nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.port === 465, // 465 = SSL, 587 = STARTTLS
      auth: { user: env.smtp.user, pass: env.smtp.pass },
    })
  : null;

export const sendMail = async ({ to, subject, html, text }) => {
  if (!transporter) return false;
  await transporter.sendMail({ from: env.smtp.from, to, subject, html, text });
  return true;
};

// Reset password email — simple HTML + plain text fallback
export const resetPasswordEmail = (name, url) => ({
  subject: "Reset your ProResume AI password",
  text: `Hi ${name},\n\nWe received a request to reset your ProResume AI password.\nOpen this link to set a new password (valid for 30 minutes):\n\n${url}\n\nIf you didn't request this, you can safely ignore this email.\n\n— ProResume AI`,
  html: `<!doctype html><html><body style="margin:0;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#0f172a">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 12px"><tr><td align="center">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:16px;padding:32px">
      <tr><td style="font-size:20px;font-weight:800">ProResume <span style="color:#059669">AI</span></td></tr>
      <tr><td style="padding-top:20px;font-size:15px;line-height:1.6">Hi ${name.replace(/[<>&"]/g, "")},<br/>We received a request to reset your password. Click the button below to choose a new one. This link is valid for <b>30 minutes</b> and can be used once.</td></tr>
      <tr><td style="padding:28px 0"><a href="${url}" style="background:#059669;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:700;display:inline-block">Reset password</a></td></tr>
      <tr><td style="font-size:12px;color:#64748b;line-height:1.6">If the button doesn't work, open this link in your browser:<br/><a href="${url}" style="color:#059669;word-break:break-all">${url}</a><br/><br/>If you didn't request this, just ignore this email — your password won't change.</td></tr>
    </table>
  </td></tr></table></body></html>`,
});
