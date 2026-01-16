// ===== CONFIGURATION =====
const CONFIG = {
    pets: [
        { id: 1, name: "Golden Retriever", breed: "Labrador Family", price: 800, maxQty: 5, type: "dog" },
        { id: 2, name: "Siamese Cat", breed: "Oriental Shorthair", price: 600, maxQty: 5, type: "cat" },
        { id: 3, name: "Parakeet", breed: "Budgerigar", price: 120, maxQty: 10, type: "bird" },
        { id: 4, name: "Syrian Hamster", breed: "Golden Hamster", price: 40, maxQty: 8, type: "small" },
        { id: 5, name: "German Shepherd", breed: "Shepherd Family", price: 900, maxQty: 5, type: "dog" },
        { id: 6, name: "Persian Cat", breed: "Longhair", price: 750, maxQty: 5, type: "cat" },
        { id: 7, name: "Holland Lop Rabbit", breed: "Lop Family", price: 150, maxQty: 6, type: "small" },
        { id: 8, name: "Guinea Pig", breed: "Cavy", price: 80, maxQty: 8, type: "small" },
        { id: 9, name: "Fancy Goldfish", breed: "Carassius", price: 25, maxQty: 15, type: "fish" }
    ],
    
    exchangeRates: {
        USD: 1.00, EUR: 0.92, GBP: 0.79, JPY: 147.50,
        CAD: 1.35, AUD: 1.55, INR: 83.00, CNY: 7.28,
        AED: 3.67, SAR: 3.75
    },
    
    currencySymbols: {
        USD: '$', EUR: '€', GBP: '£', JPY: '¥',
        CAD: 'C$', AUD: 'A$', INR: '₹', CNY: '¥',
        AED: 'د.إ', SAR: 'ر.س'
    }
};

// ===== STATE MANAGEMENT =====
let state = {
    currentCurrency: 'USD',
    cart: [],
    isCartOpen: false
};

// ===== DOM ELEMENTS =====
const DOM = {
    elements: {},
    
    init() {
        // Cache DOM elements
        this.elements = {
            mobileMenuToggle: document.getElementById('mobileMenuToggle'),
            mobileNav: document.getElementById('mobileNav'),
            currencySelect: document.getElementById('currencySelect'),
            updateCurrencyBtn: document.getElementById('updateCurrency'),
            orderNowBtn: document.getElementById('orderNowBtn'),
            clearCartBtn: document.getElementById('clearCartBtn'),
            closeModalBtn: document.getElementById('closeModalBtn'),
            printReceiptBtn: document.getElementById('printReceiptBtn'),
            orderModal: document.getElementById('orderModal'),
            summaryToggle: document.getElementById('summaryToggle'),
            summaryContent: document.getElementById('summaryContent'),
            mobileCurrencySelect: document.getElementById('mobileCurrencySelect'),
            mobileCurrencyButtons: document.getElementById('mobileCurrencyButtons'),
            mobileFab: document.getElementById('mobileFab'),
            fabOrderBtn: document.getElementById('fabOrderBtn'),
            cartSidebar: document.getElementById('cartSidebar'),
            closeSidebar: document.getElementById('closeSidebar'),
            sidebarContent: document.getElementById('sidebarContent'),
            sidebarOrderBtn: document.getElementById('sidebarOrderBtn'),
            headerCart: document.getElementById('headerCart'),
            selectedPets: document.getElementById('selectedPets'),
            subtotal: document.getElementById('subtotal'),
            shipping: document.getElementById('shipping'),
            tax: document.getElementById('tax'),
            grandTotal: document.getElementById('grandTotal'),
            currencyTableBody: document.getElementById('currencyTableBody'),
            fabText: document.getElementById('fabText'),
            orderDetails: document.getElementById('orderDetails')
        };
    }
};

