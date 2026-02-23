// ===== GLOBAL VARIABLES & CONSTANTS =====
const APP_NAME = 'SecureChat';
const STORAGE_KEY = 'secureChatMessages';
const USER_KEY = 'secureChatUser';
const DECRYPTION_HISTORY_KEY = 'decryptionHistory';
const MAX_HISTORY = 10;

// ===== ENCRYPTION/DECRYPTION FUNCTIONS =====
class EncryptionService {
    // Caesar Cipher Implementation
    static caesarCipher(text, key, encrypt = true) {
        if (!text || !key) return '';
        
        let result = '';
        const shift = parseInt(key) || 0;
        
        for (let i = 0; i < text.length; i++) {
            let char = text[i];
            
            if (char.match(/[a-z]/i)) {
                const code = text.charCodeAt(i);
                let base = code >= 65 && code <= 90 ? 65 : 97;
                let shifted;
                
                if (encrypt) {
                    shifted = (code - base + shift) % 26;
                } else {
                    shifted = (code - base - shift + 26) % 26;
                }
                
                char = String.fromCharCode(shifted + base);
            } else if (char.match(/[0-9]/)) {
                const num = parseInt(char);
                let shifted;
                
                if (encrypt) {
                    shifted = (num + shift) % 10;
                } else {
                    shifted = (num - shift + 10) % 10;
                }
                
                char = shifted.toString();
            }
            
            result += char;
        }
        
        return result;
    }
    
    // Base64 Encoding/Decoding
    static base64Encode(text) {
        if (!text) return '';
        return btoa(unescape(encodeURIComponent(text)));
    }
    
    static base64Decode(text) {
        if (!text) return '';
        try {
            return decodeURIComponent(escape(atob(text)));
        } catch (error) {
            throw new Error('Invalid Base64 string');
        }
    }
    
    // Encrypt message
    static encryptMessage(text, method, key) {
        if (!text.trim()) throw new Error('Please enter a message to encrypt');
        if (!key.trim()) throw new Error('Please enter a secret key');
        
        switch (method) {
            case 'caesar':
                return this.caesarCipher(text, key, true);
            case 'base64':
                return this.base64Encode(text);
            default:
                throw new Error('Invalid encryption method');
        }
    }
    
    // Decrypt message
    static decryptMessage(text, method, key) {
        if (!text.trim()) throw new Error('Please enter an encrypted message');
        if (!key.trim()) throw new Error('Please enter the secret key');
        
        switch (method) {
            case 'caesar':
                return this.caesarCipher(text, key, false);
            case 'base64':
                return this.base64Decode(text);
            default:
                throw new Error('Invalid decryption method');
        }
    }
    
    // Generate random key
    static generateRandomKey() {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        let result = '';
        for (let i = 0; i < 8; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
    }
}

// ===== THEME MANAGEMENT =====
class ThemeManager {
    static init() {
        const toggle = document.getElementById('themeToggle');
        if (!toggle) return;
        
        // Check for saved theme
        const savedTheme = localStorage.getItem('theme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);
        
        // Update toggle icon
        this.updateToggleIcon(savedTheme);
        
        // Add event listener
        toggle.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';
            
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            this.updateToggleIcon(newTheme);
            
            Utils.showToast(`${newTheme === 'dark' ? '🌙' : '☀️'} Dark mode ${newTheme === 'dark' ? 'enabled' : 'disabled'}`, 'info');
        });
    }
    
    static updateToggleIcon(theme) {
        const toggle = document.getElementById('themeToggle');
        if (!toggle) return;
        
        const moonIcon = toggle.querySelector('.fa-moon');
        const sunIcon = toggle.querySelector('.fa-sun');
        
        if (theme === 'dark') {
            moonIcon.style.display = 'none';
            sunIcon.style.display = 'inline-block';
        } else {
            moonIcon.style.display = 'inline-block';
            sunIcon.style.display = 'none';
        }
    }
}

