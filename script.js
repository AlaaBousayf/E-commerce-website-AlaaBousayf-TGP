const API_URL = 'https://fakestoreapi.com/products';
const CAT_URL = 'https://fakestoreapi.com/products/categories';

let allProducts = [];
let currentCategory = 'all';
let searchTerm = '';
let cartCount = 0;

// Elements
const catGrid = document.getElementById('categories-grid');
const arrivalGrid = document.getElementById('arrivals-grid');
const prodGrid = document.getElementById('products-grid');
const filterContainer = document.getElementById('filters');
const modal = document.getElementById('product-modal');
const modalContent = document.getElementById('modal-content');
const searchInput = document.getElementById('search-input');
const searchInputMobile = document.getElementById('search-input-mobile');

document.addEventListener('DOMContentLoaded', () => {
    fetchData();
    setupEvents();
});

async function fetchData() {
    try {
        const [prodRes, catRes] = await Promise.all([
            fetch(API_URL),
            fetch(CAT_URL)
        ]);
        allProducts = await prodRes.json();
        const categories = await catRes.json();

        renderCategories(categories);
        renderLatestArrivals();
        renderFilters(categories);
        renderProducts();
    } catch (e) {
        console.error("Error fetching data:", e);
        prodGrid.innerHTML = '<p class="col-span-full text-center text-red-400">Sorry, we couldn\'t load the products.</p>';
    }
}

function renderCategories(categories) {
    const top4 = categories.slice(0, 4);
    const categoryImages = {
        "electronics": "https://images.unsplash.com/photo-1602837385569-08ac19ec83af?q=80&w=626&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D", 
        "jewelery": "https://images.unsplash.com/photo-1602173574767-37ac01994b2a?q=80&w=735&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
        "men's clothing": "https://images.unsplash.com/photo-1611312449545-94176309c857?q=80&w=656&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
        "women's clothing": "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?q=80&w=1074&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
    };
    catGrid.innerHTML = top4.map((cat, i) => {
        const bgImage = categoryImages[cat] || "https://images.unsplash.com/photo-1550989460-0adf9ea622e2?q=80&w=800";
        const safeCat = cat.replace(/'/g, "\\'");

        return `
        <div class="group cursor-pointer rounded-[2rem] overflow-hidden relative h-96 flex items-end p-8 bg-beige transition-all duration-700 ease-out hover:shadow-2xl hover:-translate-y-2" onclick="filterByCat('${safeCat}')">
            <img src="${bgImage}" class="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-110" alt="${cat}">
            <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-90"></div>
            <div class="relative z-10 w-full text-center">
                 <h3 class="font-display font-bold text-3xl capitalize text-white tracking-wide drop-shadow-md">${cat}</h3>
            </div>
        </div>
    `}).join('');
}

function renderLatestArrivals() {
    const picks = [allProducts[5], allProducts[1], allProducts[2]];
    arrivalGrid.innerHTML = picks.map((p, index) => {
        const isMiddle = index === 1;
        const containerClass = isMiddle 
            ? 'w-full md:w-1/3 h-[480px] md:h-[520px] bg-cream shadow-soft z-10 scale-105' 
            : 'w-full md:w-1/4 h-[380px] md:h-[420px] bg-cream/80 shadow-sm hover:shadow-md hover:bg-cream transition';
        return `
        <div class="${containerClass} rounded-[2rem] relative flex flex-col items-center justify-start p-8 group cursor-pointer transition-all duration-500 ease-out overflow-hidden" onclick="openModal(${p.id})">
            <div class="h-3/4 w-full flex items-center justify-center p-4">
                 <img src="${p.image}" class="max-h-full max-w-full mix-blend-multiply object-contain transition-transform duration-1000 ease-out group-hover:scale-110 drop-shadow-xl">
            </div>
            <div class="text-center mt-auto relative z-10">
                <p class="text-xs font-bold text-sage uppercase tracking-widest mb-2">${p.category}</p>
                <h3 class="font-display font-bold text-charcoal text-lg truncate px-2 leading-tight">${p.title.split(' ').slice(0,3).join(' ')}</h3>
                <p class="text-charcoal font-bold mt-2">$${p.price}</p>
            </div>
        </div>
        `;
    }).join('');
}


function renderFilters(categories) {
    const allCategories = ['all', ...categories];
    filterContainer.innerHTML = allCategories.map(cat => {
        const isActive = cat === currentCategory;
        const baseClasses = 'filter-btn px-6 py-2 rounded-full text-sm font-bold capitalize transition-all duration-300';
        const activeClasses = 'bg-sage text-white border-transparent shadow-md';
        const inactiveClasses = 'bg-white border border-beige text-gray-500 hover:border-sage hover:text-sage';
        return `
            <button 
                class="${baseClasses} ${isActive ? activeClasses : inactiveClasses}" 
                data-category="${cat}">
                ${cat === 'all' ? 'All Items' : cat}
            </button>
        `;
    }).join('');
}

function renderProducts() {
    const filtered = allProducts.filter(p => {
        return (currentCategory === 'all' || p.category === currentCategory) &&
               p.title.toLowerCase().includes(searchTerm.toLowerCase());
    });
    if(!filtered.length) {
        prodGrid.innerHTML = `<div class="col-span-full flex flex-col items-center justify-center py-20 text-gray-400 opacity-0 animate-fade-up">
            <i class="fa-solid fa-box-open text-4xl mb-4 text-beige"></i>
            <p>No products found.</p>
        </div>`;
        return;
    }
    prodGrid.innerHTML = filtered.map((p, i) => `
        <div class="group cursor-pointer flex flex-col opacity-0 animate-fade-up" style="animation-delay: ${i * 60}ms" onclick="openModal(${p.id})">
            <div class="bg-cream rounded-[2rem] h-80 p-8 flex items-center justify-center mb-4 relative overflow-hidden transition-all duration-500 ease-out group-hover:shadow-soft group-hover:-translate-y-2 border border-transparent group-hover:border-beige">
                <img src="${p.image}" class="h-48 object-contain mix-blend-multiply transition-transform duration-1000 ease-out group-hover:scale-110 drop-shadow-lg">
                <div class="absolute bottom-5 right-5 bg-sage text-white w-12 h-12 rounded-full flex items-center justify-center opacity-0 translate-y-10 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500 shadow-lg z-10">
                    <i class="fa-solid fa-eye"></i>
                </div>
            </div>
            <div class="px-2">
                <p class="text-[10px] font-bold text-sage uppercase tracking-widest mb-1">${p.category}</p>
                <div class="flex justify-between items-start gap-2">
                    <h3 class="font-display font-bold text-charcoal text-base leading-tight line-clamp-2 group-hover:text-sage transition-colors">${p.title}</h3>
                    <span class="font-bold text-charcoal whitespace-nowrap">$${p.price}</span>
                </div>
            </div>
        </div>
    `).join('');
}

function getStars(rating) {
    let starsHTML = '';
    const roundedRating = Math.round(rating);
    for (let i = 1; i <= 5; i++) {
        if (i <= roundedRating) {
            starsHTML += '<i class="fa-solid fa-star"></i>';
        } else {
            starsHTML += '<i class="fa-solid fa-star text-gray-300"></i>';
        }
    }
    return starsHTML;
}

// Events
function setupEvents() {
    const handleSearch = (e) => {
        searchTerm = e.target.value.trim();
        if(searchInput) searchInput.value = searchTerm;
        if(searchInputMobile) searchInputMobile.value = searchTerm;
        renderProducts();
    };
    if(searchInput) searchInput.addEventListener('input', handleSearch);
    if(searchInputMobile) searchInputMobile.addEventListener('input', handleSearch);
    filterContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('.filter-btn');
        if (btn) {
            handleFilter(btn);
        }
    });
    const closeModal = () => {
        modal.classList.remove('opacity-100');
        modalContent.classList.remove('scale-100');
        setTimeout(() => modal.classList.add('hidden'), 300);
    }
    document.getElementById('close-modal').onclick = closeModal;
    document.getElementById('modal-backdrop').onclick = closeModal;
    document.getElementById('add-to-cart-modal').onclick = () => {
        cartCount++;
        const cartBadge = document.getElementById('cart-count');
        cartBadge.innerText = cartCount;
        cartBadge.classList.add('scale-125');
        setTimeout(() => cartBadge.classList.remove('scale-125'), 200);
        showToast("Item added to your cart");
        closeModal();
    };
}

