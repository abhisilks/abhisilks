// server/services/emailService.js
const nodemailer        = require('nodemailer');
const logger            = require('../utils/logger');
const { EMAIL_CONFIGURED } = require('../config/env');

function createMailTransport() {
  return nodemailer.createTransport({
    service:            'gmail',
    auth:               { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
    connectionTimeout:  5000,
    greetingTimeout:    5000,
    socketTimeout:      10000,
  });
}

async function sendOtpEmail(email, name, otp) {
  if (!EMAIL_CONFIGURED) return { sent: false, reason: 'EMAIL_NOT_CONFIGURED' };

  const html = `
    <div style="font-family:sans-serif;max-width:520px;margin:auto;padding:40px 32px;
                background:#FDFAF6;border-radius:20px;border:1px solid #F4E4CC">
      <h2 style="color:#E8272A;margin:0 0 4px">AbhiSilks™</h2>
      <p style="color:#555;margin:0 0 28px">Hello <strong>${name}</strong>, your verification code:</p>
      <div style="font-size:52px;font-weight:900;letter-spacing:14px;color:#1E2028;
                  text-align:center;background:#fff;border-radius:16px;padding:24px 0;
                  border:2px solid #F4E4CC;margin-bottom:28px">${otp}</div>
      <p style="color:#991B1B;font-size:13px">🔒 Never share this OTP. Expires in 10 minutes.</p>
    </div>`;

  try {
    const mailer = createMailTransport();
    await Promise.race([
      mailer.sendMail({
        from:    `"AbhiSilks™" <${process.env.EMAIL_USER}>`,
        to:      email,
        subject: `${otp} — Your AbhiSilks Verification Code`,
        html,
      }),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('SMTP_TIMEOUT')), 8000)
      ),
    ]);
    return { sent: true };
  } catch (err) {
    const reason =
      err.message === 'SMTP_TIMEOUT' ? 'SMTP_TIMEOUT' :
      err.code    === 'EAUTH'        ? 'AUTH_FAILED'  : 'UNKNOWN';
    logger.error(`📧 Email failed [${reason}]: ${err.message}`);
    return { sent: false, reason };
  }
}

module.exports = { sendOtpEmail };
