// Email Service for CampusMarket
import nodemailer from 'nodemailer';

const createTransporter = () => {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.warn('⚠️ Email credentials not configured. Emails will be logged to console.');
    return null;
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
};

const OTP_EXPIRY_MINUTES = parseInt(process.env.OTP_EXPIRY_MINUTES) || 10;

export async function sendEmail(to, subject, html, text) {
  const transporter = createTransporter();

  if (!transporter) {
    // Development mode - log to console
    console.log('📧 [DEV MODE] Email would be sent to:', to);
    console.log('   Subject:', subject);
    console.log('   HTML:', html);
    return { messageId: 'dev-mode-' + Date.now() };
  }

  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || 'noreply@uttarauniversity.edu.bd',
      to,
      subject,
      text,
      html
    });
    console.log('📧 Email sent:', info.messageId);
    return info;
  } catch (error) {
    console.error('📧 Email failed:', error);
    throw error;
  }
}

export function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function getOTPExpiry() {
  return new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
}

export function getEmailTemplates() {
  return {
    emailVerification: (otp, userName) => ({
      subject: 'Verify Your Email - Uttara University Campus Marketplace',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1a2e; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #ff3d81, #8b3dff); padding: 30px; border-radius: 16px 16px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">🏪 CampusMarket</h1>
            <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0;">Uttara University Marketplace</p>
          </div>
          <div style="background: white; padding: 40px 30px; border: 1px solid #edf0f7; border-top: none; border-radius: 0 0 16px 16px;">
            <h2 style="color: #1a1a2e; margin-bottom: 20px;">Welcome, ${userName}!</h2>
            <p style="color: #4a4a6a; font-size: 16px;">Thank you for joining Uttara University Campus Marketplace. Please verify your email address to complete your registration.</p>
            <div style="background: #f5f6fa; border-radius: 12px; padding: 30px; text-align: center; margin: 30px 0;">
              <p style="color: #8888a0; margin: 0 0 10px; font-size: 14px;">Your Verification Code</p>
              <div style="font-size: 36px; font-weight: 800; color: #8b3dff; letter-spacing: 8px; font-family: 'Space Grotesk', monospace;">${otp}</div>
              <p style="color: #8888a0; margin: 15px 0 0; font-size: 13px;">This code expires in ${OTP_EXPIRY_MINUTES} minutes</p>
            </div>
            <p style="color: #8888a0; font-size: 14px;">If you didn't create this account, please ignore this email.</p>
            <hr style="border: none; border-top: 1px solid #edf0f7; margin: 30px 0;">
            <p style="color: #8888a0; font-size: 12px; text-align: center;">© 2024 Uttara University Campus Marketplace. All rights reserved.</p>
          </div>
        </body>
        </html>
      `,
      text: `Welcome ${userName}! Your verification code: ${otp}. Expires in ${OTP_EXPIRY_MINUTES} minutes.`
    }),

    passwordReset: (otp, userName) => ({
      subject: 'Password Reset OTP - Uttara University Campus Marketplace',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1a2e; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #ff3d81, #8b3dff); padding: 30px; border-radius: 16px 16px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">🔐 Password Reset</h1>
            <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0;">Uttara University Marketplace</p>
          </div>
          <div style="background: white; padding: 40px 30px; border: 1px solid #edf0f7; border-top: none; border-radius: 0 0 16px 16px;">
            <h2 style="color: #1a1a2e; margin-bottom: 20px;">Hi ${userName},</h2>
            <p style="color: #4a4a6a; font-size: 16px;">You requested a password reset. Use the code below to create a new password.</p>
            <div style="background: #f5f6fa; border-radius: 12px; padding: 30px; text-align: center; margin: 30px 0;">
              <p style="color: #8888a0; margin: 0 0 10px; font-size: 14px;">Your Reset Code</p>
              <div style="font-size: 36px; font-weight: 800; color: #ff3d81; letter-spacing: 8px; font-family: 'Space Grotesk', monospace;">${otp}</div>
              <p style="color: #8888a0; margin: 15px 0 0; font-size: 13px;">This code expires in ${OTP_EXPIRY_MINUTES} minutes</p>
            </div>
            <p style="color: #8888a0; font-size: 14px;">If you didn't request this, please ignore this email and your password will remain unchanged.</p>
            <hr style="border: none; border-top: 1px solid #edf0f7; margin: 30px 0;">
            <p style="color: #8888a0; font-size: 12px; text-align: center;">© 2024 Uttara University Campus Marketplace. All rights reserved.</p>
          </div>
        </body>
        </html>
      `,
      text: `Hi ${userName}, your password reset code: ${otp}. Expires in ${OTP_EXPIRY_MINUTES} minutes.`
    }),

    orderConfirmation: (orderNumber, items, total, buyerName, sellerName) => ({
      subject: `Order Confirmed - ${orderNumber}`,
      html: `
        <!DOCTYPE html>
        <html>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1a2e; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #22c55e, #16a34a); padding: 30px; border-radius: 16px 16px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0;">✅ Order Confirmed</h1>
            <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0;">${orderNumber}</p>
          </div>
          <div style="background: white; padding: 40px 30px; border: 1px solid #edf0f7; border-top: none; border-radius: 0 0 16px 16px;">
            <p>Hi ${buyerName},</p>
            <p>Your order has been confirmed by ${sellerName}. The seller will contact you within 2 hours to arrange delivery.</p>
            <div style="background: #f5f6fa; border-radius: 12px; padding: 20px; margin: 20px 0;">
              ${items.map(item => `<div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #edf0f7;"><span>${item.title} × ${item.quantity}</span><span>৳${(item.price * item.quantity).toLocaleString()}</span></div>`).join('')}
              <div style="display: flex; justify-content: space-between; font-weight: bold; padding-top: 10px;"><span>Total</span><span>৳${total.toLocaleString()}</span></div>
            </div>
            <p style="color: #8888a0; font-size: 14px;">Meet at a safe campus location. Cash, bKash, or Nagad accepted.</p>
          </div>
        </body>
        </html>
      `,
      text: `Order ${orderNumber} confirmed. Total: ৳${total}. Seller: ${sellerName}.`
    }),

    newMessage: (senderName, listingTitle, conversationId) => ({
      subject: `New Message from ${senderName}`,
      html: `
        <!DOCTYPE html>
        <html>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1a2e; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #22d3ee, #06b6d4); padding: 30px; border-radius: 16px 16px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0;">💬 New Message</h1>
          </div>
          <div style="background: white; padding: 40px 30px; border: 1px solid #edf0f7; border-top: none; border-radius: 0 0 16px 16px;">
            <p>You have a new message from <strong>${senderName}</strong> about <strong>${listingTitle}</strong>.</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.FRONTEND_URL}/dashboard.html?tab=messages" style="background: linear-gradient(135deg, #ff3d81, #8b3dff); color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 600;">View Message</a>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `New message from ${senderName} about ${listingTitle}. View at ${process.env.FRONTEND_URL}/dashboard.html?tab=messages`
    }),

    newReview: (reviewerName, rating, listingTitle) => ({
      subject: `New ${rating}-Star Review Received`,
      html: `
        <!DOCTYPE html>
        <html>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1a2e; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #f59e0b, #fbbf24); padding: 30px; border-radius: 16px 16px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0;">⭐ New Review</h1>
            <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0;">${rating} out of 5 stars</p>
          </div>
          <div style="background: white; padding: 40px 30px; border: 1px solid #edf0f7; border-top: none; border-radius: 0 0 16px 16px;">
            <p><strong>${reviewerName}</strong> left a review for <strong>${listingTitle}</strong>.</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.FRONTEND_URL}/dashboard.html?tab=reviews" style="background: linear-gradient(135deg, #ff3d81, #8b3dff); color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 600;">View Review</a>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `${reviewerName} left a ${rating}-star review for ${listingTitle}.`
    })
  };
}