// ===== UTILITY FUNCTIONS =====
class Utils {
    // Show toast notification
    static showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        if (!container) return;
        
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        let icon = 'info-circle';
        if (type === 'success') icon = 'check-circle';
        if (type === 'error') icon = 'exclamation-circle';
        if (type === 'warning') icon = 'exclamation-triangle';
        
        toast.innerHTML = `
            <i class="fas fa-${icon}"></i>
            <span>${message}</span>
        `;
        
        container.appendChild(toast);
        
        setTimeout(() => {
            toast.remove();
        }, 3000);
    }
    
    // Copy to clipboard
    static async copyToClipboard(text) {
        if (!text) {
            this.showToast('No text to copy', 'warning');
            return false;
        }
        
        try {
            await navigator.clipboard.writeText(text);
            this.showToast('Copied to clipboard!', 'success');
            return true;
        } catch (err) {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            
            try {
                document.execCommand('copy');
                this.showToast('Copied to clipboard!', 'success');
                return true;
            } catch (e) {
                this.showToast('Failed to copy', 'error');
                return false;
            } finally {
                document.body.removeChild(textArea);
            }
        }
    }
    
    // Save message
    static saveMessage(content, type = 'encrypted', method = '') {
        try {
            const messages = this.getMessages();
            messages.unshift({
                id: Date.now(),
                content: content,
                type: type,
                method: method,
                timestamp: new Date().toISOString()
            });
            
            localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(0, MAX_HISTORY)));
            return true;
        } catch (error) {
            console.error('Failed to save message:', error);
            return false;
        }
    }
    
    // Get messages
    static getMessages() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        } catch {
            return [];
        }
    }
    
    // Clear history
    static clearHistory() {
        localStorage.removeItem(STORAGE_KEY);
        return true;
    }
    
    // Format date
    static formatDateTime(date = new Date()) {
        return date.toLocaleString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            month: 'short',
            day: 'numeric'
        });
    }
    
    // Get current user
    static getCurrentUser() {
        const user = localStorage.getItem(USER_KEY);
        return user ? JSON.parse(user) : { name: 'Guest User', role: 'sender', isGuest: true };
    }
    
    // Set current user
    static setCurrentUser(user) {
        localStorage.setItem(USER_KEY, JSON.stringify(user));
    }
    
    // Check if user is allowed on page
    static checkPageAccess() {
        const user = this.getCurrentUser();
        const path = window.location.pathname;
        
        if (path.includes('sender.html') && user.role !== 'sender') {
            window.location.href = 'receiver.html';
            return false;
        }
        
        if (path.includes('receiver.html') && user.role !== 'receiver') {
            window.location.href = 'sender.html';
            return false;
        }
        
        return true;
    }
    
    // Update user display
    static updateUserDisplay() {
        const user = this.getCurrentUser();
        document.querySelectorAll('#currentUser').forEach(el => {
            if (el) el.textContent = user.name;
        });
        document.querySelectorAll('#userRole').forEach(el => {
            if (el) el.textContent = user.role === 'sender' ? 'Sender' : 'Receiver';
        });
    }
    
    // Update all date/time displays
    static updateAllDateTime() {
        const now = this.formatDateTime();
        document.querySelectorAll('#currentDateTime, #receiverCurrentDateTime').forEach(el => {
            if (el) el.textContent = now;
        });
    }
    
    // Logout
    static logout() {
        localStorage.removeItem(USER_KEY);
        window.location.href = 'login.html';
    }
}

// ===== AUTHENTICATION =====
class Auth {
    static init() {
        // Check URL for register tab
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get('register') === 'true') {
            this.showRegisterTab();
        }
        
        // Tab switching
        const loginTab = document.getElementById('loginTab');
        const registerTab = document.getElementById('registerTab');
        
