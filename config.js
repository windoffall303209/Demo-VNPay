require("dotenv").config();

const config = {
  vnp_TmnCode: process.env.VNP_TMN_CODE || "DEMO",
  vnp_HashSecret: process.env.VNP_HASH_SECRET || "DEMO_HASH_SECRET",
  vnp_Url:
    process.env.VNP_URL || "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html",
  vnp_ReturnUrl:
    process.env.VNP_RETURN_URL || "http://localhost:3000/vnpay_return",
  vnp_IpnUrl: process.env.VNP_IPN_URL || "http://localhost:3000/vnpay_ipn",
  port: process.env.PORT || 3000,
};

module.exports = config;
