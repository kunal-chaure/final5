// bridge.js - Adds functionality to existing buttons without changing main files
document.addEventListener('click', (e) => {
    // 1. Check if the clicked element is the Checkout button in the drawer
    if (e.target.closest('#cartDrawer footer .btn-primary')) {
        const cart = JSON.parse(localStorage.getItem("cart") || "[]");
        if (cart.length > 0) {
            window.location.href = 'checkout.html';
        } else {
            toast("Add some items to your cart first!");
        }
    }

    // 2. Check if it's the 'Buy' button on a product card
    if (e.target.hasAttribute('data-buy')) {
        // Wait a split second for the original script to add it to cart
        setTimeout(() => {
            window.location.href = 'checkout.html';
        }, 100);
    }
});