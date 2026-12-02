let activeCategory = "All";
let discountRate = 0;
let payMethod = "upi";

function initLoginPage() {
  if (sessionStorage.getItem("cj_logged_in") === "true") {
    window.location.href = "all-items.html";
  }
}

function handleLogin(e) {
  e.preventDefault();
  const user = document.getElementById("login-user").value.trim();
  if (!user) return;
  sessionStorage.setItem("cj_logged_in", "true");
  sessionStorage.setItem("cj_user", user);
  window.location.href = "all-items.html";
}

function logoutUser() {
  sessionStorage.removeItem("cj_logged_in");
  window.location.href = "login.html";
}

function requireAuthAndInit(pageName) {
  if (sessionStorage.getItem("cj_logged_in") !== "true") {
    window.location.href = "login.html";
    return;
  }
  updateHeaderCartBadge();

  if (pageName === "menu") {
    renderChips();
    renderMenuGridPage();
  } else if (pageName === "all-items") {
    renderChips();
    renderAllItemsSelectionPage();
  } else if (pageName === "bill") {
    renderBillPage();
  } else if (pageName === "payment") {
    renderPaymentPage();
  } else if (pageName === "booking") {
    renderBookingPage();
  }
}

function updateHeaderCartBadge() {
  const cart = getSelectedCart();
  const totalQty = cart.reduce((sum, i) => sum + i.qty, 0);
  const badge = document.getElementById("nav-cart-count");
  if (badge) badge.textContent = totalQty;
}

function getCategoryIcon(category) {
  switch (category) {
    case "Teas": return "fa-mug-hot";
    case "Coffees": return "fa-coffee";
    case "Desserts": return "fa-ice-cream";
    case "Snacks": return "fa-cookie-bite";
    case "Cold Drinks": return "fa-glass-water";
    case "Food": return "fa-utensils";
    default: return "fa-utensils";
  }
}

function renderChips() {
  const categories = ["All", "Teas", "Coffees", "Desserts", "Snacks", "Cold Drinks", "Food"];
  const wrap = document.getElementById("category-chips");
  if (!wrap) return;
  wrap.innerHTML = categories.map(cat => `
    <button class="chip ${activeCategory === cat ? "active" : ""}" onclick="pickCategory('${cat}')">${cat}</button>
  `).join("");
}

function pickCategory(cat) {
  activeCategory = cat;
  renderChips();
  if (document.getElementById("menu-grid")) renderMenuGridPage();
  if (document.getElementById("all-items-tbody")) renderAllItemsSelectionPage();
}

function renderMenuGridPage() {
  const grid = document.getElementById("menu-grid");
  if (!grid) return;

  const items = getMenuData();
  const search = (document.getElementById("search-input")?.value || "").toLowerCase();
  const filtered = items.filter(i =>
    (activeCategory === "All" || i.category === activeCategory) &&
    i.name.toLowerCase().includes(search)
  );

  grid.innerHTML = filtered.map(item => {
    const picSrc = resolvePicUrl(item.pic);
    return `
      <div class="showcase-card">
        <div class="showcase-title-bar">
          <h3>${item.name}</h3>
          <span class="showcase-price-tag">₹${item.price}</span>
        </div>

        <div class="showcase-photo-slot">
          ${picSrc ? `
            <img src="${picSrc}" alt="${item.name}" class="item-user-photo" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
            <div class="photo-slot-empty" style="display:none;">
              <i class="fa-solid ${getCategoryIcon(item.category)}"></i>
              <span>Add photo in images/</span>
            </div>
          ` : `
            <div class="photo-slot-empty">
              <i class="fa-solid ${getCategoryIcon(item.category)}"></i>
              <span>Photo Slot (images/)</span>
            </div>
          `}
        </div>

        <div class="showcase-card-footer">
          <span class="showcase-cat-label">${item.category}</span>
          <button class="btn btn-primary btn-sm" onclick="changeAllItemQty(${item.id}, 1)">
            <i class="fa-solid fa-plus"></i> Add
          </button>
        </div>
      </div>
    `;
  }).join("");

  const cart = getSelectedCart();
  const count = cart.reduce((s, i) => s + i.qty, 0);
  const sub = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const sumEl = document.getElementById("menu-selected-summary");
  if (sumEl) sumEl.textContent = `${count} items (₹${sub.toFixed(2)})`;
}

