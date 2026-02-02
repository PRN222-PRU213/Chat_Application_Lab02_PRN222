# Hướng dẫn chạy nhanh

## 1. Cài đặt .NET 8.0 SDK
Tải từ: https://dotnet.microsoft.com/download/dotnet/8.0

## 2. Chạy ứng dụng
```bash
cd ChatApp
dotnet restore
dotnet run
```

## 3. Cho phép Firewall (Windows)
- Mở Windows Defender Firewall
- Advanced Settings → Inbound Rules → New Rule
- Port → TCP → 5000 → Allow

## 4. Kết nối từ máy khác
- Cùng mạng WiFi/LAN
- Mở browser: http://[IP-của-máy-host]:5000
- VD: http://192.168.1.100:5000

## 5. Kiểm tra IP máy host
```bash
# Windows
ipconfig

# Linux/Mac  
ifconfig
```

Tìm "IPv4 Address" trong phần Wireless LAN adapter

---

**Lưu ý:**
- Cả máy host và máy client phải cùng mạng LAN
- Port mặc định: 5000
- Để gửi file lớn (>1GB), cần đủ RAM