        if (loginTab && registerTab) {
            loginTab.addEventListener('click', () => this.showLoginTab());
            registerTab.addEventListener('click', () => this.showRegisterTab());
        }
        
        // Form submissions
        const loginFormEl = document.getElementById('loginForm');
        if (loginFormEl) {
            loginFormEl.addEventListener('submit', (e) => this.handleLogin(e));
        }
        
        const registerFormEl = document.getElementById('registerForm');
        if (registerFormEl) {
            registerFormEl.addEventListener('submit', (e) => this.handleRegister(e));
        }
        
        // Guest button
        const guestBtn = document.getElementById('guestBtn');
        if (guestBtn) {
            guestBtn.addEventListener('click', () => this.handleGuest());
        }
        
        // Password toggle
        document.querySelectorAll('.toggle-password').forEach(btn => {
            btn.addEventListener('click', (e) => this.togglePassword(e));
        });
        
        // Password strength
        const passwordInput = document.getElementById('registerPassword');
        if (passwordInput) {
            passwordInput.addEventListener('input', () => this.checkPasswordStrength());
        }
    }
    
    static showLoginTab() {
        document.getElementById('loginTab')?.classList.add('active');
        document.getElementById('registerTab')?.classList.remove('active');
        document.getElementById('loginForm')?.classList.add('active');
        document.getElementById('registerForm')?.classList.remove('active');
    }
    
    static showRegisterTab() {
        document.getElementById('registerTab')?.classList.add('active');
        document.getElementById('loginTab')?.classList.remove('active');
        document.getElementById('registerForm')?.classList.add('active');
        document.getElementById('loginForm')?.classList.remove('active');
    }
    
    static handleLogin(e) {
        e.preventDefault();
        
        const email = document.getElementById('loginEmail')?.value;
        const password = document.getElementById('loginPassword')?.value;
        const remember = document.getElementById('rememberMe')?.checked;
        
        // Get selected role
        const roleElements = document.getElementsByName('loginRole');
        let selectedRole = 'sender';
        for (const radio of roleElements) {
            if (radio.checked) {
                selectedRole = radio.value;
                break;
            }
        }
        
        if (!email || !password) {
            Utils.showToast('Please fill in all fields', 'error');
            return;
        }
        
        // Simulate login - in real app, this would validate against a backend
        const user = {
            name: email.split('@')[0],
            email: email,
            role: selectedRole,
            isGuest: false,
            remember: remember,
            loginTime: new Date().toISOString()
        };
        
        Utils.setCurrentUser(user);
        Utils.showToast('Login successful! Redirecting...', 'success');
        
        // Redirect based on role
        setTimeout(() => {
            if (selectedRole === 'sender') {
                window.location.href = 'sender.html';
            } else {
                window.location.href = 'receiver.html';
            }
        }, 1500);
    }
    
    static handleRegister(e) {
        e.preventDefault();
        
        const firstName = document.getElementById('firstName')?.value;
        const lastName = document.getElementById('lastName')?.value;
        const email = document.getElementById('registerEmail')?.value;
        const password = document.getElementById('registerPassword')?.value;
        const confirmPassword = document.getElementById('confirmPassword')?.value;
        const terms = document.getElementById('acceptTerms')?.checked;
        
        // Get selected role
        const roleElements = document.getElementsByName('registerRole');
        let selectedRole = 'sender';
        for (const radio of roleElements) {
            if (radio.checked) {
                selectedRole = radio.value;
                break;
            }
        }
        
        if (!firstName || !lastName || !email || !password || !confirmPassword) {
            Utils.showToast('Please fill in all fields', 'error');
            return;
        }
        
        if (password !== confirmPassword) {
            Utils.showToast('Passwords do not match', 'error');
            return;
        }
        
        if (password.length < 6) {
            Utils.showToast('Password must be at least 6 characters', 'error');
            return;
        }
        
        if (!terms) {
            Utils.showToast('Please accept the terms and conditions', 'error');
            return;
        }
        
        const user = {
            name: `${firstName} ${lastName}`,
            email: email,
            role: selectedRole,
            isGuest: false,
            registeredAt: new Date().toISOString()
        };
        
        Utils.setCurrentUser(user);
        Utils.showToast('Registration successful! Redirecting...', 'success');
        
        setTimeout(() => {
            if (selectedRole === 'sender') {
                window.location.href = 'sender.html';
            } else {
                window.location.href = 'receiver.html';
            }
        }, 1500);
    }
    
    static handleGuest() {
        // Get selected guest role
        const roleElements = document.getElementsByName('guestRole');
        let selectedRole = 'sender';
        for (const radio of roleElements) {
            if (radio.checked) {
                selectedRole = radio.value;
                break;
            }
        }
        
        const user = {
            name: 'Guest User',
            role: selectedRole,
            isGuest: true,
            messageLimit: 5,
            messagesUsed: 0,
            loginTime: new Date().toISOString()
        };
        
        Utils.setCurrentUser(user);
        Utils.showToast(`Continuing as guest (${selectedRole})`, 'success');
        
        setTimeout(() => {
            if (selectedRole === 'sender') {
                window.location.href = 'sender.html';
            } else {
                window.location.href = 'receiver.html';
            }
        }, 1000);
    }
    
    static togglePassword(e) {
        const btn = e.currentTarget;
        const targetId = btn.dataset.target;
        const input = document.getElementById(targetId);
        
        if (input) {
            const type = input.type === 'password' ? 'text' : 'password';
            input.type = type;
            btn.innerHTML = type === 'password' ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>';
        }
    }
    
    static checkPasswordStrength() {
        const password = document.getElementById('registerPassword')?.value || '';
        const strengthFill = document.querySelector('.strength-fill');
        const strengthText = document.getElementById('strengthValue');
        
        if (!strengthFill || !strengthText) return;
        
        let strength = 0;
        
        if (password.length >= 6) strength += 25;
        if (password.length >= 8) strength += 25;
        if (/[A-Z]/.test(password)) strength += 25;
        if (/[0-9]/.test(password)) strength += 25;
        if (/[^A-Za-z0-9]/.test(password)) strength += 25;
        
        strength = Math.min(100, strength);
        strengthFill.style.width = strength + '%';
        
        if (strength < 25) {
            strengthFill.style.background = '#f44336';
            strengthText.textContent = 'Very Weak';
        } else if (strength < 50) {
            strengthFill.style.background = '#ff9800';
            strengthText.textContent = 'Weak';
        } else if (strength < 75) {
            strengthFill.style.background = '#2196f3';
            strengthText.textContent = 'Good';
        } else {
            strengthFill.style.background = '#4caf50';
            strengthText.textContent = 'Strong';
        }
    }
}

