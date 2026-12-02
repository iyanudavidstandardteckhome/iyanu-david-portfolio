const markets = {
  us: { country: "United States", currency: "USD", locale: "en-US", fx: 1 },
  fr: { country: "France", currency: "EUR", locale: "fr-FR", fx: 0.92 },
  de: { country: "Germany", currency: "EUR", locale: "de-DE", fx: 0.92 },
  lu: { country: "Luxembourg", currency: "EUR", locale: "fr-LU", fx: 0.92 },
  uk: { country: "United Kingdom", currency: "GBP", locale: "en-GB", fx: 0.79 },
  gh: { country: "Ghana", currency: "GHS", locale: "en-GH", fx: 15 }
};

const products = [
  { id: "heirloom-tomatoes", name: "Heirloom tomatoes", category: "Fruit vegetables", priceUsdKg: 4.8, image: "photo-1592924357228-91a4daadcfea", description: "Colorful, tender tomatoes with a balanced sweet-tart flavor.", note: "A source of vitamin C; nutrient levels vary by variety and serving.", tag: "VINE-RIPENED LOOK" },
  { id: "baby-spinach", name: "Baby spinach", category: "Leafy greens", priceUsdKg: 6.4, image: "photo-1576045057995-568f588f82fb", description: "Tender young leaves for bowls, wraps and quick sautés.", note: "Leafy greens can contribute folate and vitamin K.", tag: "TENDER LEAVES" },
  { id: "rainbow-carrots", name: "Rainbow carrots", category: "Roots & bulbs", priceUsdKg: 3.2, image: "photo-1445282768818-728615cc910a", description: "A vivid mix made for roasting, soups and crisp snacking.", note: "Orange carrots contain carotenoids; nutrition varies by crop.", tag: "ROOT CROP" },
  { id: "broccoli", name: "Green broccoli", category: "Brassicas", priceUsdKg: 4.1, image: "photo-1459411621453-7b03977f4bfc", description: "Firm florets for sheet-pan dinners, steaming and stir-fries.", note: "Broccoli can contribute fiber and vitamin C.", tag: "GARDEN CLASSIC" },
  { id: "gala-apples", name: "Gala apples", category: "Tree fruit", priceUsdKg: 4.6, image: "photo-1560806887-1e4cd0b6cbd6", description: "Crisp, naturally sweet apples for lunchboxes and baking.", note: "Whole apples provide fiber; nutrition depends on serving size.", tag: "CRISP & SWEET" },
  { id: "strawberries", name: "Fresh strawberries", category: "Berries", priceUsdKg: 8.2, image: "photo-1464965911861-746a04b4bca6", description: "Bright, fragrant berries for breakfast, desserts and preserves.", note: "Strawberries are a source of vitamin C.", tag: "BERRY PATCH" },
  { id: "hass-avocados", name: "Hass avocados", category: "Tree fruit", priceUsdKg: 7.5, image: "photo-1523049673857-eb18f1d7b578", description: "Creamy fruit for toast, salads, sauces and simple sides.", note: "Avocados contain unsaturated fats; serving sizes matter.", tag: "CREAMY TEXTURE" },
  { id: "sweet-peppers", name: "Sweet peppers", category: "Fruit vegetables", priceUsdKg: 5.2, image: "photo-1563565375-f3fdfdbefa83", description: "A colorful mix for stuffing, grilling and fresh salads.", note: "Peppers can provide vitamin C; amounts differ by color.", tag: "COLORFUL MIX" },
  { id: "yellow-onions", name: "Yellow onions", category: "Roots & bulbs", priceUsdKg: 2.7, image: "photo-1508747703725-719777637510", description: "A versatile kitchen staple for stocks, sauces and roasting.", note: "Onions contribute flavor; they are not a treatment or health product.", tag: "KITCHEN STAPLE" },
  { id: "lemons", name: "Bright lemons", category: "Citrus", priceUsdKg: 3.8, image: "photo-1590502593747-42a996133562", description: "Zesty citrus for dressings, marinades, drinks and baking.", note: "Lemons contain vitamin C; nutrient levels vary.", tag: "CITRUS BRIGHT" },
  { id: "sweet-potatoes", name: "Sweet potatoes", category: "Roots & bulbs", priceUsdKg: 3.4, image: "photo-1518977676601-b53f82aba655", description: "Naturally sweet roots for roasting, mashing and hearty bowls.", note: "Orange-fleshed varieties contain carotenoids and fiber.", tag: "COMFORT FOOD" },
  { id: "sweet-corn", name: "Sweet corn", category: "Vegetables", priceUsdKg: 3.6, image: "photo-1551754655-cd27e38d2076", description: "Golden kernels for grilling, salads, salsas and sides.", note: "Corn provides carbohydrates and fiber as part of varied meals.", tag: "FIELD FAVORITE" }
];

