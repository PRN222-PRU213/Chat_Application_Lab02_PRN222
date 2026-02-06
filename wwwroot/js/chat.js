// SignalR connection
let connection = null;
let currentUser = '';
let selectedFile = null;
let typingTimeout = null;

// DOM Elements
const loginContainer = document.getElementById('loginContainer');
const chatContainer = document.getElementById('chatContainer');
const usernameInput = document.getElementById('usernameInput');
const joinButton = document.getElementById('joinButton');
const messageInput = document.getElementById('messageInput');
const sendButton = document.getElementById('sendButton');
const leaveButton = document.getElementById('leaveButton');
const messagesContainer = document.getElementById('messagesContainer');
const usersList = document.getElementById('usersList');
const onlineCount = document.getElementById('onlineCount');
const imageInput = document.getElementById('imageInput');
const fileInput = document.getElementById('fileInput');
const filePreview = document.getElementById('filePreview');
const filePreviewName = document.getElementById('filePreviewName');
const filePreviewSize = document.getElementById('filePreviewSize');
const filePreviewClose = document.getElementById('filePreviewClose');
const progressBar = document.getElementById('progressBar');
const progressFill = document.getElementById('progressFill');
const typingIndicator = document.getElementById('typingIndicator');
const emojiButton = document.getElementById('emojiButton');
const emojiPicker = document.getElementById('emojiPicker');
const imageModal = document.getElementById('imageModal');
const modalImage = document.getElementById('modalImage');
const modalClose = document.getElementById('modalClose');

// Initialize SignalR connection
function initConnection() {
    connection = new signalR.HubConnectionBuilder()
        .withUrl("/chatHub")
        .withAutomaticReconnect()
        .configureLogging(signalR.LogLevel.Information)
        .build();

    // Receive messages
    connection.on("ReceiveMessage", (user, message, time) => {
        addMessage(user, message, time, 'text');
    });

    // Receive images
    connection.on("ReceiveImage", (user, imageData, fileName, time) => {
        addMessage(user, imageData, time, 'image', fileName);
    });

    // Receive file notifications
    // Receive file notifications (Now used for completed uploads)
    connection.on("ReceiveFileNotification", (user, fileName, fileUrl, time) => {
        const isImage = /\.(jpg|jpeg|png|gif|bmp|webp)$/i.test(fileName);
        const messageType = isImage ? 'image' : 'file';
        addMessage(user, fileUrl, time, messageType, fileName);
    });



    // User joined
    connection.on("UserJoined", (username, users) => {
        updateUsersList(users);
        addSystemMessage(`${username} đã tham gia chat`);
    });

    // User left
    connection.on("UserLeft", (username, users) => {
        updateUsersList(users);
        addSystemMessage(`${username} đã rời khỏi chat`);
    });

    // Typing users tracking
    let typingUsers = new Set();

    // User typing
    connection.on("UserTyping", (user) => {
        typingUsers.add(user);
        updateTypingIndicator();
    });

    // User stopped typing
    connection.on("UserStoppedTyping", (user) => {
        typingUsers.delete(user);
        updateTypingIndicator();
    });

    function updateTypingIndicator() {
        if (typingUsers.size > 0) {
            const users = Array.from(typingUsers).join(", ");
            typingIndicator.textContent = `${users} đang gõ...`;
            typingIndicator.style.display = 'block';
        } else {
            typingIndicator.style.display = 'none';
        }
    }

    // Start connection
    connection.start()
        .then(() => {
            console.log('Connected to SignalR');
            connection.invoke("JoinChat", currentUser);
        })
        .catch(err => console.error('Connection error:', err));
}

// Add message to chat
function addMessage(user, content, time, type = 'text', fileName = '') {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message';

    // Determine if message is from current user
    const isOwnMessage = user === currentUser;
    messageDiv.classList.add(isOwnMessage ? 'own' : 'other');

    const avatar = user.charAt(0).toUpperCase();

    let contentHtml = '';

    if (type === 'text') {
        contentHtml = escapeHtml(content);
    } else if (type === 'image') {
        contentHtml = `
            <img src="${content}" alt="${fileName}" onclick="openImageModal(this.src)">
            <a href="${content}" download="${fileName}" class="file-download">
                <i class="fas fa-download"></i> Tải xuống
            </a>
        `;
    } else if (type === 'file') {
        contentHtml = `
            <div><i class="fas fa-file"></i> ${escapeHtml(fileName)}</div>
            <a href="${content}" download="${fileName}" class="file-download">
                <i class="fas fa-download"></i> Tải xuống
            </a>
        `;

    }

    messageDiv.innerHTML = `
        <div class="message-header">
            <div class="message-avatar">${avatar}</div>
            <div class="message-info">
                <span class="message-user">${escapeHtml(user)}</span>
                <span class="message-time">${time}</span>
            </div>
        </div>
        <div class="message-content">${contentHtml}</div>
    `;

    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    return messageDiv;
}

// Add system message
function addSystemMessage(message) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message system';
    messageDiv.innerHTML = `
        <div class="message-content">
            <i class="fas fa-info-circle"></i> ${escapeHtml(message)}
        </div>
    `;
    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Update users list
function updateUsersList(users) {
    usersList.innerHTML = '';
    onlineCount.textContent = `${users.length} người online`;

    users.forEach(user => {
        const userDiv = document.createElement('div');
        userDiv.className = 'user-item';
        const avatar = user.charAt(0).toUpperCase();
        userDiv.innerHTML = `
            <div class="user-avatar">${avatar}</div>
            <span>${escapeHtml(user)}</span>
        `;
        usersList.appendChild(userDiv);
    });
}

