import nodemailer from 'nodemailer';

interface SendVerificationEmailParams {
  to: string;
  name: string;
  token: string;
  origin: string;
}

const emailHost = process.env.EMAIL_SERVER_HOST;
const emailPort = process.env.EMAIL_SERVER_PORT
  ? parseInt(process.env.EMAIL_SERVER_PORT, 10)
  : undefined;
const emailUser = process.env.EMAIL_SERVER_USER;
const emailPassword = process.env.EMAIL_SERVER_PASSWORD;
const emailFrom = process.env.EMAIL_FROM || 'KomuniTeach <no-reply@komuniteach.com>';

const isEmailConfigured =
  !!emailHost && !!emailPort && !!emailUser && !!emailPassword;

function createTransport() {
  return nodemailer.createTransport({
    host: emailHost,
    port: emailPort,
    secure: emailPort === 465,
    auth: {
      user: emailUser,
      pass: emailPassword,
    },
  });
}

export async function sendVerificationEmail({
  to,
  name,
  token,
  origin,
}: SendVerificationEmailParams) {
  if (!isEmailConfigured) {
    console.warn(
      '[Email] SMTP environment variables are not fully configured. Skipping verification email.'
    );
    return;
  }

  const transporter = createTransport();

  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, '') ||
    origin.replace(/\/$/, '');

  // URL encode the token to handle special characters safely
  const encodedToken = encodeURIComponent(token);
  const verificationUrl = `${appUrl}/verify-email?token=${encodedToken}`;
  
  console.log('📧 Sending verification email to:', to);
  console.log('🔗 Verification URL:', verificationUrl.substring(0, 80) + '...');
  console.log('🔑 Token (first 20 chars):', token.substring(0, 20) + '...');

  const subject = 'Verify your KomuniTeach account';

  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #1F2A37;">
      <h2 style="color: #2EC4B6;">Welcome to KomuniTeach, ${name}!</h2>
      <p>Thanks for signing up. Please verify your email address to activate your account.</p>
      <p>
        <a href="${verificationUrl}" style="
          display: inline-block;
          background: linear-gradient(90deg, #2EC4B6, #26A69A);
          color: #ffffff;
          padding: 12px 24px;
          border-radius: 8px;
          text-decoration: none;
          font-weight: bold;
        ">
          Verify Email
        </a>
      </p>
      <p>If the button above doesn't work, copy and paste this link into your browser:</p>
      <p style="word-break: break-all;">
        <a href="${verificationUrl}" style="color: #2EC4B6;">${verificationUrl}</a>
      </p>
      <p style="color: #6B7280; font-size: 14px;">
        This link will expire in 24 hours. If you didn't create an account, you can ignore this email.
      </p>
      <p>Best regards,<br />KomuniTeach Team</p>
    </div>
  `;

  const text = `
Welcome to KomuniTeach, ${name}!

Thanks for signing up. Please verify your email address to activate your account.

Verify your email: ${verificationUrl}

This link will expire in 24 hours. If you didn't create an account, you can ignore this email.

Best regards,
KomuniTeach Team
`;

  await transporter.sendMail({
    from: emailFrom,
    to,
    subject,
    text,
    html,
  });
}

interface SendPasswordResetEmailParams {
  to: string;
  name: string;
  token: string;
  origin: string;
}

export async function sendPasswordResetEmail({
  to,
  name,
  token,
  origin,
}: SendPasswordResetEmailParams) {
  if (!isEmailConfigured) {
    console.warn(
      '[Email] SMTP environment variables are not fully configured. Skipping password reset email.'
    );
    return;
  }

  const transporter = createTransport();

  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, '') ||
    origin.replace(/\/$/, '');

  // URL encode the token to handle special characters safely
  const encodedToken = encodeURIComponent(token);
  const resetUrl = `${appUrl}/reset-password?token=${encodedToken}`;
  
  console.log('📧 Sending password reset email to:', to);
  console.log('🔗 Reset URL:', resetUrl.substring(0, 80) + '...');
  console.log('🔑 Token (first 20 chars):', token.substring(0, 20) + '...');

  const subject = 'Reset your KomuniTeach password';

  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #1F2A37;">
      <h2 style="color: #2EC4B6;">Password Reset Request</h2>
      <p>Hi ${name},</p>
      <p>We received a request to reset your password for your KomuniTeach account.</p>
      <p>Click the button below to reset your password:</p>
      <p>
        <a href="${resetUrl}" style="
          display: inline-block;
          background: linear-gradient(90deg, #2EC4B6, #26A69A);
          color: #ffffff;
          padding: 12px 24px;
          border-radius: 8px;
          text-decoration: none;
          font-weight: bold;
        ">
          Reset Password
        </a>
      </p>
      <p>If the button above doesn't work, copy and paste this link into your browser:</p>
      <p style="word-break: break-all;">
        <a href="${resetUrl}" style="color: #2EC4B6;">${resetUrl}</a>
      </p>
      <p style="color: #6B7280; font-size: 14px;">
        This link will expire in 1 hour. If you didn't request a password reset, you can safely ignore this email.
      </p>
      <p style="color: #DC2626; font-size: 14px; font-weight: bold;">
        ⚠️ For security reasons, never share this link with anyone.
      </p>
      <p>Best regards,<br />KomuniTeach Team</p>
    </div>
  `;

  const text = `
Password Reset Request

Hi ${name},

We received a request to reset your password for your KomuniTeach account.

Reset your password: ${resetUrl}

This link will expire in 1 hour. If you didn't request a password reset, you can safely ignore this email.

⚠️ For security reasons, never share this link with anyone.

Best regards,
KomuniTeach Team
`;

  await transporter.sendMail({
    from: emailFrom,
    to,
    subject,
    text,
    html,
  });
}


