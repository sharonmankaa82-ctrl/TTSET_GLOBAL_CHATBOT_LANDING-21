// chatbot.js – Enhanced AI‑like chatbot for TTSET GLOBAL
// Answers customer questions about products, prices, delivery, payments, returns, warranty, deals, and more.

// ----- Core chatbot object -----
const chat = {
  widget: null,
  body: null,
  input: null,
  sendBtn: null,
  closeBtn: null,
  quickBtns: []
};

// ----- Initialisation -----
function chatInit() {
  chat.widget = document.getElementById('chatWidget');
  chat.body = document.getElementById('chatBody');
  chat.input = document.getElementById('chatInput');
  chat.sendBtn = document.getElementById('chatSend');
  chat.closeBtn = document.getElementById('closeChatBtn');

  if (!chat.widget || !chat.body || !chat.input) return;

  chat.sendBtn.addEventListener('click', () => chatSend());
  chat.input.addEventListener('keydown', (e) => { if (e.key === 'Enter') chatSend(); });
  chat.closeBtn.addEventListener('click', () => chat.widget.classList.remove('open'));

  document.querySelectorAll('.quick').forEach(btn => {
      btn.addEventListener('click', () => chatHandle(btn.dataset.q));
  });

  setTimeout(() => {
      botSay("👋 Hello! I'm your TTSET GLOBAL assistant. Ask me about products, prices, delivery, payments, or just say <em>help</em>.");
  }, 500);
}

// ----- Display functions -----
function msgHtml(who, html) {
  const div = document.createElement('div');
  div.className = `msg ${who}`;
  div.innerHTML = `<div class="bubble">${html}</div>`;
  chat.body.appendChild(div);
  scrollChat();
}

function userSay(text) {
  msgHtml('user', escapeHtml(text));
}

function botSay(html) {
  msgHtml('bot', html);
}

function scrollChat() {
  chat.body.scrollTop = chat.body.scrollHeight;
}

function escapeHtml(s) {
  return s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
}

// ----- Interaction logging -----
function logChatInteraction(userMsg, botMsg) {
  const chats = JSON.parse(localStorage.getItem('ttset_chat_interactions')) || [];
  chats.push({
      time: new Date().toLocaleTimeString(),
      userMessage: userMsg,
      botResponse: botMsg
  });
  if (chats.length > 50) chats.shift();
  localStorage.setItem('ttset_chat_interactions', JSON.stringify(chats));
}

// ----- Main message handler -----
function chatSend() {
  const text = chat.input.value.trim();
  if (!text) return;
  userSay(text);
  chat.input.value = '';
  chatHandle(text);
}

