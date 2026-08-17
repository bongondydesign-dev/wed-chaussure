// === WEDNAISON - JavaScript Principal ===

// === DONNÉES PRODUITS ===
const products = [
  { id: 1, name: "Le Classique Noir", cat: "Élégance", emoji: "👞", price: 189, oldPrice: null, badge: "new", stars: 5, category: "elegance" },
  { id: 2, name: "Sneaker Doré", cat: "Sport", emoji: "👟", price: 149, oldPrice: 199, badge: "sale", stars: 4, category: "sport" },
  { id: 3, name: "Sandale Luxe", cat: "Été", emoji: "👡", price: 129, oldPrice: null, badge: null, stars: 5, category: "casual" },
  { id: 4, name: "Boot Premium", cat: "Hiver", emoji: "🥾", price: 249, oldPrice: null, badge: "new", stars: 5, category: "elegance" },
  { id: 5, name: "Running Pro", cat: "Sport", emoji: "👟", price: 179, oldPrice: 219, badge: "sale", stars: 4, category: "sport" },
  { id: 6, name: "Mocassin Caramel", cat: "Casual", emoji: "🥿", price: 139, oldPrice: null, badge: null, stars: 5, category: "casual" },
  { id: 7, name: "Escarpin Élégant", cat: "Élégance", emoji: "👠", price: 219, oldPrice: null, badge: null, stars: 5, category: "elegance" },
  { id: 8, name: "Basket Street", cat: "Urban", emoji: "👟", price: 159, oldPrice: 189, badge: "sale", stars: 4, category: "sport" },
];

// === ÉTAT GLOBAL ===
let cart = [];
let wishlist = new Set();
let cartCount = 0;
let selectedProduct = null;
let selectedSize = null;
let activeFilter = "all";

// === INITIALISATION ===
document.addEventListener("DOMContentLoaded", () => {
  renderProducts("all");
  setupNavScroll();
  setupFilterButtons();
  setupNewsletterForm();
  setupCounterAnimation();
  setupCartPanel();
});

// === NAVBAR SCROLL ===
function setupNavScroll() {
  const nav = document.querySelector("nav");
  window.addEventListener("scroll", () => {
    nav.classList.toggle("scrolled", window.scrollY > 30);
  });
}

// === RENDER PRODUCTS ===
function renderProducts(filter) {
  const grid = document.getElementById("products-grid");
  const filtered = filter === "all" ? products : products.filter(p => p.category === filter);

  grid.innerHTML = filtered.map(p => `
    <div class="product-card" id="product-${p.id}" onclick="openProductModal(${p.id})">
      ${p.badge ? `<span class="product-badge ${p.badge}">${p.badge === 'new' ? 'Nouveau' : '-30%'}</span>` : ''}
      <div class="product-img">
        <span class="shoe-icon">${p.emoji}</span>
        <button class="product-wish ${wishlist.has(p.id) ? 'wished' : ''}" onclick="toggleWish(event, ${p.id})">
          ${wishlist.has(p.id) ? '❤️' : '🤍'}
        </button>
      </div>
      <div class="product-info">
        <div class="product-stars">${'★'.repeat(p.stars)}${'☆'.repeat(5 - p.stars)}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-cat">${p.cat}</div>
        <div class="product-footer">
          <div class="product-price">
            ${p.oldPrice ? `<span class="old-price">${p.oldPrice}€</span>` : ''}
            ${p.price}€
          </div>
          <button class="btn-add" onclick="event.stopPropagation(); openProductModal(${p.id})" aria-label="Ajouter au panier">+</button>
        </div>
      </div>
    </div>
  `).join('');

  // Animation d'entrée
  const cards = grid.querySelectorAll('.product-card');
  cards.forEach((card, i) => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(20px)';
    setTimeout(() => {
      card.style.transition = 'all 0.4s ease';
      card.style.opacity = '1';
      card.style.transform = 'translateY(0)';
    }, i * 80);
  });
}

// === FILTRE PRODUITS ===
function setupFilterButtons() {
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.dataset.filter;
      renderProducts(activeFilter);
    });
  });
}

// === WISHLIST ===
function toggleWish(e, productId) {
  e.stopPropagation();
  if (wishlist.has(productId)) {
    wishlist.delete(productId);
    showToast("🤍 Retiré des favoris");
  } else {
    wishlist.add(productId);
    showToast("❤️ Ajouté aux favoris !");
  }
  renderProducts(activeFilter);
}

