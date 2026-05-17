document.addEventListener('DOMContentLoaded', () => {

    const TAX_RATE = 0.08; 
    const DELIVERY_FEE = 15.00;
    const DISCOUNT_PERCENT = 0.10; 
    const VALID_PROMO_CODE = "SAVE10";

    const cartContainer = document.getElementById('cartItemsContainer');
    const paymentSection = document.getElementById('paymentSection');
    const placeOrderBtn = document.getElementById('placeOrderBtn');
    const checkoutWarning = document.getElementById('checkoutWarning');
    const selectAllContainer = document.getElementById('selectAllContainer');
    const selectAllCheckbox = document.getElementById('selectAllItems');
    
    // Header & Badge Elements
    const headerCartBadge = document.getElementById('cartCountBadge'); 
    const headerWishlistBadge = document.getElementById('wishlistCountBadge'); 
    const cartItemCount = document.getElementById('cartItemCount');
    const selectedItemsText = document.getElementById('selectedItemsText');
    
    // Summary Elements
    const summarySubtotal = document.getElementById('summarySubtotal');
    const summaryDelivery = document.getElementById('summaryDelivery');
    const summaryDiscount = document.getElementById('summaryDiscount');
    const summaryTax = document.getElementById('summaryTax');
    const summaryTotal = document.getElementById('summaryTotal');
    const discountRow = document.getElementById('discountRow');

    // Coupon Elements
    const btnApplyCoupon = document.getElementById('btnApplyCoupon');
    const couponInput = document.getElementById('couponInput');
    const couponMessage = document.getElementById('couponMessage');

    let isCouponApplied = false;

    // Helper: Format Currency
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
    };

    // Helper: Update Header Badges
    const updateBadges = () => {
        let cart = JSON.parse(localStorage.getItem('hiva_cart')) || [];
        
        let totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
        
        if (headerCartBadge) {
            headerCartBadge.innerText = totalQty;
            if (totalQty > 0) {
                headerCartBadge.classList.remove('d-none');
            } else {
                headerCartBadge.classList.add('d-none');
            }
        }
        
        if (cartItemCount) {
            cartItemCount.innerText = totalQty;
        }

        let watchlist = JSON.parse(localStorage.getItem('hiva_watchlist')) || [];
        if (headerWishlistBadge) {
            headerWishlistBadge.innerText = watchlist.length;
            if (watchlist.length > 0) {
                headerWishlistBadge.classList.remove('d-none');
            } else {
                headerWishlistBadge.classList.add('d-none');
            }
        }
    };

    // Calculate Totals based on Selected Checkboxes
    const updateTotals = () => {
        const itemCards = document.querySelectorAll('.cart-item-card');
        let subtotal = 0;
        let selectedCount = 0;
        let allChecked = true;

        itemCards.forEach(card => {
            const checkbox = card.querySelector('.item-checkbox');
            const price = parseFloat(card.dataset.price);
            const qty = parseInt(card.querySelector('.item-qty').value);

            if (checkbox && checkbox.checked) {
                subtotal += (price * qty);
                selectedCount += qty;
                card.classList.add('selected-card');
            } else {
                allChecked = false;
                card.classList.remove('selected-card');
            }
        });

        if (selectAllCheckbox && itemCards.length > 0) {
            selectAllCheckbox.checked = allChecked;
        }

        if (selectedCount > 0) {
            placeOrderBtn.disabled = false;
            if (checkoutWarning) checkoutWarning.classList.add('d-none');
            if (paymentSection) {
                paymentSection.style.opacity = "1";
                paymentSection.style.pointerEvents = "auto";
            }
        } else {
            placeOrderBtn.disabled = true;
            if (checkoutWarning) checkoutWarning.classList.remove('d-none');
            if (paymentSection) {
                paymentSection.style.opacity = "0.5";
                paymentSection.style.pointerEvents = "none";
            }
        }

        if (selectedItemsText) selectedItemsText.innerText = `${selectedCount} item(s) selected`;

        let discount = 0;
        if (isCouponApplied && subtotal > 0) {
            discount = subtotal * DISCOUNT_PERCENT;
            if (discountRow) discountRow.classList.remove('d-none');
            if (summaryDiscount) summaryDiscount.innerText = `-${formatCurrency(discount)}`;
        } else {
            if (discountRow) discountRow.classList.add('d-none');
        }

        const taxableAmount = subtotal - discount;
        const tax = taxableAmount > 0 ? taxableAmount * TAX_RATE : 0;
        const delivery = (subtotal > 0 && selectedCount > 0) ? DELIVERY_FEE : 0;
        const grandTotal = taxableAmount + tax + delivery;

        if(summarySubtotal) summarySubtotal.innerText = formatCurrency(subtotal);
        if(summaryDelivery) summaryDelivery.innerText = formatCurrency(delivery);
        if(summaryTax) summaryTax.innerText = formatCurrency(tax);
        if(summaryTotal) summaryTotal.innerText = formatCurrency(grandTotal);
    };

    // Render Cart HTML (Updated with Amazon Mobile Layout)
    const renderCart = () => {
        if (!cartContainer) return;
        
        let cart = JSON.parse(localStorage.getItem('hiva_cart')) || [];
        cartContainer.innerHTML = ''; 
        
        updateBadges();

        if (cart.length === 0) {
            cartContainer.innerHTML = `
                <div class="text-center py-5 bg-white rounded-4 shadow-sm border-0 mb-4 mx-3 mx-md-0 mt-3 mt-md-0">
                    <i class="bi bi-cart-x text-muted" style="font-size: 4rem; opacity: 0.5;"></i>
                    <h3 class="fw-bold text-dark mt-3">Your cart is empty</h3>
                    <p class="text-muted mb-4 fs-6">Looks like you haven't added anything to your cart yet.</p>
                    <a href="Home.html" class="btn btn-teal px-5 py-3 rounded-pill fw-bold shadow-sm">
                        Continue Shopping <i class="bi bi-arrow-right ms-2"></i>
                    </a>
                </div>
            `;
            
            if (selectAllContainer) selectAllContainer.classList.add('d-none');
            updateTotals();
            return;
        }

        if (selectAllContainer) selectAllContainer.classList.remove('d-none');
        if (selectAllContainer) selectAllContainer.classList.add('d-flex');

        cart.forEach((item, index) => {
            const itemSubtotal = item.price * item.quantity;
            
            // New Amazon-Style Layout integration
            const html = `
                <div class="card cart-item-card bg-white border-0 shadow-sm rounded-4 mb-3 p-3 p-md-4 selected-card" data-index="${index}" data-price="${item.price}">
                    <div class="d-flex gap-2 gap-md-3 align-items-start">
                        
                        <div class="form-check m-0 pt-1">
                            <input class="form-check-input custom-checkbox item-checkbox" type="checkbox" checked>
                        </div>
                        
                        <div class="cart-item-img-wrap flex-shrink-0 text-center">
                            <img src="${item.image}" alt="${item.name}" class="img-fluid rounded-3 object-fit-cover item-img" style="aspect-ratio: 1/1;">
                        </div>
                        
                        <div class="d-flex flex-column flex-grow-1 min-w-0">
                            
                            <div class="d-flex justify-content-between align-items-start">
                                <div class="pe-2 w-100">
                                    <h5 class="fw-medium text-dark mb-1 cart-item-title lh-sm">${item.name}</h5>
                                    <p class="fw-bold fs-4 mb-1 text-dark">${formatCurrency(item.price)}</p>
                                    <p class="text-success small fw-medium mb-0 d-block" style="font-size: 0.75rem;">In Stock</p>
                                    <p class="text-muted small mb-0 d-none d-md-block mt-1">SKU: ${item.id} &nbsp;•&nbsp; ${formatCurrency(item.price)} each</p>
                                </div>
                                
                                <div class="text-end d-none d-md-block" style="min-width: 100px;">
                                    <h6 class="fw-bold mb-0 item-subtotal text-dark fs-5">${formatCurrency(itemSubtotal)}</h6>
                                </div>
                            </div>
                            
                            <div class="d-flex align-items-center flex-wrap gap-1 mt-3">
                                <div class="qty-selector d-flex align-items-center bg-white rounded-pill border py-1 px-1 me-2 shadow-sm">
                                    <button type="button" class="btn btn-sm btn-minus rounded-circle text-dark p-1 lh-1"><i class="bi bi-dash fs-6"></i></button>
                                    <input type="text" class="form-control form-control-sm text-center border-0 bg-transparent fw-bold item-qty p-0 text-dark" value="${item.quantity}" readonly style="width: 30px; font-size: 0.95rem;">
                                    <button type="button" class="btn btn-sm btn-plus rounded-circle text-dark p-1 lh-1"><i class="bi bi-plus fs-6"></i></button>
                                </div>
                                
                                <div class="action-divider"></div>
                                
                                <button type="button" class="btn btn-link text-decoration-none p-1 btn-remove fw-medium amazon-action-btn">Delete</button>
                                
                                <div class="action-divider"></div>
                                
                                <button type="button" class="btn btn-link text-decoration-none p-1 fw-medium amazon-action-btn">Save for later</button>
                            </div>

                        </div>
                    </div>
                </div>
            `;
            cartContainer.insertAdjacentHTML('beforeend', html);
        });

        updateTotals();
    };

    renderCart();

    // Event Delegation for Plus, Minus, Remove
    if (cartContainer) {
        cartContainer.addEventListener('click', (e) => {
            const card = e.target.closest('.cart-item-card');
            if (!card) return;
            
            const index = card.dataset.index;
            let cart = JSON.parse(localStorage.getItem('hiva_cart')) || [];

            if (e.target.closest('.btn-plus')) {
                cart[index].quantity += 1;
                localStorage.setItem('hiva_cart', JSON.stringify(cart));
                renderCart();
            } else if (e.target.closest('.btn-minus')) {
                if (cart[index].quantity > 1) {
                    cart[index].quantity -= 1;
                    localStorage.setItem('hiva_cart', JSON.stringify(cart));
                    renderCart();
                }
            } else if (e.target.closest('.btn-remove')) {
                card.style.opacity = '0';
                card.style.transform = 'scale(0.95)';
                setTimeout(() => {
                    cart.splice(index, 1);
                    localStorage.setItem('hiva_cart', JSON.stringify(cart));
                    renderCart();
                }, 300);
            }
        });

        cartContainer.addEventListener('change', (e) => {
            if (e.target.classList.contains('item-checkbox')) {
                updateTotals();
            }
        });
    }

    // Select All Checkbox
    if (selectAllCheckbox) {
        selectAllCheckbox.addEventListener('change', (e) => {
            const checkboxes = document.querySelectorAll('.item-checkbox');
            checkboxes.forEach(box => box.checked = e.target.checked);
            updateTotals();
        });
    }

    // Promo Code logic
    if (btnApplyCoupon && couponInput && couponMessage) {
        btnApplyCoupon.addEventListener('click', () => {
            const code = couponInput.value.trim().toUpperCase();
            couponMessage.classList.remove('d-none', 'text-teal', 'text-danger');

            if (code === VALID_PROMO_CODE) {
                isCouponApplied = true;
                couponMessage.innerText = "Promo code applied! 10% off selected items.";
                couponMessage.classList.add('text-teal');
            } else {
                isCouponApplied = false;
                couponMessage.innerText = code === "" ? "Please enter a code." : "Invalid or expired code.";
                couponMessage.classList.add('text-danger');
            }
            updateTotals();
        });
    }

    // Profile Redirect
    const profileIconBtn = document.getElementById('profileIconBtn');
    if (profileIconBtn) {
        profileIconBtn.addEventListener('click', function(e) {
            e.preventDefault();
            const isLoggedIn = localStorage.getItem('isLoggedIn');
            if (isLoggedIn === 'true') {
                window.location.href = 'UserProfile.html'; 
            } else {
                window.location.href = 'BuyerLogin.html'; 
            }
        });
    }

    // Form Submission
    const checkoutForm = document.getElementById('checkoutForm');
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const selectedItems = document.querySelectorAll('.item-checkbox:checked');
            if (selectedItems.length === 0) return;

            if (!checkoutForm.checkValidity()) {
                e.stopPropagation();
                checkoutForm.classList.add('was-validated');
                return;
            }

            placeOrderBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span> Processing securely...';
            placeOrderBtn.disabled = true;

            setTimeout(() => {
                let cart = JSON.parse(localStorage.getItem('hiva_cart')) || [];
                const cards = document.querySelectorAll('.cart-item-card');
                
                let remainingCart = [];
                cards.forEach((card, domIndex) => {
                    const checkbox = card.querySelector('.item-checkbox');
                    if (!checkbox.checked) {
                        remainingCart.push(cart[domIndex]); 
                    }
                });

                alert("Your Hiva Creation order has been securely placed.");
                localStorage.setItem('hiva_cart', JSON.stringify(remainingCart)); 
                window.location.href = "Home.html";
            }, 2000);
        });
    }
});