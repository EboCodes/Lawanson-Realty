// Main Application Controller for Lawanson Realty

let currentListingType = 'all'; // 'all', 'buy', 'rent'
let activeAgentFilter = null;
let currentDetailListing = null;

document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

function initApp() {
    // Event listeners for filters
    document.getElementById('search-location')?.addEventListener('input', filterAndSortListings);
    document.getElementById('search-type')?.addEventListener('change', filterAndSortListings);
    document.getElementById('search-beds')?.addEventListener('change', filterAndSortListings);
    document.getElementById('search-min-price')?.addEventListener('input', filterAndSortListings);
    document.getElementById('search-max-price')?.addEventListener('input', filterAndSortListings);
    document.getElementById('search-sort')?.addEventListener('change', filterAndSortListings);

    // Initial renders
    updateFavoritesCountBadge();
    updateCompareBar();
    filterAndSortListings();

    // Favorites update listener
    window.addEventListener('favoritesUpdated', () => {
        if (document.getElementById('page-favorites') && !document.getElementById('page-favorites').classList.contains('hidden')) {
            renderFavoritesView();
        }
        filterAndSortListings();
    });
}

// Navigation & Page Switching
function showPage(pageId, param = null) {
    const pages = ['home', 'details', 'favorites', 'agents', 'about'];
    pages.forEach(p => {
        const el = document.getElementById(`page-${p}`);
        if (el) el.classList.add('hidden');
    });

    const target = document.getElementById(`page-${pageId}`);
    if (target) {
        target.classList.remove('hidden');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Update active state on nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        if (link.dataset.page === pageId) {
            link.classList.add('text-teal-600', 'border-teal-600');
            link.classList.remove('text-gray-600', 'border-transparent');
        } else {
            link.classList.remove('text-teal-600', 'border-teal-600');
            link.classList.add('text-gray-600', 'border-transparent');
        }
    });

    // Page-specific initialization
    if (pageId === 'details' && param) {
        renderPropertyDetails(param);
    } else if (pageId === 'favorites') {
        renderFavoritesView();
    } else if (pageId === 'agents') {
        renderAgentsView();
    } else if (pageId === 'home') {
        filterAndSortListings();
    }

    // Close mobile menu
    document.getElementById('mobile-menu')?.classList.add('hidden');
}

// Tab switcher for Buy vs Rent
function setListingTypeTab(type) {
    currentListingType = type;
    const buyBtn = document.getElementById('tab-buy');
    const rentBtn = document.getElementById('tab-rent');
    const allBtn = document.getElementById('tab-all');

    [buyBtn, rentBtn, allBtn].forEach(btn => {
        if (btn) {
            btn.classList.remove('bg-teal-600', 'text-white', 'shadow-md');
            btn.classList.add('bg-gray-100', 'text-gray-700', 'hover:bg-gray-200');
        }
    });

    const activeBtn = type === 'buy' ? buyBtn : (type === 'rent' ? rentBtn : allBtn);
    if (activeBtn) {
        activeBtn.classList.remove('bg-gray-100', 'text-gray-700', 'hover:bg-gray-200');
        activeBtn.classList.add('bg-teal-600', 'text-white', 'shadow-md');
    }

    filterAndSortListings();
}

// Filtering & Sorting Logic
function filterAndSortListings() {
    let listings = [...getAllListings()];

    // Filter by Listing Type (Buy/Rent)
    if (currentListingType !== 'all') {
        listings = listings.filter(l => l.listingType === currentListingType);
    }

    // Filter by Agent
    if (activeAgentFilter) {
        listings = listings.filter(l => l.agentId === activeAgentFilter);
    }

    // Filter by Search Query (Location, Title, Zip)
    const query = document.getElementById('search-location')?.value.toLowerCase().trim() || '';
    if (query) {
        listings = listings.filter(l =>
            l.location.toLowerCase().includes(query) ||
            l.title.toLowerCase().includes(query) ||
            l.city.toLowerCase().includes(query) ||
            l.zip.includes(query)
        );
    }

    // Filter by Property Type
    const typeVal = document.getElementById('search-type')?.value || '';
    if (typeVal) {
        listings = listings.filter(l => l.type === typeVal);
    }

    // Filter by Beds
    const bedsVal = parseInt(document.getElementById('search-beds')?.value || '0', 10);
    if (bedsVal > 0) {
        listings = listings.filter(l => l.beds >= bedsVal);
    }

    // Filter by Price Range
    const minPrice = parseFloat(document.getElementById('search-min-price')?.value) || 0;
    const maxPrice = parseFloat(document.getElementById('search-max-price')?.value) || Infinity;
    listings = listings.filter(l => l.price >= minPrice && l.price <= maxPrice);

    // Sorting
    const sortVal = document.getElementById('search-sort')?.value || 'default';
    if (sortVal === 'price-asc') {
        listings.sort((a, b) => a.price - b.price);
    } else if (sortVal === 'price-desc') {
        listings.sort((a, b) => b.price - a.price);
    } else if (sortVal === 'sqft-desc') {
        listings.sort((a, b) => b.sqft - a.sqft);
    }

    renderListingsGrid(listings);
}

