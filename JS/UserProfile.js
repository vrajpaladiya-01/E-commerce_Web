document.addEventListener('DOMContentLoaded', () => {

    // ==========================================
    // 1. SECURITY AUTHENTICATION CHECK
    // ==========================================
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    
    if (isLoggedIn !== 'true') {
        window.location.href = 'BuyerLogin.html';
        return; 
    }

    // ==========================================
    // 2. LOAD GLOBAL BADGES COUNTERS STATUS
    // ==========================================
    const updateBadges = () => {
        let cart = JSON.parse(localStorage.getItem('hiva_cart')) || [];
        const headerCartBadge = document.getElementById('cartCountBadge');
        if (headerCartBadge) {
            const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
            headerCartBadge.innerText = totalQty;
            if (totalQty > 0) headerCartBadge.classList.remove('d-none');
        }

        let watchlist = JSON.parse(localStorage.getItem('hiva_watchlist')) || [];
        const headerWishlistBadge = document.getElementById('wishlistCountBadge');
        if (headerWishlistBadge) {
            headerWishlistBadge.innerText = watchlist.length;
            watchlist.length > 0 ? headerWishlistBadge.classList.remove('d-none') : headerWishlistBadge.classList.add('d-none');
        }

        const mainWishlistCount = document.getElementById('mainWishlistCount');
        if(mainWishlistCount) mainWishlistCount.innerText = watchlist.length;
    };

    updateBadges();

    // ==========================================
    // 3. SECURE LOCAL STORAGE ACCOUNT LOGOUT
    // ==========================================
    const handleLogout = (e) => {
        e.preventDefault();
        if(confirm("Are you sure you want to log out from Hiva Creation?")) {
            localStorage.removeItem('isLoggedIn');
            window.location.href = 'BuyerLogin.html';
        }
    };

    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);

    const logoutBtnMobile = document.getElementById('logoutBtnMobile');
    if (logoutBtnMobile) logoutBtnMobile.addEventListener('click', handleLogout);

    // ==========================================
    // 4. REAL-TIME SEARCH PROFILE DASHBOARD ENGINE
    // ==========================================
    const searchInputs = document.querySelectorAll('.profile-search-input');
    const suggestionsBox = document.querySelector('.search-suggestions-box');
    const suggestionsList = document.querySelector('.suggestions-list');
    const sections = document.querySelectorAll('.search-filterable-section');

    const sectionsMeta = [
        { id: 'welcomeBanner', title: 'Profile Information & Profile Details', icon: 'bi-person' },
        { id: 'recentOrdersSection', title: 'My Orders & Real-time Package Tracking', icon: 'bi-box-seam' },
        { id: 'savedAddressesSection', title: 'Saved Addresses (Home / Office Location)', icon: 'bi-pin-map' },
        { id: 'wishlistSection', title: 'My Saved Wishlist Items Showcase', icon: 'bi-heart' },
        { id: 'recentlyViewedSection', title: 'Recently Viewed Clean Cookware History', icon: 'bi-clock-history' },
        { id: 'paymentMethodsSection', title: 'Saved Payment Methods, Cards, & UPI IDs', icon: 'bi-credit-card' },
        { id: 'walletTransactionsSection', title: 'Wallet Balances & Statement History', icon: 'bi-wallet2' }
    ];

    const performHighlightScroll = (targetId) => {
        const targetElement = document.getElementById(targetId);
        if (targetElement) {
            targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
            
            sections.forEach(s => s.classList.remove('search-highlight'));
            targetElement.classList.add('search-highlight');
            setTimeout(() => {
                targetElement.classList.remove('search-highlight');
            }, 4000);
        }
    };

    searchInputs.forEach(input => {
        input.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase().trim();
            
            if (query.length === 0) {
                if(suggestionsBox) suggestionsBox.classList.add('d-none');
                return;
            }

            if(suggestionsList) suggestionsList.innerHTML = '';
            let matchesFound = false;

            sectionsMeta.forEach(meta => {
                const element = document.getElementById(meta.id);
                const keywords = element ? element.dataset.keywords.toLowerCase() : '';

                if (keywords.includes(query) || meta.title.toLowerCase().includes(query)) {
                    matchesFound = true;
                    const suggestionHTML = `
                        <div class="suggestion-item" data-target="${meta.id}">
                            <i class="bi ${meta.icon} text-teal"></i>
                            <span>${meta.title}</span>
                        </div>
                    `;
                    if(suggestionsList) suggestionsList.insertAdjacentHTML('beforeend', suggestionHTML);
                }
            });

            if (matchesFound) {
                if(suggestionsBox) suggestionsBox.classList.remove('d-none');
            } else {
                if(suggestionsList) suggestionsList.innerHTML = `<div class="p-2 text-muted small text-center">No profile sections found for "${query}"</div>`;
                if(suggestionsBox) suggestionsBox.classList.remove('d-none');
            }
        });
    });

    if(suggestionsBox) {
        suggestionsBox.addEventListener('click', (e) => {
            const selectedItem = e.target.closest('.suggestion-item');
            if (selectedItem) {
                const targetId = selectedItem.dataset.target;
                performHighlightScroll(targetId);
                
                suggestionsBox.classList.add('d-none');
                searchInputs.forEach(input => input.value = '');
            }
        });
    }

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.profile-search-input') && !e.target.closest('.search-suggestions-box')) {
            if(suggestionsBox) suggestionsBox.classList.add('d-none');
        }
    });

    // ==========================================
    // 5. SIDEBAR SUBMENU NAVIGATION EVENT BIND
    // ==========================================
    const menuLinks = document.querySelectorAll('.menu-link');
    menuLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            if (link.getAttribute('href') === '#') {
                e.preventDefault();
            }
            
            const targetId = link.dataset.target;
            
            // Close offcanvas menu on tablet/mobile click
            const offcanvasElement = document.getElementById('sidebarOffcanvas');
            if (offcanvasElement && offcanvasElement.classList.contains('show')) {
                 const bsOffcanvas = bootstrap.Offcanvas.getInstance(offcanvasElement);
                 if (bsOffcanvas) bsOffcanvas.hide();
            }

            menuLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            if(targetId) {
                setTimeout(() => {
                    performHighlightScroll(targetId);
                }, offcanvasElement && offcanvasElement.classList.contains('show') ? 300 : 0);
            }
        });
    });

    const editProfileBtn = document.getElementById('editProfileBtn');
    if (editProfileBtn) {
        editProfileBtn.addEventListener('click', (e) => {
            e.preventDefault();
            alert("Edit Profile modal/page will open here. (Development in progress)");
        });
    }
});