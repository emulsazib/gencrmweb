/**
 * Conversations Page Logic
 */

import Layout from '../utils/layout.js';
import ConversationAPI from '../api/conversation.js';
import UI from '../utils/ui.js';

let currentConversationId = null;

document.addEventListener('DOMContentLoaded', () => {
    Layout.init();
    loadConversations();
    setupMessageForm();
});

async function loadConversations() {
    const list = document.getElementById('conversation-list');

    try {
        let conversations = [];
        try {
            const response = await ConversationAPI.getAll();
            conversations = response.data || response;
        } catch (e) {
            console.warn('Using mock conversation data');
            conversations = [
                { id: 1, name: 'Alice Johnson', lastMessage: 'Hey, I need help with...', time: '10:30 AM', unread: 2 },
                { id: 2, name: 'Bob Williams', lastMessage: 'Thanks for the update!', time: 'Yesterday', unread: 0 },
                { id: 3, name: 'Charlie Brown', lastMessage: 'When is the meeting?', time: 'Yesterday', unread: 0 },
            ];
        }

        list.innerHTML = '';

        conversations.forEach(conv => {
            const item = document.createElement('div');
            item.className = `p-4 border-b border-gray-100 dark:border-gray-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors ${currentConversationId === conv.id ? 'bg-blue-50 dark:bg-gray-700' : ''}`;
            item.onclick = () => selectConversation(conv);

            item.innerHTML = `
                <div class="flex justify-between items-start mb-1">
                    <h4 class="font-bold text-gray-800 dark:text-white text-sm">${conv.name}</h4>
                    <span class="text-xs text-gray-400">${conv.time}</span>
                </div>
                <div class="flex justify-between items-center">
                    <p class="text-sm text-gray-500 dark:text-gray-400 truncate w-48">${conv.lastMessage}</p>
                    ${conv.unread > 0 ? `<span class="bg-primary-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">${conv.unread}</span>` : ''}
                </div>
            `;
            list.appendChild(item);
        });

    } catch (error) {
        console.error('Error loading conversations:', error);
        list.innerHTML = '<div class="p-4 text-center text-red-500">Failed to load</div>';
    }
}

async function selectConversation(conv) {
    currentConversationId = conv.id;

    // Update UI
    document.getElementById('chat-empty').classList.add('hidden');
    document.getElementById('chat-header').classList.remove('hidden');
    document.getElementById('chat-messages').classList.remove('hidden');
    document.getElementById('chat-input-area').classList.remove('hidden');

    document.getElementById('chat-name').textContent = conv.name;
    document.getElementById('chat-avatar').textContent = conv.name.charAt(0).toUpperCase();

    // Load Messages
    const messagesContainer = document.getElementById('chat-messages');
    messagesContainer.innerHTML = '<div class="text-center text-gray-400">Loading messages...</div>';

    try {
        let messages = [];
        try {
            const response = await ConversationAPI.getMessages(conv.id);
            messages = response.data || response;
        } catch (e) {
            // Mock messages
            messages = [
                { id: 1, sender: 'them', content: 'Hi there!', time: '10:00 AM' },
                { id: 2, sender: 'me', content: 'Hello! How can I help you?', time: '10:05 AM' },
                { id: 3, sender: 'them', content: 'I have a question about my invoice.', time: '10:06 AM' },
            ];
        }

        renderMessages(messages);
    } catch (error) {
        console.error('Error loading messages:', error);
        UI.showToast('Failed to load messages', 'error');
    }
}

function renderMessages(messages) {
    const container = document.getElementById('chat-messages');
    container.innerHTML = '';

    messages.forEach(msg => {
        const isMe = msg.sender === 'me';
        const div = document.createElement('div');
        div.className = `flex ${isMe ? 'justify-end' : 'justify-start'}`;

        div.innerHTML = `
            <div class="max-w-[70%] ${isMe ? 'bg-primary-600 text-white rounded-l-2xl rounded-tr-2xl' : 'bg-white dark:bg-gray-700 text-gray-800 dark:text-white rounded-r-2xl rounded-tl-2xl'} px-4 py-2 shadow-sm">
                <p class="text-sm">${msg.content}</p>
                <p class="text-[10px] ${isMe ? 'text-primary-200' : 'text-gray-400'} text-right mt-1">${msg.time}</p>
            </div>
        `;
        container.appendChild(div);
    });

    // Scroll to bottom
    container.scrollTop = container.scrollHeight;
}

function setupMessageForm() {
    const form = document.getElementById('message-form');
    const input = document.getElementById('message-input');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const content = input.value.trim();
        if (!content || !currentConversationId) return;

        // Optimistic UI update
        const container = document.getElementById('chat-messages');
        const tempMsg = {
            sender: 'me',
            content: content,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        // Append message immediately
        const div = document.createElement('div');
        div.className = `flex justify-end`;
        div.innerHTML = `
            <div class="max-w-[70%] bg-primary-600 text-white rounded-l-2xl rounded-tr-2xl px-4 py-2 shadow-sm opacity-70">
                <p class="text-sm">${content}</p>
                <p class="text-[10px] text-primary-200 text-right mt-1">Sending...</p>
            </div>
        `;
        container.appendChild(div);
        container.scrollTop = container.scrollHeight;
        input.value = '';

        try {
            await ConversationAPI.sendMessage(currentConversationId, content);
            // In real app, we might replace the temp message with the real one from server
            // For now, just remove opacity
            div.querySelector('div').classList.remove('opacity-70');
            div.querySelector('p:last-child').textContent = tempMsg.time;
        } catch (error) {
            UI.showToast('Failed to send message', 'error');
            div.remove(); // Remove if failed
        }
    });
}
