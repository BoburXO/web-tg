
const chats = [
    {
        id: 1,
        name: "Alex Johnson",
        avatar: "A",
        color: "#e17076",
        status: "был(а) недавно",
        unread: 2,
        messages: [
            { text: "Привет! Как дела?", type: "received", time: "14:20" },
            { text: "Всё отлично, а у тебя?", type: "sent", time: "14:22" },
            { text: "Тоже хорошо 😎", type: "received", time: "14:23" },
            { text: "Что сегодня делаешь?", type: "received", time: "14:25" }
        ]
    },
    {
        id: 2,
        name: "Sarah Miller",
        avatar: "S",
        color: "#9b78d0",
        status: "в сети",
        unread: 1,
        messages: [
            { text: "Привет 👋", type: "received", time: "13:10" },
            { text: "Ты уже посмотрел проект?", type: "received", time: "13:12" }
        ]
    },
    {
        id: 3,
        name: "Development Team",
        avatar: "D",
        color: "#48a999",
        status: "5 участников",
        unread: 5,
        messages: [
            { text: "Сегодня работаем над новым проектом", type: "received", time: "12:30" },
            { text: "Отлично! 🔥", type: "sent", time: "12:35" }
        ]
    },
    {
        id: 4,
        name: "David Wilson",
        avatar: "D",
        color: "#e5a04e",
        status: "был(а) недавно",
        unread: 0,
        messages: [
            { text: "Когда встретимся?", type: "received", time: "11:45" }
        ]
    },
    {
        id: 5,
        name: "Emma Watson",
        avatar: "E",
        color: "#4c91d1",
        status: "в сети",
        unread: 0,
        messages: [
            { text: "Спасибо большое ❤️", type: "received", time: "10:20" }
        ]
    },
    {
        id: 6,
        name: "Design Studio",
        avatar: "D",
        color: "#c77da8",
        status: "12 участников",
        unread: 0,
        messages: [
            { text: "Новый дизайн уже готов!", type: "received", time: "09:15" }
        ]
    }
];

const saved = localStorage.getItem("telegram_messages");

if (saved) {
    const storedMessages = JSON.parse(saved);
    chats.forEach(chat => {
        if (storedMessages[chat.id]) {
            chat.messages = storedMessages[chat.id];
        }
    });
}

const app = document.querySelector(".app");
const chatList = document.getElementById("chatList");
const conversation = document.getElementById("conversation");
const emptyState = document.getElementById("emptyState");
const messages = document.getElementById("messages");
const messageForm = document.getElementById("messageForm");
const messageInput = document.getElementById("messageInput");
const searchInput = document.getElementById("searchInput");

let activeChat = null;

function saveMessages() {
    const data = {};

    chats.forEach(chat => {
        data[chat.id] = chat.messages;
    });

    localStorage.setItem("telegram_messages", JSON.stringify(data));
}

function getLastMessage(chat) {
    return chat.messages[chat.messages.length - 1]?.text || "Нет сообщений";
}

function renderChats(filter = "") {
    chatList.innerHTML = "";

    chats
        .filter(chat => chat.name.toLowerCase().includes(filter.toLowerCase()))
        .forEach(chat => {

            const lastMessage = getLastMessage(chat);
            const item = document.createElement("div");

            item.className = `chat-item ${activeChat?.id === chat.id ? "active" : ""}`;

            item.innerHTML = `
                <div class="avatar" style="background:${chat.color}">
                    ${chat.avatar}
                </div>

                <div class="chat-details">
                    <div class="chat-top">
                        <h4>${chat.name}</h4>
                        <span>${chat.messages.at(-1)?.time || ""}</span>
                    </div>

                    <div class="chat-bottom">
                        <p>${lastMessage}</p>
                        ${chat.unread > 0 ? `<span class="unread">${chat.unread}</span>` : ""}
                    </div>
                </div>
            `;

            item.addEventListener("click", () => openChat(chat.id));

            chatList.appendChild(item);
        });
}

function openChat(id) {
    activeChat = chats.find(chat => chat.id === id);

    if (!activeChat) return;

    activeChat.unread = 0;

    emptyState.style.display = "none";
    conversation.classList.add("active");
    app.classList.add("chat-open");

    document.getElementById("headerName").textContent = activeChat.name;
    document.getElementById("headerStatus").textContent = activeChat.status;

    const headerAvatar = document.getElementById("headerAvatar");

    headerAvatar.textContent = activeChat.avatar;
    headerAvatar.style.background = activeChat.color;

    renderMessages();
    renderChats();
}

function renderMessages() {
    messages.innerHTML = `
        <div class="date-label">Сегодня</div>
    `;

    activeChat.messages.forEach(message => {
        const element = document.createElement("div");

        element.className = `message ${message.type}`;

        const text = document.createElement("span");
        text.textContent = message.text;

        const meta = document.createElement("div");
        meta.className = "message-meta";
        meta.innerHTML = `
            ${message.time}
            ${message.type === "sent" ? '<i class="fa-solid fa-check-double"></i>' : ""}
        `;

        element.appendChild(text);
        element.appendChild(meta);

        messages.appendChild(element);
    });

    messages.scrollTop = messages.scrollHeight;
}

messageForm.addEventListener("submit", event => {
    event.preventDefault();

    const text = messageInput.value.trim();

    if (!text || !activeChat) return;

    const now = new Date();

    const time = now.toLocaleTimeString("ru-RU", {
        hour: "2-digit",
        minute: "2-digit"
    });

    activeChat.messages.push({
        text,
        type: "sent",
        time
    });

    messageInput.value = "";

    saveMessages();
    renderMessages();
    renderChats(searchInput.value);
});

searchInput.addEventListener("input", () => {
    renderChats(searchInput.value);
});

document.getElementById("backBtn").addEventListener("click", () => {
    app.classList.remove("chat-open");
});

document.querySelector(".compose-btn").addEventListener("click", () => {
    searchInput.focus();
});

document.querySelectorAll(".tab").forEach(tab => {
    tab.addEventListener("click", () => {
        document.querySelector(".tab.active")?.classList.remove("active");
        tab.classList.add("active");
    });
});

document.querySelector(".emoji-btn").addEventListener("click", () => {
    messageInput.value += " 😊";
    messageInput.focus();
});

renderChats();
