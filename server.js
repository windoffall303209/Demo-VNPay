const express = require("express");
const crypto = require("crypto");
const moment = require("moment");
const qs = require("qs");
const config = require("./config");

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

// Set view engine
app.set("view engine", "ejs");
app.set("views", "./views");

// Sample products data
const products = [
  {
    id: 1,
    name: "iPhone 15 Pro Max",
    price: 29990000,
    image: "https://via.placeholder.com/300x300?text=iPhone+15",
  },
  {
    id: 2,
    name: "Samsung Galaxy S24",
    price: 22990000,
    image: "https://via.placeholder.com/300x300?text=Samsung+S24",
  },
  {
    id: 3,
    name: "MacBook Air M3",
    price: 34990000,
    image: "https://via.placeholder.com/300x300?text=MacBook+Air",
  },
  {
    id: 4,
    name: 'iPad Pro 12.9"',
    price: 26990000,
    image: "https://via.placeholder.com/300x300?text=iPad+Pro",
  },
  {
    id: 5,
    name: "AirPods Pro 2",
    price: 6490000,
    image: "https://via.placeholder.com/300x300?text=AirPods+Pro",
  },
  {
    id: 6,
    name: "Apple Watch Series 9",
    price: 9990000,
    image: "https://via.placeholder.com/300x300?text=Apple+Watch",
  },
];

// Routes
app.get("/", (req, res) => {
  res.render("index", { products });
});

app.get("/product/:id", (req, res) => {
  const productId = parseInt(req.params.id);
  const product = products.find((p) => p.id === productId);

  if (!product) {
    return res.status(404).send("Sản phẩm không tồn tại");
  }

  res.render("product", { product });
});

// VNPay payment processing
app.post("/create_payment_url", (req, res) => {
  const { amount, orderInfo, orderType = "other", locale = "vn" } = req.body;

  const date = new Date();
  const createDate = moment(date).format("YYYYMMDDHHmmss");
  const orderId = moment(date).format("DDHHmmss");

  const ipAddr =
    req.headers["x-forwarded-for"] ||
    req.connection.remoteAddress ||
    req.socket.remoteAddress ||
    req.connection.socket.remoteAddress;

  let vnp_Params = {};
  vnp_Params["vnp_Version"] = "2.1.0";
  vnp_Params["vnp_Command"] = "pay";
  vnp_Params["vnp_TmnCode"] = config.vnp_TmnCode;
  vnp_Params["vnp_Locale"] = locale;
  vnp_Params["vnp_CurrCode"] = "VND";
  vnp_Params["vnp_TxnRef"] = orderId;
  vnp_Params["vnp_OrderInfo"] = orderInfo;
  vnp_Params["vnp_OrderType"] = orderType;
  vnp_Params["vnp_Amount"] = amount * 100;
  vnp_Params["vnp_ReturnUrl"] = config.vnp_ReturnUrl;
  vnp_Params["vnp_IpAddr"] = ipAddr;
  vnp_Params["vnp_CreateDate"] = createDate;

  vnp_Params = sortObject(vnp_Params);

  const signData = qs.stringify(vnp_Params, { encode: false });
  const hmac = crypto.createHmac("sha512", config.vnp_HashSecret);
  const signed = hmac.update(Buffer.from(signData, "utf-8")).digest("hex");
  vnp_Params["vnp_SecureHash"] = signed;

  const vnpUrl =
    config.vnp_Url + "?" + qs.stringify(vnp_Params, { encode: false });

  res.redirect(vnpUrl);
});

// VNPay return URL handler
app.get("/vnpay_return", (req, res) => {
  let vnp_Params = req.query;
  const secureHash = vnp_Params["vnp_SecureHash"];

  delete vnp_Params["vnp_SecureHash"];
  delete vnp_Params["vnp_SecureHashType"];

  vnp_Params = sortObject(vnp_Params);

  const signData = qs.stringify(vnp_Params, { encode: false });
  const hmac = crypto.createHmac("sha512", config.vnp_HashSecret);
  const signed = hmac.update(Buffer.from(signData, "utf-8")).digest("hex");

  if (secureHash === signed) {
    const orderId = vnp_Params["vnp_TxnRef"];
    const rspCode = vnp_Params["vnp_ResponseCode"];

    res.render("payment_result", {
      orderId: orderId,
      success: rspCode === "00",
      message:
        rspCode === "00" ? "Thanh toán thành công!" : "Thanh toán thất bại!",
      vnp_Params: vnp_Params,
    });
  } else {
    res.render("payment_result", {
      orderId: "N/A",
      success: false,
      message: "Chữ ký không hợp lệ!",
      vnp_Params: {},
    });
  }
});

// VNPay IPN handler
app.get("/vnpay_ipn", (req, res) => {
  let vnp_Params = req.query;
  const secureHash = vnp_Params["vnp_SecureHash"];

  delete vnp_Params["vnp_SecureHash"];
  delete vnp_Params["vnp_SecureHashType"];

  vnp_Params = sortObject(vnp_Params);
  const signData = qs.stringify(vnp_Params, { encode: false });
  const hmac = crypto.createHmac("sha512", config.vnp_HashSecret);
  const signed = hmac.update(Buffer.from(signData, "utf-8")).digest("hex");

  if (secureHash === signed) {
    const orderId = vnp_Params["vnp_TxnRef"];
    const rspCode = vnp_Params["vnp_ResponseCode"];

    // Xử lý logic cập nhật đơn hàng ở đây
    console.log("IPN received for order:", orderId, "Status:", rspCode);

    res.status(200).json({ RspCode: "00", Message: "success" });
  } else {
    res.status(200).json({ RspCode: "97", Message: "Fail checksum" });
  }
});

// Helper function to sort object
function sortObject(obj) {
  const sorted = {};
  const str = [];
  let key;
  for (key in obj) {
    if (obj.hasOwnProperty(key)) {
      str.push(encodeURIComponent(key));
    }
  }
  str.sort();
  for (key = 0; key < str.length; key++) {
    sorted[str[key]] = encodeURIComponent(obj[str[key]]).replace(/%20/g, "+");
  }
  return sorted;
}

// Start server
app.listen(config.port, () => {
  console.log(`Server đang chạy tại http://localhost:${config.port}`);
  console.log("Cấu hình VNPay:");
  console.log("- TMN Code:", config.vnp_TmnCode);
  console.log("- Return URL:", config.vnp_ReturnUrl);
  console.log("- IPN URL:", config.vnp_IpnUrl);
});