// Render Listings Grid
function renderListingsGrid(listings) {
    const grid = document.getElementById('listings-grid');
    const countEl = document.getElementById('listing-count');
    const noResults = document.getElementById('no-results');

    if (!grid) return;

    if (countEl) countEl.textContent = `${listings.length} ${listings.length === 1 ? 'Property' : 'Properties'} Available`;

    if (listings.length === 0) {
        grid.innerHTML = '';
        if (noResults) noResults.classList.remove('hidden');
        return;
    }

    if (noResults) noResults.classList.add('hidden');

    grid.innerHTML = listings.map(listing => createListingCardHTML(listing)).join('');
}

// Generate Listing Card HTML
function createListingCardHTML(listing) {
    const fav = isFavorite(listing.id);
    const compared = isInCompare(listing.id);
    const agent = getAgentById(listing.agentId);

    return `
        <div class="listing-card bg-white rounded-2xl border border-gray-200 overflow-hidden flex flex-col justify-between">
            <div>
                <!-- Image Container -->
                <div class="listing-card-img-container h-56 w-full cursor-pointer" onclick="showPage('details', ${listing.id})">
                    <img src="${listing.images[0]}" 
                         onerror="this.onerror=null; this.src='https://placehold.co/800x600/1e293b/ffffff?text=Lawanson+Realty';" 
                         alt="${listing.title}" 
                         class="w-full h-full object-cover">
                    
                    <span class="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide">
                        ${listing.tag}
                    </span>

                    <span class="absolute top-3 right-3 bg-teal-600 text-white text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shadow">
                        ${listing.listingType === 'rent' ? 'For Rent' : 'For Sale'}
                    </span>
                </div>

                <!-- Content -->
                <div class="p-5">
                    <div class="flex justify-between items-start mb-2">
                        <p class="text-3xl font-extrabold text-teal-700">${listing.displayPrice}</p>
                        <!-- Favorite Heart Button -->
                        <button onclick="handleFavoriteToggle(event, ${listing.id})" 
                                title="${fav ? 'Remove from favorites' : 'Save to favorites'}"
                                class="favorite-btn p-2 rounded-full bg-gray-100 hover:bg-rose-50 text-gray-400 hover:text-rose-500 transition">
                            <i class="${fav ? 'fa-solid text-rose-500' : 'fa-regular'} fa-heart text-xl"></i>
                        </button>
                    </div>

                    <p class="text-sm font-semibold text-gray-500 mb-2 flex items-center">
                        <i class="fa-solid fa-location-dot text-teal-600 mr-1.5"></i> ${listing.location}
                    </p>

                    <h3 onclick="showPage('details', ${listing.id})" class="text-lg font-bold text-gray-900 mb-4 hover:text-teal-600 transition cursor-pointer line-clamp-1">
                        ${listing.title}
                    </h3>

                    <!-- Quick Specs -->
                    ${listing.type !== 'Land' ? `
                        <div class="grid grid-cols-3 gap-2 py-3 border-y border-gray-100 text-center text-xs font-semibold text-gray-600">
                            <div class="flex flex-col items-center">
                                <span class="text-gray-400 font-normal">Beds</span>
                                <span class="text-gray-900 font-bold text-sm mt-0.5"><i class="fa-solid fa-bed text-teal-600 mr-1"></i> ${listing.beds}</span>
                            </div>
                            <div class="flex flex-col items-center border-x border-gray-100">
                                <span class="text-gray-400 font-normal">Baths</span>
                                <span class="text-gray-900 font-bold text-sm mt-0.5"><i class="fa-solid fa-bath text-teal-600 mr-1"></i> ${listing.baths}</span>
                            </div>
                            <div class="flex flex-col items-center">
                                <span class="text-gray-400 font-normal">Sq. Ft.</span>
                                <span class="text-gray-900 font-bold text-sm mt-0.5"><i class="fa-solid fa-ruler-combined text-teal-600 mr-1"></i> ${listing.sqft.toLocaleString()}</span>
                            </div>
                        </div>
                    ` : `
                        <div class="py-3 border-y border-gray-100 text-xs font-semibold text-gray-600 flex justify-between px-2">
                            <span>Property Type: <strong class="text-gray-900">Vacant Lot</strong></span>
                            <span>Lot Size: <strong class="text-gray-900">${listing.sqft.toLocaleString()} sqft</strong></span>
                        </div>
                    `}
                </div>
            </div>

            <!-- Footer Action Controls -->
            <div class="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
                <label class="flex items-center text-xs font-semibold text-gray-600 cursor-pointer select-none">
                    <input type="checkbox" ${compared ? 'checked' : ''} 
                           onchange="handleCompareToggle(event, ${listing.id})"
                           class="rounded text-teal-600 focus:ring-teal-500 mr-2 h-4 w-4">
                    Compare
                </label>

                <button onclick="openShowingModal(${listing.id})" 
                        class="px-3.5 py-1.5 text-xs font-bold rounded-lg text-white bg-teal-600 hover:bg-teal-700 transition shadow-sm">
                    Contact Agent
                </button>
            </div>
        </div>
    `;
}