// ===== SENDER PAGE =====
class SenderPage {
    static init() {
        // Check access
        if (!Utils.checkPageAccess()) return;
        
        this.setupEventListeners();
        this.loadRecentMessages();
        this.updateCipherBadge();
        Utils.updateUserDisplay();
        
        // Character counter
        const messageInput = document.getElementById('messageInput');
        const charCount = document.getElementById('charCount');
        
        if (messageInput && charCount) {
            messageInput.addEventListener('input', () => {
                charCount.textContent = messageInput.value.length;
            });
        }
        
        // Load any saved message
        this.checkForDraft();
    }
    
    static setupEventListeners() {
        // Encrypt button
        document.getElementById('encryptBtn')?.addEventListener('click', () => this.encryptMessage());
        
        // Generate key
        document.getElementById('generateKeyBtn')?.addEventListener('click', () => this.generateRandomKey());
        
        // Copy button
        document.getElementById('copyEncryptedBtn')?.addEventListener('click', () => this.copyEncryptedText());
        
        // Save button
        document.getElementById('saveMessageBtn')?.addEventListener('click', () => this.saveMessage());
        
        // Send button
        document.getElementById('sendMessageBtn')?.addEventListener('click', () => this.sendMessage());
        
        // Clear button
        document.getElementById('clearBtn')?.addEventListener('click', () => this.clearAll());
        
        // Clear history
        document.getElementById('clearHistoryBtn')?.addEventListener('click', () => this.clearHistory());
        
        // Method change
        document.getElementById('encryptionMethod')?.addEventListener('change', () => this.updateCipherBadge());
        
        // Logout
        document.getElementById('logoutBtn')?.addEventListener('click', (e) => {
            e.preventDefault();
            Utils.logout();
        });
    }
    