const marketSelector = document.querySelector("#market-selector");
const productGrid = document.querySelector("#product-grid");
const categoryFilter = document.querySelector("#category-filter");
const searchInput = document.querySelector("#product-search");
const emptyState = document.querySelector("#catalog-empty");
const cartDialog = document.querySelector("#cart-dialog");
const cartItems = document.querySelector("#dialog-items");
const cartCount = document.querySelector("#cart-count");
const cartSubtotal = document.querySelector("#cart-subtotal");
const cartAction = document.querySelector("#cart-action");
const cartResult = document.querySelector("#cart-result");
const briefResult = document.querySelector("#form-result");
const cart = new Map();
const selectedPackSizes = new Map();
let activeMarket = markets.us;
let buyerMode = "retail";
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

function formatPrice(usdAmount) {
  return new Intl.NumberFormat(activeMarket.locale, {
    style: "currency",
    currency: activeMarket.currency,
    maximumFractionDigits: 2
  }).format(usdAmount * activeMarket.fx);
}

function productKey(productId, packKg) {
  return `${productId}:${packKg}`;
}

function getSelectionSummary() {
  return [...cart.values()].map((item) => {
    const product = products.find((entry) => entry.id === item.productId);
    return { ...item, product };
  }).filter((item) => item.product);
}

function productCard(product) {
  const packChoices = [1, 2, 5];
  const packKg = selectedPackSizes.get(product.id) || 1;
  const image = `https://images.unsplash.com/${product.image}?auto=format&fit=crop&w=720&q=82`;
  return `<article class="product-card">
    <div class="product-image-wrap">
      <img src="${image}" alt="${escapeHtml(product.name)} produce photo illustration" loading="lazy">
      <span class="product-tag">${escapeHtml(product.tag)}</span>
    </div>
    <div class="product-body">
      <p class="product-category">${escapeHtml(product.category)}</p>
      <h3>${escapeHtml(product.name)}</h3>
      <p class="product-description">${escapeHtml(product.description)}</p>
      <p class="product-benefit"><span aria-hidden="true">✳</span>${escapeHtml(product.note)}</p>
      <div class="product-bottom">
        <div class="product-price"><strong data-pack-price="${product.id}">${formatPrice(product.priceUsdKg * packKg)}</strong><small>${packKg} kg sample pack</small></div>
        <label class="sr-only" for="pack-${product.id}">Choose sample pack for ${escapeHtml(product.name)}</label>
        <select class="pack-selector" id="pack-${product.id}" data-pack="${product.id}" aria-label="Sample pack size for ${escapeHtml(product.name)}">
          ${packChoices.map((size) => `<option value="${size}"${size === packKg ? " selected" : ""}>${size} kg</option>`).join("")}
        </select>
      </div>
      <button class="add-button" type="button" data-add="${product.id}" data-pack-kg="${packKg}">${buyerMode === "retail" ? "Add sample pack +" : "Add to buyer brief +"}</button>
    </div>
  </article>`;
}

function renderProducts() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  const category = categoryFilter.value;
  const matches = products.filter((product) => {
    const matchesText = `${product.name} ${product.category} ${product.description}`.toLocaleLowerCase().includes(query);
    return matchesText && (category === "all" || product.category === category);
  });
  productGrid.innerHTML = matches.map(productCard).join("");
  emptyState.hidden = matches.length > 0;
  document.querySelector("#catalog-count").textContent = `${matches.length} sample ${matches.length === 1 ? "product" : "products"} shown`;
}

