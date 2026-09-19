// Favorites / Wishlist Module for Lawanson Realty

const FAVORITES_STORAGE_KEY = 'lawanson_saved_favorites';

function getFavorites() {
    try {
        const stored = localStorage.getItem(FAVORITES_STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch (e) {
        console.error("Error reading favorites from localStorage", e);
        return [];
    }
}

function isFavorite(listingId) {
    const favorites = getFavorites();
    return favorites.includes(parseInt(listingId, 10));
}

function toggleFavorite(listingId) {
    const id = parseInt(listingId, 10);
    let favorites = getFavorites();
    
    if (favorites.includes(id)) {
        favorites = favorites.filter(favId => favId !== id);
    } else {
        favorites.push(id);
    }
    
    try {
        localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    } catch (e) {
        console.error("Error saving favorites to localStorage", e);
    }

    updateFavoritesCountBadge();
    
    // Trigger event for UI updates
    window.dispatchEvent(new CustomEvent('favoritesUpdated', { detail: { favorites, id } }));
    
    return favorites.includes(id);
}

function updateFavoritesCountBadge() {
    const count = getFavorites().length;
    const badgeElements = document.querySelectorAll('.favorites-count-badge');
    badgeElements.forEach(badge => {
        badge.textContent = count;
        if (count > 0) {
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    });
}
