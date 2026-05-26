document.addEventListener('DOMContentLoaded', () => {
    const components = [
        { id: 'header-placeholder', file: 'header.html' },
        { id: 'footer-placeholder', file: 'footer.html' }
    ];

    components.forEach(comp => {
        const placeholder = document.getElementById(comp.id);
        if (placeholder) {
            fetch(comp.file)
                .then(response => response.text())
                .then(data => {
                    placeholder.innerHTML = data;
            
                    if (comp.id === 'header-placeholder') {
                        highlightActiveLink();
                        updateCartBadge();
                        updateHeaderForUser();
                        initMobileMenu();
                    }
                    if (comp.id === 'footer-placeholder') {
                        initGlobalScroll();
                    }
                })
                .catch(error => console.error(`Error loading ${comp.file}:`, error));
        }
    });
    try { initAuth(); } catch(e) { console.error("Auth init failed", e); }
    try { initSlider(); } catch(e) { console.error("Slider init failed", e); }
    if (window.location.pathname.includes('cart.html')) {
        try { displayCart(); } catch(e) { console.error("Cart display failed", e); }
    }
    try { initFAQ(); } catch(e) { console.error("FAQ init failed", e); }
    try { initProductScroll(); } catch(e) { console.error("Product scroll init failed", e); }
    try { initMobileMenu(); } catch(e) { console.error("Mobile menu init failed", e); }
    if (window.location.pathname.includes('product.html')) {
        const sortSelect = document.querySelector('.sort-select');
        if (sortSelect) {
            sortSelect.addEventListener('change', function() {
                sortProducts(this.value);
            });
        }
    }
});
function sortProducts(sortValue) {
    const grid = document.querySelector('.product-grid');
    if (!grid) return;
    const cards = Array.from(grid.querySelectorAll('.product-card'));
    let sortedCards = cards;
    if (sortValue.includes('Low to High')) {
        sortedCards = cards.slice().sort((a, b) => getPrice(a) - getPrice(b));
    } else if (sortValue.includes('High to Low')) {
        sortedCards = cards.slice().sort((a, b) => getPrice(b) - getPrice(a));
    } 
    cards.forEach(card => grid.removeChild(card));

    sortedCards.forEach(card => grid.appendChild(card));
}
function getPrice(card) {
    const priceDiv = card.querySelector('.product-price');
    if (!priceDiv) return 0;
    let priceText = priceDiv.textContent.replace(/[^\d.]/g, '');
    if (priceDiv.textContent.includes('Cr')) {
        return parseFloat(priceText) * 10000000;
    } else if (priceDiv.textContent.includes('Lakh') || priceDiv.textContent.includes('lakh')) {
        return parseFloat(priceText) * 100000;
    }
    return parseFloat(priceText) || 0;
}
function highlightActiveLink() {
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    const links = document.querySelectorAll('.nav-links a');
    links.forEach(link => {
        if (link.getAttribute('href') === currentPath) {
            link.classList.add('active');
        }
    });
}
function initSlider() {
    const slides = document.querySelectorAll('.slide');
    if (slides.length === 0) return;

    let currentSlide = 0;
    const slideInterval = 5000;

    function nextSlide() {
        slides[currentSlide].classList.remove('active');
        currentSlide = (currentSlide + 1) % slides.length;
        slides[currentSlide].classList.add('active');
    }

    setInterval(nextSlide, slideInterval);
}
let cart = JSON.parse(localStorage.getItem('carhub_cart')) || [];
function addToCart(product, quantity = 1) {
    const existingItem = cart.find(item => item.name === product.name);
    if (existingItem) {
        existingItem.quantity = (existingItem.quantity || 1) + quantity;
    } else {
        product.quantity = quantity;
        cart.push(product);
    }
    localStorage.setItem('carhub_cart', JSON.stringify(cart));
    updateCartBadge();
    alert(`${quantity} ${product.name} added to cart!`);
}

function updateCartBadge() {
    const badge = document.getElementById('cart-count');
    if (badge) {
        const totalItems = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
        badge.innerText = totalItems;
        badge.style.display = totalItems > 0 ? 'flex' : 'none';
    }
}

function formatPrice(amount) {
    if (amount >= 10000000) {
        return '₹' + (amount / 10000000).toFixed(2) + ' Cr';
    } else if (amount >= 100000) {
        return '₹' + (amount / 100000).toFixed(2) + ' Lakh';
    } else {
        return '₹' + amount.toLocaleString('en-IN');
    }
}