function updateMode() {
  document.querySelectorAll("[data-mode]").forEach((button) => {
    const active = button.dataset.mode === buyerMode;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  document.querySelector("#mode-note").textContent = buyerMode === "retail"
    ? `Sample retail packs and illustrative ${activeMarket.currency} prices. Currency conversion is static, not live FX.`
    : "Wholesale path: select products for a buyer brief. No wholesale prices, minimum quantities or supply commitments are confirmed.";
  document.querySelector("#cart-title").textContent = buyerMode === "retail" ? "Your demo bag" : "Wholesale buyer brief";
  document.querySelector("#cart-action").textContent = buyerMode === "retail" ? "Try demo checkout" : "Continue to buyer brief";
  document.querySelector("#cart-disclaimer").textContent = buyerMode === "retail"
    ? "Sample subtotal only. Shipping, duties and taxes are not calculated."
    : "Illustrative product subtotal only. Final wholesale price, freight, duties and taxes require review.";
  document.querySelector("#open-cart .cart-label").textContent = buyerMode === "retail" ? "Your demo bag" : "Buyer brief";
  renderProducts();
  renderCart();
}

function updateMarket() {
  const oldCountry = activeMarket.country;
  activeMarket = markets[marketSelector.value] || markets.us;
  document.querySelector("#market-name").textContent = activeMarket.country;
  document.querySelector("#market-currency").textContent = activeMarket.currency;
  document.querySelector("#market-status").textContent = `This market preview uses static illustrative ${activeMarket.currency} conversion. It does not confirm product availability, route eligibility, stock or delivery.`;
  document.querySelector("#mode-note").textContent = buyerMode === "retail"
    ? `Sample retail packs and illustrative ${activeMarket.currency} prices. Currency conversion is static, not live FX.`
    : "Wholesale path: select products for a buyer brief. No wholesale prices, minimum quantities or supply commitments are confirmed.";
  const destination = document.querySelector("#buyer-destination");
  if (!destination.value.trim() || destination.value.trim() === oldCountry) destination.value = activeMarket.country;
  renderProducts();
  renderCart();
}

function renderCart() {
  const selection = getSelectionSummary();
  const units = selection.reduce((sum, item) => sum + item.quantity, 0);
  const totalUsd = selection.reduce((sum, item) => sum + item.product.priceUsdKg * item.packKg * item.quantity, 0);
  cartCount.textContent = String(units);
  cartSubtotal.textContent = formatPrice(totalUsd);
  cartAction.disabled = selection.length === 0;
  cartResult.textContent = "";
  if (!selection.length) {
    cartItems.innerHTML = '<p class="dialog-empty">Your demo bag is empty. Browse the produce to get started.</p>';
  } else {
    cartItems.innerHTML = selection.map((item) => {
      const lineTotal = item.product.priceUsdKg * item.packKg * item.quantity;
      return `<article class="cart-line">
        <div><strong>${escapeHtml(item.product.name)}</strong><small>${item.packKg} kg sample pack · ${formatPrice(item.product.priceUsdKg)} / kg</small></div>
        <span class="cart-line-price">${formatPrice(lineTotal)}</span>
        <label class="quantity-control">Packs <input type="number" min="1" max="99" step="1" value="${item.quantity}" data-quantity="${escapeHtml(item.key)}" aria-label="Number of ${escapeHtml(item.product.name)} packs"></label>
        <button class="remove-line" type="button" data-remove="${escapeHtml(item.key)}">Remove</button>
      </article>`;
    }).join("");
  }
  updateBriefSummary(selection);
}

function updateBriefSummary(selection = getSelectionSummary()) {
  const count = selection.length;
  document.querySelector("#brief-product-count").textContent = String(count);
  document.querySelector("#brief-product-list").textContent = count
    ? selection.map((item) => `${item.product.name} · ${item.packKg} kg × ${item.quantity}`).join("; ")
    : "Your selected produce will appear here.";
  document.querySelector("#clear-brief").hidden = count === 0;
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 2600);
}

function openCart() {
  cartResult.textContent = "";
  if (!cartDialog.open) cartDialog.showModal();
  document.body.classList.add("dialog-open");
}

function closeCart() {
  if (cartDialog.open) cartDialog.close();
  document.body.classList.remove("dialog-open");
}

function populateCategories() {
  const categories = [...new Set(products.map((product) => product.category))].sort();
  categoryFilter.insertAdjacentHTML("beforeend", categories.map((category) => `<option value="${escapeHtml(category)}">${escapeHtml(category)}</option>`).join(""));
}

categoryFilter.addEventListener("change", renderProducts);
searchInput.addEventListener("input", renderProducts);
marketSelector.addEventListener("change", updateMarket);

document.querySelectorAll("[data-mode]").forEach((button) => {
  button.addEventListener("click", () => {
    buyerMode = button.dataset.mode;
    updateMode();
  });
});

productGrid.addEventListener("change", (event) => {
  const select = event.target.closest("[data-pack]");
  if (!select) return;
  const product = products.find((entry) => entry.id === select.dataset.pack);
  if (!product) return;
  const packKg = Number(select.value);
  if (![1, 2, 5].includes(packKg)) return;
  selectedPackSizes.set(product.id, packKg);
  const price = product.priceUsdKg * packKg;
  document.querySelector(`[data-pack-price="${product.id}"]`).textContent = formatPrice(price);
  document.querySelector(`[data-add="${product.id}"]`).dataset.packKg = String(packKg);
  const unitLabel = document.querySelector(`[data-pack-price="${product.id}"]`).nextElementSibling;
  unitLabel.textContent = `${packKg} kg sample pack`;
});

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  const product = products.find((entry) => entry.id === button.dataset.add);
  const packKg = Number(button.dataset.packKg);
  if (!product || ![1, 2, 5].includes(packKg)) return;
  const key = productKey(product.id, packKg);
  const current = cart.get(key);
  cart.set(key, { key, productId: product.id, packKg, quantity: current ? current.quantity + 1 : 1 });
  renderCart();
  showToast(`${product.name} added to your ${buyerMode === "retail" ? "demo bag" : "buyer brief"}.`);
});