// ===== UTILITY FUNCTIONS =====
const Utils = {
    convertCurrency(amount, currency) {
        const rate = CONFIG.exchangeRates[currency] || 1;
        return amount * rate;
    },
    
    formatPrice(amount, currency) {
        const symbol = CONFIG.currencySymbols[currency] || '$';
        return `${symbol}${amount.toFixed(2)}`;
    },
    
    getCurrencyName(code) {
        const names = {
            USD: "US Dollar", EUR: "Euro", GBP: "British Pound",
            JPY: "Japanese Yen", CAD: "Canadian Dollar", AUD: "Australian Dollar",
            INR: "Indian Rupee", CNY: "Chinese Yuan", AED: "UAE Dirham", SAR: "Saudi Riyal"
        };
        return names[code] || code;
    },
    
    showNotification(message, type = 'success') {
        // Remove existing notification
        const existing = document.querySelector('.notification');
        if (existing) existing.remove();
        
        // Create notification
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas ${type === 'error' ? 'fa-exclamation-circle' : 'fa-check-circle'}"></i>
            <span>${message}</span>
        `;
        
        document.body.appendChild(notification);
        
        // Auto remove
        setTimeout(() => notification.remove(), 3000);
    },
    
    animateElement(element, animation) {
        element.style.animation = 'none';
        setTimeout(() => {
            element.style.animation = animation;
        }, 10);
    }
};

// ===== CART MANAGEMENT =====
const CartManager = {
    addOrUpdate(petId, quantity) {
        const index = state.cart.findIndex(item => item.petId === petId);
        const pet = CONFIG.pets.find(p => p.id === petId);
        
        if (!pet) return;
        
        if (index >= 0) {
            if (quantity > 0) {
                state.cart[index].quantity = quantity;
            } else {
                state.cart.splice(index, 1);
            }
        } else if (quantity > 0) {
            state.cart.push({
                petId,
                quantity,
                name: pet.name,
                price: pet.price,
                type: pet.type
            });
        }
        
        this.updateUI();
    },
    
    remove(petId) {
        const index = state.cart.findIndex(item => item.petId === petId);
        if (index >= 0) {
            state.cart.splice(index, 1);
            this.updateUI();
        }
    },
    
    clear() {
        state.cart = [];
        this.updateUI();
        document.querySelectorAll('.quantity').forEach(input => input.value = 1);
        Utils.showNotification('Cart cleared successfully!');
    },
    
    getTotalItems() {
        return state.cart.reduce((total, item) => total + item.quantity, 0);
    },
    
    getSubtotal() {
        return state.cart.reduce((total, item) => {
            const pet = CONFIG.pets.find(p => p.id === item.petId);
            return total + (pet.price * item.quantity);
        }, 0);
    },
    
    updateUI() {
        this.updateCartCount();
        this.updateOrderSummary();
        this.updateCartSidebar();
        this.updateMobileFab();
    },
    
    updateCartCount() {
        const cartCount = DOM.elements.headerCart?.querySelector('.cart-count');
        if (cartCount) {
            const totalItems = this.getTotalItems();
            cartCount.textContent = totalItems;
            cartCount.style.display = totalItems > 0 ? 'flex' : 'none';
            
            if (totalItems > 0) {
                Utils.animateElement(cartCount, 'pulse 0.5s ease');
            }
        }
    },
    
    updateOrderSummary() {
        const { selectedPets, subtotal: subtotalEl, shipping: shippingEl, tax: taxEl, grandTotal: grandTotalEl } = DOM.elements;
        
        if (!selectedPets) return;
        
        let html = '';
        const cartSubtotal = this.getSubtotal();
        const shipping = 50;
        const tax = cartSubtotal * 0.1;
        const total = cartSubtotal + shipping + tax;
        
        state.cart.forEach(item => {
            const pet = CONFIG.pets.find(p => p.id === item.petId);
            if (!pet) return;
            
            const itemTotal = Utils.convertCurrency(pet.price * item.quantity, state.currentCurrency);
            html += `
                <div class="selected-pet-item">
                    <div>
                        <span class="pet-item-name">${pet.name}</span>
                        <span class="pet-item-qty"> × ${item.quantity}</span>
                    </div>
                    <div class="pet-item-price">${Utils.formatPrice(itemTotal, state.currentCurrency)}</div>
                </div>
            `;
        });
        
        selectedPets.innerHTML = html || 
            '<p style="text-align: center; color: #666; padding: 20px;">No pets selected yet.</p>';
        
        if (subtotalEl) subtotalEl.textContent = Utils.formatPrice(Utils.convertCurrency(cartSubtotal, state.currentCurrency), state.currentCurrency);
        if (shippingEl) shippingEl.textContent = Utils.formatPrice(Utils.convertCurrency(shipping, state.currentCurrency), state.currentCurrency);
        if (taxEl) taxEl.textContent = Utils.formatPrice(Utils.convertCurrency(tax, state.currentCurrency), state.currentCurrency);
        if (grandTotalEl) grandTotalEl.textContent = Utils.formatPrice(Utils.convertCurrency(total, state.currentCurrency), state.currentCurrency);
    },
    
    updateCartSidebar() {
        const { sidebarContent } = DOM.elements;
        if (!sidebarContent) return;
        
        if (state.cart.length === 0) {
            sidebarContent.innerHTML = `
                <div class="cart-empty">
                    <i class="fas fa-shopping-cart"></i>
                    <h4>Your cart is empty</h4>
                    <p>Add some pets to get started!</p>
                </div>
            `;
            return;
        }
        
        let html = '';
        const subtotal = this.getSubtotal();
        const shipping = 50;
        const tax = subtotal * 0.1;
        const total = subtotal + shipping + tax;
        
        state.cart.forEach(item => {
            const pet = CONFIG.pets.find(p => p.id === item.petId);
            if (!pet) return;
            
            const itemTotal = pet.price * item.quantity;
            const convertedTotal = Utils.convertCurrency(itemTotal, state.currentCurrency);
            
            html += `
                <div class="cart-item">
                    <div class="cart-item-image">
                        <img src="${pet.image || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80'}" alt="${pet.name}">
                    </div>
                    <div class="cart-item-details">
                        <div class="cart-item-header">
                            <h4>${pet.name}</h4>
                            <div class="cart-item-price">${Utils.formatPrice(convertedTotal, state.currentCurrency)}</div>
                        </div>
                        <div class="cart-item-breed">${pet.breed}</div>
                        <div class="cart-item-controls">
                            <div class="cart-item-quantity">
                                <button class="qty-btn-sm minus" data-id="${pet.id}">-</button>
                                <input type="number" class="qty-input-sm" value="${item.quantity}" min="1" max="${pet.maxQty}" data-id="${pet.id}">
                                <button class="qty-btn-sm plus" data-id="${pet.id}">+</button>
                            </div>
                            <button class="cart-item-remove" data-id="${pet.id}">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `;
        });
        
        html += `
            <div class="cart-totals">
                <div class="total-row">
                    <span>Subtotal</span>
                    <span>${Utils.formatPrice(Utils.convertCurrency(subtotal, state.currentCurrency), state.currentCurrency)}</span>
                </div>
                <div class="total-row">
                    <span>Shipping</span>
                    <span>${Utils.formatPrice(Utils.convertCurrency(shipping, state.currentCurrency), state.currentCurrency)}</span>
                </div>
                <div class="total-row">
                    <span>Tax (10%)</span>
                    <span>${Utils.formatPrice(Utils.convertCurrency(tax, state.currentCurrency), state.currentCurrency)}</span>
                </div>
                <div class="total-row grand-total">
                    <span>Total</span>
                    <span>${Utils.formatPrice(Utils.convertCurrency(total, state.currentCurrency), state.currentCurrency)}</span>
                </div>
            </div>
        `;
        
        sidebarContent.innerHTML = html;
        this.bindSidebarEvents();
    },
    
    updateMobileFab() {
        const { mobileFab, fabText } = DOM.elements;
        if (!mobileFab || !fabText) return;
        
        if (state.cart.length === 0) {
            mobileFab.style.display = 'none';
            return;
        }
        
        mobileFab.style.display = 'block';
        const subtotal = this.getSubtotal();
        const shipping = 50;
        const tax = subtotal * 0.1;
        const total = subtotal + shipping + tax;
        const convertedTotal = Utils.convertCurrency(total, state.currentCurrency);
        
        fabText.textContent = `Cart: ${Utils.formatPrice(convertedTotal, state.currentCurrency)}`;
    },
    
    bindSidebarEvents() {
        const { sidebarContent } = DOM.elements;
        if (!sidebarContent) return;
        
        // Plus buttons
        sidebarContent.querySelectorAll('.plus').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const petId = parseInt(e.target.closest('button').dataset.id);
                const item = state.cart.find(item => item.petId === petId);
                if (item) {
                    const pet = CONFIG.pets.find(p => p.id === petId);
                    if (pet && item.quantity < pet.maxQty) {
                        item.quantity++;
                        this.addOrUpdate(petId, item.quantity);
                        this.updateMainInput(petId, item.quantity);
                    }
                }
            });
        });
        
        // Minus buttons
        sidebarContent.querySelectorAll('.minus').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const petId = parseInt(e.target.closest('button').dataset.id);
                const item = state.cart.find(item => item.petId === petId);
                if (item && item.quantity > 1) {
                    item.quantity--;
                    this.addOrUpdate(petId, item.quantity);
                    this.updateMainInput(petId, item.quantity);
                }
            });
        });
        
        // Remove buttons
        sidebarContent.querySelectorAll('.cart-item-remove').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const petId = parseInt(e.target.closest('button').dataset.id);
                this.remove(petId);
                this.updateMainInput(petId, 1);
            });
        });
        
        // Quantity inputs
        sidebarContent.querySelectorAll('.qty-input-sm').forEach(input => {
            input.addEventListener('change', (e) => {
                const petId = parseInt(e.target.dataset.id);
                const pet = CONFIG.pets.find(p => p.id === petId);
                if (!pet) return;
                
                let quantity = parseInt(e.target.value);
                quantity = Math.max(1, Math.min(quantity, pet.maxQty));
                e.target.value = quantity;
                
                this.addOrUpdate(petId, quantity);
                this.updateMainInput(petId, quantity);
            });
        });
    },
    
    updateMainInput(petId, quantity) {
        const input = document.querySelector(`.pet-card[data-id="${petId}"] .quantity`);
        if (input) {
            input.value = quantity;
            CurrencyManager.updatePetPrice(petId, quantity);
        }
    }
};

// ===== CURRENCY MANAGEMENT =====
const CurrencyManager = {
    init() {
        const { currencySelect, mobileCurrencySelect, updateCurrencyBtn } = DOM.elements;
        
        if (currencySelect) {
            currencySelect.value = state.currentCurrency;
            currencySelect.addEventListener('change', (e) => {
                state.currentCurrency = e.target.value;
                this.updateAllPrices();
                Utils.showNotification(`Currency changed to ${state.currentCurrency}`);
            });
        }
        
        if (mobileCurrencySelect) {
            mobileCurrencySelect.value = state.currentCurrency;
            mobileCurrencySelect.addEventListener('change', (e) => {
                state.currentCurrency = e.target.value;
                if (currencySelect) currencySelect.value = state.currentCurrency;
                this.updateAllPrices();
            });
        }
        
        if (updateCurrencyBtn) {
            updateCurrencyBtn.addEventListener('click', () => this.updateAllPrices());
        }
        
        this.updateCurrencyTable();
        this.updateMobileCurrencyButtons();
    },
    
    updateAllPrices() {
        // Update pet card prices
        document.querySelectorAll('.pet-card').forEach(card => {
            const petId = parseInt(card.dataset.id);
            const quantity = parseInt(card.querySelector('.quantity').value);
            this.updatePetPrice(petId, quantity);
        });
        
        // Update mobile price badges
        this.updateMobilePriceBadges();
        
        // Update cart displays
        CartManager.updateUI();
    },
    
    updatePetPrice(petId, quantity) {
        const pet = CONFIG.pets.find(p => p.id === petId);
        if (!pet) return;
        
        const priceElement = document.querySelector(`.pet-card[data-id="${petId}"] .base-price`);
        if (priceElement) {
            const convertedPrice = Utils.convertCurrency(pet.price * quantity, state.currentCurrency);
            priceElement.textContent = Utils.formatPrice(convertedPrice, state.currentCurrency);
        }
    },
    
    updateMobilePriceBadges() {
        document.querySelectorAll('.mobile-price-badge').forEach(badge => {
            const petCard = badge.closest('.pet-card');
            const petId = parseInt(petCard.dataset.id);
            const pet = CONFIG.pets.find(p => p.id === petId);
            if (pet) {
                const convertedPrice = Utils.convertCurrency(pet.price, state.currentCurrency);
                badge.textContent = Utils.formatPrice(convertedPrice, state.currentCurrency);
            }
        });
    },
    
    updateCurrencyTable() {
        const { currencyTableBody } = DOM.elements;
        if (!currencyTableBody) return;
        
        let html = '';
        
        Object.entries(CONFIG.exchangeRates).forEach(([code, rate]) => {
            const symbol = CONFIG.currencySymbols[code] || '$';
            const name = Utils.getCurrencyName(code);
            
            let row = `<tr><td>${name}</td><td>${code}</td>`;
            
            CONFIG.pets.forEach(pet => {
                const price = pet.price * rate;
                row += `<td>${symbol}${price.toFixed(2)}</td>`;
            });
            
            row += '</tr>';
            html += row;
        });
        
        currencyTableBody.innerHTML = html;
    },
    
    updateMobileCurrencyButtons() {
        const { mobileCurrencyButtons } = DOM.elements;
        if (!mobileCurrencyButtons) return;
        
        const popularCurrencies = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY'];
        let html = '';
        
        popularCurrencies.forEach(code => {
            if (CONFIG.exchangeRates[code]) {
                const symbol = CONFIG.currencySymbols[code] || '$';
                const isActive = code === state.currentCurrency ? 'active' : '';
                html += `
                    <button class="currency-btn-small ${isActive}" data-currency="${code}">
                        ${symbol} ${code}
                    </button>
                `;
            }
        });
        
        mobileCurrencyButtons.innerHTML = html;
        
        // Add event listeners
        mobileCurrencyButtons.querySelectorAll('.currency-btn-small').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const currencyCode = e.target.dataset.currency;
                state.currentCurrency = currencyCode;
                
                const { currencySelect, mobileCurrencySelect } = DOM.elements;
                if (currencySelect) currencySelect.value = currencyCode;
                if (mobileCurrencySelect) mobileCurrencySelect.value = currencyCode;
                
                // Update active state
                mobileCurrencyButtons.querySelectorAll('.currency-btn-small').forEach(b => 
                    b.classList.remove('active'));
                e.target.classList.add('active');
                
                this.updateAllPrices();
            });
        });
    }
};

// ===== PET CARDS MANAGEMENT =====
const PetCardsManager = {
    init() {
        this.bindQuantityControls();
        this.initializeCart();
    },
    
    bindQuantityControls() {
        document.querySelectorAll('.pet-card').forEach(card => {
            const petId = parseInt(card.dataset.id);
            const pet = CONFIG.pets.find(p => p.id === petId);
            if (!pet) return;
            
            const quantityInput = card.querySelector('.quantity');
            const minusBtn = card.querySelector('.minus');
            const plusBtn = card.querySelector('.plus');
            
            // Set max
            quantityInput.max = pet.maxQty;
            
            // Initial price
            CurrencyManager.updatePetPrice(petId, parseInt(quantityInput.value));
            
            // Minus button
            minusBtn.addEventListener('click', () => this.adjustQuantity(petId, -1));
            
            // Plus button
            plusBtn.addEventListener('click', () => this.adjustQuantity(petId, 1));
            
            // Input change
            quantityInput.addEventListener('change', () => {
                let quantity = parseInt(quantityInput.value);
                quantity = Math.max(1, Math.min(quantity, pet.maxQty));
                quantityInput.value = quantity;
                this.updateQuantity(petId, quantity);
            });
            
            // Add initial to cart
            CartManager.addOrUpdate(petId, parseInt(quantityInput.value));
        });
    },
    
    adjustQuantity(petId, change) {
        const input = document.querySelector(`.pet-card[data-id="${petId}"] .quantity`);
        const pet = CONFIG.pets.find(p => p.id === petId);
        if (!input || !pet) return;
        
        let quantity = parseInt(input.value) + change;
        quantity = Math.max(1, Math.min(quantity, pet.maxQty));
        input.value = quantity;
        this.updateQuantity(petId, quantity);
    },
    
    updateQuantity(petId, quantity) {
        CurrencyManager.updatePetPrice(petId, quantity);
        CartManager.addOrUpdate(petId, quantity);
    },
    
    initializeCart() {
        // Initialize cart with default quantities
        document.querySelectorAll('.pet-card').forEach(card => {
            const petId = parseInt(card.dataset.id);
            const quantity = parseInt(card.querySelector('.quantity').value);
            CartManager.addOrUpdate(petId, quantity);
        });
    }
};

// ===== UI COMPONENTS =====
const UIComponents = {
    init() {
        this.initMobileMenu();
        this.initCartSidebar();
        this.initOrderModal();
        this.initSummaryToggle();
        this.initMobileFab();
        this.initSmoothScroll();
    },
    
    initMobileMenu() {
        const { mobileMenuToggle, mobileNav } = DOM.elements;
        if (!mobileMenuToggle || !mobileNav) return;
        
        mobileMenuToggle.addEventListener('click', () => {
            mobileNav.classList.toggle('active');
            mobileMenuToggle.innerHTML = mobileNav.classList.contains('active') 
                ? '<i class="fas fa-times"></i>' 
                : '<i class="fas fa-bars"></i>';
        });
        
        // Close on link click
        mobileNav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                mobileNav.classList.remove('active');
                mobileMenuToggle.innerHTML = '<i class="fas fa-bars"></i>';
            });
        });
    },
    
    initCartSidebar() {
        const { cartSidebar, closeSidebar, sidebarOrderBtn, headerCart } = DOM.elements;
        if (!cartSidebar) return;
        
        // Create overlay
        let overlay = document.querySelector('.sidebar-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.className = 'sidebar-overlay';
            document.body.appendChild(overlay);
            
            overlay.addEventListener('click', () => this.toggleCartSidebar());
        }
        
        // Toggle functions
        const toggleCart = () => this.toggleCartSidebar();
        
        if (closeSidebar) closeSidebar.addEventListener('click', toggleCart);
        if (sidebarOrderBtn) sidebarOrderBtn.addEventListener('click', () => {
            this.toggleCartSidebar();
            this.placeOrder();
        });
        if (headerCart) headerCart.addEventListener('click', toggleCart);
    },
    
    toggleCartSidebar() {
        const { cartSidebar } = DOM.elements;
        if (!cartSidebar) return;
        
        cartSidebar.classList.toggle('active');
        const overlay = document.querySelector('.sidebar-overlay');
        if (overlay) overlay.classList.toggle('active');
        
        if (cartSidebar.classList.contains('active')) {
            CartManager.updateCartSidebar();
        }
    },
    
    initOrderModal() {
        const { orderModal, closeModalBtn, printReceiptBtn, orderNowBtn } = DOM.elements;
        
        const closeModal = () => {
            if (orderModal) orderModal.style.display = 'none';
        };
        
        if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
        
        if (printReceiptBtn) {
            printReceiptBtn.addEventListener('click', () => {
                const { orderDetails } = DOM.elements;
                if (!orderDetails) return;
                
                const printWindow = window.open('', '_blank');
                printWindow.document.write(`
                    <html>
                        <head><title>Pet Paradise Receipt</title>
                            <style>
                                body { font-family: Arial, sans-serif; padding: 30px; }
                                h1 { color: #2E7D32; }
                                .receipt { border: 2px solid #2E7D32; padding: 25px; border-radius: 15px; }
                            </style>
                        </head>
                        <body>
                            <h1>Pet Paradise - Receipt</h1>
                            <div class="receipt">
                                ${orderDetails.innerHTML}
                                <p style="margin-top: 30px; color: #666; font-style: italic;">
                                    Thank you for your order!<br>
                                    Date: ${new Date().toLocaleDateString()}
                                </p>
                            </div>
                            <script>window.onload = () => window.print();</script>
                        </body>
                    </html>
                `);
                printWindow.document.close();
            });
        }
        
        if (orderModal) {
            orderModal.addEventListener('click', (e) => {
                if (e.target === orderModal) closeModal();
            });
            
            // Close with Escape key
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && orderModal.style.display === 'flex') {
                    closeModal();
                }
            });
        }
        
        if (orderNowBtn) {
            orderNowBtn.addEventListener('click', () => this.placeOrder());
        }
    },
    
    initSummaryToggle() {
        const { summaryToggle, summaryContent } = DOM.elements;
        if (!summaryToggle || !summaryContent) return;
        
        summaryToggle.addEventListener('click', () => {
            summaryContent.classList.toggle('active');
            summaryToggle.innerHTML = summaryContent.classList.contains('active')
                ? '<i class="fas fa-chevron-up"></i>'
                : '<i class="fas fa-chevron-down"></i>';
        });
    },
    
    initMobileFab() {
        const { fabOrderBtn } = DOM.elements;
        if (!fabOrderBtn) return;
        
        fabOrderBtn.addEventListener('click', () => {
            const orderSection = document.getElementById('order');
            if (orderSection) {
                orderSection.scrollIntoView({ behavior: 'smooth' });
                const { summaryContent, summaryToggle } = DOM.elements;
                if (summaryContent && summaryToggle && window.innerWidth <= 768) {
                    summaryContent.classList.add('active');
                    summaryToggle.innerHTML = '<i class="fas fa-chevron-up"></i>';
                }
            }
        });
    },
    
    initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            });
        });
    },
    
    placeOrder() {
        if (state.cart.length === 0) {
            Utils.showNotification('Please add pets to your cart first!', 'error');
            return;
        }
        
        const { orderModal, orderDetails } = DOM.elements;
        if (!orderModal || !orderDetails) return;
        
        let orderHTML = '<h3>Order Summary</h3><ul style="text-align: left; padding-left: 20px;">';
        let subtotal = CartManager.getSubtotal();
        const shipping = 50;
        const tax = subtotal * 0.1;
        const total = subtotal + shipping + tax;
        
        state.cart.forEach(item => {
            const pet = CONFIG.pets.find(p => p.id === item.petId);
            if (pet) {
                const itemTotal = Utils.convertCurrency(pet.price * item.quantity, state.currentCurrency);
                orderHTML += `<li><strong>${pet.name}</strong> × ${item.quantity}: ${Utils.formatPrice(itemTotal, state.currentCurrency)}</li>`;
            }
        });
        
        orderHTML += `</ul>
            <div style="margin-top: 20px; padding-top: 20px; border-top: 2px solid #eee;">
                <p><strong>Subtotal:</strong> ${Utils.formatPrice(Utils.convertCurrency(subtotal, state.currentCurrency), state.currentCurrency)}</p>
                <p><strong>Shipping:</strong> ${Utils.formatPrice(Utils.convertCurrency(shipping, state.currentCurrency), state.currentCurrency)}</p>
                <p><strong>Tax:</strong> ${Utils.formatPrice(Utils.convertCurrency(tax, state.currentCurrency), state.currentCurrency)}</p>
                <p style="font-size: 1.2em; font-weight: bold; color: #2E7D32; margin-top: 10px;">
                    Total: ${Utils.formatPrice(Utils.convertCurrency(total, state.currentCurrency), state.currentCurrency)}
                </p>
            </div>
            <p style="margin-top: 20px; color: #666;">Thank you for your order! You will receive a confirmation email shortly.</p>`;
        
        orderDetails.innerHTML = orderHTML;
        orderModal.style.display = 'flex';
        Utils.showNotification('Order placed successfully! 🎉');
        
        // Clear cart after order
        setTimeout(() => {
            CartManager.clear();
        }, 1000);
    }
};

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
    // Initialize DOM
    DOM.init();
    
    // Initialize all components
    UIComponents.init();
    CurrencyManager.init();
    PetCardsManager.init();
    
    // Clear cart button
    if (DOM.elements.clearCartBtn) {
        DOM.elements.clearCartBtn.addEventListener('click', () => CartManager.clear());
    }
    
    // Window resize handler
    window.addEventListener('resize', () => {
        const { mobileNav, mobileMenuToggle } = DOM.elements;
        if (window.innerWidth > 768 && mobileNav && mobileMenuToggle) {
            mobileNav.classList.remove('active');
            mobileMenuToggle.innerHTML = '<i class="fas fa-bars"></i>';
        }
    });
    
    // Add notification styles
    const style = document.createElement('style');
    style.textContent = `
        .notification {
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 25px;
            background: #4CAF50;
            color: white;
            border-radius: 10px;
            box-shadow: 0 5px 20px rgba(0,0,0,0.2);
            z-index: 10000;
            display: flex;
            align-items: center;
            gap: 12px;
            animation: slideIn 0.3s ease, fadeOut 0.3s ease 2.7s forwards;
        }
        .notification.error { background: #f44336; }
        .notification i { font-size: 1.2rem; }
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes fadeOut {
            to { opacity: 0; transform: translateX(100%); }
        }
        @keyframes pulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.2); }
        }
    `;
    document.head.appendChild(style);
    
    console.log('Pet Paradise initialized successfully!');
});