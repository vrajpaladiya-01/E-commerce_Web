document.addEventListener('DOMContentLoaded', () => {

    // ==========================================
    // 1. GLOBAL UI & BADGE SYNC
    // ==========================================
    const cartBadge = document.getElementById("cartCountBadge");
    const wishlistBadge = document.getElementById("wishlistCountBadge");
    
    // Toasts
    const cartToastEl = document.getElementById('cartToast');
    const wishlistToastEl = document.getElementById('wishlistToast');
    const wishlistToastMsg = document.getElementById('wishlistToastMsg');
    
    let cartToast = cartToastEl ? new bootstrap.Toast(cartToastEl, { delay: 2000 }) : null;
    let wishlistToast = wishlistToastEl ? new bootstrap.Toast(wishlistToastEl, { delay: 2000 }) : null;

    // Helper: Update All Badges
    const updateBadges = () => {
        // Cart
        let cart = JSON.parse(localStorage.getItem('hiva_cart')) || [];
        if (cartBadge) {
            let totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
            cartBadge.innerText = totalQty;
        }

        // Wishlist
        let watchlist = JSON.parse(localStorage.getItem('hiva_watchlist')) || [];
        if (wishlistBadge) {
            wishlistBadge.innerText = watchlist.length;
            watchlist.length > 0 ? wishlistBadge.classList.remove('d-none') : wishlistBadge.classList.add('d-none');
        }

        // Sync Heart Icons on current page
        const productCards = document.querySelectorAll('.product-card');
        productCards.forEach(card => {
            const id = card.dataset.id;
            const btnIcon = card.querySelector('.btn-wishlist i');
            if(btnIcon) {
                if (watchlist.some(item => item.id === id)) {
                    btnIcon.classList.replace('bi-heart', 'bi-heart-fill');
                    btnIcon.classList.replace('text-dark', 'text-danger');
                } else {
                    btnIcon.classList.replace('bi-heart-fill', 'bi-heart');
                    btnIcon.classList.replace('text-danger', 'text-dark');
                }
            }
        });
    };

    updateBadges(); // Init on load

    // ==========================================
    // 2. ADD TO CART LOGIC
    // ==========================================
    const addToCartButtons = document.querySelectorAll(".btn-add-cart");
    
    addToCartButtons.forEach(button => {
        button.addEventListener("click", function(event) {
            event.preventDefault(); 
            event.stopPropagation();

            const card = this.closest('.product-card');
            const id = card.dataset.id;
            const name = card.dataset.name;
            const price = parseFloat(card.dataset.price);
            const imgEl = card.querySelector('.product-img');
            const image = imgEl ? imgEl.getAttribute('src') : '';

            let cart = JSON.parse(localStorage.getItem('hiva_cart')) || [];
            const existingItem = cart.find(item => item.id === id);

            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({ id, name, price, image, quantity: 1 });
            }
            localStorage.setItem('hiva_cart', JSON.stringify(cart));

            updateBadges();
            if(cartBadge) {
                cartBadge.classList.add('badge-bounce');
                setTimeout(() => cartBadge.classList.remove('badge-bounce'), 300);
            }

            // Button Success Animation
            const originalHTML = this.innerHTML;
            this.innerHTML = '<i class="bi bi-check2"></i> Added';
            this.classList.replace('btn-outline-teal', 'btn-success');
            this.classList.add('text-white', 'border-success');

            setTimeout(() => {
                this.innerHTML = originalHTML;
                this.classList.replace('btn-success', 'btn-outline-teal');
                this.classList.remove('text-white', 'border-success');
            }, 2000);

            if(cartToast) cartToast.show();
        });
    });

    // ==========================================
    // 3. WATCHLIST TOGGLE LOGIC
    // ==========================================
    const wishlistBtns = document.querySelectorAll('.btn-wishlist');
    
    wishlistBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation(); 

            const card = this.closest('.product-card');
            const id = card.dataset.id;
            const name = card.dataset.name;
            const price = card.dataset.price;
            const imgEl = card.querySelector('.product-img');
            const image = imgEl ? imgEl.getAttribute('src') : '';

            let watchlist = JSON.parse(localStorage.getItem('hiva_watchlist')) || [];
            const existingIndex = watchlist.findIndex(item => item.id === id);
            const icon = this.querySelector('i');

            icon.classList.add('heart-pop');
            setTimeout(() => icon.classList.remove('heart-pop'), 300);

            if (existingIndex > -1) {
                // Remove
                watchlist.splice(existingIndex, 1);
                localStorage.setItem('hiva_watchlist', JSON.stringify(watchlist));
                if(wishlistToastMsg) wishlistToastMsg.innerHTML = '<i class="bi bi-trash3-fill text-danger me-2"></i> Removed from Watchlist';
            } else {
                // Add
                watchlist.push({ id, name, price, image });
                localStorage.setItem('hiva_watchlist', JSON.stringify(watchlist));
                if(wishlistToastMsg) wishlistToastMsg.innerHTML = '<i class="bi bi-heart-fill text-danger me-2"></i> Added to Watchlist';
                
                if(wishlistBadge) {
                    wishlistBadge.classList.add('badge-bounce');
                    setTimeout(() => wishlistBadge.classList.remove('badge-bounce'), 300);
                }
            }

            updateBadges();
            if(wishlistToast) wishlistToast.show();
        });
    });

    // ==========================================
    // 4. PROFILE REDIRECT (CONDITIONAL)
    // ==========================================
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

    // ==========================================
    // 5. BACK TO TOP BUTTON
    // ==========================================
    const backToTopBtn = document.getElementById('backToTopBtn');
    if (backToTopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 300) {
                backToTopBtn.classList.remove('d-none');
            } else {
                backToTopBtn.classList.add('d-none');
            }
        });

        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // ==========================================
    // 6. FILTER LOGIC & UI
    // ==========================================
    const filterCheckboxes = document.querySelectorAll('.filter-checkbox');
    const filterCountBadges = document.querySelectorAll('.active-filter-count');
    const clearFiltersBtn = document.getElementById('clearFiltersBtn');
    const colorSwatches = document.querySelectorAll('.filter-color');
    const priceSlider = document.getElementById('priceSlider');
    const priceDisplay = document.getElementById('priceDisplay');
    const maxPriceInput = document.getElementById('maxPrice');

    // Update Filter Counter
    const updateFilterCount = () => {
        let count = document.querySelectorAll('.filter-checkbox:checked').length;
        let colorCount = document.querySelectorAll('.color-swatch.active').length;
        let totalCount = count + colorCount;

        filterCountBadges.forEach(badge => {
            badge.innerText = totalCount;
            totalCount > 0 ? badge.classList.remove('d-none') : badge.classList.add('d-none');
            // Animation
            badge.classList.add('badge-bounce');
            setTimeout(() => badge.classList.remove('badge-bounce'), 300);
        });
    };

    // Checkbox Change Event
    filterCheckboxes.forEach(cb => {
        cb.addEventListener('change', updateFilterCount);
    });

    // Color Swatch Selection logic
    colorSwatches.forEach(swatch => {
        swatch.addEventListener('click', function() {
            this.classList.toggle('active');
            updateFilterCount();
        });
    });

    // Price Slider Sync
    if(priceSlider && priceDisplay) {
        priceSlider.addEventListener('input', function() {
            priceDisplay.innerText = 'Up to $' + this.value;
            if(maxPriceInput) maxPriceInput.value = this.value;
        });
        
        if(maxPriceInput) {
            maxPriceInput.addEventListener('input', function() {
                priceSlider.value = this.value;
                priceDisplay.innerText = 'Up to $' + this.value;
            });
        }
    }

    // Clear All Filters
    if(clearFiltersBtn) {
        clearFiltersBtn.addEventListener('click', () => {
            filterCheckboxes.forEach(cb => {
                if(cb.id !== 'flexSwitchInStock') { 
                    cb.checked = false;
                }
            });
            colorSwatches.forEach(swatch => swatch.classList.remove('active'));
            if(priceSlider) {
                priceSlider.value = 500;
                priceDisplay.innerText = 'Up to $500';
                if(maxPriceInput) maxPriceInput.value = 500;
            }
            updateFilterCount();
        });
    }

    updateFilterCount(); // Init on load

});