// === MODAL PRODUIT ===
function openProductModal(productId) {
  const product = products.find(p => p.id === productId);
  selectedProduct = product;
  selectedSize = null;

  const modal = document.getElementById('modal-overlay');
  document.getElementById('modal-product-name').textContent = product.name;
  document.getElementById('modal-product-emoji').textContent = product.emoji;
  document.getElementById('modal-product-price').textContent = product.price + '€';
  document.getElementById('modal-product-cat').textContent = product.cat;

  // Reset tailles
  document.querySelectorAll('.size-btn').forEach(btn => btn.classList.remove('selected'));

  modal.classList.add('show');
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('show');
  selectedProduct = null;
  selectedSize = null;
}

function selectSize(size) {
  selectedSize = size;
  document.querySelectorAll('.size-btn').forEach(btn => {
    btn.classList.toggle('selected', btn.textContent.trim() === String(size));
  });
}

function confirmAddToCart() {
  if (!selectedSize) {
    showToast("⚠️ Veuillez choisir une taille !");
    return;
  }
  addToCart(selectedProduct, selectedSize);
  closeModal();
}

// === PANIER ===
function addToCart(product, size) {
  const existing = cart.find(item => item.id === product.id && item.size === size);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, size, qty: 1 });
  }
  updateCartCount();
  renderCartItems();
  showToast(`👟 ${product.name} ajouté au panier !`);
}

function updateCartCount() {
  cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  document.getElementById('cart-count').textContent = cartCount;
}

function renderCartItems() {
  const itemsContainer = document.getElementById('cart-items');
  const emptyMsg = document.getElementById('cart-empty');
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  document.getElementById('cart-total-price').textContent = total + '€';

  if (cart.length === 0) {
    itemsContainer.innerHTML = '';
    emptyMsg.style.display = 'flex';
    return;
  }

  emptyMsg.style.display = 'none';
  itemsContainer.innerHTML = cart.map((item, idx) => `
    <div class="cart-item">
      <div class="cart-item-img">${item.emoji}</div>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">Taille ${item.size} — ${item.price}€</div>
      </div>
      <div class="cart-item-qty">
        <button class="qty-btn" onclick="changeQty(${idx}, -1)">−</button>
        <span class="qty-num">${item.qty}</span>
        <button class="qty-btn" onclick="changeQty(${idx}, 1)">+</button>
      </div>
    </div>
  `).join('');
}

function changeQty(index, delta) {
  cart[index].qty += delta;
  if (cart[index].qty <= 0) cart.splice(index, 1);
  updateCartCount();
  renderCartItems();
}

// === PANEL PANIER ===
function setupCartPanel() {
  const panel = document.getElementById('cart-panel');
  const overlay = document.getElementById('cart-overlay');
  overlay.addEventListener('click', closeCart);
}

function openCart() {
  document.getElementById('cart-panel').classList.add('open');
  document.getElementById('cart-overlay').classList.add('show');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  document.getElementById('cart-panel').classList.remove('open');
  document.getElementById('cart-overlay').classList.remove('show');
  document.body.style.overflow = '';
}

function checkout() {
  if (cart.length === 0) {
    showToast("🛒 Votre panier est vide !");
    return;
  }
  showToast("✅ Commande passée avec succès ! Merci !");
  cart = [];
  updateCartCount();
  renderCartItems();
  closeCart();
}

// === TOAST ===
function showToast(message) {
  const toast = document.getElementById('toast');
  toast.querySelector('.toast-message').textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

// === NEWSLETTER ===
function setupNewsletterForm() {
  const form = document.getElementById('newsletter-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = form.querySelector('input');
    if (input.value.trim()) {
      showToast(`📧 Merci ! Vous êtes inscrit avec ${input.value}`);
      input.value = '';
    }
  });
}

// === ANIMATION COMPTEURS ===
function setupCounterAnimation() {
  const counters = document.querySelectorAll('.stat-number');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(counter => observer.observe(counter));
}

function animateCounter(el) {
  const target = parseFloat(el.dataset.target);
  const suffix = el.dataset.suffix || '';
  const duration = 1500;
  const start = performance.now();

  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = target * eased;

    el.textContent = (Number.isInteger(target) ? Math.floor(current) : current.toFixed(1)) + suffix;

    if (progress < 1) requestAnimationFrame(update);
  }

  requestAnimationFrame(update);
}

// === SMOOTH SCROLL ===
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});
