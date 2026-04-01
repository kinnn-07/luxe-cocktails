
// Luxe Cocktails UI + API Integration
const navRandom = document.getElementById('navRandom');
const navFavs = document.getElementById('navFavs');
const cardsGrid = document.getElementById('cardsGrid');
const recipeModal = document.getElementById('recipeModal');
const modalContent = document.getElementById('modalContent');
const favsModal = document.getElementById('favsModal');
const favsContent = document.getElementById('favsContent');
const filterAll = document.getElementById('filterAll');
const filterMocktail = document.getElementById('filterMocktail');
const filterAlcoholic = document.getElementById('filterAlcoholic');
const searchInput = document.getElementById('searchInput');

// Search cache for storing fetched cocktails
let cachedCocktails = [];
let currentFilter = 'all';

// Toast
function showToast(msg) {
  let toast = document.getElementById('toast-luxe');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast-luxe';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('visible');
  setTimeout(() => toast.classList.remove('visible'), 1800);
}

// Favorites
function getFavs() {
  return JSON.parse(localStorage.getItem('cocktailFavs') || '[]');
}
function saveFav(cocktail) {
  const favs = getFavs();
  if (!favs.find(f => f.name === cocktail.name)) {
    favs.push(cocktail);
    localStorage.setItem('cocktailFavs', JSON.stringify(favs));
    showToast('Added to favorites!');
  } else {
    showToast('Already in favorites!');
  }
}

// Render a single cocktail card
function renderCocktailCard(data, idx = 0) {
  const card = document.createElement('div');
  card.className = 'recipe-card stagger-in';
  card.style.animationDelay = `${idx * 0.12}s`;
  card.onclick = () => openModal(data);
  card.innerHTML = `
    <div class="card-shine"></div>
    <div style="padding:28px; position:relative; z-index:3;">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:16px;">
        <span class="card-emoji">🍸</span>
        <span class="card-badge" style="border-color:#4ade80; color:#4ade80; background:#4ade8010;">
          ${data.alcoholic}
        </span>
      </div>
      <h3 style="font-family:'Playfair Display',serif; font-weight:700; font-size:1.4rem; margin-bottom:8px; color:var(--text);">${data.name}</h3>
      <p style="font-family:'Cormorant Garamond',serif; font-size:0.95rem; color:var(--secondary); line-height:1.6; margin-bottom:16px;">${data.category}</p>
      <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:16px;">
        ${data.ingredients.slice(0, 3).map(ing => `<span class="ingredient-pill">${ing}</span>`).join('')}
        ${data.ingredients.length > 3 ? `<span class="ingredient-pill">+${data.ingredients.length - 3}</span>` : ''}
      </div>
      <div style="display:flex; gap:16px; align-items:center; color:var(--secondary); font-size:0.8rem;">
        <span style="display:flex; align-items:center; gap:4px;"><i data-lucide="flame" style="width:14px;height:14px;"></i> ${data.alcoholic}</span>
      </div>
    </div>
  `;
  return card;
}

// Render cocktails grid (single random or favorites)
function renderGrid(cocktails) {
  cardsGrid.innerHTML = '';
  cocktails.forEach((c, i) => {
    cardsGrid.appendChild(renderCocktailCard(c, i));
  });
  if (window.lucide) lucide.createIcons();
}

// Fetch and show a random cocktail
async function showRandomCocktail() {
  currentFilter = 'all';
  searchInput.value = '';
  updateFilterButtons();
  cardsGrid.innerHTML = '<div style="text-align:center;padding:40px;color:var(--secondary);">Loading cocktail...</div>';
  try {
    const res = await fetch('/api/cocktail');
    if (!res.ok) throw new Error('API error');
    const data = await res.json();
    cachedCocktails = [data];
    renderGrid([data]);
  } catch (e) {
    cardsGrid.innerHTML = '<div style="text-align:center;padding:40px;color:var(--secondary);">Failed to load cocktail.</div>';
  }
}

