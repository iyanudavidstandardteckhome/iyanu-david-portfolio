const products = [
  { id: "puppy-starter", name: "Puppy starter recipe", category: "nutrition", animal: "DOGS / NUTRITION", price: 28, image: "photo-1589924691995-400dc9ecc119", description: "Illustrative dry-food listing for growing dogs. Check the label, life stage and ingredients with your veterinarian.", tag: "GROWING DOGS" },
  { id: "soft-meal", name: "Soft meal toppers", category: "nutrition", animal: "DOGS / NUTRITION", price: 16, image: "photo-1583337130417-3346a1be7dee", description: "Demo wet-food listing. A real food choice should match the animal’s needs and feeding guidance.", tag: "MEAL TIME" },
  { id: "cat-recipe", name: "Everyday cat recipe", category: "nutrition", animal: "CATS / NUTRITION", price: 24, image: "photo-1514888286974-6c03e2ca1dba", description: "Example cat-food listing. Review nutritional adequacy statements and ask a veterinarian about diet.", tag: "FELINE CARE" },
  { id: "pocket-pet-forage", name: "Small-pet forage mix", category: "nutrition", animal: "SMALL PETS / FOOD", price: 12, image: "photo-1425082661705-1834bfd09dca", description: "Illustrative small-pet forage listing. Species-specific diets differ; check trusted veterinary guidance.", tag: "SMALL COMPANIONS" },
  { id: "everyday-harness", name: "Everyday walk harness", category: "walk", animal: "DOGS / WALK", price: 32, image: "photo-1591946614720-90a587da4a36", description: "Adjustable-fit concept for supervised walks. Measure your dog and check fit before use.", tag: "WALK TOGETHER" },
  { id: "long-line-leash", name: "Soft-grip lead", category: "walk", animal: "DOGS / WALK", price: 19, image: "photo-1548199973-03cce0bbc87b", description: "A leash concept for everyday outings. Use safely and follow local leash rules.", tag: "DAILY ROUTINE" },
  { id: "travel-carrier", name: "Cabin-style carrier", category: "walk", animal: "CATS & SMALL PETS / TRAVEL", price: 48, image: "photo-1548199973-03cce0bbc87b", description: "Travel-carrier concept. Check dimensions, ventilation and carrier requirements before travel.", tag: "TRAVEL READY" },
  { id: "rope-play", name: "Woven play rope", category: "play", animal: "DOGS / PLAY", price: 14, image: "photo-1535294435445-d7249524ef2e", description: "A play-time product example. Choose suitable toys and supervise play.", tag: "PLAY TOGETHER" },
  { id: "cat-enrichment", name: "Cat enrichment set", category: "play", animal: "CATS / PLAY", price: 21, image: "photo-1573865526739-10659fec78a5", description: "Illustrative interactive-toy set for indoor play and enrichment.", tag: "FELINE PLAY" },
  { id: "coat-care-brush", name: "Gentle coat brush", category: "care", animal: "DOGS / GROOMING", price: 17, image: "photo-1516734212186-a967f81ad0d7", description: "A grooming-tool concept. Select a brush appropriate for coat type and introduce it calmly.", tag: "GROOMING" },
  { id: "cloud-rest-bed", name: "Cloud-rest bed", category: "care", animal: "DOGS / REST", price: 54, image: "photo-1568640347023-a616a30bc3bd", description: "Comfort-bed concept for a quiet rest space. Choose a size that suits your companion.", tag: "REST & RESET" },
  { id: "quiet-cat-corner", name: "Quiet cat corner", category: "care", animal: "CATS / HOME", price: 39, image: "photo-1533743983669-94fa5c4338ec", description: "A home-enrichment concept. Give cats safe places to rest, observe and retreat.", tag: "HOME COMFORT" }
];

const productGrid = document.querySelector("#product-grid");
const searchInput = document.querySelector("#shop-search");
const emptyState = document.querySelector("#shop-empty");
const cartDialog = document.querySelector("#cart-dialog");
const cartLines = document.querySelector("#cart-lines");
const cartCount = document.querySelector("#cart-count");
const cartTotal = document.querySelector("#cart-total");
const demoCheckout = document.querySelector("#demo-checkout");
const cartMessage = document.querySelector("#cart-message");
const cart = new Map();
let activeCategory = "all";
let toastTimer;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function productCard(product) {
  const image = `https://images.unsplash.com/${product.image}?auto=format&fit=crop&w=700&q=80`;
  return `<article class="product-card">
    <div class="product-image">
      <img src="${image}" alt="${escapeHtml(product.name)} illustrative pet-product photo" loading="lazy">
      <span class="product-tag">${escapeHtml(product.tag)}</span>
    </div>
    <div class="product-info">
      <small>${escapeHtml(product.animal)}</small>
      <h3>${escapeHtml(product.name)}</h3>
      <p>${escapeHtml(product.description)}</p>
      <div class="product-meta"><div class="product-price"><strong>$${product.price.toFixed(2)}</strong><span>sample price · USD</span></div><button class="add-to-bag" type="button" data-add="${product.id}">Add to bag +</button></div>
    </div>
  </article>`;
}

