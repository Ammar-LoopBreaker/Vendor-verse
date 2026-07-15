/* =========================================================
   Vendor Verse — App logic
   Sections: Data / State / Helpers / Chips / Vendors / Items /
   Cart / Orders / Toast / Search / Join form / Nav / Reveal / Init
   ========================================================= */
(function () {
  "use strict";

  /* ---------------- Data ---------------- */
  var categories = [
    { key: "all", label: "All stalls", icon: "🍽️", color: "#F2A93B" },
    { key: "chaat", label: "Chaat", icon: "🥘", color: "#E85D75" },
    { key: "grill", label: "Grill & BBQ", icon: "🔥", color: "#FF6B35" },
    { key: "noodles", label: "Noodles", icon: "🍜", color: "#F4B740" },
    { key: "desserts", label: "Desserts", icon: "🍮", color: "#C05299" },
    { key: "drinks", label: "Drinks", icon: "🥤", color: "#2FA79B" }
  ];

  var vendors = [
    { id: 1, name: "Rico's Tacos", cuisine: "Mexican street tacos", category: "grill", rating: 4.8, reviews: 326, distance: 0.4, open: true, avgPrice: 120, emoji: "🌮" },
    { id: 2, name: "Delhi Chaat Junction", cuisine: "Indian street food", category: "chaat", rating: 4.9, reviews: 512, distance: 0.6, open: true, avgPrice: 60, emoji: "🥘" },
    { id: 3, name: "Mama Chen's Wok", cuisine: "Chinese noodles", category: "noodles", rating: 4.7, reviews: 288, distance: 0.9, open: false, avgPrice: 140, emoji: "🍜" },
    { id: 4, name: "Grill & Chill BBQ", cuisine: "American barbecue", category: "grill", rating: 4.6, reviews: 194, distance: 1.2, open: true, avgPrice: 200, emoji: "🍖" },
    { id: 5, name: "Sweet Ganesh Desserts", cuisine: "Indian sweets", category: "desserts", rating: 4.9, reviews: 410, distance: 0.5, open: true, avgPrice: 50, emoji: "🍮" },
    { id: 6, name: "Fresh Press Juices", cuisine: "Juices & drinks", category: "drinks", rating: 4.5, reviews: 150, distance: 0.3, open: true, avgPrice: 60, emoji: "🥤" },
    { id: 7, name: "Bangkok Night Wok", cuisine: "Thai street food", category: "noodles", rating: 4.8, reviews: 245, distance: 1.4, open: true, avgPrice: 130, emoji: "🍢" },
    { id: 8, name: "Coastal Corn & Char", cuisine: "Grilled corn & snacks", category: "grill", rating: 4.4, reviews: 98, distance: 1.0, open: false, avgPrice: 70, emoji: "🌽" }
  ];

  var items = [
    { id: 101, name: "Loaded Street Tacos", vendor: "Rico's Tacos", category: "grill", price: 120, emoji: "🌮" },
    { id: 102, name: "Pani Puri (6 pcs)", vendor: "Delhi Chaat Junction", category: "chaat", price: 40, emoji: "🥟" },
    { id: 103, name: "Spicy Dan Dan Noodles", vendor: "Mama Chen's Wok", category: "noodles", price: 140, emoji: "🍜" },
    { id: 104, name: "Smoked Brisket Bowl", vendor: "Grill & Chill BBQ", category: "grill", price: 220, emoji: "🍖" },
    { id: 105, name: "Gulab Jamun (4 pcs)", vendor: "Sweet Ganesh Desserts", category: "desserts", price: 60, emoji: "🍮" },
    { id: 106, name: "Mango Lassi", vendor: "Fresh Press Juices", category: "drinks", price: 70, emoji: "🥭" },
    { id: 107, name: "Bhel Puri", vendor: "Delhi Chaat Junction", category: "chaat", price: 50, emoji: "🥗" },
    { id: 108, name: "Grilled Skewers (3)", vendor: "Grill & Chill BBQ", category: "grill", price: 110, emoji: "🍢" },
    { id: 109, name: "Pad Thai Cup", vendor: "Bangkok Night Wok", category: "noodles", price: 130, emoji: "🍤" },
    { id: 110, name: "Kulfi Stick", vendor: "Sweet Ganesh Desserts", category: "desserts", price: 40, emoji: "🍡" }
  ];

  /* ---------------- State ---------------- */
  var state = {
    category: "all",
    search: "",
    sort: "recommended",
    favoritesOnly: false,
    favorites: {},   // vendorId -> true
    cart: {},        // itemId -> { qty, item }
    orders: []        // placed order objects
  };
  var orderSeq = 1028;

  /* ---------------- Helpers ---------------- */
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var money = function (n) { return "₹" + Math.round(n); };
  function categoryColor(key) {
    for (var i = 0; i < categories.length; i++) {
      if (categories[i].key === key) return categories[i].color;
    }
    return "#F2A93B";
  }
  function findItem(id) {
    for (var i = 0; i < items.length; i++) { if (items[i].id === id) return items[i]; }
    return null;
  }

  /* ---------------- Chips ---------------- */
  var chipsWrap = $("#categoryChips");
  categories.forEach(function (c) {
    var chip = document.createElement("button");
    chip.className = "chip" + (c.key === state.category ? " active" : "");
    chip.dataset.key = c.key;
    chip.style.setProperty("--chip-color", c.color);
    chip.innerHTML = "<span>" + c.icon + "</span>" + c.label;
    chip.addEventListener("click", function () {
      state.category = c.key;
      chipsWrap.querySelectorAll(".chip").forEach(function (el) { el.classList.remove("active"); });
      chip.classList.add("active");
      renderVendors();
      renderItems();
    });
    chipsWrap.appendChild(chip);
  });

  /* ---------------- Favorites & sort controls ---------------- */
  var favToggle = $("#favToggle");
  favToggle.addEventListener("click", function () {
    state.favoritesOnly = !state.favoritesOnly;
    favToggle.classList.toggle("active", state.favoritesOnly);
    renderVendors();
  });

  var sortSelect = $("#sortSelect");
  sortSelect.addEventListener("change", function () {
    state.sort = sortSelect.value;
    renderVendors();
  });

  function toggleFavorite(vendorId) {
    if (state.favorites[vendorId]) { delete state.favorites[vendorId]; }
    else { state.favorites[vendorId] = true; }
    renderVendors();
  }

  function sortVendors(list) {
    var copy = list.slice();
    if (state.sort === "rating") copy.sort(function (a, b) { return b.rating - a.rating; });
    else if (state.sort === "distance") copy.sort(function (a, b) { return a.distance - b.distance; });
    else if (state.sort === "price") copy.sort(function (a, b) { return a.avgPrice - b.avgPrice; });
    return copy;
  }

  /* ---------------- Render: vendors ---------------- */
  var vendorGrid = $("#vendorGrid");
  function renderVendors() {
    var q = state.search.trim().toLowerCase();
    var list = vendors.filter(function (v) {
      var catOk = state.category === "all" || v.category === state.category;
      var searchOk = !q || v.name.toLowerCase().indexOf(q) > -1 || v.cuisine.toLowerCase().indexOf(q) > -1;
      var favOk = !state.favoritesOnly || state.favorites[v.id];
      return catOk && searchOk && favOk;
    });
    list = sortVendors(list);

    vendorGrid.innerHTML = "";
    if (!list.length) {
      var msg = state.favoritesOnly ? "No favorites yet — tap the heart on a stall you like." : "No stalls match that search yet — try another craving.";
      vendorGrid.innerHTML = '<p style="color:var(--umber-soft);grid-column:1/-1;">' + msg + "</p>";
      return;
    }

    list.forEach(function (v) {
      var accent = categoryColor(v.category);
      var isFav = !!state.favorites[v.id];
      var card = document.createElement("article");
      card.className = "vendor-card";
      card.style.setProperty("--accent", accent);
      card.innerHTML =
        '<div class="awning"></div>' +
        '<div class="vcard-media">' + v.emoji +
          '<button class="fav-btn' + (isFav ? " active" : "") + '" aria-label="Toggle favorite">' + (isFav ? "♥" : "♡") + "</button>" +
          '<span class="status-pill ' + (v.open ? "open" : "closed") + '">' + (v.open ? "Open now" : "Closed") + "</span>" +
        "</div>" +
        '<div class="vcard-body">' +
          "<h3>" + v.name + "</h3>" +
          '<p class="vcard-cuisine">' + v.cuisine + "</p>" +
          '<div class="vcard-meta">' +
            '<span class="rating"><span class="star">★</span>' + v.rating + "</span>" +
            "<span>" + v.reviews + " reviews</span>" +
            "<span>" + v.distance + " mi</span>" +
          "</div>" +
          '<div class="vcard-foot">' +
            '<span class="price-tag">' + money(v.avgPrice) + " avg</span>" +
            '<button class="btn btn-outline btn-sm view-menu">View menu</button>' +
          "</div>" +
        "</div>";

      card.querySelector(".fav-btn").addEventListener("click", function (e) {
        e.stopPropagation();
        toggleFavorite(v.id);
      });
      card.querySelector(".view-menu").addEventListener("click", function () {
        state.category = v.category;
        chipsWrap.querySelectorAll(".chip").forEach(function (el) {
          el.classList.toggle("active", el.dataset.key === v.category);
        });
        renderItems();
        document.getElementById("items").scrollIntoView({ behavior: "smooth" });
      });
      vendorGrid.appendChild(card);
    });
    observeReveal(vendorGrid.querySelectorAll(".vendor-card"));
  }

  /* ---------------- Render: items ---------------- */
  var itemGrid = $("#itemGrid");
  function renderItems() {
    var list = items.filter(function (it) {
      return state.category === "all" || it.category === state.category;
    });
    itemGrid.innerHTML = "";
    if (!list.length) {
      itemGrid.innerHTML = '<p style="color:var(--umber-soft);grid-column:1/-1;">Nothing in this category right now.</p>';
      return;
    }
    list.forEach(function (it) {
      var accent = categoryColor(it.category);
      var card = document.createElement("div");
      card.className = "item-card";
      card.style.setProperty("--accent", accent);
      card.innerHTML =
        '<div class="item-emoji">' + it.emoji + "</div>" +
        '<div class="item-info">' +
          "<h4>" + it.name + "</h4>" +
          "<p>" + it.vendor + "</p>" +
          '<div class="item-row">' +
            '<span class="item-price">' + money(it.price) + "</span>" +
            '<div class="qty-slot" data-id="' + it.id + '"></div>' +
          "</div>" +
        "</div>";
      itemGrid.appendChild(card);
      renderQtySlot(it.id);
    });
    observeReveal(itemGrid.querySelectorAll(".item-card"));
  }

  function renderQtySlot(id) {
    var slot = itemGrid.querySelector('.qty-slot[data-id="' + id + '"]');
    if (!slot) return;
    var qty = state.cart[id] ? state.cart[id].qty : 0;
    if (qty === 0) {
      slot.innerHTML = '<button class="add-btn" aria-label="Add to ticket">+</button>';
      slot.querySelector(".add-btn").addEventListener("click", function () { addToCart(id); });
    } else {
      slot.innerHTML =
        '<div class="stepper">' +
          '<button class="dec" aria-label="Remove one">−</button>' +
          "<span>" + qty + "</span>" +
          '<button class="inc" aria-label="Add one">+</button>' +
        "</div>";
      slot.querySelector(".dec").addEventListener("click", function () { changeQty(id, -1); });
      slot.querySelector(".inc").addEventListener("click", function () { changeQty(id, 1); });
    }
  }

  function addToCart(id) {
    var it = findItem(id);
    if (!it) return;
    state.cart[id] = { qty: 1, item: it };
    renderQtySlot(id);
    renderCart();
    showToast(it.name + " added to your ticket");
  }

  function changeQty(id, delta) {
    if (!state.cart[id]) return;
    state.cart[id].qty += delta;
    if (state.cart[id].qty <= 0) { delete state.cart[id]; }
    renderQtySlot(id);
    renderCart();
  }

  /* ---------------- Cart drawer ---------------- */
  var cartItemsEl = $("#cartItems");
  var cartCountEl = $("#cartCount");

  function renderCart() {
    var ids = Object.keys(state.cart);
    var totalQty = 0, subtotal = 0;
    cartItemsEl.innerHTML = "";
    if (!ids.length) {
      cartItemsEl.innerHTML = '<div class="cart-empty"><div class="em">🧾</div>No items yet — add something tasty.</div>';
    } else {
      ids.forEach(function (id) {
        var entry = state.cart[id];
        totalQty += entry.qty;
        subtotal += entry.qty * entry.item.price;
        var line = document.createElement("div");
        line.className = "cart-line";
        line.innerHTML =
          '<div class="item-emoji">' + entry.item.emoji + "</div>" +
          '<div class="cart-line-info">' +
            "<h5>" + entry.item.name + "</h5>" +
            "<span>" + entry.qty + " × " + money(entry.item.price) + "</span>" +
          "</div>" +
          '<div class="stepper">' +
            '<button class="dec" aria-label="Remove one">−</button>' +
            "<span>" + entry.qty + "</span>" +
            '<button class="inc" aria-label="Add one">+</button>' +
          "</div>";
        line.querySelector(".dec").addEventListener("click", function () { changeQty(id, -1); });
        line.querySelector(".inc").addEventListener("click", function () { changeQty(id, 1); });
        cartItemsEl.appendChild(line);
      });
    }
    cartCountEl.textContent = totalQty;
    var fee = subtotal > 0 ? Math.max(10, Math.round(subtotal * 0.05)) : 0;
    $("#sumSubtotal").textContent = money(subtotal);
    $("#sumFee").textContent = money(fee);
    $("#sumTotal").textContent = money(subtotal + fee);
  }

  var overlay = $("#overlay");
  var cartDrawer = $("#cartDrawer");
  function openCart() { overlay.classList.add("show"); cartDrawer.classList.add("show"); }
  function closeCart() { overlay.classList.remove("show"); cartDrawer.classList.remove("show"); }
  $("#cartOpenBtn").addEventListener("click", openCart);
  $("#cartCloseBtn").addEventListener("click", closeCart);
  overlay.addEventListener("click", closeCart);

  $("#checkoutBtn").addEventListener("click", function () {
    var ids = Object.keys(state.cart);
    if (!ids.length) {
      showToast("Add something to your ticket first");
      return;
    }
    var subtotal = 0;
    var orderItems = ids.map(function (id) {
      var entry = state.cart[id];
      subtotal += entry.qty * entry.item.price;
      return { name: entry.item.name, qty: entry.qty, price: entry.item.price };
    });
    var fee = Math.max(10, Math.round(subtotal * 0.05));
    var note = $("#orderNote").value.trim();
    orderSeq += 1;

    var order = {
      id: "VV-" + orderSeq,
      time: new Date(),
      items: orderItems,
      total: subtotal + fee,
      note: note,
      status: "preparing"
    };
    state.orders.unshift(order);

    state.cart = {};
    $("#orderNote").value = "";
    renderCart();
    renderItems();
    renderOrders();
    closeCart();
    showToast("Order " + order.id + " placed — preparing now!");

    setTimeout(function () {
      order.status = "ready";
      renderOrders();
      showToast(order.id + " is ready for pickup 🎉");
    }, 9000);
  });

  /* ---------------- Orders ---------------- */
  var orderListEl = $("#orderList");
  var ordersCountEl = $("#ordersCount");

  function formatTime(d) {
    var h = d.getHours(), m = d.getMinutes();
    var ampm = h >= 12 ? "PM" : "AM";
    h = h % 12; if (h === 0) h = 12;
    var mm = m < 10 ? "0" + m : m;
    return h + ":" + mm + " " + ampm;
  }

  function renderOrders() {
    ordersCountEl.textContent = state.orders.length;
    orderListEl.innerHTML = "";
    if (!state.orders.length) {
      orderListEl.innerHTML = '<div class="order-empty"><div class="em">📦</div>No orders yet — your placed tickets will show up here.</div>';
      return;
    }
    state.orders.forEach(function (order) {
      var summary = order.items.map(function (it) { return it.qty + "× " + it.name; }).join(", ");
      var card = document.createElement("div");
      card.className = "order-card";
      card.innerHTML =
        '<div class="order-top">' +
          '<div><span class="order-id">#' + order.id + "</span> &nbsp; <span class=\"order-time\">" + formatTime(order.time) + "</span></div>" +
          '<span class="order-status ' + order.status + '">' + (order.status === "ready" ? "Ready for pickup" : "Preparing") + "</span>" +
        "</div>" +
        '<div class="order-items">' + summary + "</div>" +
        '<div class="order-bottom">' +
          '<span class="order-total">' + money(order.total) + "</span>" +
          (order.note ? '<span class="order-note">"' + order.note + '"</span>' : "<span></span>") +
        "</div>";
      orderListEl.appendChild(card);
    });
  }

  $("#ordersNavBtn").addEventListener("click", function () {
    document.getElementById("orders").scrollIntoView({ behavior: "smooth" });
  });

  /* ---------------- Toast ---------------- */
  var toastEl = $("#toast");
  var toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2600);
  }

  /* ---------------- Search ---------------- */
  $("#searchBtn").addEventListener("click", function () {
    state.search = $("#searchInput").value;
    renderVendors();
    document.getElementById("vendors").scrollIntoView({ behavior: "smooth" });
  });
  $("#searchInput").addEventListener("keydown", function (e) {
    if (e.key === "Enter") { $("#searchBtn").click(); }
  });

  /* ---------------- Vendor join form ---------------- */
  function joinAction() { showToast("Thanks — we'll be in touch soon!"); }
  $("#joinSubmit").addEventListener("click", joinAction);
  $("#joinTop").addEventListener("click", function (e) {
    e.preventDefault();
    document.getElementById("sell").scrollIntoView({ behavior: "smooth" });
  });

  /* ---------------- Mobile nav ---------------- */
  var navLinks = $("#navLinks");
  $("#menuToggle").addEventListener("click", function () { navLinks.classList.toggle("open"); });
  navLinks.querySelectorAll("a").forEach(function (a) {
    a.addEventListener("click", function () { navLinks.classList.remove("open"); });
  });

  /* ---------------- Sticky header shadow ---------------- */
  var header = $("#siteHeader");
  window.addEventListener("scroll", function () {
    header.classList.toggle("scrolled", window.scrollY > 8);
  });

  /* ---------------- Reveal on scroll ---------------- */
  var revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  function observeReveal(nodeList) {
    nodeList.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------------- Init ---------------- */
  renderVendors();
  renderItems();
  renderCart();
  renderOrders();
})();
