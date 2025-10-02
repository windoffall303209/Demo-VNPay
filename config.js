require("dotenv").config();

const isProduction = process.env.NODE_ENV === "production";

const config = {
  vnp_TmnCode: process.env.VNP_TMN_CODE || "F561OYXC",
  vnp_HashSecret: process.env.VNP_HASH_SECRET || "DTSBSJPS9WP2FHGKX83U21Q036NE1HG2",
  vnp_Url:
    process.env.VNP_URL ||
    (isProduction
      ? "https://vnpayment.vn/paymentv2/vpcpay.html" // Production URL
      : "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html"), // Sandbox URL
  vnp_ReturnUrl:
    process.env.VNP_RETURN_URL ||
    (isProduction
      ? "https://yourdomain.com/vnpay_return" // Thay bằng domain thực
      : "http://localhost:3000/vnpay_return"),
  vnp_IpnUrl:
    process.env.VNP_IPN_URL ||
    (isProduction
      ? "https://yourdomain.com/vnpay_ipn" // Thay bằng domain thực
      : "http://localhost:3000/vnpay_ipn"),
  port: process.env.PORT || 3000,
  isProduction: isProduction,
  sessionSecret: process.env.SESSION_SECRET || "demo-session-secret",
};

// Validate required environment variables in production
if (isProduction) {
  const requiredEnvVars = [
    "VNP_TMN_CODE",
    "VNP_HASH_SECRET",
    "VNP_RETURN_URL",
    "VNP_IPN_URL",
  ];
  const missingVars = requiredEnvVars.filter(
    (varName) => !process.env[varName]
  );

  if (missingVars.length > 0) {
    console.error(
      "❌ Missing required environment variables:",
      missingVars.join(", ")
    );
    console.error("Please set these variables before deploying to production.");
    process.exit(1);
  }
}

module.exports = config;
