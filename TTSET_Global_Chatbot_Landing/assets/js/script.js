
/* Core site logic: products, grid, cart, checkout, forms */
const WHATSAPP_NUMBER = "237650055282";
const BUSINESS_NAME = "TTSET GLOBAL LTD";

// Simple store in memory
let PRODUCTS = [];
let CART = []; // {id, name, price_xaf, qty}

function fmtXAF(v){ return new Intl.NumberFormat('en-US').format(v) + " XAF"; }

// Set year
document.getElementById('year').textContent = new Date().getFullYear();

// Load products from JSON (with fallback)
async function loadProducts(){
  try{
    const res = await fetch('assets/data/products.json', {cache:'no-store'});
    if(!res.ok) throw new Error('NET');
    PRODUCTS = await res.json();
  }catch(e){
    console.warn("Using PRODUCTS_FALLBACK due to fetch error:", e.message);
    PRODUCTS = window.PRODUCTS_FALLBACK || [];
  }
  renderFilters();
  renderGrid(PRODUCTS);
}

function renderFilters(){
  const catSel = document.getElementById('filterCategory');
  const cats = [...new Set(PRODUCTS.map(p => p.category))].sort();
  cats.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c; opt.textContent = c;
    catSel.appendChild(opt);
  });
}

function productCard(p){
  return `
    <div class="col-12 col-sm-6 col-lg-4">
      <div class="card card-product h-100">
        <img src="${p.image}" class="card-img-top" alt="${p.name}">
        <div class="card-body d-flex flex-column">
          <div class="d-flex align-items-center justify-content-between mb-1">
            <span class="badge badge-cat">${p.category}</span>
            <span class="price">${fmtXAF(p.price_xaf)}</span>
          </div>
          <h6 class="card-title">${p.name}</h6>
          <p class="card-text small text-muted">${p.short_desc}</p>
          <div class="mt-auto d-flex gap-2">
            <button class="btn btn-outline-primary w-50" onclick="openProductModal('${p.id}')"><i class="bi bi-info-circle"></i> Details</button>
            <button class="btn btn-primary w-50" onclick="addToCart('${p.id}',1)"><i class="bi bi-cart-plus"></i> Add</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderGrid(list){
  const grid = document.getElementById('productGrid');
  grid.innerHTML = list.map(productCard).join('');
}

function openProductModal(id){
  const p = PRODUCTS.find(x => x.id === id); if(!p) return;
  document.getElementById('modalTitle').textContent = p.name;
  document.getElementById('modalDesc').textContent = p.short_desc;
  document.getElementById('modalSpecs').textContent = p.specs;
  document.getElementById('modalImage').src = p.image;
  document.getElementById('modalPrice').textContent = fmtXAF(p.price_xaf);
  const btn = document.getElementById('modalAddBtn');
  btn.onclick = () => addToCart(p.id,1);
  new bootstrap.Modal(document.getElementById('productModal')).show();
}

// Cart
function addToCart(id, qty=1){
  const p = PRODUCTS.find(x => x.id === id); if(!p) return;
  const existing = CART.find(x => x.id === id);
  if(existing){ existing.qty += qty; }
  else { CART.push({id:p.id, name:p.name, price_xaf:p.price_xaf, qty}); }
  updateCartUI();
  toast(`${p.name} added to cart.`);
}
function removeFromCart(id){
  CART = CART.filter(x => x.id !== id);
  updateCartUI();
}
function setQty(id, qty){
  const item = CART.find(x => x.id === id); if(!item) return;
  item.qty = Math.max(1, qty|0);
  updateCartUI();
}
function cartSubtotal(){ return CART.reduce((s,x)=>s + x.price_xaf * x.qty, 0); }
function updateCartUI(){
  const list = document.getElementById('cartItems');
  const count = CART.reduce((s,x)=>s+x.qty,0);
  document.getElementById('cartCount').textContent = count;
  const subtotal = cartSubtotal();
  document.getElementById('cartSubtotal').textContent = fmtXAF(subtotal);

  if(CART.length === 0){
    list.innerHTML = '<p class="text-muted text-center my-4">Your cart is empty.</p>';
    return;
  }
  list.innerHTML = CART.map(x => `
    <div class="d-flex align-items-start justify-content-between mb-3">
      <div>
        <div class="fw-semibold">${x.name}</div>
        <div class="small text-muted">${fmtXAF(x.price_xaf)}</div>
        <div class="d-flex align-items-center gap-2 mt-1">
          <button class="btn btn-sm btn-outline-secondary" onclick="setQty('${x.id}', ${x.qty-1})">−</button>
          <input class="form-control form-control-sm" style="width:64px" value="${x.qty}" onchange="setQty('${x.id}', this.value)">
          <button class="btn btn-sm btn-outline-secondary" onclick="setQty('${x.id}', ${x.qty+1})">+</button>
        </div>
      </div>
      <div class="text-end">
        <div class="fw-bold">${fmtXAF(x.price_xaf * x.qty)}</div>
        <button class="btn btn-sm btn-link text-danger" onclick="removeFromCart('${x.id}')"><i class="bi bi-trash"></i> Remove</button>
      </div>
    </div>
  `).join('');
}

// WhatsApp checkout
function composeOrderText(customer){
  const lines = [
    `Order from ${BUSINESS_NAME}`,
    `Customer: ${customer.name}`,
    `Phone: ${customer.phone}`,
    `Address: ${customer.address}`,
    ``,
    `Items:`
  ];
  CART.forEach(x => lines.push(`- ${x.name} x${x.qty} — ${fmtXAF(x.price_xaf)}`));
  lines.push(``);
  lines.push(`Subtotal: ${fmtXAF(cartSubtotal())}`);
  if(customer.notes){ lines.push(``); lines.push(`Notes: ${customer.notes}`); }
  return lines.join('\n');
}
function waCheckoutLink(text){ return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`; }

