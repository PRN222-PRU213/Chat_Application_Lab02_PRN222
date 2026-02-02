# SignalR Chat Application - Lab02 Bonus

Ứng dụng chat realtime sử dụng SignalR và Razor Pages với đầy đủ tính năng:
- ✅ Icons phong phú (Font Awesome)
- ✅ Gửi file lớn (>= 1GB) - chia thành chunks
- ✅ Gửi và xem hình ảnh
- ✅ Preview hình ảnh trong modal
- ✅ Emoji picker
- ✅ Typing indicator
- ✅ Danh sách người dùng online
- ✅ Giao diện đẹp, responsive

## Cách kết nối các máy với nhau KHÔNG CẦN DEPLOY

### Bước 1: Chạy ứng dụng trên máy host

```bash
cd ChatApp
dotnet run
```

Sau khi chạy, console sẽ hiển thị:
```
==============================================
Chat App đang chạy tại:
Local: http://localhost:5000
Network: http://192.168.1.100:5000
==============================================
Các máy khác trong mạng LAN có thể truy cập qua địa chỉ Network ở trên
==============================================
```

### Bước 2: Cho phép ứng dụng qua Firewall (Windows)

**Cách 1: Tạm thời tắt Firewall (chỉ dùng để test)**
1. Mở Windows Security
2. Firewall & network protection
3. Tắt firewall cho Private network

**Cách 2: Thêm rule cho ứng dụng (Khuyến nghị)**
1. Mở Windows Firewall với Advanced Security
2. Inbound Rules → New Rule
3. Chọn Port → Next
4. TCP, port 5000 → Next
5. Allow the connection → Next
6. Chọn Private → Next
7. Đặt tên "SignalR Chat" → Finish

### Bước 3: Các máy khác truy cập

Trên các máy khác trong cùng mạng LAN (WiFi/LAN):
1. Mở trình duyệt
2. Truy cập: `http://192.168.1.100:5000` (thay bằng IP của máy host)
3. Nhập tên và tham gia chat!

## Cấu hình nâng cao

### Thay đổi port (nếu port 5000 đã được sử dụng)

Sửa file `Program.cs`, dòng:
```csharp
builder.WebHost.UseUrls("http://0.0.0.0:5000", "https://0.0.0.0:5001");
```

Thay 5000 thành port khác, ví dụ 8080:
```csharp
builder.WebHost.UseUrls("http://0.0.0.0:8080", "https://0.0.0.0:8081");
```

### Kiểm tra IP của máy host

**Windows:**
```cmd
ipconfig
```
Tìm dòng "IPv4 Address" trong phần "Wireless LAN adapter" hoặc "Ethernet adapter"

**Linux/Mac:**
```bash
ifconfig
# hoặc
ip addr show
```

### Troubleshooting

**Lỗi: Không kết nối được từ máy khác**
1. Kiểm tra cả 2 máy đang cùng mạng WiFi/LAN
2. Kiểm tra firewall đã cho phép port 5000
3. Ping thử từ máy client đến máy host: `ping 192.168.1.100`
4. Thử truy cập từ máy host trước: `http://localhost:5000`

**Lỗi: CORS hoặc WebSocket**
- Đảm bảo truy cập qua HTTP (không phải HTTPS) nếu không có certificate
- Kiểm tra console của browser để xem lỗi chi tiết

**Lỗi: File quá lớn không gửi được**
- Kiểm tra RAM còn đủ không (file được load vào memory)
- Với file > 1GB, quá trình gửi có thể mất vài phút
- Progress bar sẽ hiển thị tiến trình

## Tính năng

### 1. Gửi tin nhắn text
- Gõ tin nhắn và nhấn Enter hoặc nút gửi
- Hỗ trợ emoji picker

### 2. Gửi hình ảnh
- Click icon hình ảnh, chọn file ảnh (JPG, PNG, GIF, WebP)
- Giới hạn 10MB/ảnh để tránh quá tải
- Click vào ảnh để xem full size trong modal

### 3. Gửi file lớn
- Click icon clip, chọn file (bất kỳ loại nào)
- Hỗ trợ file >= 1GB
- File được chia nhỏ thành chunks 64KB để gửi
- Progress bar hiển thị tiến trình upload
- Người nhận có thể download file

### 4. Typing indicator
- Hiển thị khi người khác đang gõ tin nhắn

### 5. Danh sách người dùng
- Sidebar bên trái hiển thị tất cả người online
- Cập nhật realtime khi có người join/leave

## Công nghệ sử dụng

- **Backend**: ASP.NET Core 8.0, SignalR
- **Frontend**: Razor Pages, Vanilla JavaScript
- **UI**: Font Awesome icons, Custom CSS
- **Realtime**: WebSocket qua SignalR

## Cấu trúc thư mục

```
ChatApp/
├── Program.cs              # Cấu hình SignalR, Kestrel
├── Hubs/
│   └── ChatHub.cs         # SignalR Hub - xử lý logic chat
├── Pages/
│   ├── Index.cshtml       # Giao diện chat
│   └── Index.cshtml.cs    # Code-behind
├── wwwroot/
│   └── js/
│       └── chat.js        # JavaScript client logic
└── ChatApp.csproj         # Project file
```

## Giới hạn hiện tại

- File được lưu trong memory, không persist
- Không có lưu lịch sử chat
- Không có authentication
- Không mã hóa end-to-end

## Mở rộng

Có thể thêm:
- Database để lưu lịch sử chat
- Authentication với ASP.NET Identity
- Private chat giữa 2 người
- Video/voice call
- Mã hóa tin nhắn
- Push notifications

## License

MIT License - Sử dụng tự do cho mục đích học tập
