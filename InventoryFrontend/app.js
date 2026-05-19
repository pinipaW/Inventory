const API_BASE_URL = 'http://localhost/Inventory/InventoryBackend';
let authToken = localStorage.getItem('authToken');

// This file mirrors the single-page app in index.html for tasks.
document.addEventListener('DOMContentLoaded', function() {
    setupEventListeners();
    checkAuth();
});

function setupEventListeners() {
    // Login form may exist on index.html
    const loginForm = document.getElementById('loginForm');
    if (loginForm) loginForm.addEventListener('submit', handleLogin);

    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);

    const addBtn = document.getElementById('addProductBtn');
    if (addBtn) addBtn.addEventListener('click', openAddTaskModal);

    const closeBtn = document.querySelector('.close');
    if (closeBtn) closeBtn.addEventListener('click', closeTaskModal);

    const cancelBtn = document.getElementById('cancelBtn');
    if (cancelBtn) cancelBtn.addEventListener('click', closeTaskModal);

    const productForm = document.getElementById('productForm');
    if (productForm) productForm.addEventListener('submit', handleTaskSubmit);
}

function checkAuth() {
    if (authToken) {
        const dashboard = document.getElementById('dashboardPage');
        if (dashboard) {
            document.getElementById('loginPage').classList.add('hidden');
            document.getElementById('dashboardPage').classList.remove('hidden');
            loadTasks();
        } else {
            // on dashboard.html
            // nothing to do; dashboard.js will handle load
        }
    }
}

// LOGIN handler used by index login form
async function handleLogin(e) {
    if (e) e.preventDefault();

    const usernameEl = document.getElementById('username');
    const passwordEl = document.getElementById('password');
    if (!usernameEl || !passwordEl) return;

    const username = usernameEl.value;
    const password = passwordEl.value;
    const errorEl = document.getElementById('loginError');
    if (errorEl) errorEl.textContent = '';

    try {
        const response = await fetch(`${API_BASE_URL}/login.php`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        const data = await response.json();
        if (data.status === 'success') {
            authToken = data.token;
            localStorage.setItem('authToken', authToken);
            if (document.getElementById('dashboardPage')) {
                document.getElementById('loginPage').classList.add('hidden');
                document.getElementById('dashboardPage').classList.remove('hidden');
                loadTasks();
            } else {
                window.location.href = 'dashboard.html';
            }
        } else {
            if (errorEl) errorEl.textContent = 'Invalid username or password';
        }
    } catch (err) {
        console.error(err);
        if (errorEl) errorEl.textContent = 'An error occurred. Please try again.';
    }
}

function handleLogout() {
    localStorage.removeItem('authToken');
    authToken = null;
    if (document.getElementById('loginPage')) {
        document.getElementById('loginPage').classList.remove('hidden');
        document.getElementById('dashboardPage').classList.add('hidden');
    } else {
        window.location.href = 'login.html';
    }
}

// Task helper functions (used when single-page index loads dashboard)
function openAddTaskModal() {
    document.getElementById('modalTitle').textContent = 'Add Task';
    document.getElementById('productForm').reset();
    document.getElementById('productId').value = '';
    document.getElementById('productModal').classList.remove('hidden');
}

function closeTaskModal() {
    document.getElementById('productModal').classList.add('hidden');
}

async function handleTaskSubmit(e) {
    if (e) e.preventDefault();
    const taskText = document.getElementById('productName').value;
    try {
        const response = await fetch(`${API_BASE_URL}/add_task.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': authToken || ''
            },
            body: JSON.stringify({ task: taskText })
        });
        const result = await response.json();
        if (result.status === 'task added') {
            closeTaskModal();
            loadTasks();
        } else {
            alert('Error adding task');
        }
    } catch (err) {
        console.error(err);
        alert('An error occurred');
    }
}

async function loadTasks() {
    try {
        const response = await fetch(`${API_BASE_URL}/get_task.php`, {
            method: 'GET',
            headers: { 'Authorization': authToken || '' }
        });
        const tasks = await response.json();
        const tbody = document.getElementById('productsTableBody');
        if (!tasks || tasks.length === 0) {
            tbody.innerHTML = '<tr><td colspan="3" class="text-center">No tasks found</td></tr>';
            return;
        }
        tbody.innerHTML = tasks.map(t => `\n            <tr>\n                <td>${t.id}</td>\n                <td>${t.task}</td>\n                <td>${t.created_at}</td>\n            </tr>\n        `).join('');
    } catch (err) {
        console.error(err);
    }
}
