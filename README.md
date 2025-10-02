# VNPay Demo Website

Website demo để test tích hợp thanh toán VNPay với Node.js và Express.js.

## Tính năng

- ✅ Giao diện website bán hàng đẹp mắt
- ✅ Tích hợp VNPay payment gateway
- ✅ Xử lý callback và return URL
- ✅ Xác thực chữ ký số (signature verification)
- ✅ Hiển thị kết quả thanh toán
- ✅ Responsive design

## Cài đặt

1. **Clone project và cài đặt dependencies:**

```bash
npm install
```

2. **Cấu hình VNPay:**

   - Tạo file `.env` từ `config.js`
   - Thay đổi các thông tin sau trong file `config.js`:

   ```javascript
   vnp_TmnCode: 'YOUR_TMN_CODE',        // Mã website từ VNPay
   vnp_HashSecret: 'YOUR_HASH_SECRET',   // Chuỗi bí mật từ VNPay
   ```

3. **Chạy ứng dụng:**

```bash
npm start
# hoặc để development
npm run dev
```

4. **Truy cập website:**
   - Mở trình duyệt và vào: `http://localhost:3000`

## Cấu trúc project

```
├── server.js              # Main server file
├── config.js              # VNPay configuration
├── package.json           # Dependencies
├── public/
│   └── style.css         # CSS styles
├── views/
│   ├── layout.ejs        # Layout template
│   ├── index.ejs         # Homepage
│   ├── product.ejs       # Product detail page
│   └── payment_result.ejs # Payment result page
└── README.md
```

## Quy trình tích hợp VNPay

### 1. Đăng ký tài khoản demo VNPay

- Truy cập: https://sandbox.vnpayment.vn/
- Đăng ký tài khoản demo
- Lấy thông tin:
  - `vnp_TmnCode`: Mã website demo
  - `vnp_HashSecret`: Chuỗi bí mật để ký dữ liệu
  - URL test gateway

### 2. Cấu hình thông tin VNPay

Cập nhật file `config.js`:

```javascript
const config = {
  vnp_TmnCode: "YOUR_ACTUAL_TMN_CODE",
  vnp_HashSecret: "YOUR_ACTUAL_HASH_SECRET",
  vnp_Url: "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html",
  vnp_ReturnUrl: "http://localhost:3000/vnpay_return",
  vnp_IpnUrl: "http://localhost:3000/vnpay_ipn",
};
```

### 3. Test thanh toán

Sử dụng thông tin thẻ test của VNPay:

- **Số thẻ:** 9704198526191432198
- **Tên chủ thẻ:** NGUYEN VAN A
- **Ngày phát hành:** 07/15
- **Mật khẩu OTP:** 123456

## API Endpoints

- `GET /` - Trang chủ hiển thị danh sách sản phẩm
- `GET /product/:id` - Trang chi tiết sản phẩm
- `POST /create_payment_url` - Tạo URL thanh toán VNPay
- `GET /vnpay_return` - Xử lý kết quả trả về từ VNPay
- `GET /vnpay_ipn` - Xử lý IPN (Instant Payment Notification)

## Xử lý thanh toán

### 1. Tạo URL thanh toán

```javascript
// Tạo các tham số cần thiết
const vnp_Params = {
  vnp_Version: "2.1.0",
  vnp_Command: "pay",
  vnp_TmnCode: config.vnp_TmnCode,
  vnp_Amount: amount * 100, // VNPay yêu cầu số tiền * 100
  vnp_OrderInfo: orderInfo,
  vnp_ReturnUrl: config.vnp_ReturnUrl,
  // ... các tham số khác
};

// Tạo chữ ký
const signData = qs.stringify(vnp_Params, { encode: false });
const hmac = crypto.createHmac("sha512", config.vnp_HashSecret);
const signed = hmac.update(Buffer.from(signData, "utf-8")).digest("hex");
```

### 2. Xác thực callback

```javascript
// Xác thực chữ ký từ VNPay
const secureHash = vnp_Params["vnp_SecureHash"];
delete vnp_Params["vnp_SecureHash"];

const signData = qs.stringify(vnp_Params, { encode: false });
const hmac = crypto.createHmac("sha512", config.vnp_HashSecret);
const signed = hmac.update(Buffer.from(signData, "utf-8")).digest("hex");

if (secureHash === signed) {
  // Giao dịch hợp lệ
  const rspCode = vnp_Params["vnp_ResponseCode"];
  if (rspCode === "00") {
    // Thanh toán thành công
  }
}
```

## Mã phản hồi VNPay

- `00`: Giao dịch thành công
- `07`: Trừ tiền thành công. Giao dịch bị nghi ngờ (liên quan tới lừa đảo, giao dịch bất thường)
- `09`: Giao dịch không thành công do: Thẻ/Tài khoản của khách hàng chưa đăng ký dịch vụ InternetBanking tại ngân hàng
- `10`: Giao dịch không thành công do: Khách hàng xác thực thông tin thẻ/tài khoản không đúng quá 3 lần
- `11`: Giao dịch không thành công do: Đã hết hạn chờ thanh toán
- `12`: Giao dịch không thành công do: Thẻ/Tài khoản của khách hàng bị khóa
- `24`: Giao dịch không thành công do: Khách hàng hủy giao dịch

## Lưu ý bảo mật

1. **Không bao giờ expose `vnp_HashSecret`** trong client-side code
2. **Luôn xác thực chữ ký** từ VNPay trước khi xử lý kết quả
3. **Sử dụng HTTPS** trong production
4. **Validate tất cả input** từ người dùng
5. **Log các giao dịch** để audit trail

## Production Deployment

Khi deploy lên production:

1. Thay đổi URL VNPay từ sandbox sang production
2. Cập nhật `vnp_ReturnUrl` và `vnp_IpnUrl` với domain thực
3. Sử dụng HTTPS
4. Cấu hình environment variables an toàn
5. Setup monitoring và logging

## Hỗ trợ

- VNPay Documentation: https://sandbox.vnpayment.vn/apis/
- VNPay Support: support@vnpay.vn

## License

MIT License