function renderAllItemsSelectionPage() {
  const tbody = document.getElementById("all-items-tbody");
  if (!tbody) return;

  const allMenu = getMenuData();
  const countSpan = document.getElementById("total-menu-count");
  if (countSpan) countSpan.textContent = allMenu.length;

  const search = (document.getElementById("search-input")?.value || "").toLowerCase();
  const filtered = allMenu.filter(i =>
    (activeCategory === "All" || i.category === activeCategory) &&
    i.name.toLowerCase().includes(search)
  );

  const cart = getSelectedCart();

  tbody.innerHTML = filtered.map(item => {
    const inCart = cart.find(c => c.id === item.id);
    const qty = inCart ? inCart.qty : 0;
    const checked = qty > 0 ? "checked" : "";
    const lineTotal = item.price * qty;

    return `
      <tr>
        <td>
          <input type="checkbox" ${checked} onchange="toggleSelectItem(${item.id}, this.checked)">
        </td>
        <td>
          <span class="mini-cat-icon"><i class="fa-solid ${getCategoryIcon(item.category)}"></i></span>
          <strong>${item.name}</strong>
        </td>
        <td>${item.category}</td>
        <td>₹${item.price}</td>
        <td>
          <div class="qty-controls">
            <button class="qty-btn" onclick="changeAllItemQty(${item.id}, -1)">-</button>
            <span>${qty}</span>
            <button class="qty-btn" onclick="changeAllItemQty(${item.id}, 1)">+</button>
          </div>
        </td>
        <td><strong>₹${lineTotal.toFixed(2)}</strong></td>
      </tr>
    `;
  }).join("");

  const totalItems = cart.reduce((s, i) => s + i.qty, 0);
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  document.getElementById("all-items-count").textContent = totalItems;
  document.getElementById("all-items-subtotal").textContent = `₹${subtotal.toFixed(2)}`;
  updateHeaderCartBadge();
}

function toggleSelectItem(id, isChecked) {
  const items = getMenuData();
  const item = items.find(i => i.id === id);
  let cart = getSelectedCart();

  if (isChecked && item) {
    if (!cart.find(c => c.id === id)) {
      cart.push({ id: item.id, name: item.name, price: item.price, category: item.category, qty: 1 });
    }
  } else {
    cart = cart.filter(c => c.id !== id);
  }
  saveSelectedCart(cart);
  renderAllItemsSelectionPage();
}

function changeAllItemQty(id, delta) {
  const items = getMenuData();
  const item = items.find(i => i.id === id);
  let cart = getSelectedCart();
  const existing = cart.find(c => c.id === id);

  if (existing) {
    existing.qty += delta;
    if (existing.qty <= 0) cart = cart.filter(c => c.id !== id);
  } else if (delta > 0 && item) {
    cart.push({ id: item.id, name: item.name, price: item.price, category: item.category, qty: 1 });
  }

  saveSelectedCart(cart);
  if (document.getElementById("all-items-tbody")) renderAllItemsSelectionPage();
  if (document.getElementById("menu-grid")) renderMenuGridPage();
}

function clearAllSelectedItems() {
  saveSelectedCart([]);
  renderAllItemsSelectionPage();
}

function goToBillPage() {
  const cart = getSelectedCart();
  if (cart.length === 0) {
    alert("Pehle kam se kam ek item select karein.");
    return;
  }
  window.location.href = "bill.html";
}

function saveCustomerName() {
  const meta = getBillMeta();
  meta.customerName = document.getElementById("bill-customer-name").value;
  saveBillMetaData(meta);
  document.getElementById("bill-cust-display").textContent = meta.customerName.trim() || "Walk-in Customer";
}

function saveBillMeta() {
  const meta = getBillMeta();
  meta.customerName = document.getElementById("bill-customer-name").value;
  meta.orderType = document.getElementById("bill-order-type").value;
  meta.table = document.getElementById("bill-table-select").value;
  saveBillMetaData(meta);
}