// Favorite Toggle Handler
function handleFavoriteToggle(event, listingId) {
    event.stopPropagation();
    toggleFavorite(listingId);
}

// Compare Checkbox Handler
function handleCompareToggle(event, listingId) {
    event.stopPropagation();
    toggleCompare(listingId);
}

// Render Property Details Page
function renderPropertyDetails(listingId) {
    const listing = getListingById(listingId);
    const agent = getAgentById(listing?.agentId);
    const container = document.getElementById('details-container');

    if (!listing || !agent || !container) {
        if (container) container.innerHTML = '<div class="text-center py-20 text-red-500 text-xl font-bold">Property Not Found.</div>';
        return;
    }

    currentDetailListing = listing;
    const fav = isFavorite(listing.id);

    container.innerHTML = `
        <div class="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
            <!-- Header Gallery Hero -->
            <div class="relative h-[420px] sm:h-[520px] w-full bg-slate-900">
                <img id="detail-hero-img" src="${listing.images[0]}" 
                     onerror="this.onerror=null; this.src='https://placehold.co/1200x800/1e293b/ffffff?text=Lawanson+Realty';" 
                     alt="${listing.title}" 
                     class="w-full h-full object-cover">
                
                <div class="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/30"></div>

                <!-- Gallery Controls -->
                ${listing.images.length > 1 ? `
                    <button onclick="cycleDetailImage(-1)" class="absolute left-4 top-1/2 -translate-y-1/2 h-12 w-12 rounded-full bg-slate-900/70 hover:bg-slate-900 text-white flex items-center justify-center transition shadow-lg">
                        <i class="fa-solid fa-chevron-left text-lg"></i>
                    </button>
                    <button onclick="cycleDetailImage(1)" class="absolute right-4 top-1/2 -translate-y-1/2 h-12 w-12 rounded-full bg-slate-900/70 hover:bg-slate-900 text-white flex items-center justify-center transition shadow-lg">
                        <i class="fa-solid fa-chevron-right text-lg"></i>
                    </button>
                ` : ''}

                <!-- Top Badges -->
                <div class="absolute top-6 left-6 flex space-x-3">
                    <span class="bg-teal-600 text-white text-xs font-bold px-3.5 py-1.5 rounded-full uppercase tracking-wider shadow-lg">
                        ${listing.listingType === 'rent' ? 'For Rent' : 'For Sale'}
                    </span>
                    <span class="bg-slate-900/80 backdrop-blur-md text-white text-xs font-bold px-3.5 py-1.5 rounded-full uppercase tracking-wider">
                        ${listing.type}
                    </span>
                </div>

                <div class="absolute top-6 right-6">
                    <button onclick="toggleFavorite(${listing.id}); renderPropertyDetails(${listing.id});" 
                            class="px-4 py-2 rounded-full bg-white/90 hover:bg-white text-slate-900 font-bold text-sm shadow-lg flex items-center space-x-2 transition">
                        <i class="${fav ? 'fa-solid text-rose-500' : 'fa-regular'} fa-heart text-lg"></i>
                        <span>${fav ? 'Saved' : 'Save Property'}</span>
                    </button>
                </div>

                <!-- Hero Title & Price Overlay -->
                <div class="absolute bottom-8 left-6 right-6 max-w-7xl mx-auto text-white">
                    <p class="text-3xl sm:text-5xl font-black mb-2">${listing.displayPrice}</p>
                    <h1 class="text-2xl sm:text-4xl font-extrabold tracking-tight">${listing.title}</h1>
                    <p class="text-sm sm:text-base font-semibold text-gray-300 mt-2 flex items-center">
                        <i class="fa-solid fa-location-dot text-teal-400 mr-2"></i> ${listing.address}, ${listing.location}
                    </p>
                </div>
            </div>

            <!-- Content Grid -->
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-10 p-6 sm:p-12">
                <!-- Main Info -->
                <div class="lg:col-span-2 space-y-10">
                    <!-- Key Specs Box -->
                    <div class="bg-slate-50 p-6 rounded-2xl border border-slate-200/80">
                        <h3 class="text-xs font-bold uppercase tracking-wider text-teal-700 mb-4">Key Specifications</h3>
                        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                            <div class="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                                <i class="fa-solid fa-bed text-2xl text-teal-600 mb-1"></i>
                                <p class="text-2xl font-black text-slate-900">${listing.beds}</p>
                                <p class="text-xs text-gray-500 font-semibold">Bedrooms</p>
                            </div>
                            <div class="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                                <i class="fa-solid fa-bath text-2xl text-teal-600 mb-1"></i>
                                <p class="text-2xl font-black text-slate-900">${listing.baths}</p>
                                <p class="text-xs text-gray-500 font-semibold">Bathrooms</p>
                            </div>
                            <div class="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                                <i class="fa-solid fa-ruler-combined text-2xl text-teal-600 mb-1"></i>
                                <p class="text-2xl font-black text-slate-900">${listing.sqft.toLocaleString()}</p>
                                <p class="text-xs text-gray-500 font-semibold">Square Feet</p>
                            </div>
                            <div class="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                                <i class="fa-solid fa-calendar text-2xl text-teal-600 mb-1"></i>
                                <p class="text-2xl font-black text-slate-900">${listing.yearBuilt}</p>
                                <p class="text-xs text-gray-500 font-semibold">Year Built</p>
                            </div>
                        </div>
                    </div>

                    <!-- Description -->
                    <div>
                        <h2 class="text-2xl font-bold text-slate-900 mb-4">About This Property</h2>
                        <p class="text-slate-700 text-base sm:text-lg leading-relaxed">${listing.description}</p>
                    </div>

                    <!-- Amenities -->
                    <div>
                        <h2 class="text-2xl font-bold text-slate-900 mb-4">Features & Amenities</h2>
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            ${listing.amenities.map(item => `
                                <div class="flex items-center p-3 rounded-xl bg-gray-50 border border-gray-100">
                                    <i class="fa-solid fa-check-circle text-teal-600 text-lg mr-3"></i>
                                    <span class="font-semibold text-slate-800 text-sm">${item}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>

                    <!-- Live Mortgage Calculator Widget -->
                    <div class="bg-teal-50/60 border border-teal-200/80 p-6 sm:p-8 rounded-2xl">
                        <h2 class="text-2xl font-bold text-slate-900 mb-2 flex items-center">
                            <i class="fa-solid fa-calculator text-teal-600 mr-3"></i> Monthly Payment Calculator
                        </h2>
                        <p class="text-sm text-slate-600 mb-6">Estimate your monthly home ownership expenses for this property.</p>

                        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <!-- Inputs -->
                            <div class="space-y-4">
                                <div>
                                    <label class="block text-xs font-bold text-gray-700 uppercase mb-1">Down Payment (%)</label>
                                    <input type="number" id="calc-down-pct" value="20" min="0" max="90" oninput="updateDetailMortgageCalc()"
                                           class="w-full p-2.5 bg-white border border-gray-300 rounded-lg text-sm font-semibold">
                                </div>

                                <div>
                                    <label class="block text-xs font-bold text-gray-700 uppercase mb-1">Interest Rate (%)</label>
                                    <input type="number" id="calc-rate" value="6.5" step="0.1" min="1" max="15" oninput="updateDetailMortgageCalc()"
                                           class="w-full p-2.5 bg-white border border-gray-300 rounded-lg text-sm font-semibold">
                                </div>

                                <div>
                                    <label class="block text-xs font-bold text-gray-700 uppercase mb-1">Loan Term</label>
                                    <select id="calc-term" onchange="updateDetailMortgageCalc()" class="w-full p-2.5 bg-white border border-gray-300 rounded-lg text-sm font-semibold">
                                        <option value="30">30 Years Fixed</option>
                                        <option value="15">15 Years Fixed</option>
                                    </select>
                                </div>
                            </div>

                            <!-- Live Breakdown Output -->
                            <div class="bg-white p-6 rounded-xl border border-teal-100 shadow-sm flex flex-col justify-between">
                                <div class="space-y-3">
                                    <div class="flex justify-between text-xs font-semibold text-gray-600">
                                        <span>Principal & Interest:</span>
                                        <strong id="calc-out-pi" class="text-slate-900">$0</strong>
                                    </div>
                                    <div class="flex justify-between text-xs font-semibold text-gray-600">
                                        <span>Property Tax (Est.):</span>
                                        <strong id="calc-out-tax" class="text-slate-900">$0</strong>
                                    </div>
                                    <div class="flex justify-between text-xs font-semibold text-gray-600">
                                        <span>HOA Fees:</span>
                                        <strong id="calc-out-hoa" class="text-slate-900">$0</strong>
                                    </div>
                                    <div class="flex justify-between text-xs font-semibold text-gray-600">
                                        <span>Homeowners Insurance:</span>
                                        <strong id="calc-out-ins" class="text-slate-900">$0</strong>
                                    </div>
                                </div>

                                <div class="pt-4 border-t border-gray-200 mt-4 text-center">
                                    <p class="text-xs uppercase font-bold text-teal-700">Estimated Total Monthly</p>
                                    <p id="calc-out-total" class="text-3xl font-black text-slate-900 mt-1">$0</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Sidebar Agent Card -->
                <div class="lg:col-span-1 space-y-8">
                    <div class="bg-slate-50 p-6 rounded-2xl border border-gray-200 lg:sticky lg:top-28 shadow-sm">
                        <h3 class="text-lg font-bold text-slate-900 mb-4 border-b border-gray-200 pb-3">Listing Agent</h3>
                        <div class="flex items-center space-x-4 mb-6">
                            <img src="${agent.image}" 
                                 onerror="this.onerror=null; this.src='https://placehold.co/100x100/1e293b/ffffff?text=${agent.name.split(' ').map(n=>n[0]).join('')}';" 
                                 alt="${agent.name}" 
                                 class="h-16 w-16 rounded-full object-cover border-2 border-teal-600">
                            <div>
                                <h4 class="font-bold text-slate-900">${agent.name}</h4>
                                <p class="text-xs font-semibold text-teal-600">${agent.title}</p>
                                <p class="text-xs text-gray-500 mt-0.5">${agent.license}</p>
                            </div>
                        </div>

                        <button onclick="openShowingModal(${listing.id}, '${agent.id}')" 
                                class="w-full py-3 bg-teal-600 text-white font-bold text-sm rounded-xl hover:bg-teal-700 transition shadow-md mb-3">
                            Schedule a Showing
                        </button>
                        
                        <a href="tel:${agent.phone}" 
                           class="block w-full py-3 bg-white border border-teal-600 text-teal-700 text-center font-bold text-sm rounded-xl hover:bg-teal-50 transition">
                            Call ${agent.phone}
                        </a>
                    </div>
                </div>
            </div>
        </div>
    `;

    updateDetailMortgageCalc();
}

let currentDetailImgIndex = 0;
function cycleDetailImage(dir) {
    if (!currentDetailListing || !currentDetailListing.images.length) return;
    currentDetailImgIndex = (currentDetailImgIndex + dir + currentDetailListing.images.length) % currentDetailListing.images.length;
    const heroImg = document.getElementById('detail-hero-img');
    if (heroImg) heroImg.src = currentDetailListing.images[currentDetailImgIndex];
}

function updateDetailMortgageCalc() {
    if (!currentDetailListing) return;
    const downPct = parseFloat(document.getElementById('calc-down-pct')?.value || 20);
    const rate = parseFloat(document.getElementById('calc-rate')?.value || 6.5);
    const term = parseInt(document.getElementById('calc-term')?.value || 30, 10);

    const calc = calculateMortgageBreakdown({
        homePrice: currentDetailListing.price,
        downPaymentPercent: downPct,
        interestRate: rate,
        loanTermYears: term,
        propertyTaxRate: currentDetailListing.estTaxRate || 1.2,
        hoaMonthly: currentDetailListing.hoa || 0,
        insuranceMonthly: currentDetailListing.estInsurance || 150
    });

    const piEl = document.getElementById('calc-out-pi');
    const taxEl = document.getElementById('calc-out-tax');
    const hoaEl = document.getElementById('calc-out-hoa');
    const insEl = document.getElementById('calc-out-ins');
    const totalEl = document.getElementById('calc-out-total');

    if (piEl) piEl.textContent = formatCurrency(calc.monthlyPrincipalAndInterest);
    if (taxEl) taxEl.textContent = formatCurrency(calc.monthlyPropertyTax);
    if (hoaEl) hoaEl.textContent = formatCurrency(calc.monthlyHOA);
    if (insEl) insEl.textContent = formatCurrency(calc.monthlyInsurance);
    if (totalEl) totalEl.textContent = formatCurrency(calc.totalMonthlyPayment);
}

// Render Favorites Page
function renderFavoritesView() {
    const favIds = getFavorites();
    const allListings = getAllListings();
    const favListings = allListings.filter(l => favIds.includes(l.id));

    const grid = document.getElementById('favorites-grid');
    const emptyState = document.getElementById('favorites-empty');

    if (!grid) return;

    if (favListings.length === 0) {
        grid.innerHTML = '';
        if (emptyState) emptyState.classList.remove('hidden');
    } else {
        if (emptyState) emptyState.classList.add('hidden');
        grid.innerHTML = favListings.map(l => createListingCardHTML(l)).join('');
    }
}

// Render Agents Directory View
function renderAgentsView() {
    const grid = document.getElementById('agents-grid');
    if (!grid) return;

    const agents = MOCK_AGENTS;
    grid.innerHTML = agents.map(agent => {
        const listingCount = getAgentListings(agent.id).length;
        return `
            <div class="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm flex flex-col items-center text-center">
                <img src="${agent.image}" 
                     onerror="this.onerror=null; this.src='https://placehold.co/100x100/1e293b/ffffff?text=${agent.name.split(' ').map(n=>n[0]).join('')}';" 
                     alt="${agent.name}" 
                     class="h-24 w-24 rounded-full object-cover border-4 border-teal-100 mb-4">
                
                <h3 class="text-xl font-bold text-slate-900">${agent.name}</h3>
                <p class="text-xs font-semibold text-teal-600 mb-1">${agent.title}</p>
                <p class="text-xs text-gray-400 mb-4">${agent.license}</p>
                
                <p class="text-sm text-slate-600 mb-6 leading-relaxed px-2">${agent.bio}</p>

                <div class="w-full space-y-2 text-xs font-semibold text-slate-700 mb-6 border-t border-gray-100 pt-4">
                    <div class="flex justify-between">
                        <span>Area:</span>
                        <strong class="text-slate-900">${agent.location}</strong>
                    </div>
                    <div class="flex justify-between">
                        <span>Phone:</span>
                        <a href="tel:${agent.phone}" class="text-teal-600 hover:underline">${agent.phone}</a>
                    </div>
                </div>

                <button onclick="filterByAgent('${agent.id}')" 
                        class="w-full py-2.5 bg-teal-600 text-white font-bold text-xs rounded-xl hover:bg-teal-700 transition">
                    View Active Listings (${listingCount})
                </button>
            </div>
        `;
    }).join('');
}

function filterByAgent(agentId) {
    activeAgentFilter = agentId;
    showPage('home');
}

function resetAgentFilter() {
    activeAgentFilter = null;
    filterAndSortListings();
}

// Modal Handlers
function openShowingModal(listingId, agentId = null) {
    const modal = document.getElementById('modal-showing');
    if (!modal) return;
    document.getElementById('showing-listing-id').value = listingId || '';
    modal.classList.remove('hidden');
}

function closeShowingModal() {
    const modal = document.getElementById('modal-showing');
    if (modal) modal.classList.add('hidden');
}

function openListPropertyModal() {
    const modal = document.getElementById('modal-list-property');
    if (modal) modal.classList.remove('hidden');
}

function closeListPropertyModal() {
    const modal = document.getElementById('modal-list-property');
    if (modal) modal.classList.add('hidden');
}

// Open Comparison Modal View
function openCompareModal() {
    const listIds = getCompareList();
    const listings = getAllListings().filter(l => listIds.includes(l.id));

    if (listings.length === 0) {
        alert("Please select at least 1 property to compare.");
        return;
    }

    const container = document.getElementById('compare-table-container');
    if (!container) return;

    container.innerHTML = `
        <div class="overflow-x-auto">
            <table class="w-full border-collapse text-left text-sm">
                <thead>
                    <tr class="border-b border-gray-200">
                        <th class="p-4 bg-gray-50 text-xs uppercase font-bold text-gray-500 w-1/4">Feature</th>
                        ${listings.map(l => `
                            <th class="p-4 bg-white font-bold text-slate-900 min-w-[200px]">
                                <img src="${l.images[0]}" class="h-28 w-full object-cover rounded-lg mb-2">
                                <p class="text-teal-700 text-lg font-extrabold">${l.displayPrice}</p>
                                <p class="line-clamp-1 text-xs text-gray-600">${l.title}</p>
                            </th>
                        `).join('')}
                    </tr>
                </thead>
                <tbody class="divide-y divide-gray-100">
                    <tr>
                        <td class="p-4 font-semibold text-gray-500 bg-gray-50">Property Type</td>
                        ${listings.map(l => `<td class="p-4 font-bold text-slate-900">${l.type}</td>`).join('')}
                    </tr>
                    <tr>
                        <td class="p-4 font-semibold text-gray-500 bg-gray-50">Bedrooms / Baths</td>
                        ${listings.map(l => `<td class="p-4 font-bold text-slate-900">${l.beds} Bds / ${l.baths} Ba</td>`).join('')}
                    </tr>
                    <tr>
                        <td class="p-4 font-semibold text-gray-500 bg-gray-50">Square Footage</td>
                        ${listings.map(l => `<td class="p-4 font-bold text-slate-900">${l.sqft.toLocaleString()} sqft</td>`).join('')}
                    </tr>
                    <tr>
                        <td class="p-4 font-semibold text-gray-500 bg-gray-50">Price per Sq. Ft.</td>
                        ${listings.map(l => `<td class="p-4 font-bold text-slate-900">$${l.pricePerSqft}</td>`).join('')}
                    </tr>
                    <tr>
                        <td class="p-4 font-semibold text-gray-500 bg-gray-50">Year Built</td>
                        ${listings.map(l => `<td class="p-4 font-bold text-slate-900">${l.yearBuilt}</td>`).join('')}
                    </tr>
                    <tr>
                        <td class="p-4 font-semibold text-gray-500 bg-gray-50">HOA Monthly</td>
                        ${listings.map(l => `<td class="p-4 font-bold text-slate-900">${l.hoa ? `$${l.hoa}/mo` : 'None'}</td>`).join('')}
                    </tr>
                    <tr>
                        <td class="p-4 font-semibold text-gray-500 bg-gray-50">Garage Spaces</td>
                        ${listings.map(l => `<td class="p-4 font-bold text-slate-900">${l.garage}</td>`).join('')}
                    </tr>
                </tbody>
            </table>
        </div>
    `;

    document.getElementById('modal-compare').classList.remove('hidden');
}

function closeCompareModal() {
    document.getElementById('modal-compare')?.classList.add('hidden');
}

// Global Exports
window.showPage = showPage;
window.setListingTypeTab = setListingTypeTab;
window.filterAndSortListings = filterAndSortListings;
window.handleFavoriteToggle = handleFavoriteToggle;
window.handleCompareToggle = handleCompareToggle;
window.toggleFavorite = toggleFavorite;
window.renderPropertyDetails = renderPropertyDetails;
window.cycleDetailImage = cycleDetailImage;
window.updateDetailMortgageCalc = updateDetailMortgageCalc;
window.filterByAgent = filterByAgent;
window.resetAgentFilter = resetAgentFilter;
window.openShowingModal = openShowingModal;
window.closeShowingModal = closeShowingModal;
window.openListPropertyModal = openListPropertyModal;
window.closeListPropertyModal = closeListPropertyModal;
window.openCompareModal = openCompareModal;
window.closeCompareModal = closeCompareModal;
window.clearCompare = clearCompare;