// Modal for cocktail details
function openModal(data) {
  modalContent.innerHTML = `
    <div style="padding:36px;">
      <button onclick="closeModal()" style="position:absolute; top:16px; right:16px; background:rgba(201,168,76,0.1); border:1px solid rgba(201,168,76,0.2); border-radius:50%; width:36px; height:36px; display:flex; align-items:center; justify-content:center; cursor:pointer; color:var(--text); transition:all 0.3s;">
        <i data-lucide="x" style="width:18px;height:18px;"></i>
      </button>
      <div style="text-align:center; margin-bottom:24px;">
        <img src="${data.image}" alt="${data.name}" style="width:120px;height:120px;object-fit:cover;border-radius:20px;box-shadow:0 8px 30px rgba(201,168,76,0.3);margin-bottom:12px;">
      </div>
      <h2 style="font-family:'Playfair Display',serif; font-weight:700; font-size:2rem; text-align:center; margin-bottom:4px;">${data.name}</h2>
      <p style="text-align:center; color:var(--secondary); font-family:'Cormorant Garamond',serif; font-size:1rem; margin-bottom:24px;">${data.category} | ${data.alcoholic}</p>
      <div style="margin-bottom:28px;">
        <h3 style="font-family:'Playfair Display',serif; font-size:1.1rem; margin-bottom:12px; color:var(--primary);">Ingredients</h3>
        <div style="display:flex; flex-wrap:wrap; gap:8px;">
          ${data.ingredients.map(ing => `<span class="ingredient-pill">${ing}</span>`).join('')}
        </div>
      </div>
      <div>
        <h3 style="font-family:'Playfair Display',serif; font-size:1.1rem; margin-bottom:16px; color:var(--primary);">Instructions</h3>
        <p style="font-family:'Cormorant Garamond',serif; font-size:1rem; color:var(--text); line-height:1.6;">${data.instructions}</p>
      </div>
      <div style="display:flex; gap:12px; margin-top:28px; justify-content:center;">
        <button class="cta-btn" id="copyRecipeBtn">Copy Recipe <i data-lucide="clipboard" style="width:16px;height:16px;"></i></button>
        <button class="cta-btn" id="favRecipeBtn">Favorite <i data-lucide="heart" style="width:16px;height:16px;"></i></button>
      </div>
    </div>
  `;
  recipeModal.classList.add('active');
  if (window.lucide) lucide.createIcons();
  // Copy
  document.getElementById('copyRecipeBtn').onclick = () => {
    const recipe = `🍸 ${data.name}\n\nCategory: ${data.category}\nAlcoholic: ${data.alcoholic}\n\nIngredients:\n- ${data.ingredients.join('\n- ')}\n\nInstructions:\n${data.instructions}`;
    navigator.clipboard.writeText(recipe).then(() => showToast('Recipe copied!'));
  };
  // Favorite
  document.getElementById('favRecipeBtn').onclick = () => {
    saveFav(data);
  };
}
function closeModal() {
  recipeModal.classList.remove('active');
}
window.closeModal = closeModal;

// Favorites Modal
function openFavsModal() {
  const favs = getFavs();
  favsContent.innerHTML = '<div style="padding:32px 18px 18px 18px;">'
    + '<button onclick="closeFavsModal()" style="position:absolute; top:16px; right:16px; background:rgba(201,168,76,0.1); border:1px solid rgba(201,168,76,0.2); border-radius:50%; width:36px; height:36px; display:flex; align-items:center; justify-content:center; cursor:pointer; color:var(--text); transition:all 0.3s;"><i data-lucide="x" style="width:18px;height:18px;"></i></button>'
    + '<h2 style="font-family:Playfair Display,serif;font-size:2rem;text-align:center;margin-bottom:18px;">❤️ Favorites</h2>'
    + (favs.length === 0 ? '<p style="color:#fff;opacity:0.7;text-align:center">No favorites yet.</p>' : favs.map((fav, idx) => `
      <div class="fav-item" style="margin-bottom:18px;">
        <img src="${fav.image}" class="fav-thumb" alt="${fav.name}">
        <div class="fav-info">
          <div class="fav-title">${fav.name}</div>
          <div class="fav-meta">${fav.category} | ${fav.alcoholic}</div>
        </div>
        <div class="fav-actions">
          <button class="fav-action-btn" title="Load" data-idx="${idx}">🔄</button>
          <button class="fav-action-btn" title="Copy" data-copy="${idx}">📋</button>
          <button class="fav-action-btn" title="Remove" data-remove="${idx}">🗑️</button>
        </div>
      </div>
    `).join('')) + '</div>';
  favsModal.classList.add('active');
  if (window.lucide) lucide.createIcons();
}
function closeFavsModal() {
  favsModal.classList.remove('active');
}
window.closeFavsModal = closeFavsModal;

