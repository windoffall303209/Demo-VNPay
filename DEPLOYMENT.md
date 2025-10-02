# 🚀 Deployment Guide - VNPay Demo Website

Hướng dẫn deploy website VNPay demo lên các platform phổ biến.

## 📋 Chuẩn bị trước khi deploy

### 1. Cấu hình Environment Variables

Tạo file `.env` với các thông tin sau (dựa trên `env.example`):

```bash
# VNPay Configuration
VNP_TMN_CODE=your_actual_tmn_code
VNP_HASH_SECRET=your_actual_hash_secret
VNP_URL=https://vnpayment.vn/paymentv2/vpcpay.html  # Production URL
VNP_RETURN_URL=https://yourdomain.com/vnpay_return
VNP_IPN_URL=https://yourdomain.com/vnpay_ipn

# Server Configuration
PORT=3000
NODE_ENV=production
SESSION_SECRET=your_strong_session_secret
```

### 2. Cài đặt dependencies production

```bash
npm install --production
```

## 🌐 Deploy lên các Platform

### 1. Vercel (Recommended)

```bash
# Cài đặt Vercel CLI
npm i -g vercel

# Deploy
vercel

# Hoặc deploy với config
vercel --prod
```

**Environment Variables cần set trên Vercel:**

- `VNP_TMN_CODE`
- `VNP_HASH_SECRET`
- `VNP_RETURN_URL`
- `VNP_IPN_URL`
- `NODE_ENV=production`

### 2. Railway

1. Kết nối GitHub repo với Railway
2. Set environment variables trong Railway dashboard
3. Deploy tự động từ GitHub

### 3. Render

1. Kết nối GitHub repo với Render
2. Chọn `render.yaml` config
3. Set environment variables
4. Deploy

### 4. Heroku

```bash
# Cài đặt Heroku CLI
# Tạo Heroku app
heroku create your-app-name

# Set environment variables
heroku config:set VNP_TMN_CODE=your_tmn_code
heroku config:set VNP_HASH_SECRET=your_hash_secret
heroku config:set VNP_RETURN_URL=https://your-app.herokuapp.com/vnpay_return
heroku config:set VNP_IPN_URL=https://your-app.herokuapp.com/vnpay_ipn
heroku config:set NODE_ENV=production

# Deploy
git push heroku main
```

### 5. Docker Deployment

```bash
# Build Docker image
docker build -t vnpay-demo .

# Run container
docker run -p 3000:3000 \
  -e VNP_TMN_CODE=your_tmn_code \
  -e VNP_HASH_SECRET=your_hash_secret \
  -e VNP_RETURN_URL=https://yourdomain.com/vnpay_return \
  -e VNP_IPN_URL=https://yourdomain.com/vnpay_ipn \
  -e NODE_ENV=production \
  vnpay-demo
```

### 6. VPS/Server thông thường

```bash
# Clone repository
git clone your-repo-url
cd vnpay-demo

# Install dependencies
npm install --production

# Create .env file với production values

# Start with PM2 (recommended)
npm install -g pm2
pm2 start server.js --name "vnpay-demo"
pm2 startup
pm2 save

# Hoặc start thông thường
npm start
```

## 🔧 Cấu hình Production

### 1. SSL/HTTPS

- **Bắt buộc** cho production VNPay
- Sử dụng Let's Encrypt hoặc SSL certificate từ hosting provider

### 2. Domain Configuration

Cập nhật các URL trong config:

- `VNP_RETURN_URL`: `https://yourdomain.com/vnpay_return`
- `VNP_IPN_URL`: `https://yourdomain.com/vnpay_ipn`
- CORS origin trong `server.js`

### 3. VNPay Production Setup

1. Đăng ký tài khoản VNPay production
2. Lấy `TMN_CODE` và `HASH_SECRET` thực
3. Cập nhật `VNP_URL` thành production URL
4. Whitelist domain của bạn với VNPay

## 🔒 Security Checklist

- ✅ Set `NODE_ENV=production`
- ✅ Sử dụng HTTPS
- ✅ Không expose `.env` file
- ✅ Set strong `SESSION_SECRET`
- ✅ Validate tất cả environment variables
- ✅ Enable security headers (helmet)
- ✅ Set proper CORS policy

## 🐛 Troubleshooting

### Lỗi thường gặp:

1. **VNPay callback không hoạt động**

   - Kiểm tra `VNP_RETURN_URL` và `VNP_IPN_URL`
   - Đảm bảo sử dụng HTTPS
   - Kiểm tra firewall/security groups

2. **Environment variables không load**

   - Kiểm tra file `.env` có tồn tại
   - Verify environment variables trên hosting platform

3. **CORS errors**
   - Cập nhật CORS origin trong `server.js`
   - Kiểm tra domain configuration

## 📊 Monitoring

### Health Check Endpoints

- `GET /` - Basic health check
- Health check script: `healthcheck.js`

### Logs

```bash
# PM2 logs
pm2 logs vnpay-demo

# Docker logs
docker logs container-name
```

## 🔄 CI/CD Setup

### GitHub Actions Example

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: "18"
      - name: Install dependencies
        run: npm ci
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
```

## 📞 Support

Nếu gặp vấn đề khi deploy:

1. Kiểm tra logs của ứng dụng
2. Verify environment variables
3. Test VNPay integration với sandbox trước
4. Liên hệ VNPay support nếu cần

---

**Lưu ý:** Nhớ test kỹ trên sandbox trước khi chuyển sang production!