    static encryptMessage() {
        const message = document.getElementById('messageInput')?.value;
        const method = document.getElementById('encryptionMethod')?.value;
        const key = document.getElementById('secretKey')?.value;
        
        try {
            const encrypted = EncryptionService.encryptMessage(message, method, key);
            
            // Show encrypted output
            const output = document.getElementById('encryptedOutput');
            const placeholder = document.getElementById('outputPlaceholder');
            
            if (output && placeholder) {
                placeholder.style.display = 'none';
                output.textContent = encrypted;
                output.style.display = 'block';
            }
            
            // Update UI
            document.getElementById('messageStatus').textContent = 'Message encrypted';
            document.getElementById('messageTime').textContent = Utils.formatDateTime();
            document.getElementById('sendMessageBtn').disabled = false;
            
            Utils.showToast('Message encrypted successfully!', 'success');
            
        } catch (error) {
            Utils.showToast(error.message, 'error');
        }
    }
    
    static generateRandomKey() {
        const keyInput = document.getElementById('secretKey');
        if (keyInput) {
            keyInput.value = EncryptionService.generateRandomKey();
            Utils.showToast('Random key generated!', 'success');
        }
    }
    
    static copyEncryptedText() {
        const output = document.getElementById('encryptedOutput');
        if (output && output.textContent) {
            Utils.copyToClipboard(output.textContent);
        }
    }
    
    static saveMessage() {
        const output = document.getElementById('encryptedOutput');
        const method = document.getElementById('encryptionMethod')?.value;
        
        if (!output || !output.textContent) {
            Utils.showToast('No encrypted message to save', 'warning');
            return;
        }
        
        if (Utils.saveMessage(output.textContent, 'encrypted', method)) {
            Utils.showToast('Message saved to history!', 'success');
            this.loadRecentMessages();
        }
    }
    
    static sendMessage() {
        const output = document.getElementById('encryptedOutput');
        if (!output || !output.textContent) {
            Utils.showToast('No encrypted message to send', 'warning');
            return;
        }
        
        // Save to localStorage for receiver
        const messageData = {
            encrypted: output.textContent,
            method: document.getElementById('encryptionMethod')?.value,
            key: document.getElementById('secretKey')?.value,
            timestamp: new Date().toISOString(),
            sender: Utils.getCurrentUser().name
        };
        
        localStorage.setItem('lastSentMessage', JSON.stringify(messageData));
        
        // Save to history
        this.saveMessage();
        
        Utils.showToast('Message ready for receiver!', 'success');
    }
    
    static clearAll() {
        document.getElementById('messageInput').value = '';
        document.getElementById('secretKey').value = '';
        document.getElementById('charCount').textContent = '0';
        
        const output = document.getElementById('encryptedOutput');
        const placeholder = document.getElementById('outputPlaceholder');
        
        if (output && placeholder) {
            placeholder.style.display = 'flex';
            output.style.display = 'none';
            output.textContent = '';
        }
        
        document.getElementById('messageStatus').textContent = 'No message encrypted';
        document.getElementById('messageTime').textContent = '';
        document.getElementById('sendMessageBtn').disabled = true;
        
        Utils.showToast('All fields cleared', 'info');
    }
    
