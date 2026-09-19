// Property Comparison Module for Lawanson Realty

const COMPARE_STORAGE_KEY = 'lawanson_compare_items';
const MAX_COMPARE_ITEMS = 3;

function getCompareList() {
    try {
        const stored = sessionStorage.getItem(COMPARE_STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch (e) {
        console.error("Error reading comparison list", e);
        return [];
    }
}

function isInCompare(listingId) {
    const list = getCompareList();
    return list.includes(parseInt(listingId, 10));
}

function toggleCompare(listingId) {
    const id = parseInt(listingId, 10);
    let list = getCompareList();

    if (list.includes(id)) {
        list = list.filter(item => item !== id);
    } else {
        if (list.length >= MAX_COMPARE_ITEMS) {
            alert(`You can compare up to ${MAX_COMPARE_ITEMS} properties at a time.`);
            return false;
        }
        list.push(id);
    }

    try {
        sessionStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(list));
    } catch (e) {
        console.error("Error saving comparison list", e);
    }

    updateCompareBar();
    return list.includes(id);
}

function clearCompare() {
    sessionStorage.removeItem(COMPARE_STORAGE_KEY);
    updateCompareBar();
}

function updateCompareBar() {
    const list = getCompareList();
    const bar = document.getElementById('compare-float-bar');
    const countBadge = document.getElementById('compare-count-text');

    if (!bar || !countBadge) return;

    if (list.length > 0) {
        countBadge.textContent = `${list.length} ${list.length === 1 ? 'Property' : 'Properties'} Selected`;
        bar.classList.remove('translate-y-full', 'opacity-0');
        bar.classList.add('translate-y-0', 'opacity-100');
    } else {
        bar.classList.remove('translate-y-0', 'opacity-100');
        bar.classList.add('translate-y-full', 'opacity-0');
    }
}