function chatHandle(userInput) {
  const normalized = normalize(userInput);
  let response = '';

  // ----- GREETINGS -----
  if (isGreeting(normalized)) {
      response = "Hi there! Welcome to TTSET Store. How can I help you today? You can ask about <strong>available products, prices, delivery, payments, returns, warranties, or our current deals</strong>.";
  }

  // ----- HELP -----
  else if (isHelp(normalized)) {
      response = "I can help with:<br>" +
          "• <em>browse</em> – see categories<br>" +
          "• <em>show me laptops</em> – list products<br>" +
          "• <em>What products are available?</em> – show all products<br>" +
          "• <em>price of mouse</em> – show price<br>" +
          "• <em>add 2 wireless mouse</em> – add to cart<br>" +
          "• <em>cart</em> – view cart<br>" +
          "• <em>checkout</em> – place order<br>" +
          "• <em>delivery time and cost</em> – shipping info<br>" +
          "• <em>How do I make payments?</em> – payment methods<br>" +
          "• <em>I need a contact</em> – get support<br>" +
          "• <em>working hours</em> – business hours<br>" +
          "• <em>Can items be returned?</em> – return policy<br>" +
          "• <em>Do you offer warranty?</em> – warranty info<br>" +
          "• <em>What are your deals?</em> – current promotions";
  }

  // ----- BROWSE CATEGORIES -----
  else if (normalized.startsWith('browse') || normalized === 'categories') {
      const cats = [...new Set(PRODUCTS.map(p => p.category))];
      response = "We have: " + cats.map(c => `<span class='badge bg-light text-dark border me-1'>${c}</span>`).join(' ') +
                 "<br><br>Try: <em>show me laptops</em> or <em>show me accessories</em>.";
  }

  // ----- SHOW CATEGORY PRODUCTS -----
  else if (normalized.startsWith('show me ')) {
      const cat = normalized.replace('show me ', '').trim();
      const list = PRODUCTS.filter(p => p.category.toLowerCase() === cat);
      if (list.length === 0) {
          response = "I couldn't find that category. Try: laptops, accessories, networking, printers, office.";
      } else {
          const html = list.slice(0, 7).map(p => `
              <div class="d-flex align-items-center justify-content-between py-1">
                  <div class="small">${p.name} — <strong>${CartAPI.fmtXAF(p.price_xaf)}</strong></div>
                  <button class="btn btn-sm btn-outline-primary" onclick="chatAddToCart('${p.id}',1)">Add</button>
              </div>`).join('');
          response = html + (list.length > 7 ? '<br><small>Showing first 7. Use search for more.</small>' : '');
      }
  }

  // ----- WHAT PRODUCTS ARE AVAILABLE? / DETAILS OF PRODUCTS -----
  else if (normalized.includes('what product') || normalized.includes('available') || normalized.includes('in stock') || normalized.includes('products')) {
      // Show a summary of all products (first few)
      const allProducts = PRODUCTS.slice(0, 7).map(p => `• ${p.name} – ${CartAPI.fmtXAF(p.price_xaf)}`).join('<br>');
      response = "Here are some of our products:<br>" + allProducts +
                 "<br><br>To see more, type <em>browse</em> or <em>show me [category]</em>.";
  }

  // ----- PRICE OF A SPECIFIC PRODUCT -----
  else if (normalized.includes('price') || normalized.includes('cost')) {
      const product = extractProductFromQuery(normalized);
      if (product) {
          response = `The <strong>${product.name}</strong> is priced at ${CartAPI.fmtXAF(product.price_xaf)}.`;
      } else {
          response = "Which product would you like the price for? (e.g., 'price of mouse')";
      }
  }

  // ----- DELIVERY TIME AND COST -----
  else if (normalized.includes('delivery') || normalized.includes('shipping') || normalized.includes('ship')) {
      response = "🚚 We deliver to Douala and surrounding areas. Delivery takes <strong>2‑4 business days</strong>. Cost depends on location (typically 1,500‑3,000 XAF).";
  }

  // ----- HOW TO MAKE PAYMENTS (including MOMO number) -----
  else if (normalized.includes('payment') || normalized.includes('pay') || normalized.includes('momo') || normalized.includes('orange money')) {
      response = "💳 We accept: <strong>MTN Mobile Money, and cash on delivery</strong> (within Douala).<br>📱 Our MOMO number: <strong>+237 650 05 52 82</strong> (same for WhatsApp).";
  }

  // ----- CONTACT FOR MORE INFO -----
  else if (normalized.includes('contact') || normalized.includes('phone') || normalized.includes('email') || normalized.includes('reach')) {
      response = "📞 You can call or WhatsApp us on: <strong>+237 650 05 52 82</strong><br>📧 Email: sharonmankaa@gmail.com<br>📍 Douala, Cameroon";
  }

  // ----- WORKING HOURS -----
  else if (normalized.includes('working') || normalized.includes('hour') || normalized.includes('open')) {
      response = "🕒 Our online store is open 24/7. Customer service responds from <strong>8:00 to 18:00 weekdays</strong>.";
  }

  // ----- RETURNS / EXCHANGE -----
  else if (normalized.includes('return') || normalized.includes('refund') || normalized.includes('exchange') || normalized.includes('can stock')) {
      response = "🔄 Yes, items can be returned within <strong>7 days</strong> if defective. Please contact us via WhatsApp to arrange a return.";
  }

  // ----- WARRANTY -----
  else if (normalized.includes('warranty') || normalized.includes('guarantee')) {
      response = "📦 Yes! Most electronics come with a <strong>1‑year manufacturer warranty</strong>. Ask about specific products for details.";
  }

  // ----- DEALS / PROMOTIONS -----
  else if (normalized.includes('deal') || normalized.includes('promo') || normalized.includes('offer')) {
      response = "🔥 Current offer: <strong>Free delivery in Douala</strong> for orders above <strong>150,000 XAF</strong>. Limited time!";
  }

  // ----- ADD TO CART -----
  else if (normalized.startsWith('add ')) {
      const match = normalized.match(/^add\s+(\d+)\s+(.*)$/);
      let qty = 1, term;
      if (match) {
          qty = parseInt(match[1], 10);
          term = match[2];
      } else {
          term = normalized.replace(/^add\s+/, '').trim();
      }
      const product = fuzzyFindProduct(term);
      if (product) {
          CartAPI.add(product.id, qty);
          response = `✅ Added <strong>${qty} × ${product.name}</strong> to your cart.`;
      } else {
          response = "Sorry, I couldn't find that product. Try <em>browse</em> or <em>show me [category]</em>.";
      }
  }

  // ----- VIEW CART -----
  else if (normalized === 'cart' || normalized.includes('view cart') || normalized.includes('show cart')) {
      const items = CartAPI.getItems();
      if (items.length === 0) {
          response = "Your cart is empty.";
      } else {
          const lines = items.map(x => `• ${x.name} x${x.qty} — ${CartAPI.fmtXAF(x.price_xaf * x.qty)}`);
          response = lines.join('<br>') + `<br><br><strong>Subtotal: ${CartAPI.fmtXAF(CartAPI.subtotal())}</strong>`;
      }
  }

  // ----- CHECKOUT -----
  else if (normalized === 'checkout' || normalized.includes('place order')) {
      const modal = new bootstrap.Modal(document.getElementById('checkoutModal'));
      modal.show();
      response = "Please fill in your delivery details to proceed to WhatsApp.";
  }

  // ----- FALLBACK -----
  else {
      response = "I'm not sure I understand. Type <em>help</em> for a list of things you can ask.";
  }

  botSay(response);
  logChatInteraction(userInput, response);
}

