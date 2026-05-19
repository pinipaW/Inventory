const API_BASE_URL = 'http://localhost/Inventory/InventoryBackend';

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    setupEventListeners();
    checkAuth();
});

function setupEventListeners() {
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
}

function checkAuth() {
    const authToken = localStorage.getItem('authToken');
    if (authToken) {
        // Redirect to dashboard if already logged in
        window.location.href = 'dashboard.html';
    }
}

// ========== LOGIN ==========
async function handleLogin(e) {
    e.preventDefault();

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorEl = document.getElementById('loginError');

    errorEl.textContent = '';

    try {
        const response = await fetch(`${API_BASE_URL}/login.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();

        if (data.status === 'success') {
            localStorage.setItem('authToken', data.token);

            document.getElementById('loginForm').reset();
            window.location.href = 'dashboard.html';
        } else {
            errorEl.textContent = 'Invalid username or password';
        }
    } catch (error) {
        errorEl.textContent = 'An error occurred. Please try again.';
        console.error('Login error:', error);
    }
}