// Handle favorites modal actions
favsContent.onclick = function(e) {
  if (e.target.closest('[data-idx]')) {
    const idx = e.target.closest('[data-idx]').getAttribute('data-idx');
    const fav = getFavs()[idx];
    if (fav) openModal(fav);
    closeFavsModal();
  }
  if (e.target.closest('[data-copy]')) {
    const idx = e.target.closest('[data-copy]').getAttribute('data-copy');
    const fav = getFavs()[idx];
    if (fav) {
      const recipe = `🍸 ${fav.name}\n\nCategory: ${fav.category}\nAlcoholic: ${fav.alcoholic}\n\nIngredients:\n- ${fav.ingredients.join('\n- ')}\n\nInstructions:\n${fav.instructions}`;
      navigator.clipboard.writeText(recipe).then(() => showToast('Recipe copied!'));
    }
  }
  if (e.target.closest('[data-remove]')) {
    const idx = e.target.closest('[data-remove]').getAttribute('data-remove');
    const favs = getFavs();
    favs.splice(idx, 1);
    localStorage.setItem('cocktailFavs', JSON.stringify(favs));
    openFavsModal();
    showToast('Removed from favorites!');
  }
};

// Search functionality
async function performSearch(query) {
  if (!query.trim()) {
    showRandomCocktail();
    return;
  }
  
  cardsGrid.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:40px; color:var(--secondary);">Searching...</div>';
  
  try {
    // Search by name first
    let res = await fetch(`/api/search/name/${encodeURIComponent(query)}`);
    let data = await res.json();
    let results = data.drinks || [];
    
    // If no name matches, search by ingredient
    if (results.length === 0) {
      res = await fetch(`/api/search/ingredient/${encodeURIComponent(query)}`);
      data = await res.json();
      results = data.drinks || [];
    }
    
    cardsGrid.innerHTML = '';
    if (results.length === 0) {
      cardsGrid.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:40px; color:var(--secondary);">No cocktails found matching "' + query + '"</div>';
    } else {
      results.forEach((c, i) => cardsGrid.appendChild(renderCocktailCard(c, i)));
      if (window.lucide) lucide.createIcons();
    }
  } catch (e) {
    cardsGrid.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:40px; color:var(--secondary);">Error searching. Please try again.</div>';
  }
}

searchInput.addEventListener('input', (e) => performSearch(e.target.value));

// Update filter button active state
function updateFilterButtons() {
  document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
  if (currentFilter === 'all') filterAll.classList.add('active');
  else if (currentFilter === 'mocktail') filterMocktail.classList.add('active');
  else if (currentFilter === 'alcoholic') filterAlcoholic.classList.add('active');
}

// Navigation
navRandom.onclick = showRandomCocktail;
navFavs.onclick = openFavsModal;
filterAll.onclick = async () => {
  currentFilter = 'all';
  searchInput.value = '';
  updateFilterButtons();
  showRandomCocktail();
};
filterMocktail.onclick = async () => {
  currentFilter = 'mocktail';
  searchInput.value = '';
  updateFilterButtons();
  // Fetch until a mocktail is found
  cardsGrid.innerHTML = '<div style="text-align:center;padding:40px;color:var(--secondary);">Loading mocktail...</div>';
  let found = false;
  let tries = 0;
  while (!found && tries < 10) {
    tries++;
    try {
      const res = await fetch('/api/cocktail');
      if (!res.ok) throw new Error('API error');
      const data = await res.json();
      if (data.alcoholic && data.alcoholic.toLowerCase().includes('non')) {
        cachedCocktails = [data];
        renderGrid([data]);
        found = true;
      }
    } catch {}
  }
  if (!found) cardsGrid.innerHTML = '<div style="text-align:center;padding:40px;color:var(--secondary);">No mocktail found. Try again.</div>';
};
filterAlcoholic.onclick = async () => {
  currentFilter = 'alcoholic';
  searchInput.value = '';
  updateFilterButtons();
  // Fetch until an alcoholic cocktail is found
  cardsGrid.innerHTML = '<div style="text-align:center;padding:40px;color:var(--secondary);">Loading alcoholic cocktail...</div>';
  let found = false;
  let tries = 0;
  while (!found && tries < 10) {
    tries++;
    try {
      const res = await fetch('/api/cocktail');
      if (!res.ok) throw new Error('API error');
      const data = await res.json();
      if (data.alcoholic && !data.alcoholic.toLowerCase().includes('non')) {
        cachedCocktails = [data];
        renderGrid([data]);
        found = true;
      }
    } catch {}
  }
  if (!found) cardsGrid.innerHTML = '<div style="text-align:center;padding:40px;color:var(--secondary);">No alcoholic cocktail found. Try again.</div>';
};

// Modal close on overlay click
recipeModal.onclick = function(e) { if (e.target === recipeModal) closeModal(); };
favsModal.onclick = function(e) { if (e.target === favsModal) closeFavsModal(); };

// Hero explore button scrolls to recipes
const exploreBtn = document.getElementById('exploreBtn');
if (exploreBtn) exploreBtn.onclick = () => document.getElementById('recipesSection').scrollIntoView({behavior:'smooth'});

// Initial load
window.addEventListener('DOMContentLoaded', showRandomCocktail);