// ----- Utility functions -----
function normalize(s) {
  return s.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

function isGreeting(n) {
  const greetings = ['hi', 'hello', 'hey', 'good morning', 'good afternoon', 'good evening'];
  return greetings.includes(n) || n.startsWith('hi ') || n.startsWith('hello ');
}

function isHelp(n) {
  return n === 'help' || n === 'what can you do' || n === 'commands';
}

// ----- Extract product from natural language query -----
function extractProductFromQuery(normalized) {
  const stopwords = ['is', 'the', 'available', 'in', 'stock', 'price', 'of', 'what', 'cost', 'how', 'much', 'for', 'tell', 'me'];
  const words = normalized.split(' ').filter(w => !stopwords.includes(w) && w.length > 1);
  if (words.length === 0) return null;
  let bestMatch = null;
  let bestScore = 0;
  for (const p of PRODUCTS) {
      const nameLower = p.name.toLowerCase();
      let matchCount = 0;
      for (const w of words) {
          if (nameLower.includes(w)) matchCount++;
      }
      if (matchCount > bestScore) {
          bestScore = matchCount;
          bestMatch = p;
      }
  }
  return bestScore > 0 ? bestMatch : null;
}

// ----- Fuzzy product search -----
function fuzzyFindProduct(term) {
  term = term.toLowerCase();
  let best = null, bestScore = 0;
  for (const p of PRODUCTS) {
      let score = 0;
      if (p.name.toLowerCase().includes(term)) score += 2;
      if (p.category.toLowerCase().includes(term)) score += 1;
      const words = term.split(' ');
      for (const w of words) {
          if (p.name.toLowerCase().includes(w)) score += 0.5;
      }
      if (score > bestScore) {
          bestScore = score;
          best = p;
      }
  }
  return bestScore > 0 ? best : null;
}

// ----- Public function for quick add buttons -----
function chatAddToCart(productId, qty = 1) {
  CartAPI.add(productId, qty);
  botSay(`✅ Added to cart. <a href="#" onclick="chatHandle('cart'); return false;">View cart</a>`);
}

// ----- Ensure CartAPI exists globally -----
if (typeof CartAPI === 'undefined') {
  console.warn('CartAPI not found – chatbot cart functions will fail.');
}

// ----- Auto‑init -----
window.addEventListener('DOMContentLoaded', chatInit); 