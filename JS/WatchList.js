document.addEventListener('DOMContentLoaded', () => {

    // ==========================================
    // 1. SECURITY AUTHENTICATION CHECK
    // ==========================================
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    
    // Jo user login nathi, to direct Login page par mokolvo
    if (isLoggedIn !== 'true') {
        window.location.href = 'BuyerLogin.html';
        return; // Execution ahi j aatkavi devanu
    }

    // ==========================================
    // 2. WATCHLIST LOGIC
    // ==========================================
    const watchlistContainer = document.getElementById('watchlistContainer');
    const watchlistItemsCount = document.getElementById('watchlistItemsCount');
    const headerWishlistBadge = document.getElementById('wishlistCountBadge'); 
    const headerCartBadge = document.getElementById('cartCountBadge'); 
    
    const cartToastEl = document.getElementById('cartToast');
    const toastEl = document.getElementById('watchlistActionToast');
    const toastMsg = document.getElementById('watchlistToastMsg');
    
    const cartToast = cartToastEl ? new bootstrap.Toast(cartToastEl, { delay: 2000 }) : null;
    const actionToast = toastEl ? new bootstrap.Toast(toastEl, { delay: 2000 }) : null;

    // Helper: Update Header Badges
    const updateBadges = () => {
        let cart = JSON.parse(localStorage.getItem('hiva_cart')) || [];
        if (headerCartBadge) {
            let totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
            headerCartBadge.innerText = totalQty;
        }

        let watchlist = JSON.parse(localStorage.getItem('hiva_watchlist')) || [];
        if (watchlistItemsCount) watchlistItemsCount.innerText = watchlist.length;
        if (headerWishlistBadge) {
            headerWishlistBadge.innerText = watchlist.length;
            watchlist.length > 0 ? headerWishlistBadge.classList.remove('d-none') : headerWishlistBadge.classList.add('d-none');
        }
    };

    const showToast = (message, isError = false) => {
        if(!toastEl || !actionToast) return;
        toastMsg.innerHTML = `<i class="bi ${isError ? 'bi-heart-break-fill text-danger' : 'bi-check-circle-fill text-success'} me-2"></i> ${message}`;
        actionToast.show();
    };

    // Render Products
    const renderWatchlist = () => {
        if (!watchlistContainer) return;
        let watchlist = JSON.parse(localStorage.getItem('hiva_watchlist')) || [];
        
        updateBadges();

        if (watchlist.length === 0) {
            watchlistContainer.innerHTML = `
                <div class="col-12 mt-4">
                    <div class="empty-watchlist-box text-center shadow-sm bg-white p-5 rounded-4">
                        <div class="empty-icon-wrapper mb-3 text-muted opacity-50" style="font-size: 4rem;">
                            <i class="bi bi-heartbreak"></i>
                        </div>
                        <h3 class="fw-bold text-dark mb-2">Your watchlist is empty</h3>
                        <p class="text-muted mb-4 fs-6">Looks like you haven't saved any products for later yet.</p>
                        <a href="Home.html" class="btn btn-teal px-5 py-3 rounded-pill fw-bold shadow-sm">
                            Continue Shopping <i class="bi bi-arrow-right ms-2"></i>
                        </a>
                    </div>
                </div>
            `;
            return;
        }

        watchlistContainer.innerHTML = watchlist.map((product) => `
            <div class="col">
                <div class="card product-card h-100 border-0 shadow-sm rounded-4 overflow-hidden position-relative bg-white" data-id="${product.id}" data-name="${product.name}" data-price="${product.price}">
                    
                    <button class="btn btn-light rounded-circle shadow-sm position-absolute top-0 end-0 m-2 btn-remove-watchlist d-flex align-items-center justify-content-center" style="width: 32px; height: 32px; z-index: 10;" title="Remove from Watchlist">
                        <i class="bi bi-heart-fill text-danger small"></i>
                    </button>
                    
                    <img src="${product.image}" class="card-img-top product-img" alt="${product.name}">
                    
                    <div class="card-body p-3 d-flex flex-column">
                        <div class="d-flex justify-content-between align-items-start mb-1">
                            <small class="text-muted" style="font-size: 0.7rem;">SKU: ${product.id}</small>
                            <div class="rating text-warning" style="font-size: 0.75rem;"><i class="bi bi-star-fill"></i> 4.5</div>
                        </div>
                        <h6 class="card-title fw-bold text-dark mb-2 text-truncate-2">${product.name}</h6>
                        <h5 class="fw-bold text-dark-teal mb-3">$${parseFloat(product.price).toFixed(2)}</h5>
                        
                        <div class="mt-auto d-grid gap-2">
                            <button class="btn btn-outline-teal btn-sm fw-semibold rounded-pill btn-add-cart"><i class="bi bi-cart-plus me-1"></i> Add to Cart</button>
                            <button class="btn btn-gold btn-sm fw-semibold rounded-pill"><i class="bi bi-lightning-charge-fill me-1"></i> Buy Now</button>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    };

    renderWatchlist();

    // Event Delegation for Card Actions
    if (watchlistContainer) {
        watchlistContainer.addEventListener('click', (e) => {
            const card = e.target.closest('.product-card');
            if (!card) return;

            const id = card.dataset.id;
            const name = card.dataset.name;
            const price = parseFloat(card.dataset.price);
            const imgEl = card.querySelector('.product-img');
            const image = imgEl ? imgEl.getAttribute('src') : '';

            // 1. Remove Logic
            if (e.target.closest('.btn-remove-watchlist')) {
                e.preventDefault();
                let watchlist = JSON.parse(localStorage.getItem('hiva_watchlist')) || [];
                watchlist = watchlist.filter(item => item.id !== id);
                localStorage.setItem('hiva_watchlist', JSON.stringify(watchlist));
                
                // Animation before removal
                const colWrapper = card.closest('.col');
                colWrapper.classList.add('fade-out-scale');
                
                showToast('Removed from Watchlist.', true);
                
                setTimeout(() => {
                    renderWatchlist();
                }, 400);
            }

            // 2. Add to Cart Logic
            if (e.target.closest('.btn-add-cart')) {
                e.preventDefault();
                const btn = e.target.closest('.btn-add-cart');
                
                let cart = JSON.parse(localStorage.getItem('hiva_cart')) || [];
                const existingItem = cart.find(item => item.id === id);
                
                if (existingItem) {
                    existingItem.quantity += 1;
                } else {
                    cart.push({ id, name, price, image, quantity: 1 });
                }
                localStorage.setItem('hiva_cart', JSON.stringify(cart));
                
                updateBadges();
                if(headerCartBadge) {
                    headerCartBadge.classList.add('badge-bounce');
                    setTimeout(() => headerCartBadge.classList.remove('badge-bounce'), 300);
                }

                // Success Animation on Button
                const originalHTML = btn.innerHTML;
                btn.innerHTML = '<i class="bi bi-check2"></i> Added';
                btn.classList.replace('btn-outline-teal', 'btn-success');
                btn.classList.add('text-white', 'border-success');

                setTimeout(() => {
                    btn.innerHTML = originalHTML;
                    btn.classList.replace('btn-success', 'btn-outline-teal');
                    btn.classList.remove('text-white', 'border-success');
                }, 2000);

                if(cartToast) cartToast.show();
            }
        });
    }

    // ==========================================
    // 3. PROFILE REDIRECT ON ICON CLICK
    // ==========================================
    const profileIconBtn = document.getElementById('profileIconBtn');
    if (profileIconBtn) {
        profileIconBtn.addEventListener('click', function(e) {
            e.preventDefault();
            // Since they are on this protected page, they are already logged in
            // Direct jump to UserProfile.html
            window.location.href = 'UserProfile.html'; 
        });
    }

});