function displayCart() {
    const container = document.getElementById('cart-items-container');
    const subtotalEl = document.getElementById('cart-subtotal');
    const totalEl = document.getElementById('cart-total');
    const deliveryEl = document.getElementById('cart-delivery');

    if (!container) return;

    if (cart.length === 0) {
        container.innerHTML = '<p class="empty-cart-msg">Your cart is empty.</p>';
        subtotalEl.innerText = '₹0';
        deliveryEl.innerText = '₹0';
        totalEl.innerText = '₹0';
        return;
    }

    container.innerHTML = '';
    let subtotal = 0;

    cart.forEach((item, index) => {
        const qty = item.quantity || 1;
        const itemTotal = item.price * qty;
        subtotal += itemTotal;
        const itemEl = document.createElement('div');
        itemEl.className = 'cart-item';
        itemEl.innerHTML = `
            <img src="${item.image || 'image1.jpg'}" alt="${item.name}">
            <div class="cart-item-info">
                <h3 class="cart-item-name">${item.name}</h3>
                <p class="cart-item-cat">Category: ${item.category || 'Premium'}</p>
                <div class="cart-item-qty-control">
                    <button class="cart-qty-btn" onclick="changeCartQty(${index}, -1)">-</button>
                    <span class="cart-qty-val">${qty}</span>
                    <button class="cart-qty-btn" onclick="changeCartQty(${index}, 1)">+</button>
                </div>
            </div>
            <div class="cart-item-price">${formatPrice(itemTotal)}</div>
            <button class="cart-remove-btn" onclick="removeFromCart(${index})">×</button>
        `;
        container.appendChild(itemEl);
    });

    const delivery = 50000; 
    subtotalEl.innerText = formatPrice(subtotal);
    deliveryEl.innerText = formatPrice(delivery);
    totalEl.innerText = formatPrice(subtotal + delivery);
}

function removeFromCart(index) {
    cart.splice(index, 1);
    localStorage.setItem('carhub_cart', JSON.stringify(cart));
    updateCartBadge();
    displayCart();
}

function changeCartQty(index, delta) {
    if (cart[index]) {
        cart[index].quantity = (cart[index].quantity || 1) + delta;
        if (cart[index].quantity < 1) {
            removeFromCart(index);
        } else {
            localStorage.setItem('carhub_cart', JSON.stringify(cart));
            updateCartBadge();
            displayCart();
        }
    }
}
function initAuth() {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = loginForm.querySelector('input[type="email"]').value;
        
            const userData = {
                email: email,
                name: email.split('@')[0],
                joined: new Date().toLocaleDateString()
            };
            localStorage.setItem('carhub_user', JSON.stringify(userData));
            window.location.href = 'index.html';
        });
    }
    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const firstName = registerForm.querySelector('input[placeholder="John"]').value;
            const lastName = registerForm.querySelector('input[placeholder="Doe"]').value;
            const email = registerForm.querySelector('input[type="email"]').value;
            
            const userData = {
                name: `${firstName} ${lastName}`,
                email: email,
                joined: new Date().toLocaleDateString()
            };
            localStorage.setItem('carhub_user', JSON.stringify(userData));
            window.location.href = 'index.html';
        });
    }
}
function updateHeaderForUser() {
    let user = null;
    try {
        const userStr = localStorage.getItem('carhub_user');
        if (userStr) user = JSON.parse(userStr);
    } catch(e) {
        console.error("Failed to parse user data", e);
    }
    const navActions = document.querySelector('.nav-actions');
    
    if (user && navActions) {
        
        const cartHtml = navActions.querySelector('.cart-icon').outerHTML;
        navActions.innerHTML = `
            ${cartHtml}
            <div class="user-profile-nav">
                <a href="profile.html" class="profile-link">
                    <div class="user-avatar-small">${user.name.charAt(0).toUpperCase()}</div>
                    <span>${user.name.split(' ')[0]}</span>
                </a>
                <button onclick="logout()" class="logout-btn">Logout</button>
            </div>
        `;
    }
}
function logout() {
    localStorage.removeItem('carhub_user');
    window.location.href = 'index.html';
}
function initGlobalScroll() {
    const scrollUpBtn = document.getElementById('global-scroll-up');
    const scrollDownBtn = document.getElementById('global-scroll-down');

    if (scrollUpBtn) {
        scrollUpBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    if (scrollDownBtn) {
        scrollDownBtn.addEventListener('click', () => {
            window.scrollTo({
                top: document.documentElement.scrollHeight,
                behavior: 'smooth'
            });
        });
    }
}

function initFAQ() {
    const faqContainer = document.querySelector('.faq-container');
    const loadMoreBtn = document.getElementById('load-more-faq');

    if (faqContainer) {
        faqContainer.addEventListener('click', (e) => {
            const question = e.target.closest('.faq-question');
            if (!question) return;

            const item = question.parentElement;
            
            
            document.querySelectorAll('.faq-item').forEach(otherItem => {
                if (otherItem !== item) {
                    otherItem.classList.remove('active');
                }
            });
            
            item.classList.toggle('active');
        });
    }

    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', () => {
            const hiddenItems = document.querySelectorAll('.faq-item.hidden');
            hiddenItems.forEach(item => {
                item.classList.remove('hidden');
                item.classList.add('animate-fade-in');
            });
            loadMoreBtn.style.display = 'none';
        });
    }
}

function initProductScroll() {
    const scrollBtn = document.getElementById('scroll-down-btn');
    const relatedSection = document.getElementById('related-section');
    
    if (scrollBtn && relatedSection) {
        scrollBtn.addEventListener('click', () => {
            relatedSection.scrollIntoView({ behavior: 'smooth' });
        });
    }
}

function updateQty(change) {
    const qtyInput = document.getElementById('product-qty');
    if (qtyInput) {
        let currentQty = parseInt(qtyInput.value);
        currentQty += change;
        if (currentQty < 1) currentQty = 1;
        qtyInput.value = currentQty;
    }
}

function initMobileMenu() {
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    const navActions = document.querySelector('.nav-actions');

    if (hamburger && navLinks && navActions) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navLinks.classList.toggle('active');
            navActions.classList.toggle('active');
        });
    }
}