function renderProducts() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  const filtered = products.filter((product) => {
    const matchesText = `${product.name} ${product.animal} ${product.description}`.toLocaleLowerCase().includes(query);
    return matchesText && (activeCategory === "all" || product.category === activeCategory);
  });
  productGrid.innerHTML = filtered.map(productCard).join("");
  emptyState.hidden = filtered.length > 0;
}

function updateCart() {
  const items = [...cart.values()];
  const count = items.reduce((total, item) => total + item.quantity, 0);
  const subtotal = items.reduce((total, item) => total + item.product.price * item.quantity, 0);
  cartCount.textContent = String(count);
  cartTotal.textContent = `$${subtotal.toFixed(2)}`;
  demoCheckout.disabled = items.length === 0;
  cartMessage.textContent = "";

  if (!items.length) {
    cartLines.innerHTML = '<p class="cart-empty">Your bag is ready for a few good things.</p>';
    return;
  }
  cartLines.innerHTML = items.map((item) => `<article class="cart-line">
    <div><strong>${escapeHtml(item.product.name)}</strong><small>${escapeHtml(item.product.animal)} · demo price only</small></div>
    <b>$${(item.product.price * item.quantity).toFixed(2)}</b>
    <label class="quantity-control">Qty <input type="number" min="1" max="99" step="1" value="${item.quantity}" data-quantity="${item.product.id}" aria-label="Quantity of ${escapeHtml(item.product.name)}"></label>
    <button class="remove-line" type="button" data-remove="${item.product.id}">Remove</button>
  </article>`).join("");
}

function openBag() {
  cartMessage.textContent = "";
  if (!cartDialog.open) cartDialog.showModal();
}

function closeBag() {
  if (cartDialog.open) cartDialog.close();
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 2500);
}

document.querySelectorAll("[data-category]").forEach((button) => {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.category;
    document.querySelectorAll("[data-category]").forEach((tab) => {
      const active = tab === button;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-pressed", String(active));
    });
    renderProducts();
  });
});

searchInput.addEventListener("input", renderProducts);
productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  const product = products.find((entry) => entry.id === button.dataset.add);
  if (!product) return;
  const existing = cart.get(product.id);
  cart.set(product.id, { product, quantity: existing ? existing.quantity + 1 : 1 });
  updateCart();
  showToast(`${product.name} added to your demo bag.`);
});

document.querySelector("#open-cart").addEventListener("click", openBag);
document.querySelector("#open-cart-secondary").addEventListener("click", openBag);
document.querySelector("#close-cart").addEventListener("click", closeBag);
cartDialog.addEventListener("click", (event) => {
  if (event.target === cartDialog) closeBag();
});

cartLines.addEventListener("change", (event) => {
  const input = event.target.closest("[data-quantity]");
  if (!input) return;
  const quantity = Number(input.value);
  const item = cart.get(input.dataset.quantity);
  if (!item) return;
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
    input.setCustomValidity("Enter a whole number from 1 to 99.");
    input.reportValidity();
    input.setCustomValidity("");
    input.value = String(item.quantity);
    return;
  }
  item.quantity = quantity;
  cart.set(input.dataset.quantity, item);
  updateCart();
});

cartLines.addEventListener("click", (event) => {
  const button = event.target.closest("[data-remove]");
  if (!button) return;
  cart.delete(button.dataset.remove);
  updateCart();
});

demoCheckout.addEventListener("click", () => {
  if (!cart.size) return;
  cartMessage.textContent = "Demo checkout preview only. No order was placed, no payment was collected and no information was sent.";
});

document.querySelectorAll("[data-puppy-interest]").forEach((button) => {
  button.addEventListener("click", () => {
    const interest = document.querySelector("#puppy-interest");
    interest.value = `I am exploring the illustrative "${button.dataset.puppyInterest}" profile. I understand this is not a real puppy listing.`;
    document.querySelector("#puppy-inquiry").scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
    });
    document.querySelector("#puppy-name").focus({ preventScroll: true });
  });
});

document.querySelector("#puppy-form").addEventListener("submit", (event) => {
  event.preventDefault();
  document.querySelector("#inquiry-result").textContent = "Demo preview prepared in this browser only. Nothing was sent or saved. The puppy profiles are illustrative and no animal is available through this page.";
});

const menuToggle = document.querySelector("#menu-toggle");
const mainNav = document.querySelector("#main-nav");
menuToggle.addEventListener("click", () => {
  const expanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!expanded));
  menuToggle.setAttribute("aria-label", expanded ? "Open navigation" : "Close navigation");
  mainNav.classList.toggle("open", !expanded);
});
mainNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
  });
});

productGrid.addEventListener("error", (event) => {
  const image = event.target.closest("img");
  if (!image) return;
  const wrapper = image.closest(".product-image");
  wrapper.classList.add("image-unavailable");
  image.hidden = true;
  const fallback = document.createElement("span");
  fallback.className = "image-fallback";
  fallback.textContent = image.alt.replace(" illustrative pet-product photo", "");
  wrapper.append(fallback);
}, true);

document.querySelector("#year").textContent = String(new Date().getFullYear());
renderProducts();
updateCart();