function renderBillPage() {
  const meta = getBillMeta();
  const custInput = document.getElementById("bill-customer-name");
  const typeSel = document.getElementById("bill-order-type");
  const tblSel = document.getElementById("bill-table-select");

  if (custInput) custInput.value = meta.customerName || "";
  if (typeSel) typeSel.value = meta.orderType || "Dine-in";
  if (tblSel) tblSel.value = meta.table || "Table 1";
  document.getElementById("bill-cust-display").textContent = (meta.customerName || "").trim() || "Walk-in Customer";

  const cart = getSelectedCart();
  const list = document.getElementById("bill-items-list");
  if (cart.length === 0) {
    list.innerHTML = `<p class="muted-text">Koi item select nahi hai. <a href="all-items.html">1. Select Items</a> par jayein.</p>`;
  } else {
    list.innerHTML = cart.map(i => `
      <div class="pay-item-row">
        <span>${i.name} × ${i.qty}</span>
        <strong>₹${(i.price * i.qty).toFixed(2)}</strong>
      </div>
    `).join("");
  }
  recalcBillTotals();
}

function applyPromoCode() {
  const code = (document.getElementById("promo-input")?.value || "").trim().toUpperCase();
  const msg = document.getElementById("promo-message");
  if (code === "CHAI10") {
    discountRate = 0.1;
    localStorage.setItem("cj_discount_v3", "0.1");
    msg.style.color = "#16a34a";
    msg.textContent = "10% Discount Applied!";
  } else if (code === "TEATIME") {
    discountRate = 0.15;
    localStorage.setItem("cj_discount_v3", "0.15");
    msg.style.color = "#16a34a";
    msg.textContent = "15% Discount Applied!";
  } else {
    discountRate = 0;
    localStorage.setItem("cj_discount_v3", "0");
    msg.style.color = "#dc2626";
    msg.textContent = "Invalid Promo Code";
  }
  recalcBillTotals();
}

function getTotalsData() {
  const savedDisc = parseFloat(localStorage.getItem("cj_discount_v3") || "0") || discountRate;
  const cart = getSelectedCart();
  const sub = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const disc = sub * savedDisc;
  const gst = (sub - disc) * 0.05;
  return { sub, disc, gst, total: (sub - disc) + gst };
}

function recalcBillTotals() {
  const { sub, disc, gst, total } = getTotalsData();
  document.getElementById("bill-subtotal").textContent = `₹${sub.toFixed(2)}`;
  const discRow = document.getElementById("bill-discount-row");
  if (disc > 0) {
    discRow.style.display = "flex";
    document.getElementById("bill-discount").textContent = `-₹${disc.toFixed(2)}`;
  } else {
    discRow.style.display = "none";
  }
  document.getElementById("bill-gst").textContent = `₹${gst.toFixed(2)}`;
  document.getElementById("bill-grandtotal").textContent = `₹${total.toFixed(2)}`;
}

function goToPaymentPage() {
  const cart = getSelectedCart();
  if (cart.length === 0) {
    alert("Pehle 1. Select Items page se items select karein.");
    return;
  }
  const meta = getBillMeta();
  if (!(meta.customerName || "").trim()) {
    alert("Kripya Customer Name daalein.");
    document.getElementById("bill-customer-name")?.focus();
    return;
  }
  window.location.href = "payment.html";
}

function renderPaymentPage() {
  const meta = getBillMeta();
  const custEl = document.getElementById("pay-cust-display");
  if (custEl) custEl.textContent = (meta.customerName || "").trim() || "Walk-in Customer";

  const cart = getSelectedCart();
  const list = document.getElementById("payment-items-list");
  if (!list) return;

  if (cart.length === 0) {
    list.innerHTML = `<p class="muted-text">Koi item select nahi hai. <a href="all-items.html">1. Select Items</a> par jayein.</p>`;
  } else {
    list.innerHTML = cart.map(i => `
      <div class="pay-item-row">
        <span>${i.name} × ${i.qty}</span>
        <strong>₹${(i.price * i.qty).toFixed(2)}</strong>
      </div>
    `).join("");
  }

  const { sub, disc, gst, total } = getTotalsData();
  document.getElementById("pay-subtotal").textContent = `₹${sub.toFixed(2)}`;
  const discRow = document.getElementById("pay-discount-row");
  if (disc > 0) {
    discRow.style.display = "flex";
    document.getElementById("pay-discount").textContent = `-₹${disc.toFixed(2)}`;
  } else {
    discRow.style.display = "none";
  }
  document.getElementById("pay-gst").textContent = `₹${gst.toFixed(2)}`;
  document.getElementById("pay-grandtotal").textContent = `₹${total.toFixed(2)}`;
  updateCashReturn();
}

