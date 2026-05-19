document.getElementById('registerForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const errorEl = document.getElementById('registerError');
    const successEl = document.getElementById('registerSuccess');

    // Clear previous messages
    errorEl.textContent = '';
    successEl.textContent = '';

    // Validate passwords match
    if (password !== confirmPassword) {
        errorEl.textContent = 'Passwords do not match!';
        return;
    }

    if (username.length < 3) {
        errorEl.textContent = 'Username must be at least 3 characters.';
        return;
    }

    if (password.length < 4) {
        errorEl.textContent = 'Password must be at least 4 characters.';
        return;
    }

    try {
        const response = await fetch('../InventoryBackend/register.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();

        if (data.status === 'success') {
            successEl.textContent = 'Registration successful! Redirecting to login...';
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
        } else {
            errorEl.textContent = data.message || 'Registration failed. Try again.';
        }
    } catch (error) {
        errorEl.textContent = 'Error connecting to server. Please try again.';
    }
});