    static clearHistory() {
        if (confirm('Are you sure you want to clear all message history?')) {
            Utils.clearHistory();
            this.loadRecentMessages();
            Utils.showToast('Message history cleared', 'success');
        }
    }
    
    static updateCipherBadge() {
        const method = document.getElementById('encryptionMethod')?.value;
        const badge = document.getElementById('cipherTypeBadge');
        
        if (badge) {
            badge.textContent = method === 'caesar' ? 'Caesar Cipher' : 'Base64';
        }
    }
    
    static loadRecentMessages() {
        const container = document.getElementById('recentMessagesList');
        if (!container) return;
        
        const messages = Utils.getMessages().filter(m => m.type === 'encrypted');
        
        if (messages.length === 0) {
            container.innerHTML = '<div class="empty-state">No recent messages</div>';
            return;
        }
        
        container.innerHTML = messages.map(msg => `
            <div class="message-card">
                <div class="message-header">
                    <span class="badge ${msg.method}">${msg.method === 'caesar' ? 'Caesar' : 'Base64'}</span>
                    <span class="message-time">${Utils.formatDateTime(new Date(msg.timestamp))}</span>
                </div>
                <div class="message-content">${this.escapeHtml(msg.content.substring(0, 100))}${msg.content.length > 100 ? '...' : ''}</div>
                <div class="message-actions">
                    <button class="btn-icon small" onclick="SenderPage.loadMessage('${msg.id}')" title="Load Message">
                        <i class="fas fa-redo"></i>
                    </button>
                    <button class="btn-icon small" onclick="Utils.copyToClipboard('${this.escapeHtml(msg.content)}')" title="Copy">
                        <i class="fas fa-copy"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }
    
    static loadMessage(id) {
        const messages = Utils.getMessages();
        const message = messages.find(m => m.id == id);
        
        if (message) {
            document.getElementById('encryptedOutput').textContent = message.content;
            document.getElementById('outputPlaceholder').style.display = 'none';
            document.getElementById('encryptedOutput').style.display = 'block';
            document.getElementById('sendMessageBtn').disabled = false;
            document.getElementById('messageStatus').textContent = 'Message loaded from history';
            document.getElementById('messageTime').textContent = Utils.formatDateTime(new Date(message.timestamp));
            
            Utils.showToast('Message loaded', 'success');
        }
    }
    
    static checkForDraft() {
        const draft = localStorage.getItem('messageDraft');
        if (draft) {
            document.getElementById('messageInput').value = draft;
            document.getElementById('charCount').textContent = draft.length;
            localStorage.removeItem('messageDraft');
        }
    }
    
    static escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// ===== RECEIVER PAGE =====
class ReceiverPage {
    static init() {
        // Check access
        if (!Utils.checkPageAccess()) return;
        
        this.setupEventListeners();
        this.loadMessageHistory();
        this.checkForSavedMessages();
        Utils.updateUserDisplay();
    }
    
    static setupEventListeners() {
        // Decrypt button
        document.getElementById('decryptBtn')?.addEventListener('click', () => this.decryptMessage());
        
        // Paste button
        document.getElementById('pasteBtn')?.addEventListener('click', () => this.pasteFromClipboard());
        
        // Load saved button
        document.getElementById('loadMessageBtn')?.addEventListener('click', () => this.loadSavedMessage());
        
        // Copy button
        document.getElementById('copyDecryptedBtn')?.addEventListener('click', () => this.copyDecryptedText());
        
        // Save button
        document.getElementById('saveDecryptedBtn')?.addEventListener('click', () => this.saveDecryptedMessage());
        
        // Clear button
        document.getElementById('clearReceiverBtn')?.addEventListener('click', () => this.clearAll());
        
        // Clear history
        document.getElementById('clearHistoryBtn')?.addEventListener('click', () => this.clearHistory());
        
        // Toggle key visibility
        document.getElementById('toggleKeyBtn')?.addEventListener('click', () => this.toggleKeyVisibility());
        
        // Logout
        document.getElementById('logoutBtn')?.addEventListener('click', (e) => {
            e.preventDefault();
            Utils.logout();
        });
    }
    
    static decryptMessage() {
        const encrypted = document.getElementById('encryptedInput')?.value;
        const method = document.getElementById('decryptionMethod')?.value;
        const key = document.getElementById('receiverKey')?.value;
        
        try {
            const decrypted = EncryptionService.decryptMessage(encrypted, method, key);
            
            // Show decrypted output
            const output = document.getElementById('decryptedOutput');
            const placeholder = document.getElementById('receiverPlaceholder');
            
            if (output && placeholder) {
                placeholder.style.display = 'none';
                output.textContent = decrypted;
                output.style.display = 'block';
            }
            
            // Update UI
            document.getElementById('receiverMessageStatus').textContent = 'Message decrypted';
            document.getElementById('decryptionTime').textContent = Utils.formatDateTime();
            
            const status = document.getElementById('decryptionStatus');
            if (status) {
                status.innerHTML = '<i class="fas fa-lock-open"></i> <span>Decrypted Successfully</span>';
            }
            
            Utils.showToast('Message decrypted successfully!', 'success');
            
            // Save to history
            this.saveToHistory(encrypted, decrypted, method);
            
        } catch (error) {
            Utils.showToast(error.message, 'error');
            
            const status = document.getElementById('decryptionStatus');
            if (status) {
                status.innerHTML = '<i class="fas fa-exclamation-triangle"></i> <span>Decryption Failed</span>';
            }
        }
    }
    
    static async pasteFromClipboard() {
        try {
            const text = await navigator.clipboard.readText();
            document.getElementById('encryptedInput').value = text;
            Utils.showToast('Pasted from clipboard', 'success');
        } catch {
            // Fallback
            const textarea = document.getElementById('encryptedInput');
            textarea.focus();
            document.execCommand('paste');
        }
    }
    
    static loadSavedMessage() {
        const saved = localStorage.getItem('lastSentMessage');
        if (!saved) {
            Utils.showToast('No saved message found', 'warning');
            return;
        }
        
        try {
            const data = JSON.parse(saved);
            document.getElementById('encryptedInput').value = data.encrypted;
            if (data.method) {
                document.getElementById('decryptionMethod').value = data.method;
            }
            if (data.key) {
                document.getElementById('receiverKey').value = data.key;
            }
            Utils.showToast('Saved message loaded', 'success');
        } catch {
            Utils.showToast('Failed to load message', 'error');
        }
    }
    
    static copyDecryptedText() {
        const output = document.getElementById('decryptedOutput');
        if (output && output.textContent) {
            Utils.copyToClipboard(output.textContent);
        }
    }
    
    static saveDecryptedMessage() {
        const output = document.getElementById('decryptedOutput');
        if (!output || !output.textContent) {
            Utils.showToast('No decrypted message to save', 'warning');
            return;
        }
        
        if (Utils.saveMessage(output.textContent, 'decrypted')) {
            Utils.showToast('Message saved!', 'success');
        }
    }
    
    static clearAll() {
        document.getElementById('encryptedInput').value = '';
        document.getElementById('receiverKey').value = '';
        
        const output = document.getElementById('decryptedOutput');
        const placeholder = document.getElementById('receiverPlaceholder');
        
        if (output && placeholder) {
            placeholder.style.display = 'flex';
            output.style.display = 'none';
            output.textContent = '';
        }
        
        document.getElementById('receiverMessageStatus').textContent = 'No message decrypted';
        document.getElementById('decryptionTime').textContent = '';
        
        const status = document.getElementById('decryptionStatus');
        if (status) {
            status.innerHTML = '<i class="fas fa-lock"></i> <span>Awaiting Decryption</span>';
        }
        
        Utils.showToast('All fields cleared', 'info');
    }
    
    static clearHistory() {
        if (confirm('Are you sure you want to clear all history?')) {
            localStorage.removeItem(DECRYPTION_HISTORY_KEY);
            this.loadMessageHistory();
            Utils.showToast('History cleared', 'success');
        }
    }
    
    static toggleKeyVisibility() {
        const keyInput = document.getElementById('receiverKey');
        const toggleBtn = document.getElementById('toggleKeyBtn');
        
        if (keyInput && toggleBtn) {
            const type = keyInput.type === 'password' ? 'text' : 'password';
            keyInput.type = type;
            toggleBtn.innerHTML = type === 'password' ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>';
        }
    }
    
    static saveToHistory(encrypted, decrypted, method) {
        const history = {
            id: Date.now(),
            encrypted: encrypted.substring(0, 100) + (encrypted.length > 100 ? '...' : ''),
            decrypted: decrypted,
            method: method,
            timestamp: new Date().toISOString()
        };
        
        const histories = JSON.parse(localStorage.getItem(DECRYPTION_HISTORY_KEY) || '[]');
        histories.unshift(history);
        localStorage.setItem(DECRYPTION_HISTORY_KEY, JSON.stringify(histories.slice(0, MAX_HISTORY)));
        
        this.loadMessageHistory();
    }
    
    static loadMessageHistory() {
        const container = document.getElementById('messageHistory');
        if (!container) return;
        
        const histories = JSON.parse(localStorage.getItem(DECRYPTION_HISTORY_KEY) || '[]');
        
        if (histories.length === 0) {
            container.innerHTML = '<div class="empty-state">No decryption history</div>';
            return;
        }
        
        container.innerHTML = histories.map(history => `
            <div class="message-card">
                <div class="message-header">
                    <span class="badge ${history.method}">${history.method === 'caesar' ? 'Caesar' : 'Base64'}</span>
                    <span class="message-time">${Utils.formatDateTime(new Date(history.timestamp))}</span>
                </div>
                <div class="message-content">
                    <small>Encrypted: ${this.escapeHtml(history.encrypted)}</small><br>
                    <strong>Decrypted: ${this.escapeHtml(history.decrypted.substring(0, 50))}${history.decrypted.length > 50 ? '...' : ''}</strong>
                </div>
                <div class="message-actions">
                    <button class="btn-icon small" onclick="ReceiverPage.loadFromHistory('${history.id}')" title="Load">
                        <i class="fas fa-redo"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }
    
    static loadFromHistory(id) {
        const histories = JSON.parse(localStorage.getItem(DECRYPTION_HISTORY_KEY) || '[]');
        const history = histories.find(h => h.id == id);
        
        if (history) {
            document.getElementById('decryptionMethod').value = history.method;
            document.getElementById('receiverMessageStatus').textContent = 'Message loaded from history';
            Utils.showToast('Message loaded', 'success');
        }
    }
    
    static checkForSavedMessages() {
        if (localStorage.getItem('lastSentMessage')) {
            Utils.showToast('A saved message is available. Click "Load Saved" to load it.', 'info');
        }
    }
    
    static escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// ===== INITIALIZE =====
document.addEventListener('DOMContentLoaded', () => {
    // Initialize theme first
    ThemeManager.init();
    
    // Update date/time
    Utils.updateAllDateTime();
    setInterval(() => Utils.updateAllDateTime(), 60000);
    
    // Determine page and initialize
    const path = window.location.pathname;
    
    if (path.includes('login.html')) {
        Auth.init();
    } else if (path.includes('sender.html')) {
        SenderPage.init();
    } else if (path.includes('receiver.html')) {
        ReceiverPage.init();
    }
    
    // Make classes globally available for onclick handlers
    window.SenderPage = SenderPage;
    window.ReceiverPage = ReceiverPage;
    window.Utils = Utils;
});