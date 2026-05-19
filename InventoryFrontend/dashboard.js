const API_BASE_URL = 'http://localhost/Inventory/InventoryBackend';
let authToken = localStorage.getItem('authToken');

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    setupEventListeners();
    loadTasks();
});

function setupEventListeners() {
    // Logout button
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);

    // Task modal / add task
    document.getElementById('addProductBtn').addEventListener('click', openAddTaskModal);
    document.querySelector('.close').addEventListener('click', closeTaskModal);
    document.getElementById('cancelBtn').addEventListener('click', closeTaskModal);
    document.getElementById('productForm').addEventListener('submit', handleTaskSubmit);
}

function checkAuth() {
    if (!authToken) {
        // Redirect to login if not authenticated
        window.location.href = 'login.html';
    }
}

// ========== LOGOUT ==========
function handleLogout() {
    localStorage.removeItem('authToken');
    window.location.href = 'login.html';
}

// ========== TASKS ==========
async function loadTasks() {
    try {
        const response = await fetch(`${API_BASE_URL}/get_task.php`, {
            method: 'GET',
            headers: {
                'Authorization': authToken || ''
            }
        });

        const tasks = await response.json();
        displayTasks(tasks);
    } catch (error) {
        console.error('Error loading tasks:', error);
        document.getElementById('productsTableBody').innerHTML =
            '<tr><td colspan="3" class="text-center">Error loading tasks</td></tr>';
    }
}

function displayTasks(tasks) {
    const tbody = document.getElementById('productsTableBody');

    if (!tasks || tasks.length === 0) {
        tbody.innerHTML = '<tr><td colspan="3" class="text-center">No tasks found</td></tr>';
        return;
    }

    tbody.innerHTML = tasks.map(task => `
        <tr>
            <td>${task.id}</td>
            <td>${task.task}</td>
            <td>${task.created_at}</td>
        </tr>
    `).join('');
}

// ========== TASK MODAL ==========
function openAddTaskModal() {
    document.getElementById('modalTitle').textContent = 'Add Task';
    document.getElementById('productForm').reset();
    document.getElementById('productId').value = '';
    openModal();
}

function openModal() {
    document.getElementById('productModal').classList.remove('hidden');
}

function closeTaskModal() {
    document.getElementById('productModal').classList.add('hidden');
}

async function handleTaskSubmit(e) {
    e.preventDefault();

    const taskText = document.getElementById('productName').value;

    const data = {
        task: taskText
    };

    try {
        const response = await fetch(`${API_BASE_URL}/add_task.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': authToken || ''
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (result.status === 'task added') {
            closeTaskModal();
            loadTasks();
            showSuccessMessage('Task added successfully');
        } else {
            alert('Error: ' + (result.message || 'Unknown error'));
        }
    } catch (error) {
        console.error('Error submitting task:', error);
        alert('An error occurred');
    }
}

function showSuccessMessage(message) {
    const msg = document.createElement('div');
    msg.className = 'success-message';
    msg.textContent = message;
    document.querySelector('.dashboard-container').insertBefore(msg, document.querySelector('.dashboard-container').firstChild);

    setTimeout(() => msg.remove(), 3000);
}
