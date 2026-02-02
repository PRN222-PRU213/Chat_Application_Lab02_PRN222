# Demo Guide - SignalR Chat Application

## Kịch bản Demo

### Phần 1: Giới thiệu tính năng (2 phút)

1. **Mở ứng dụng trên máy host**
   - Chạy `dotnet run` hoặc `run.bat`
   - Hiển thị console output với địa chỉ Network IP

2. **Giới thiệu giao diện**
   - Login screen với form nhập tên đẹp mắt
   - Gradient background màu tím
   - Icon Font Awesome phong phú

3. **Tham gia chat**
   - Nhập tên "User1" và join
   - Hiển thị giao diện chat với sidebar người dùng
   - Header với online counter

### Phần 2: Demo tính năng cơ bản (3 phút)

1. **Gửi tin nhắn text**
   - Gõ "Hello everyone!" và gửi
   - Hiển thị avatar tròn với chữ cái đầu
   - Timestamp cho mỗi tin nhắn

2. **Emoji picker**
   - Click nút emoji 😀
   - Chọn vài emoji: 👍 ❤️ 🔥
   - Gửi tin nhắn có emoji

3. **Typing indicator**
   - Bắt đầu gõ tin nhắn nhưng không gửi
   - Hiển thị "Đang gõ..." ở dưới chat

### Phần 3: Demo kết nối nhiều máy (3 phút)

1. **Mở máy thứ 2 (hoặc tab khác)**
   - Truy cập `http://[IP]:5000`
   - Đăng nhập với tên "User2"

2. **Xác nhận realtime**
   - User2 xuất hiện trong sidebar của User1
   - Online count tăng lên "2 người online"
   - System message: "User2 đã tham gia chat"

3. **Chat qua lại**
   - User1 gửi: "Chào User2!"
   - User2 nhận được ngay lập tức
   - User2 reply: "Hi User1!"
   - Hiển thị trên cả 2 màn hình

### Phần 4: Demo gửi hình ảnh (2 phút)

1. **Gửi hình ảnh**
   - Click icon 🖼️ (image button)
   - Chọn file ảnh (JPG/PNG)
   - Ảnh hiển thị inline trong chat

2. **Preview hình ảnh**
   - Click vào ảnh đã gửi
   - Modal hiển thị ảnh full size
   - Click X hoặc ngoài modal để đóng

### Phần 5: Demo gửi file lớn (5 phút)

1. **Chuẩn bị file test**
   - Tạo file dummy 100MB (hoặc lớn hơn nếu có)
   - Hoặc dùng file video/zip có sẵn

2. **Gửi file**
   - Click icon 📎 (paperclip)
   - Chọn file lớn
   - File preview hiển thị tên + size
   - Click Send

3. **Theo dõi progress**
   - Progress bar hiển thị % đã gửi
   - System message thông báo đang gửi file
   - Người nhận thấy notification

4. **Download file**
   - Sau khi gửi xong, nút Download xuất hiện
   - Click để tải file về
   - Verify file đã tải về đúng

### Phần 6: Tính năng khác (2 phút)

1. **Multiple users**
   - Mở thêm 1-2 máy/tab nữa với tên khác
   - Online count tăng lên 3-4
   - Sidebar cập nhật danh sách

2. **User leave**
   - Đóng 1 tab
   - System message: "User3 đã rời khỏi chat"
   - Online count giảm
   - Sidebar cập nhật

3. **Responsive UI**
   - Resize browser window
   - Hiển thị responsive tốt trên mobile
   - Scroll smooth trong message container

## Tips cho Demo

### Chuẩn bị trước

- [ ] Test kết nối mạng LAN trước
- [ ] Đã mở port 5000 trong firewall
- [ ] Chuẩn bị sẵn vài file ảnh đẹp để demo
- [ ] Có file lớn (~100MB-1GB) để test
- [ ] Đóng các ứng dụng không cần thiết
- [ ] Clear browser cache

### Trong lúc Demo

- Giải thích từng bước đang làm gì
- Highlight các tính năng đặc biệt:
  - Realtime không delay
  - UI/UX đẹp với icons phong phú
  - Chunking file lớn thông minh
  - Progress tracking
- Trả lời câu hỏi về cách kết nối LAN

### Xử lý sự cố

**Nếu không kết nối được:**
1. Kiểm tra firewall: `netsh advfirewall show allprofiles`
2. Ping IP: `ping [IP-Address]`
3. Check port: `netstat -an | findstr :5000`

**Nếu file không gửi được:**
1. Kiểm tra console có lỗi không
2. Check file size limit trong code
3. Verify RAM còn đủ

**Nếu SignalR disconnect:**
1. Check network stability
2. Reconnect bằng cách refresh page
3. Check server console logs

## Điểm nhấn khi trình bày

1. **Không cần deploy**: Nhấn mạnh việc chỉ cần chạy local và share IP
2. **Hỗ trợ file lớn**: >= 1GB với chunking
3. **UI/UX đẹp**: Gradient, icons, animations
4. **Realtime**: Không delay, typing indicator
5. **Đầy đủ tính năng**: Text, images, files, emojis

## Câu hỏi thường gặp

**Q: Làm sao để kết nối qua Internet?**
A: Cần port forwarding trên router hoặc dùng ngrok/tunneling service

**Q: Có giới hạn số người dùng không?**
A: Không có hard limit, nhưng phụ thuộc vào RAM và bandwidth

**Q: File được lưu ở đâu?**
A: Hiện tại trong memory, không persist. Có thể mở rộng lưu vào database

**Q: Có bảo mật không?**
A: Chưa có encryption end-to-end, chỉ dùng để demo/học tập

**Q: Hỗ trợ mobile không?**
A: Có, giao diện responsive, truy cập qua browser trên điện thoại
