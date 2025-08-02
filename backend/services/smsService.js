const twilio = require('twilio');

// Initialize Twilio client (with fallback for development)
let client;
let twilioEnabled = false;

try {
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_PHONE_NUMBER) {
    client = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
    twilioEnabled = true;
    console.log('✅ Twilio SMS service initialized');
  } else {
    console.log('⚠️ Twilio credentials not found. Using demo SMS for development.');
  }
} catch (error) {
  console.log('⚠️ Twilio initialization failed. Using demo SMS for development.');
}

// Generate a random 6-digit OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Send OTP via SMS
const sendOTP = async (phoneNumber, otp) => {
  try {
    // Format phone number for international format
    const formattedPhone = phoneNumber.startsWith('+') ? phoneNumber : `+91${phoneNumber}`;
    
    if (twilioEnabled && client) {
      // Send real SMS via Twilio
      const message = await client.messages.create({
        body: `Your FairPay verification code is: ${otp}. Valid for 10 minutes.`,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: formattedPhone
      });

      console.log(`📱 SMS sent successfully to ${formattedPhone}, SID: ${message.sid}`);
      return { success: true, messageId: message.sid };
    } else {
      // Demo mode - just log the OTP
      console.log(`📱 [DEMO] SMS would be sent to ${formattedPhone}`);
      console.log(`📱 [DEMO] OTP: ${otp}`);
      return { success: true, messageId: 'demo-message-id' };
    }
  } catch (error) {
    console.error('❌ SMS sending failed:', error.message);
    return { success: false, error: error.message };
  }
};

// Verify OTP (compare with stored OTP)
const verifyOTP = (storedOTP, providedOTP) => {
  return storedOTP === providedOTP;
};

module.exports = {
  generateOTP,
  sendOTP,
  verifyOTP
}; 