const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT || '587'),
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_PASS
    }
  });
};

// Send email
const sendEmail = async (emailData) => {
  try {
    const transporter = createTransporter();
    
    const mailOptions = {
      from: `"FairPay" <${process.env.GMAIL_USER}>`,
      to: emailData.to,
      subject: emailData.subject,
      html: emailData.html,
      text: emailData.text || emailData.html.replace(/<[^>]*>/g, '')
    };

    const info = await transporter.sendMail(mailOptions);
    
    return {
      success: true,
      messageId: info.messageId
    };
  } catch (error) {
    console.error('Email sending error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// Send welcome email
const sendWelcomeEmail = async (user) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #2c3e50;">Welcome to FairPay! 🎉</h1>
      <p>Hi ${user.name},</p>
      <p>Welcome to FairPay - your voice-first job discovery and protection platform!</p>
      <p>We're excited to have you on board. Here's what you can do:</p>
      <ul>
        <li>Discover jobs that match your skills</li>
        <li>Apply using voice notes</li>
        <li>Track your earnings</li>
        <li>File grievances if needed</li>
        <li>Complete KYC for better opportunities</li>
      </ul>
      <p>Start exploring jobs and earning fair wages!</p>
      <p>Best regards,<br>The FairPay Team</p>
    </div>
  `;

  return sendEmail({
    to: user.email,
    subject: 'Welcome to FairPay!',
    html
  });
};

// Send job application notification
const sendJobApplicationEmail = async (user, job, application) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #2c3e50;">Job Application Submitted! 📝</h1>
      <p>Hi ${user.name},</p>
      <p>Your application for <strong>${job.title}</strong> at <strong>${job.company}</strong> has been submitted successfully.</p>
      <p><strong>Application Details:</strong></p>
      <ul>
        <li>Job: ${job.title}</li>
        <li>Company: ${job.company}</li>
        <li>Location: ${job.location.city}, ${job.location.state}</li>
        <li>Salary: ₹${job.salary.min.toLocaleString()} - ₹${job.salary.max.toLocaleString()}</li>
        <li>Applied on: ${new Date(application.appliedAt).toLocaleDateString()}</li>
      </ul>
      <p>We'll notify you when the employer reviews your application.</p>
      <p>Best regards,<br>The FairPay Team</p>
    </div>
  `;

  return sendEmail({
    to: user.email,
    subject: 'Job Application Submitted - FairPay',
    html
  });
};

// Send payment confirmation
const sendPaymentConfirmationEmail = async (user, transaction) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #2c3e50;">Payment Confirmation! 💰</h1>
      <p>Hi ${user.name},</p>
      <p>Your payment has been processed successfully.</p>
      <p><strong>Transaction Details:</strong></p>
      <ul>
        <li>Amount: ₹${transaction.amount.toLocaleString()}</li>
        <li>Type: ${transaction.type}</li>
        <li>Reference: ${transaction.referenceId}</li>
        <li>Date: ${new Date(transaction.createdAt).toLocaleDateString()}</li>
      </ul>
      <p>Your wallet balance has been updated accordingly.</p>
      <p>Best regards,<br>The FairPay Team</p>
    </div>
  `;

  return sendEmail({
    to: user.email,
    subject: 'Payment Confirmation - FairPay',
    html
  });
};

// Send KYC status update
const sendKYCStatusEmail = async (user, status) => {
  const statusText = status === 'approved' ? 'approved' : 'requires attention';
  const color = status === 'approved' ? '#27ae60' : '#e74c3c';
  
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #2c3e50;">KYC Status Update</h1>
      <p>Hi ${user.name},</p>
      <p>Your KYC verification has been <strong style="color: ${color};">${statusText}</strong>.</p>
      ${status === 'approved' ? 
        '<p>You can now access all features and apply for premium jobs!</p>' :
        '<p>Please check your documents and resubmit if needed.</p>'
      }
      <p>Best regards,<br>The FairPay Team</p>
    </div>
  `;

  return sendEmail({
    to: user.email,
    subject: `KYC Status: ${status.toUpperCase()} - FairPay`,
    html
  });
};

// Send grievance status update
const sendGrievanceStatusEmail = async (user, grievance) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #2c3e50;">Grievance Status Update</h1>
      <p>Hi ${user.name},</p>
      <p>Your grievance "<strong>${grievance.title}</strong>" status has been updated to <strong>${grievance.status}</strong>.</p>
      ${grievance.resolution ? `<p><strong>Resolution:</strong> ${grievance.resolution}</p>` : ''}
      <p>We're working to resolve your issue as quickly as possible.</p>
      <p>Best regards,<br>The FairPay Team</p>
    </div>
  `;

  return sendEmail({
    to: user.email,
    subject: `Grievance Status: ${grievance.status.toUpperCase()} - FairPay`,
    html
  });
};

// Send referral bonus notification
const sendReferralBonusEmail = async (user, amount) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #2c3e50;">Referral Bonus Earned! 🎁</h1>
      <p>Hi ${user.name},</p>
      <p>Congratulations! You've earned a referral bonus of <strong>₹${amount.toLocaleString()}</strong>.</p>
      <p>This amount has been added to your wallet balance.</p>
      <p>Keep referring friends to earn more bonuses!</p>
      <p>Best regards,<br>The FairPay Team</p>
    </div>
  `;

  return sendEmail({
    to: user.email,
    subject: 'Referral Bonus Earned - FairPay',
    html
  });
};

// Send withdrawal status
const sendWithdrawalStatusEmail = async (user, transaction) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #2c3e50;">Withdrawal Status Update</h1>
      <p>Hi ${user.name},</p>
      <p>Your withdrawal request has been <strong>${transaction.status}</strong>.</p>
      <p><strong>Details:</strong></p>
      <ul>
        <li>Amount: ₹${transaction.amount.toLocaleString()}</li>
        <li>Reference: ${transaction.referenceId}</li>
        <li>Status: ${transaction.status}</li>
        <li>Date: ${new Date(transaction.createdAt).toLocaleDateString()}</li>
      </ul>
      ${transaction.status === 'completed' ? 
        '<p>The amount has been transferred to your bank account.</p>' :
        '<p>We\'ll process your withdrawal within 2-3 business days.</p>'
      }
      <p>Best regards,<br>The FairPay Team</p>
    </div>
  `;

  return sendEmail({
    to: user.email,
    subject: `Withdrawal ${transaction.status.toUpperCase()} - FairPay`,
    html
  });
};

// Send bulk email
const sendBulkEmail = async (recipients, subject, html) => {
  const results = [];
  
  for (const recipient of recipients) {
    const result = await sendEmail({
      to: recipient.email,
      subject,
      html: html.replace(/\{name\}/g, recipient.name)
    });
    results.push({ recipient, result });
  }
  
  return results;
};

module.exports = {
  sendEmail,
  sendWelcomeEmail,
  sendJobApplicationEmail,
  sendPaymentConfirmationEmail,
  sendKYCStatusEmail,
  sendGrievanceStatusEmail,
  sendReferralBonusEmail,
  sendWithdrawalStatusEmail,
  sendBulkEmail
}; 