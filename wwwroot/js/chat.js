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
    connection.on("ReceiveFileNotification", (user, fileName, fileSize, fileId, time) => {
        // Only show "Đang gửi file" to OTHER users. 
        // The sender will see progress in the preview area.
        if (user !== currentUser) {
            fileNotificationMessages[fileId] = addMessage(user, `Đang gửi file: ${fileName} (${formatFileSize(fileSize)})`, time, 'file-start');
        }
    });

    // Receive file chunks
    let fileChunks = {};
    let fileNotificationMessages = {}; // Track notification messages (DOM elements)

    connection.on("ReceiveFileChunk", (user, fileName, chunkData, chunkIndex, totalChunks, fileId) => {
        if (!fileChunks[fileId]) {
            fileChunks[fileId] = {
                chunks: [],
                totalChunks: totalChunks,
                user: user,
                fileName: fileName // Store filename here
            };
        }

        // chunkData is likely a Base64 string due to JSON serialization
        // Convert explicitly back to Uint8Array
        const uint8Array = typeof chunkData === 'string' ? base64ToUint8Array(chunkData) : chunkData;
        fileChunks[fileId].chunks[chunkIndex] = uint8Array;

        // Update progress bar in the UI
        // Use fileId to find the notification element
        const notificationElem = fileNotificationMessages[fileId];
        if (notificationElem) {
            const progressContainer = notificationElem.querySelector('.message-progress');
            const progressFill = notificationElem.querySelector('.message-progress-fill');
            if (progressContainer && progressFill) {
                progressContainer.style.display = 'block';
                const percent = Math.round(((chunkIndex + 1) / totalChunks) * 100);
                progressFill.style.width = percent + '%';
            }
        }

        // Check if all chunks received
        if (fileChunks[fileId].chunks.filter(c => c).length === totalChunks) {
            // Remove the "Đang gửi file" notification if it exists
            if (fileNotificationMessages[fileId]) {
                fileNotificationMessages[fileId].remove();
                delete fileNotificationMessages[fileId];
            }

            // Combine chunks into a single Blob
            // fileChunks[fileId].chunks is an array of byte arrays
            const blob = new Blob(fileChunks[fileId].chunks);
            const blobUrl = URL.createObjectURL(blob);

            // Check if file is an image based on extension
            const isImage = /\.(jpg|jpeg|png|gif|bmp|webp)$/i.test(fileName);
            const messageType = isImage ? 'image' : 'file';

            addMessage(user, blobUrl, new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }), messageType, fileName);

            delete fileChunks[fileId];
        }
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
    } else if (type === 'file-start') {
        contentHtml = `
            <div><i class="fas fa-spinner fa-spin"></i> ${content}</div>
            <div class="message-progress">
                <div class="message-progress-fill"></div>
            </div>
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
async function sendFile(file) {
    if (!file || !connection) return;

    // Check if file is an image and small enough to send directly
    const isImage = file.type.startsWith('image/');
    if (isImage && file.size <= 10 * 1024 * 1024) {
        // Send image directly via SendImage (no notification needed)
        const reader = new FileReader();
        reader.onload = function (e) {
            const imageData = e.target.result;
            connection.invoke("SendImage", currentUser, imageData, file.name)
                .catch(err => {
                    console.error('Send image error:', err);
                    alert("Gửi ảnh thất bại: " + err.message);
                });
        };
        reader.readAsDataURL(file);

        // For direct images, we can clear preview immediately as it's near-instant
        filePreview.style.display = 'none';
        fileInput.value = '';
        imageInput.value = '';
        return;
    }

    // For non-images or large files, notify other users about the file
    // Generate a unique ID for this file transfer
    const fileId = generateUUID();

    try {
        await connection.invoke("SendFile", currentUser, file.name, file.size, fileId);

        // Show progress bar in the PREVIEW area
        progressBar.style.display = 'block';
        progressFill.style.width = '0%';

        const chunkSize = 64 * 1024; // 64KB chunks
        const totalChunks = Math.ceil(file.size / chunkSize);

        for (let i = 0; i < totalChunks; i++) {
            const start = i * chunkSize;
            const end = Math.min(start + chunkSize, file.size);
            const chunk = file.slice(start, end);

            const reader = new FileReader();
            await new Promise((resolve, reject) => {
                reader.onload = async function (e) {
                    try {
                        // Convert ArrayBuffer to Base64 String explicitly
                        const base64String = arrayBufferToBase64(e.target.result);

                        // Send as string
                        await connection.invoke("SendFileChunk", currentUser, file.name, base64String, parseInt(i), parseInt(totalChunks), fileId);

                        // Update progress bar in the PREVIEW area
                        const progress = ((i + 1) / totalChunks) * 100;
                        progressFill.style.width = progress + '%';

                        resolve();
                    } catch (err) {
                        reject(err);
                    }
                };
                reader.onerror = (err) => reject(err);
                reader.readAsArrayBuffer(chunk);
            });
        }
    } catch (err) {
        console.error("Send file error:", err);
        alert("Có lỗi xảy ra khi gửi file: " + err.message);
    } finally {
        // Hide preview area ONLY when finished or errored
        filePreview.style.display = 'none';
        progressBar.style.display = 'none';
        progressFill.style.width = '0%';
        fileInput.value = '';
        imageInput.value = '';
    }
}

// Helper to generate unique GUID/UUID
function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

// Convert ArrayBuffer to Base64
function arrayBufferToBase64(buffer) {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
}

// Convert Base64 to Uint8Array
function base64ToUint8Array(base64) {
    const binary_string = window.atob(base64);
    const len = binary_string.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binary_string.charCodeAt(i);
    }
    return bytes;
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
