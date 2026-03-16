// js/auth.js

const AUTH_KEY = 'ttset_logged_in_user';

// Store user after login
function loginUser(email, role) {
    const user = { email, role, loggedInAt: new Date().toISOString() };
    localStorage.setItem(AUTH_KEY, JSON.stringify(user));
    return user;
}

// Get current logged-in user (null if none)
function getCurrentUser() {
    const data = localStorage.getItem(AUTH_KEY);
    return data ? JSON.parse(data) : null;
}

// Check if user is logged in
function isLoggedIn() {
    return getCurrentUser() !== null;
}

// Get role of logged-in user
function getUserRole() {
    const user = getCurrentUser();
    return user ? user.role : null;
}

// Logout – clear storage and redirect to login
function logout(redirectUrl = 'login.html') {
    localStorage.removeItem(AUTH_KEY);
    window.location.href = redirectUrl;
}

// Protect page: redirect if not logged in, or if wrong role
function protectPage(allowedRoles = ['user', 'admin']) {
    const user = getCurrentUser();
    if (!user) {
        window.location.href = 'login.html';
        return false;
    }
    if (!allowedRoles.includes(user.role)) {
        // Redirect to appropriate default page
        if (user.role === 'admin') {
            window.location.href = 'dashboard.html';
        } else {
            window.location.href = 'store.html';
        }
        return false;
    }
    return true;
}

// Auto-attach logout to elements with class "logout-btn"
document.addEventListener('DOMContentLoaded', function() {
    const logoutBtns = document.querySelectorAll('.logout-btn');
    logoutBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            logout();
        });
    });
});// Save an order to localStorage
function saveOrder(customerDetails, cartItems, totalAmount) {
    // Get existing orders or start empty array
    const orders = JSON.parse(localStorage.getItem('ttset_orders')) || [];

    // Create a unique order ID (timestamp + random number)
    const orderId = 'ORD' + Date.now() + Math.floor(Math.random() * 1000);

    // Build order object
    const newOrder = {
        id: orderId,
        customer: customerDetails.name || '',
        phone: customerDetails.phone || '',
        address: customerDetails.address || '',
        items: cartItems,               // should be an array of product objects with quantity
        total: totalAmount,
        date: new Date().toISOString(),
        status: 'Pending'
    };

    // Add to orders and save back
    orders.push(newOrder);
    localStorage.setItem('ttset_orders', JSON.stringify(orders));

    // Optional: clear the cart after successful order
    // clearCart();
}
