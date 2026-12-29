import nodemailer from "nodemailer";

const getTransporter = () => {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
    throw new Error("Email delivery is not configured. Set SMTP_HOST, SMTP_PORT, SMTP_USER, and SMTP_PASS.");
  }

  const port = Number(SMTP_PORT);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("SMTP_PORT must be a valid TCP port.");
  }

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
};

const addressValue = (recipient: unknown) => {
  if (typeof recipient === "string") return recipient.toLowerCase();
  if (recipient && typeof recipient === "object" && "address" in recipient && typeof recipient.address === "string") {
    return recipient.address.toLowerCase();
  }
  return "";
};

const ensureRecipientAccepted = (info: { accepted?: unknown[]; rejected?: unknown[] }, to: string) => {
  const accepted = (info.accepted || []).map(addressValue);
  const rejected = (info.rejected || []).map(addressValue);
  if (rejected.includes(to.toLowerCase()) || !accepted.includes(to.toLowerCase())) {
    throw new Error(`SMTP server did not accept the message for ${to}.`);
  }
};

const emailChangeOtpHtml = (otp: string) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light">
  <title>Verify your new TaskFlow email address</title>
</head>
<body style="margin:0;padding:0;background-color:#eef0f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <!-- Inbox preview text -->
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">
    Your code is ${otp}. It expires in 10 minutes.
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#eef0f7;">
    <tr>
      <td align="center" style="padding:40px 16px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:480px;background-color:#ffffff;border-radius:12px;">

          <tr>
            <td style="padding:24px 32px;background-color:#27255f;border-radius:12px 12px 0 0;">
              <span style="font-size:20px;font-weight:700;color:#ffffff;">&#10003;&nbsp; TaskFlow</span>
            </td>
          </tr>

          <tr>
            <td style="padding:32px 32px 8px;">
              <h1 style="margin:0 0 12px;font-size:22px;line-height:30px;color:#17162e;">Verify your new email address</h1>
              <p style="margin:0;font-size:15px;line-height:24px;color:#55546b;">
                Enter this code in TaskFlow to confirm the change.
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding:16px 32px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="center" style="padding:20px 8px;background-color:#f3f3ff;border:2px dashed #5b55e6;border-radius:10px;">
                    <span style="font-family:'SFMono-Regular',Consolas,'Courier New',monospace;font-size:34px;font-weight:700;letter-spacing:8px;color:#27255f;">${otp}</span>
                  </td>
                </tr>
              </table>
              <p style="margin:12px 0 0;font-size:13px;line-height:20px;color:#55546b;text-align:center;">
                This code expires in <strong>10 minutes</strong>.
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding:8px 32px 32px;">
              <p style="margin:0;padding-top:20px;border-top:1px solid #e6e6ef;font-size:13px;line-height:20px;color:#77768c;">
                If you did not request this change, you can ignore this email.
                Never share this code with anyone.
              </p>
            </td>
          </tr>
        </table>

        <p style="margin:16px 0 0;font-size:12px;color:#77768c;">Sent by TaskFlow</p>
      </td>
    </tr>
  </table>
</body>
</html>`;

export const sendEmailChangeOtp = async (to: string, otp: string) => {
  const transporter = getTransporter();
  const info = await transporter.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to,
    subject: "Verify your new TaskFlow email address",
    text: `Your TaskFlow email verification code is ${otp}. It expires in 10 minutes. If you did not request this change, you can ignore this email.`,
    html: emailChangeOtpHtml(otp),
  });
  ensureRecipientAccepted(info, to);
  return info;
};

const signupOtpHtml = (otp: string) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light">
  <title>Verify your TaskFlow account</title>
</head>
<body style="margin:0;padding:0;background-color:#eef0f6;font-family:'Segoe UI',Helvetica,Arial,sans-serif;">
  <!-- Inbox preview text -->
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">
    Enter your code to activate your account. It expires in 10 minutes.
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#eef0f6;">
    <tr>
      <td align="center" style="padding:32px 12px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:480px;background-color:#ffffff;border:1px solid #dde0eb;border-radius:12px;">

          <!-- Brand -->
          <tr>
            <td style="padding:28px 32px 0;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td width="32" height="32" align="center" bgcolor="#4338ca" style="border-radius:8px;color:#ffffff;font-size:18px;font-weight:bold;">&#10003;</td>
                  <td style="padding-left:10px;font-size:18px;font-weight:700;color:#1b1d2e;">TaskFlow</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Message -->
          <tr>
            <td style="padding:28px 32px 0;">
              <h1 style="margin:0 0 10px;font-size:24px;line-height:1.3;color:#1b1d2e;">Verify your email</h1>
              <p style="margin:0;font-size:15px;line-height:1.6;color:#4b4f66;">
                Welcome to TaskFlow. Enter this code on the signup screen to activate your account.
              </p>
            </td>
          </tr>

          <!-- Code -->
          <tr>
            <td style="padding:24px 32px 0;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="center" bgcolor="#f1f0fd" style="padding:22px 8px;border:1px dashed #8b83e6;border-radius:10px;">
                    <span style="font-family:Consolas,'Courier New',monospace;font-size:36px;font-weight:700;letter-spacing:8px;padding-left:8px;color:#312e81;">${otp}</span>
                  </td>
                </tr>
              </table>
              <p style="margin:12px 0 0;text-align:center;font-size:13px;color:#4b4f66;">
                This code expires in <strong>10 minutes</strong>.
              </p>
            </td>
          </tr>

          <!-- Safety note -->
          <tr>
            <td style="padding:28px 32px;">
              <p style="margin:0;padding-top:20px;border-top:1px solid #e6e8f0;font-size:13px;line-height:1.6;color:#6b6f85;">
                Never share this code with anyone. If you did not create a TaskFlow account, you can ignore this email.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

export const sendSignupOtp = async (to: string, otp: string) => {
  const transporter = getTransporter();
  const info = await transporter.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to,
    subject: "Verify your TaskFlow account",
    text: `Your TaskFlow verification code is ${otp}. It expires in 10 minutes. If you did not create this account, you can ignore this email.`,
    html: signupOtpHtml(otp),
  });
  ensureRecipientAccepted(info, to);
  return info;
};