function handleFilter(clickedBtn) {
    currentCategory = clickedBtn.dataset.category;
    document.querySelectorAll('.filter-btn').forEach(b => {
        b.className = 'filter-btn bg-white border border-beige text-gray-500 px-6 py-2 rounded-full text-sm font-bold capitalize transition-all duration-300 hover:border-sage hover:text-sage';
    });
    clickedBtn.className = 'filter-btn active bg-sage text-white border-transparent px-6 py-2 rounded-full text-sm font-bold capitalize transition-all shadow-md';
    renderProducts();
}

function filterByCat(cat) {
    currentCategory = cat;
    document.getElementById('products').scrollIntoView({behavior: 'smooth'});
    const targetBtn = document.querySelector(`.filter-btn[data-category="${cat}"]`);
    if (targetBtn) {
        handleFilter(targetBtn);
    }
}

function openModal(id) {
    const p = allProducts.find(x => x.id === id);
    if(!p) return;
    document.getElementById('modal-img').src = p.image;
    document.getElementById('modal-title').innerText = p.title;
    document.getElementById('modal-cat').innerText = p.category;
    document.getElementById('modal-price').innerText = `$${p.price}`;
    document.getElementById('modal-desc').innerText = p.description;
    const starContainer = document.getElementById('modal-stars');
    if(starContainer) {
        starContainer.innerHTML = getStars(p.rating.rate);
    }
    modal.classList.remove('hidden');
    setTimeout(() => {
        modal.classList.add('opacity-100');
        modalContent.classList.add('scale-100');
    }, 10);
}

function showToast(msg) {
    const t = document.createElement('div');
    t.className = 'bg-charcoal text-white px-6 py-3 rounded-full text-sm font-bold shadow-soft animate-fade-up flex items-center gap-2';
    t.innerHTML = `<i class="fa-solid fa-check text-sage"></i> ${msg}`;
    document.getElementById('toast-container').appendChild(t);
    setTimeout(() => {
        t.style.opacity = '0';
        t.style.transform = 'translateY(20px)';
        setTimeout(() => t.remove(), 300);
    }, 3000);
}