// Configuration
const CONFIG = {
    API_BASE: window.location.origin,
    ADMIN_EMAIL: 'mirzasam76@gmail.com',
    ADMIN_PASSWORD: 'Deathbringer42069@'
};

// State
let providersData = [];
let originalProvidersState = {};
let updatesData = { updates: [] };

// Authentication
function login(email, password) {
    if (email === CONFIG.ADMIN_EMAIL && password === CONFIG.ADMIN_PASSWORD) {
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('userEmail', email);
        return true;
    }
    return false;
}

function logout() {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('userEmail');
    showPage('loginPage');
}

function checkAuth() {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    if (isLoggedIn === 'true') {
        const email = localStorage.getItem('userEmail');
        document.getElementById('userEmail').textContent = email;
        showPage('dashboardPage');
        loadDashboard();
    } else {
        showPage('loginPage');
    }
}

// Page Navigation
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    document.getElementById(pageId).classList.add('active');
}

// Login Form Handler
document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const errorDiv = document.getElementById('loginError');
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const spinner = submitBtn.querySelector('.spinner');
    const span = submitBtn.querySelector('span');
    
    // Show loading
    spinner.style.display = 'block';
    span.textContent = 'Logging in...';
    submitBtn.disabled = true;
    errorDiv.classList.remove('show');
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    if (login(email, password)) {
        document.getElementById('userEmail').textContent = email;
        showPage('dashboardPage');
        loadDashboard();
    } else {
        errorDiv.textContent = 'Invalid email or password';
        errorDiv.classList.add('show');
    }
    
    // Reset button
    spinner.style.display = 'none';
    span.textContent = 'Login';
    submitBtn.disabled = false;
});

// Logout Handler
document.getElementById('logoutBtn').addEventListener('click', logout);

// Load Dashboard
async function loadDashboard() {
    try {
        showToast('Loading dashboard...', 'info');
        await Promise.all([fetchProviders(), fetchUpdates()]);
        updateStats();
        renderProviders();
        populateUpdatesForm();
    } catch (error) {
        console.error('Error loading dashboard:', error);
        showToast('Error loading dashboard', 'error');
    }
}

// Fetch Providers
async function fetchProviders() {
    try {
        const response = await fetch(`${CONFIG.API_BASE}/admin/providers`);
        if (!response.ok) throw new Error('Failed to fetch providers');
        
        const data = await response.json();
        providersData = data.providers;
        
        // Store original state
        originalProvidersState = {};
        providersData.forEach(provider => {
            originalProvidersState[provider.value] = !provider.disabled;
        });
        
    } catch (error) {
        console.error('Error fetching providers:', error);
        showToast('Error fetching providers', 'error');
    }
}

// Fetch Updates
async function fetchUpdates() {
    try {
        const response = await fetch(`${CONFIG.API_BASE}/admin/updates`);
        if (!response.ok) throw new Error('Failed to fetch updates');

        const data = await response.json();
        updatesData = data && Array.isArray(data.updates) ? data : { updates: [] };
    } catch (error) {
        console.error('Error fetching updates:', error);
        updatesData = { updates: [] };
        showToast('Error fetching updates', 'error');
    }
}

// Update Stats
function updateStats() {
    const total = providersData.length;
    const active = providersData.filter(p => !p.disabled).length;
    const disabled = total - active;
    
    document.getElementById('totalProviders').textContent = total;
    document.getElementById('activeProviders').textContent = active;
    document.getElementById('disabledProviders').textContent = disabled;
}