document.querySelector("#open-cart").addEventListener("click", openCart);
document.querySelector("#close-cart").addEventListener("click", closeCart);
cartDialog.addEventListener("click", (event) => {
  if (event.target === cartDialog) closeCart();
});
cartDialog.addEventListener("close", () => document.body.classList.remove("dialog-open"));

cartItems.addEventListener("change", (event) => {
  const input = event.target.closest("[data-quantity]");
  if (!input) return;
  const quantity = Number(input.value);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
    input.setCustomValidity("Enter a whole number from 1 to 99.");
    input.reportValidity();
    input.setCustomValidity("");
    const item = cart.get(input.dataset.quantity);
    input.value = String(item ? item.quantity : 1);
    return;
  }
  const item = cart.get(input.dataset.quantity);
  if (!item) return;
  item.quantity = quantity;
  cart.set(item.key, item);
  renderCart();
});

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("[data-remove]");
  if (!button) return;
  cart.delete(button.dataset.remove);
  renderCart();
});

document.querySelector("#clear-brief").addEventListener("click", () => {
  cart.clear();
  renderCart();
  renderProducts();
});

cartAction.addEventListener("click", () => {
  if (!cart.size) return;
  if (buyerMode === "wholesale") {
    closeCart();
    document.querySelector("#buyer-brief").scrollIntoView({ behavior: "smooth" });
    document.querySelector("#buyer-destination").focus({ preventScroll: true });
    return;
  }
  cartResult.textContent = "Retail checkout preview complete. No order was submitted and no payment was taken.";
});

document.querySelector("#buyer-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const selection = getSelectionSummary();
  const productSummary = selection.length
    ? selection.map((item) => `${item.product.name} (${item.packKg} kg × ${item.quantity})`).join(", ")
    : "No products selected yet";
  briefResult.textContent = `Demo brief preview for ${activeMarket.country}: ${productSummary}. This information stayed in your browser; nothing was transmitted or stored.`;
});

const menuToggle = document.querySelector("#menu-toggle");
const mainNav = document.querySelector(".main-nav");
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
  const imageWrap = image.closest(".product-image-wrap");
  imageWrap.classList.add("image-unavailable");
  image.hidden = true;
  const fallback = document.createElement("span");
  fallback.className = "photo-fallback";
  fallback.textContent = image.alt.replace(" produce photo illustration", "");
  imageWrap.append(fallback);
}, true);

populateCategories();
updateMarket();
updateMode();
