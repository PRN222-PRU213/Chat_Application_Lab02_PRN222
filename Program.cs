using ChatApp.Hubs;

Console.OutputEncoding = System.Text.Encoding.UTF8;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddRazorPages();
builder.Services.AddControllers(); // Add Controller services
builder.Services.AddSignalR(options =>
{
    options.MaximumReceiveMessageSize = 1024 * 1024 * 1024; // 1GB for large files
    options.EnableDetailedErrors = true;
});

builder.Services.Configure<Microsoft.AspNetCore.Http.Features.FormOptions>(options =>
{
    options.MultipartBodyLengthLimit = 1610612736; // 1.5 GB
});
builder.WebHost.ConfigureKestrel(options =>
{
    options.Limits.MaxRequestBodySize = 1610612736; // 1.5 GB
});

// Cấu hình để app lắng nghe trên tất cả các network interfaces
builder.WebHost.UseUrls("http://0.0.0.0:5000", "https://0.0.0.0:5001");

var app = builder.Build();

// Configure the HTTP request pipeline.
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Error");
    app.UseHsts();
}

// Bỏ comment dòng dưới nếu muốn dùng HTTPS
// app.UseHttpsRedirection();
app.UseStaticFiles();

app.UseRouting();

app.UseAuthorization();

app.MapRazorPages();
app.MapControllers(); // Enable API Controllers
app.MapHub<ChatHub>("/chatHub");

// In ra địa chỉ IP để các máy khác có thể kết nối
var ipAddress = System.Net.Dns.GetHostEntry(System.Net.Dns.GetHostName())
    .AddressList
    .FirstOrDefault(ip => ip.AddressFamily == System.Net.Sockets.AddressFamily.InterNetwork);

Console.WriteLine("==============================================");
Console.WriteLine($"Chat App đang chạy tại:");
Console.WriteLine($"Local: http://localhost:5000");
Console.WriteLine($"Network: http://{ipAddress}:5000");
Console.WriteLine("==============================================");
Console.WriteLine("Các máy khác trong mạng LAN có thể truy cập qua địa chỉ Network ở trên");
Console.WriteLine("==============================================");

app.Run();