// Send message
function sendMessage() {
    const message = messageInput.value.trim();

    if (message && connection) {
        connection.invoke("SendMessage", currentUser, message)
            .catch(err => console.error('Send error:', err));
        messageInput.value = '';
        connection.invoke("UserStoppedTyping", currentUser);
    }
}

// Handle image selection
imageInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
        alert('Vui lòng chọn file hình ảnh!');
        return;
    }

    // Check image size (max 10MB for images)
    if (file.size > 10 * 1024 * 1024) {
        alert('Hình ảnh quá lớn! Vui lòng chọn hình ảnh nhỏ hơn 10MB.');
        return;
    }

    const reader = new FileReader();
    reader.onload = function (e) {
        const imageData = e.target.result;
        connection.invoke("SendImage", currentUser, imageData, file.name)
            .catch(err => console.error('Send image error:', err));
    };
    reader.readAsDataURL(file);

    imageInput.value = '';
});

// Handle file selection
fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    selectedFile = file;
    filePreviewName.textContent = file.name;
    filePreviewSize.textContent = formatFileSize(file.size);
    filePreview.style.display = 'flex';
});

// Close file preview
filePreviewClose.addEventListener('click', () => {
    selectedFile = null;
    filePreview.style.display = 'none';
    fileInput.value = '';
});

// Send file
// Send file
async function sendFile(file) {
    if (!file || !connection) return;

    // Show progress bar in the PREVIEW area
    progressBar.style.display = 'block';
    progressFill.style.width = '0%';

    const formData = new FormData();
    formData.append('file', file);

    const xhr = new XMLHttpRequest();

    xhr.open('POST', '/api/upload', true);

    xhr.upload.onprogress = function (e) {
        if (e.lengthComputable) {
            const percentComplete = (e.loaded / e.total) * 100;
            progressFill.style.width = percentComplete + '%';
        }
    };

    xhr.onload = async function () {
        if (xhr.status === 200) {
            try {
                const response = JSON.parse(xhr.responseText);
                const fileUrl = response.url;

                // Notify others via SignalR
                await connection.invoke("BroadcastFile", currentUser, file.name, fileUrl);

                // Add to own chat - REMOVED to avoid duplicate
                // The server will broadcast "ReceiveFileNotification" to all clients including the sender


            } catch (err) {
                console.error("Error parsing upload response:", err);
                alert("Upload thành công nhưng gặp lỗi xử lý phản hồi.");
            }
        } else {
            console.error("Upload error:", xhr.statusText);
            alert("Upload thất bại: " + xhr.statusText);
        }

        // Hide preview
        filePreview.style.display = 'none';
        progressBar.style.display = 'none';
        progressFill.style.width = '0%';
        fileInput.value = '';
        imageInput.value = '';
        selectedFile = null;
    };

    xhr.onerror = function () {
        console.error("Upload failed");
        alert("Upload thất bại do lỗi mạng.");

        // Hide preview
        filePreview.style.display = 'none';
        progressBar.style.display = 'none';
        progressFill.style.width = '0%';
        fileInput.value = '';
        imageInput.value = '';
        selectedFile = null;
    };

    xhr.send(formData);
}



// Format file size
function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
    return (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
}

// Escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Open image modal
function openImageModal(src) {
    imageModal.style.display = 'flex';
    modalImage.src = src;
}

// Close modal
modalClose.addEventListener('click', () => {
    imageModal.style.display = 'none';
});

imageModal.addEventListener('click', (e) => {
    if (e.target === imageModal) {
        imageModal.style.display = 'none';
    }
});

// Emoji picker
emojiButton.addEventListener('click', () => {
    emojiPicker.style.display = emojiPicker.style.display === 'grid' ? 'none' : 'grid';
});

emojiPicker.addEventListener('click', (e) => {
    if (e.target.tagName === 'SPAN') {
        messageInput.value += e.target.textContent;
        messageInput.focus();
        emojiPicker.style.display = 'none';
    }
});

// Close emoji picker when clicking outside
document.addEventListener('click', (e) => {
    if (!emojiButton.contains(e.target) && !emojiPicker.contains(e.target)) {
        emojiPicker.style.display = 'none';
    }
});

// Typing indicator
messageInput.addEventListener('input', () => {
    if (connection) {
        connection.invoke("UserTyping", currentUser);

        clearTimeout(typingTimeout);
        typingTimeout = setTimeout(() => {
            connection.invoke("UserStoppedTyping", currentUser);
        }, 1000);
    }
});

// Event listeners
joinButton.addEventListener('click', () => {
    const username = usernameInput.value.trim();
    if (username) {
        currentUser = username;
        loginContainer.style.display = 'none';
        chatContainer.style.display = 'block';
        initConnection();
    }
});

leaveButton.addEventListener('click', async () => {
    if (connection) {
        await connection.stop();
        connection = null;
    }
    chatContainer.style.display = 'none';
    loginContainer.style.display = 'block';
    usernameInput.value = '';
    messagesContainer.innerHTML = '';
    usersList.innerHTML = '';
    // Re-add typing indicator element since we cleared innerHTML
    messagesContainer.appendChild(typingIndicator);
});

usernameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        joinButton.click();
    }
});

sendButton.addEventListener('click', () => {
    if (selectedFile) {
        const fileToSend = selectedFile;
        // Start sending in background
        sendFile(fileToSend);

        // Clear selectedFile variable so user can type text or select another file
        // BUT don't hide the preview UI here, let sendFile handle it on completion
        selectedFile = null;
    } else {
        sendMessage();
    }
});

messageInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !selectedFile) {
        sendMessage();
    }
});