// Render Providers
function renderProviders(searchTerm = '') {
    const grid = document.getElementById('providersGrid');
    const filtered = providersData.filter(provider => 
        provider.display_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        provider.value.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    if (filtered.length === 0) {
        grid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--gray-500);">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin: 0 auto 16px;">
                    <circle cx="11" cy="11" r="8"></circle>
                    <path d="m21 21-4.35-4.35"></path>
                </svg>
                <p>No providers found</p>
            </div>
        `;
        return;
    }
    
    grid.innerHTML = filtered.map(provider => `
        <div class="provider-card ${!provider.disabled ? 'active' : ''}" data-value="${provider.value}">
            <div class="provider-header">
                <div class="provider-info">
                    <h3>${provider.display_name}</h3>
                    <span class="provider-value">${provider.value}</span>
                </div>
                <label class="provider-toggle">
                    <input type="checkbox" ${!provider.disabled ? 'checked' : ''} 
                           onchange="toggleProvider('${provider.value}', this.checked)">
                    <span class="toggle-slider"></span>
                </label>
            </div>
            <div class="provider-meta">
                <span class="meta-badge version">v${provider.version}</span>
                <span class="meta-badge type">${provider.type}</span>
            </div>
            <div class="provider-stats">
                <div class="provider-stat">
                    <span>Status</span>
                    <strong style="color: ${!provider.disabled ? 'var(--success)' : 'var(--gray-400)'}">
                        ${!provider.disabled ? 'Active' : 'Disabled'}
                    </strong>
                </div>
                <div class="provider-stat">
                    <span>Version</span>
                    <strong>${provider.version}</strong>
                </div>
            </div>
        </div>
    `).join('');
}

function ensureUpdateRecord() {
    if (!updatesData.updates || updatesData.updates.length === 0) {
        updatesData.updates = [
            {
                platform: '',
                versionCode: 0,
                versionName: '',
                downloadUrl: '',
                releaseNotes: '',
                isForced: false
            }
        ];
    }
    return updatesData.updates[0];
}

function populateUpdatesForm() {
    const update = ensureUpdateRecord();
    document.getElementById('updatePlatform').value = update.platform || '';
    document.getElementById('updateVersionCode').value = update.versionCode ?? '';
    document.getElementById('updateVersionName').value = update.versionName || '';
    document.getElementById('updateDownloadUrl').value = update.downloadUrl || '';
    document.getElementById('updateReleaseNotes').value = update.releaseNotes || '';
    document.getElementById('updateForced').value = update.isForced ? 'true' : 'false';
}

// Toggle Provider
function toggleProvider(value, enabled) {
    const provider = providersData.find(p => p.value === value);
    if (provider) {
        provider.disabled = !enabled;
        const card = document.querySelector(`.provider-card[data-value="${value}"]`);
        if (card) {
            card.classList.toggle('active', enabled);
            const statusText = card.querySelector('.provider-stat strong');
            statusText.textContent = enabled ? 'Active' : 'Disabled';
            statusText.style.color = enabled ? 'var(--success)' : 'var(--gray-400)';
        }
        updateStats();
    }
}

// Search Handler
document.getElementById('searchInput').addEventListener('input', (e) => {
    renderProviders(e.target.value);
});

// Select All
document.getElementById('selectAllBtn').addEventListener('click', () => {
    providersData.forEach(provider => provider.disabled = false);
    renderProviders(document.getElementById('searchInput').value);
    updateStats();
    showToast('All providers selected', 'success');
});

// Deselect All
document.getElementById('deselectAllBtn').addEventListener('click', () => {
    providersData.forEach(provider => provider.disabled = true);
    renderProviders(document.getElementById('searchInput').value);
    updateStats();
    showToast('All providers deselected', 'info');
});

// Save Changes
document.getElementById('saveChangesBtn').addEventListener('click', async () => {
    const btn = document.getElementById('saveChangesBtn');
    const originalHTML = btn.innerHTML;
    
    try {
        btn.disabled = true;
        btn.innerHTML = '<div class="spinner"></div> Saving...';
        
        const response = await fetch(`${CONFIG.API_BASE}/admin/providers`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ providers: providersData })
        });
        
        if (!response.ok) throw new Error('Failed to save');
        
        // Update original state
        providersData.forEach(provider => {
            originalProvidersState[provider.value] = !provider.disabled;
        });
        
        showToast('Changes saved successfully!', 'success');
        
    } catch (error) {
        console.error('Error saving:', error);
        showToast('Error saving changes', 'error');
    } finally {
        btn.disabled = false;
        btn.innerHTML = originalHTML;
    }
});

// Rebuild
document.getElementById('rebuildBtn').addEventListener('click', async () => {
    const btn = document.getElementById('rebuildBtn');
    const originalHTML = btn.innerHTML;
    
    try {
        btn.disabled = true;
        btn.innerHTML = '<div class="spinner"></div> Rebuilding...';
        
        showToast('Rebuilding providers...', 'info');
        
        const response = await fetch(`${CONFIG.API_BASE}/build`, {
            method: 'POST'
        });
        
        if (!response.ok) throw new Error('Failed to rebuild');
        
        showToast('Rebuild completed successfully!', 'success');
        
    } catch (error) {
        console.error('Error rebuilding:', error);
        showToast('Error rebuilding providers', 'error');
    } finally {
        btn.disabled = false;
        btn.innerHTML = originalHTML;
    }
});

// Save Updates
document.getElementById('updatesForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const btn = document.getElementById('saveUpdatesBtn');
    const originalHTML = btn.innerHTML;

    try {
        btn.disabled = true;
        btn.innerHTML = '<div class="spinner"></div> Saving...';

        const updatedRecord = {
            platform: document.getElementById('updatePlatform').value.trim(),
            versionCode: Number(document.getElementById('updateVersionCode').value),
            versionName: document.getElementById('updateVersionName').value.trim(),
            downloadUrl: document.getElementById('updateDownloadUrl').value.trim(),
            releaseNotes: document.getElementById('updateReleaseNotes').value.trim(),
            isForced: document.getElementById('updateForced').value === 'true'
        };

        ensureUpdateRecord();
        updatesData.updates[0] = updatedRecord;

        const response = await fetch(`${CONFIG.API_BASE}/admin/updates`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ updates: updatesData.updates })
        });

        if (!response.ok) throw new Error('Failed to save updates');

        showToast('Updates saved successfully!', 'success');
    } catch (error) {
        console.error('Error saving updates:', error);
        showToast('Error saving updates', 'error');
    } finally {
        btn.disabled = false;
        btn.innerHTML = originalHTML;
    }
});

// Toast Notifications
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons = {
        success: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>',
        error: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>',
        info: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6366f1" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>'
    };
    
    toast.innerHTML = `
        <div class="toast-icon">${icons[type]}</div>
        <div class="toast-message">${message}</div>
    `;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideIn 0.3s ease reverse';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    setupTabs();
    checkAuth();
});

function setupTabs() {
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetId = button.dataset.tab;

            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));

            button.classList.add('active');
            const targetContent = document.getElementById(targetId);
            if (targetContent) {
                targetContent.classList.add('active');
            }
        });
    });
}