// UI helpers
function openCart(){ document.getElementById('cartDrawer').classList.add('open'); }
function closeCart(){ document.getElementById('cartDrawer').classList.remove('open'); }
function toast(msg){
  const el = document.createElement('div');
  el.className = 'position-fixed top-0 start-50 translate-middle-x p-3';
  el.style.zIndex = 2000;
  el.innerHTML = `<div class="toast align-items-center text-bg-dark border-0 show" role="alert"><div class="d-flex"><div class="toast-body">${msg}</div><button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button></div></div>`;
  document.body.appendChild(el);
  setTimeout(()=> el.remove(), 2500);
}

// Search & filters
function applyFilters(){
  const cat = document.getElementById('filterCategory').value.toLowerCase();
  const q = document.getElementById('searchInput').value.toLowerCase();
  const list = PRODUCTS.filter(p => {
    const byCat = !cat || p.category.toLowerCase() === cat;
    const byQ = !q || (p.name.toLowerCase().includes(q) || p.short_desc.toLowerCase().includes(q));
    return byCat && byQ;
  });
  renderGrid(list);
}

// Contact form (AJAX with graceful fallback)
(function(){
  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');
  if(!form) return;
  form.addEventListener('submit', async (e)=>{
    e.preventDefault();
    form.classList.add('was-validated');
    if(!form.checkValidity()) return;
    status.innerHTML = '<div class="alert alert-info">Sending...</div>';
    try{
      const res = await fetch(form.action, {method:'POST', body:new FormData(form), headers:{'Accept':'application/json'}});
      if(res.ok){
        status.innerHTML = '<div class="alert alert-success">Thanks! Your message has been sent.</div>';
        form.reset(); form.classList.remove('was-validated');
      }else{
        status.innerHTML = '<div class="alert alert-warning">Unable to send. Check Formspree ID in the form action.</div>';
      }
    }catch(err){
      status.innerHTML = '<div class="alert alert-danger">Network error. Please try again later.</div>';
    }
  });
})();

// Event bindings
window.addEventListener('DOMContentLoaded', () => {
  document.getElementById('year').textContent = new Date().getFullYear();
  document.getElementById('openCartBtn')?.addEventListener('click', openCart);
  document.getElementById('cartToggle')?.addEventListener('click', openCart);
  document.getElementById('closeCartBtn')?.addEventListener('click', closeCart);
  document.getElementById('checkoutBtn')?.addEventListener('click', () => {
    if(CART.length === 0){ toast('Your cart is empty.'); return; }
    new bootstrap.Modal(document.getElementById('checkoutModal')).show();
  });
  document.getElementById('openChatBtn')?.addEventListener('click', () => {
    document.getElementById('chatWidget').classList.add('open');
  });

  document.getElementById('filterCategory').addEventListener('change', applyFilters);
  document.getElementById('searchInput').addEventListener('input', applyFilters);

  // Pre-checkout form
  const checkoutForm = document.getElementById('checkoutForm');
  checkoutForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    checkoutForm.classList.add('was-validated');
    if(!checkoutForm.checkValidity()) return;
    const customer = {
      name: document.getElementById('custName').value.trim(),
      phone: document.getElementById('custPhone').value.trim(),
      address: document.getElementById('custAddress').value.trim(),
      notes: document.getElementById('custNotes').value.trim()
    };
    const text = composeOrderText(customer);
    window.open(waCheckoutLink(text), '_blank');
  });

  loadProducts();
});

// Public API for chatbot
window.CartAPI = {
  add: addToCart,
  remove: removeFromCart,
  setQty, getItems:()=>[...CART], subtotal: cartSubtotal, fmtXAF, checkoutLink: waCheckoutLink, composeOrderText
};

// Add to your existing script.js file
function saveOrderToAdmin(orderData) {
  try {
      // Get existing orders from localStorage
      let orders = JSON.parse(localStorage.getItem('ttsetOrders')) || [];
      
      // Create new order object
      const newOrder = {
          id: 'ORD' + String(orders.length + 1).padStart(3, '0'),
          customer: orderData.name || 'Customer',
          phone: orderData.phone || '',
          items: orderData.items || 'Multiple items',
          amount: orderData.amount || 0,
          status: 'pending',
          date: new Date().toISOString().split('T')[0],
          address: orderData.address || '',
          notes: orderData.notes || ''
      };
      
      // Add to orders array
      orders.unshift(newOrder);
      
      // Save back to localStorage
      localStorage.setItem('ttsetOrders', JSON.stringify(orders));
      
      console.log('Order saved to admin system:', newOrder.id);
  } catch (error) {
      console.error('Error saving order to admin system:', error);
  }
}

// Modify your existing checkout function to call saveOrderToAdmin
// Find your checkout function and add this line inside it:
// saveOrderToAdmin({
//   name: customerName,
//   phone: customerPhone,
//   items: cartItemsDescription,
//   amount: cartTotal,
//   address: customerAddress,
//   notes: customerNotes
// });
