// Edit this list to change the menu
const MENU = [
  { id: 1, name: "Caramel Macchiato", cat: "Coffee", price: 240, emoji: "☕", tag: "Bestseller", customizable: true, desc: "Rich espresso layered with steamed milk and house caramel drizzle." },
  { id: 2, name: "Iced Pour-Over", cat: "Coffee", price: 210, emoji: "🧊", tag: "Single Origin", customizable: true, desc: "Chilled Ethiopian roast brewed slowly for crisp citrus notes." },
  { id: 3, name: "Classic Cappuccino", cat: "Coffee", price: 190, emoji: "🤎", tag: "", customizable: true, desc: "Double ristretto shot topped with velvety microfoam." },
  { id: 4, name: "Ceremonial Iced Matcha", cat: "Tea", price: 260, emoji: "🍵", tag: "Antioxidant", customizable: true, desc: "First-harvest Uji matcha whisked gently over ice." },
  { id: 5, name: "Spiced Masala Chai", cat: "Tea", price: 150, emoji: "🫖", tag: "House Special", customizable: true, desc: "Assam black tea simmered with cardamom, ginger & cinnamon." },
  { id: 6, name: "Butter Croissant", cat: "Bakery", price: 165, emoji: "🥐", tag: "Freshly Baked", customizable: false, desc: "Flaky, golden 27-layer French pastry served warm." },
  { id: 7, name: "Blueberry Muffin", cat: "Bakery", price: 175, emoji: "🧁", tag: "", customizable: false, desc: "Moist vanilla crumb bursting with wild blueberries & streusel." },
  { id: 8, name: "Avocado Sourdough Toast", cat: "Savory", price: 290, emoji: "🥑", tag: "Chef's Pick", customizable: false, desc: "Smashed avocado, chili flakes, microgreens & feta on sourdough." },
  { id: 9, name: "Pesto Panini", cat: "Savory", price: 270, emoji: "🥪", tag: "Hot Press", customizable: false, desc: "Grilled ciabatta with basil pesto, mozzarella & roasted tomato." }
];

const cart = {};          // { itemId: quantity }
let category = "All";
const $ = id => document.getElementById(id);
const money = n => "₹" + n.toFixed(2);

function renderCategories() {
  const cats = ["All", ...new Set(MENU.map(i => i.cat))];
  $("categories").innerHTML = cats.map(c =>
    `<button class="${c === category ? "active" : ""}" data-cat="${c}">${c}</button>`).join("");
}

function renderMenu() {
  const q = $("search").value.toLowerCase();
  const list = MENU.filter(i =>
    (category === "All" || i.cat === category) && i.name.toLowerCase().includes(q));
  $("menu").innerHTML = list.map(i => `
    <div class="item">
      <div class="emoji">${i.emoji}</div>
      <div><h3>${i.name}</h3><p>${i.desc}</p></div>
      <button data-add="${i.id}">Add ${money(i.price)}</button>
    </div>`).join("") || "<p>No items found. Try another word.</p>";
}

function getBill() {
  const subtotal = Object.entries(cart).reduce((sum, [id, qty]) =>
    sum + MENU.find(i => i.id == id).price * qty, 0);
  const discount = $("promo").value.trim().toUpperCase() === "CAFE10" ? subtotal * 0.10 : 0;
  const tax = (subtotal - discount) * 0.05;
  return { subtotal, discount, tax, total: subtotal - discount + tax };
}

function renderCart() {
  $("cart").innerHTML = Object.entries(cart).map(([id, qty]) => {
    const item = MENU.find(i => i.id == id);
    return `<li><span>${item.name}</span>
      <span><button data-id="${id}" data-step="-1" aria-label="Remove one">−</button>
      ${qty}
      <button data-id="${id}" data-step="1" aria-label="Add one">+</button></span></li>`;
  }).join("") || "<li>Add something from the menu.</li>";

  const b = getBill();
  $("bill").innerHTML = `
    <div class="line"><span>Subtotal</span><span>${money(b.subtotal)}</span></div>
    <div class="line"><span>Discount</span><span>−${money(b.discount)}</span></div>
    <div class="line"><span>GST (5%)</span><span>${money(b.tax)}</span></div>
    <div class="line total"><span>Total</span><span>${money(b.total)}</span></div>`;
}

function changeQty(id, step) {
  cart[id] = (cart[id] || 0) + step;
  if (cart[id] <= 0) delete cart[id];
  renderCart();
}

function placeOrder() {
  if (!Object.keys(cart).length) return alert("Add at least one item first.");
  const b = getBill();
  const lines = Object.entries(cart).map(([id, qty]) => {
    const item = MENU.find(i => i.id == id);
    return `${qty} x ${item.name}  ${money(item.price * qty)}`;
  });
  // textContent keeps typed names from being read as HTML
  $("receiptText").textContent = [
    "BREW & HEARTH CAFE",
    new Date().toLocaleString(),
    `${$("table").value} | ${$("guest").value || "Guest"}`,
    "", ...lines, "",
    `Subtotal: ${money(b.subtotal)}`,
    `Discount: ${money(b.discount)}`,
    `GST: ${money(b.tax)}`,
    `TOTAL: ${money(b.total)} (${$("payment").value})`,
    "", "Thank you, visit again!"
  ].join("\n");
  $("receipt").showModal();
  Object.keys(cart).forEach(id => delete cart[id]);
  $("guest").value = $("promo").value = "";
  renderCart();
}

document.addEventListener("click", e => {
  const d = e.target.dataset;
  if (d.cat) { category = d.cat; renderCategories(); renderMenu(); }
  if (d.add) changeQty(d.add, 1);
  if (d.step) changeQty(d.id, Number(d.step));
});
$("search").addEventListener("input", renderMenu);
$("promo").addEventListener("input", renderCart);
$("order").addEventListener("click", placeOrder);

renderCategories();
renderMenu();
renderCart();

document.querySelectorAll("[data-request]").forEach(btn => btn.addEventListener("click", () => {
  const r = btn.dataset.request;
  $("requestMsg").textContent = r === "Wi-Fi"
    ? "📶 Wi-Fi: BrewHearth_5G | Password: freshroast2026"
    : `🔔 Request sent to staff: ${r} (${$("table").value})`;
}));

