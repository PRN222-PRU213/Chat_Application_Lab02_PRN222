using Microsoft.AspNetCore.SignalR;

namespace ChatApp.Hubs
{
    public class ChatHub : Hub
    {
        private static readonly Dictionary<string, string> ConnectedUsers = new();

        public async Task SendMessage(string user, string message)
        {
            await Clients.All.SendAsync("ReceiveMessage", user, message, DateTime.Now.ToString("HH:mm"));
        }

        public async Task SendImage(string user, string imageData, string fileName)
        {
            await Clients.All.SendAsync("ReceiveImage", user, imageData, fileName, DateTime.Now.ToString("HH:mm"));
        }

        // fileId is now the URL or path relative to wwwroot
        // fileId is now the URL or path relative to wwwroot
        public async Task BroadcastFile(string user, string fileName, string fileUrl)
        {
            await Clients.All.SendAsync("ReceiveFileNotification", user, fileName, fileUrl, DateTime.Now.ToString("HH:mm"));
        }

        

        public async Task UserTyping(string user)
        {
            await Clients.Others.SendAsync("UserTyping", user);
        }

        public async Task UserStoppedTyping(string user)
        {
            await Clients.Others.SendAsync("UserStoppedTyping", user);
        }

        public async Task JoinChat(string username)
        {
            ConnectedUsers[Context.ConnectionId] = username;
            await Clients.All.SendAsync("UserJoined", username, ConnectedUsers.Values.ToList());
        }

        public override async Task OnDisconnectedAsync(Exception? exception)
        {
            if (ConnectedUsers.TryGetValue(Context.ConnectionId, out var username))
            {
                ConnectedUsers.Remove(Context.ConnectionId);
                await Clients.All.SendAsync("UserLeft", username, ConnectedUsers.Values.ToList());
            }
            await base.OnDisconnectedAsync(exception);
        }
    }
}
