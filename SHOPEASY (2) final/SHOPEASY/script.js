const $ = (s, ctx = document) => ctx.querySelector(s);
const $$ = (s, ctx = document) => [...ctx.querySelectorAll(s)];

/* --- YOUR PRODUCT DATA --- */
const products = [
  { id: 1, title: "Noise Cancelling Headphones", price: 1599, old: 1999, rating: 4.6, img: "https://resources.sevenoakssoundandvision.co.uk/images/Product/large/BW-PX8-BLK_2_.jpg", cat: "Electronics", desc: "Premium over-ear headphones." },
  { id: 2, title: "Smart Watch Pro X", price: 899, old: 1299, rating: 4.4, img: "https://images.priceoye.pk/x8-ultra-max-bluetooth-calling-watch-pakistan-priceoye-8tuv2.jpg", cat: "Electronics", desc: "AMOLED display, GPS." },
  { id: 3, title: "Minimal Sneakers", price: 2499, old: 3299, rating: 4.7, img: "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?q=80&w=1200&auto=format&fit=crop", cat: "Fashion", desc: "Lightweight everyday sneakers." },
  { id: 4, title: "Apple Wireless Headphones", price: 6899, old: 7499, rating: 4.5, img: "https://m.media-amazon.com/images/I/7120GgUKj3L.jpg", cat: "Electronics", desc: "Perfect for creators." },
  // ... (You can add the rest of your products here) ...
];

const categories = ["All", ...new Set(products.map((p) => p.cat))];
const state = { cat: "All", q: "", max: 30000, sort: "pop", cart: JSON.parse(localStorage.getItem("cart") || "[]") };
const money = (v) => `₹${v.toLocaleString("en-IN")}`;

function toast(msg) {
  const t = $("#toast");
  if(t) { t.textContent = msg; t.classList.add("show"); setTimeout(() => t.classList.remove("show"), 1400); }
  else { alert(msg); }
}

function saveCart() { localStorage.setItem("cart", JSON.stringify(state.cart)); }
function cartCount() { return state.cart.reduce((a, i) => a + i.qty, 0); }
function cartTotal() { return state.cart.reduce((a, i) => a + i.qty * i.price, 0); }

/* --- RENDER UI FUNCTIONS --- */
function renderPills() {
  const wrap = $("#categoryPills");
  if(!wrap) return;
  wrap.innerHTML = "";
  categories.forEach((c) => {
    const el = document.createElement("button");
    el.className = "pill" + (state.cat === c ? " active" : "");
    el.textContent = c;
    el.onclick = () => { state.cat = c; renderAll(); };
    wrap.appendChild(el);
  });
}

function productCard(p) {
  const card = document.createElement("div");
  card.className = "card";
  card.innerHTML = `<div class="thumb"><img src="${p.img}"></div><div class="body"><div class="title">${p.title}</div><div class="price"><span class="now">${money(p.price)}</span> <span class="old">${money(p.old)}</span></div><div class="rating">⭐ ${p.rating}</div><div class="actions"><button class="btn" data-id="${p.id}"><i class="fa-solid fa-plus"></i> Add</button><button class="btn btn-primary" data-buy="${p.id}">Buy</button></div></div>`;
  card.querySelector("[data-id]")?.addEventListener("click", () => addToCart(p));
  card.querySelector("[data-buy]")?.addEventListener("click", () => { addToCart(p); openCart(); });
  card.querySelector(".thumb").onclick = () => openQV(p);
  return card;
}

function renderGrids() {
  const grid = $("#productGrid");
  if(!grid) return;
  grid.innerHTML = "";
  let list = products.filter(p => (state.cat === "All" || p.cat === state.cat) && p.title.toLowerCase().includes(state.q.toLowerCase()) && p.price <= state.max);
  list.forEach(p => grid.appendChild(productCard(p)));
}

function renderCart() {
  const cItems = $("#cartItems");
  if(!cItems) return;
  $("#cartCount").textContent = cartCount();
  cItems.innerHTML = "";
  state.cart.forEach((item) => {
    const row = document.createElement("div");
    row.className = "cart-row";
    row.innerHTML = `<img src="${item.img}"><div><div style="font-weight:700">${item.title}</div><div class="muted">${money(item.price)}</div></div><div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px"><div style="display:flex;align-items:center;gap:6px"><button class="icon-btn" data-decrease>−</button><span>${item.qty}</span><button class="icon-btn" data-increase>+</button></div><button class="icon-btn" data-remove><i class="fa-regular fa-trash-can"></i></button></div>`;
    row.querySelector("[data-decrease]").onclick = () => { item.qty = Math.max(1, item.qty - 1); saveCart(); renderCart(); };
    row.querySelector("[data-increase]").onclick = () => { item.qty += 1; saveCart(); renderCart(); };
    row.querySelector("[data-remove]").onclick = () => { state.cart = state.cart.filter((x) => x.id !== item.id); saveCart(); renderCart(); };
    cItems.appendChild(row);
  });
  $("#cartTotal").textContent = money(cartTotal());
}

function addToCart(p) {
  const found = state.cart.find((i) => i.id === p.id);
  if (found) found.qty += 1; else state.cart.push({ id: p.id, title: p.title, price: p.price, img: p.img, qty: 1 });
  saveCart(); renderCart(); toast("Added to cart");
}

function openCart() { $("#cartDrawer").classList.add("open"); }
function closeCart() { $("#cartDrawer").classList.remove("open"); }
function openQV(p) { $("#qvImg").src = p.img; $("#qvTitle").textContent = p.title; $("#qvDesc").textContent = p.desc; $("#qvNow").textContent = money(p.price); $("#quickView").style.display = "grid"; }
function closeQV() { $("#quickView").style.display = "none"; }

/* --- EVENT LISTENERS --- */
$("#openCart").onclick = openCart;
$("#closeCart").onclick = closeCart;
$("#searchInput").addEventListener("input", (e) => { state.q = e.target.value; renderGrids(); });
$("#cartDrawer footer .btn-primary").onclick = processCheckout; // Attach Checkout Logic

function renderAll() { renderPills(); renderGrids(); renderCart(); }
renderAll();

/* --- CHECKOUT LOGIC FOR RENDER --- */
async function processCheckout() {
    if (state.cart.length === 0) { toast("Cart is empty!"); return; }
    
    const name = prompt("Enter your name to confirm order:");
    if (!name) return;

    try {
        // USE RELATIVE PATH (Crucial for Render)
        const res = await fetch('/place-order', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ customer_name: name, total: cartTotal(), items: JSON.stringify(state.cart) })
        });
        const data = await res.json();
        
        if (data.status === "success") {
            toast("Order Placed!");
            state.cart = []; saveCart(); renderCart(); closeCart();
        } else {
            alert("Error: " + data.message);
        }
    } catch (err) {
        console.error(err);
        alert("Server is waking up... please wait 30 seconds and try again.");
    }
}