function switchPaymentTab(method) {
  payMethod = method;
  document.querySelectorAll(".pay-tab").forEach(t => t.classList.toggle("active", t.dataset.method === method));
  document.querySelectorAll(".pay-panel").forEach(p => p.classList.toggle("active", p.id === `pay-panel-${method}`));
}

function setQuickCashAmount(val) {
  document.getElementById("cash-given-input").value = val;
  updateCashReturn();
}

function updateCashReturn() {
  const { total } = getTotalsData();
  const given = parseFloat(document.getElementById("cash-given-input")?.value) || 0;
  const retEl = document.getElementById("cash-return-val");
  if (retEl) retEl.textContent = `₹${Math.max(0, given - total).toFixed(2)}`;
}

function completePaymentBill() {
  const cart = getSelectedCart();
  if (cart.length === 0) {
    alert("Pehle 1. Select Items page se items select karein.");
    return;
  }

  const { total } = getTotalsData();
  const meta = getBillMeta();
  const custName = (meta.customerName || "").trim() || "Walk-in Customer";

  document.getElementById("r-date").textContent = new Date().toLocaleDateString();
  document.getElementById("r-id").textContent = `#${Math.floor(1000 + Math.random() * 9000)}`;
  document.getElementById("r-customer").textContent = custName;
  document.getElementById("r-mode").textContent = payMethod.toUpperCase();
  document.getElementById("r-booking").textContent = meta.orderType === "Dine-in" ? `${meta.orderType} (${meta.table})` : meta.orderType;
  document.getElementById("r-items").innerHTML = cart.map(i => `
    <div class="r-line"><span>${i.name} × ${i.qty}</span><span>₹${(i.price * i.qty).toFixed(2)}</span></div>
  `).join("");
  document.getElementById("r-total").textContent = `₹${total.toFixed(2)}`;
  document.getElementById("receipt-box").style.display = "block";

  saveSelectedCart([]);
  localStorage.setItem("cj_discount_v3", "0");
  updateHeaderCartBadge();
}

function renderBookingPage() {
  const grid = document.getElementById("booking-table-grid");
  const tables = getTablesData();
  if (grid) {
    grid.innerHTML = tables.map(t => `
      <div class="table-card ${t.status}">
        <h4>Table #${t.id}</h4>
        <p class="muted-text" style="margin-bottom:8px;">${t.status === "booked" ? "Occupied" : "Free"}</p>
        <button class="btn btn-outline btn-sm" onclick="toggleBookingTable(${t.id})">
          ${t.status === "booked" ? "Mark Free" : "Mark Occupied"}
        </button>
      </div>
    `).join("");
  }

  const saved = getBookingInfo();
  if (saved.guest) {
    const conf = document.getElementById("booking-confirmation");
    conf.style.display = "block";
    conf.textContent = `Current Booking: ${saved.orderType} (${saved.table}) — ${saved.guest} [${saved.slot}]`;
  }
  toggleBookingTableField();
}

function toggleBookingTable(id) {
  const tables = getTablesData();
  const tbl = tables.find(t => t.id === id);
  if (tbl) {
    tbl.status = tbl.status === "booked" ? "free" : "booked";
    saveTablesData(tables);
    renderBookingPage();
  }
}

function toggleBookingTableField() {
  const mode = document.getElementById("booking-order-type")?.value;
  const grp = document.getElementById("booking-table-group");
  if (grp) grp.style.display = mode === "Dine-in" ? "block" : "none";
}

function handleBookingSubmit(e) {
  e.preventDefault();
  const orderType = document.getElementById("booking-order-type").value;
  const table = orderType === "Dine-in" ? document.getElementById("booking-table-select").value : "N/A";
  const guest = document.getElementById("booking-guest-name").value.trim();
  const slot = document.getElementById("booking-slot").value.trim();

  const info = { orderType, table, guest, slot };
  saveBookingInfo(info);

  const conf = document.getElementById("booking-confirmation");
  conf.style.display = "block";
  conf.textContent = `Booking Saved: ${orderType} (${table}) — ${guest} [${slot}]`;
}