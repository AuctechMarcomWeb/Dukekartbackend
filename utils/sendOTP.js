import https from "https";
import axios from "axios";

// utils/sendOTP.js
export const sendOTP = (phone, otp) => {
  // For now, we'll simulate sending OTP. You can integrate an SMS service like Twilio here.
  console.log(`Sending OTP: ${otp} to phone: ${phone}`);
  // Example: Twilio.sendSMS(phone, otp);
};



const agent = new https.Agent({  
  rejectUnauthorized: false  // ignore invalid certs
});



// Test numbers that bypass real OTP sending (fixed OTP: 123456)
const TEST_PHONE_NUMBERS = ["1111111111"];

export const sendWhatsappOTP = async (phone, otp) => {
  // Skip real API call for test numbers — OTP is already fixed to 123456
  if (TEST_PHONE_NUMBERS.includes(phone)) {
    console.log(`[TEST MODE] Skipping WhatsApp OTP for test number ${phone}. Fixed OTP: ${otp}`);
    return { status: "test_mode", phone, otp };
  }

  try {
    const whatsappBaseUrl = `http://wa.techrush.in/api/http-authkey.php?authkey=37327369626f6f6b3130301742449394&route=2`;
    const message = `Dear Customer, Your Mobile Verification OTP is: ${otp}. Please enter this OTP to verify your mobile number.`;
    const fullUrl = `${whatsappBaseUrl}&number=91${phone}&message=${message}`;

    const response = await axios.post(fullUrl, {}, { httpsAgent: agent });
    return response.data;
  } catch (error) {
    console.error(`Failed to send WhatsApp OTP to ${phone}:`, error.message);
    return null;
  }
};