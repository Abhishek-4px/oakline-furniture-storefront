const P = [
  {id:1,name:'Halden 3-Seater Sofa',cat:'Living',price:1899,stock:6,c:'#7d8f86',d:'Deep-seat three-seater with a solid hardwood frame and stain-resistant linen-blend fabric.'},
  {id:2,name:'Marlow Dining Table',cat:'Dining',price:1290,stock:4,c:'#b98a5e',d:'Solid oak dining table seating six. Hand-finished with a durable matte oil.'},
  {id:3,name:'Ellis Dining Chairs (Set of 2)',cat:'Dining',price:420,stock:12,c:'#3f3a36',d:'Curved-back dining chairs with a slim profile and comfortable padded seat.'},
  {id:4,name:'Coogee Queen Bed',cat:'Bedroom',price:1590,stock:5,c:'#c9b79c',d:'Upholstered queen bed with a tall headboard and solid slat base. No box spring needed.'},
  {id:5,name:'Byron Wardrobe',cat:'Bedroom',price:1450,stock:3,c:'#e4ddd0',d:'Two-door wardrobe with hanging rail, shelving and soft-close hinges.'},
  {id:6,name:'Kiama Writing Desk',cat:'Office',price:640,stock:9,c:'#a8794f',d:'Compact home-office desk with a cable-friendly rear channel and one drawer.'},
  {id:7,name:'Otway Bookshelf',cat:'Living',price:520,stock:2,c:'#8b6a4b',d:'Five-tier open bookshelf in solid pine. Wall anchor included.'},
  {id:8,name:'Pilbara Floor Lamp',cat:'Living',price:189,stock:15,c:'#d4a24c',d:'Warm-glow floor lamp with a linen shade and brushed brass stand.'}
];
const $ = s => document.querySelector(s);
const ld = (k, f) => { try { return JSON.parse(localStorage.getItem(k)) ?? f } catch { return f } };
const sv = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const aud = n => 'AUD ' + n.toLocaleString('en-AU');
const esc = s => String(s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const LOW = 3;
let cart = ld('fs_cart', []), orders = ld('fs_orders', []), stock = ld('fs_stock', null) || Object.fromEntries(P.map(p => [p.id, p.stock]));
let cat = 'All', sort = '';
const prod = id => P.find(p => p.id == id);
const save = () => { sv('fs_cart', cart); sv('fs_orders', orders); sv('fs_stock', stock); };

function art(p) {
  const c = p.c, k = '#0003';
  const r = (x, y, w, h, f = c, rx = 3) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" stroke="${k}"/>`;
  const s = {
    1: r(30,62,140,42,c,8) + r(38,40,124,32,c,10) + r(22,58,22,46,c,8) + r(156,58,22,46,c,8) + r(40,104,8,12,'#333') + r(152,104,8,12,'#333'),
    2: r(25,55,150,10) + r(38,65,8,55) + r(154,65,8,55) + r(60,65,6,40) + r(134,65,6,40),
    3: [20,110].map(x => r(x,40,12,50) + r(x,66,60,10) + r(x+2,76,6,40) + r(x+50,76,6,40)).join(''),
    4: r(22,30,156,60,c,6) + r(22,82,156,28,'#fff') + r(22,104,156,14,c) + r(34,66,50,18,'#fff',8) + r(116,66,50,18,'#fff',8) + r(24,118,8,10,'#333') + r(168,118,8,10,'#333'),
    5: r(55,15,90,110) + `<line x1="100" y1="15" x2="100" y2="125" stroke="${k}" stroke-width="2"/>` + r(90,65,4,16,'#888',2) + r(106,65,4,16,'#888',2) + r(60,125,8,8,'#333') + r(132,125,8,8,'#333'),
    6: r(25,50,150,9) + r(34,59,7,60) + r(159,59,7,60) + r(112,59,46,30,c,2) + r(130,70,10,4,'#444',2),
    7: r(45,12,110,120,'none',2) + [44,76,108].map(y => r(45,y,110,5)).join('') + [0,1,2].map(i => r(52+i*9,14+i*0,7,28,['#c0392b','#2c6e8a','#e0b84a'][i],1) + r(100+i*9,48,7,28,['#5a8f5a','#c0392b','#2c6e8a'][i],1) + r(60+i*12,80,9,28,['#e0b84a','#555','#a0714a'][i],1)).join(''),
    8: `<ellipse cx="100" cy="132" rx="30" ry="6" fill="#333"/>` + r(98,50,4,82,'#8a6b2a',1) + `<polygon points="70,50 130,50 118,14 82,14" fill="${c}" stroke="${k}"/>`
  }[p.id];
  return `<svg class="art" viewBox="0 0 200 150"><rect width="200" height="150" fill="#f1ebe0"/>${s}</svg>`;
}

const cartLines = () => cart.map(l => ({...l, p: prod(l.id)}));
const sub = () => cartLines().reduce((t, l) => t + l.p.price * l.q, 0);
const ship = s => s === 0 || s >= 1500 ? 0 : 90;
const stockBadge = n => n <= 0 ? '<span class="badge out">Out of stock</span>' : n <= LOW ? `<span class="badge">Only ${n} left</span>` : `<span class="badge ok">${n} in stock</span>`;

function home() {
  let list = P.filter(p => cat == 'All' || p.cat == cat);
  if (sort) list = [...list].sort((a, b) => sort == 'asc' ? a.price - b.price : b.price - a.price);
  const cats = ['All', ...new Set(P.map(p => p.cat))];
  return `<div class="hero"><h1>Furniture made to last.</h1><p>Free delivery across Australia on orders over AUD 1,500.</p></div>
  <div class="bar"><div>${cats.map(c => `<button class="chip ${c == cat ? 'on' : ''}" data-cat="${c}">${c}</button>`).join('')}</div>
  <select id="sort"><option value="">Sort: Featured</option><option value="asc" ${sort=='asc'?'selected':''}>Price: low to high</option><option value="desc" ${sort=='desc'?'selected':''}>Price: high to low</option></select></div>
  <div class="grid">${list.map(p => `<div class="card" data-open="${p.id}">${art(p)}<div class="t"><small>${p.cat}</small><h3>${p.name}</h3><div class="price">${aud(p.price)}</div>${stockBadge(stock[p.id])}</div></div>`).join('')}</div>`;
}

function emailHtml(o) {
  return `<div class="email"><div class="h"><b>To:</b> ${esc(o.name)} &lt;${esc(o.email)}&gt;<br><b>From:</b> Oakline Furniture &lt;orders@oakline.example&gt;<br><b>Subject:</b> Order ${o.no} confirmed</div>
  <div class="b"><p>Hi ${esc(o.name.split(' ')[0])},</p><p>Thanks for your order. We are getting it ready for dispatch.</p>
  <table>${o.lines.map(l => `<tr><td>${esc(l.name)} x ${l.q}</td><td>${aud(l.price * l.q)}</td></tr>`).join('')}
  <tr><td>Shipping</td><td>${o.ship ? aud(o.ship) : 'Free'}</td></tr><tr><td><b>Total</b></td><td><b>${aud(o.total)}</b></td></tr></table>
  <p><b>Delivering to:</b><br>${esc(o.address)}, ${esc(o.postcode)}</p><p class="muted">Tracking details will follow once your order ships.</p></div></div>`;
}

function confirm(no) {
  const o = orders.find(x => x.no == no);
  if (!o) return '<h1>Order not found</h1>';
  return `<div class="ok-mark">&#10003;</div><h1>Thank you, order ${o.no} placed</h1>
  <p class="muted">Automation ran: stock updated, order saved, confirmation email generated (preview below, nothing was sent).</p>
  <h3>Email preview</h3>${emailHtml(o)}<p><a href="#/">Continue shopping</a></p>`;
}

function ordersPage() {
  return `<h1>Orders</h1>${orders.length ? `<div class="scroll"><table><tr><th>Order</th><th>Date</th><th>Customer</th><th>Items</th><th>Total</th></tr>
  ${[...orders].reverse().map(o => `<tr><td><a href="#/confirm/${o.no}">${o.no}</a></td><td>${new Date(o.date).toLocaleString('en-AU')}</td><td>${esc(o.name)}<br><small class="muted">${esc(o.email)}</small></td><td>${o.lines.map(l => esc(l.name) + ' x ' + l.q).join('<br>')}</td><td>${aud(o.total)}</td></tr>`).join('')}</table></div>` : '<p class="muted">No orders yet. Place one from the shop.</p>'}
  <h2>Inventory</h2><div class="scroll"><table><tr><th>Product</th><th>Stock</th><th>Status</th></tr>
  ${P.map(p => `<tr><td>${p.name}</td><td>${stock[p.id]}</td><td>${stock[p.id] <= 0 ? '<span class="badge out">Out of stock</span>' : stock[p.id] <= LOW ? '<span class="badge">Low stock, reorder</span>' : '<span class="badge ok">OK</span>'}</td></tr>`).join('')}</table></div>
  <p><button class="alt" id="reset">Reset demo data</button></p>`;
}

function route() {
  const [, r, a] = location.hash.split('/');
  $('#app').innerHTML = r == 'orders' ? ordersPage() : r == 'confirm' ? confirm(a) : home();
  if (r == 'product') product(a);
  else if (!$('#modal').dataset.co) { $('#modal').hidden = true; $('#overlay').hidden = $('#drawer').hidden; }
  if (r != 'product') window.scrollTo(0, 0);
}

function product(id) {
  const p = prod(id); if (!p) return;
  modal(`<div class="pd">${art(p)}<div><small class="muted">${p.cat}</small><h1>${p.name}</h1><div class="price">${aud(p.price)}</div><p>${p.d}</p>${stockBadge(stock[p.id])}<p><button data-add="${p.id}" ${stock[p.id] <= 0 ? 'disabled' : ''}>Add to cart</button></p><small class="muted">Delivered Australia-wide. Free over AUD 1,500.</small></div></div>`, '#/');
}

function modal(h, back) {
  const m = $('#modal'); m.hidden = false; $('#overlay').hidden = false; m.dataset.back = back || '';
  m.innerHTML = `<div class="box"><button class="alt x" data-close>Close</button>${h}</div>`;
}
const closeModal = () => { const m = $('#modal'); m.hidden = true; delete m.dataset.co; $('#overlay').hidden = $('#drawer').hidden; if (m.dataset.back) location.hash = m.dataset.back; };

function drawer() {
  const L = cartLines(), s = sub(), sh = ship(s);
  $('#drawer').innerHTML = `<div class="row"><h2 style="margin:0;flex:1">Your cart</h2><button class="alt" data-dclose>Close</button></div>
  ${L.length ? L.map(l => `<div class="row">${art(l.p)}<div class="info"><b>${l.p.name}</b><br>${aud(l.p.price)}<div class="qty"><button class="alt" data-q="${l.id}:-1">-</button> ${l.q} <button class="alt" data-q="${l.id}:1" ${l.q >= stock[l.id] ? 'disabled' : ''}>+</button> <button class="alt" data-rm="${l.id}">Remove</button></div></div></div>`).join('') : '<p class="muted">Your cart is empty.</p>'}
  <div class="sum"><div><span>Subtotal</span><span>${aud(s)}</span></div><div><span>Shipping</span><span>${L.length ? (sh ? aud(sh) : 'Free') : '-'}</span></div>
  ${L.length && sh ? `<small class="muted">Spend ${aud(1500 - s)} more for free shipping</small>` : ''}
  <div class="tot"><span>Total</span><span>${aud(s + sh)}</span></div><p><button data-checkout style="width:100%" ${L.length ? '' : 'disabled'}>Checkout</button></p></div>`;
  $('#cartCount').textContent = cart.reduce((t, l) => t + l.q, 0);
}
const openDrawer = o => { $('#drawer').hidden = !o; $('#overlay').hidden = !o && $('#modal').hidden; if (o) drawer(); };

function checkout() {
  const s = sub(), sh = ship(s);
  openDrawer(false);
  modal(`<h1>Checkout</h1><p class="muted">${cart.length} item(s), total <b>${aud(s + sh)}</b> (shipping ${sh ? aud(sh) : 'free'})</p>
  <form id="f" novalidate><label>Full name<input name="name" autocomplete="name"><span class="err"></span></label>
  <label>Email<input name="email" type="email"><span class="err"></span></label>
  <label>Street address<input name="address"><span class="err"></span></label>
  <label>Postcode<input name="postcode" inputmode="numeric" maxlength="4"><span class="err"></span></label>
  <p class="muted">Demo only. No card details needed.</p><button>Place order</button></form>`);
  $('#modal').dataset.co = 1;
}

function place(e) {
  e.preventDefault();
  const v = Object.fromEntries(new FormData(e.target)), rules = {
    name: [v.name.trim().length >= 2, 'Enter your full name'],
    email: [/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email), 'Enter a valid email'],
    address: [v.address.trim().length >= 5, 'Enter your street address'],
    postcode: [/^\d{4}$/.test(v.postcode), 'Australian postcode is 4 digits']
  };
  let ok = true;
  for (const k in rules) {
    const i = e.target[k]; i.classList.toggle('bad', !rules[k][0]);
    i.nextElementSibling.textContent = rules[k][0] ? '' : rules[k][1]; ok = ok && rules[k][0];
  }
  if (!ok) return;
  const s = sub(), sh = ship(s);
  const o = {no: 'OL-' + (10000 + orders.length + 1), date: Date.now(), name: v.name.trim(), email: v.email.trim(), address: v.address.trim(), postcode: v.postcode,
    lines: cartLines().map(l => ({id: l.id, name: l.p.name, price: l.p.price, q: l.q})), ship: sh, total: s + sh};
  o.lines.forEach(l => stock[l.id] = Math.max(0, stock[l.id] - l.q)); // automation: stock decrement
  orders.push(o); cart = []; save();
  closeModal(); drawer(); location.hash = '#/confirm/' + o.no;
}

document.addEventListener('click', e => {
  const t = e.target.closest('[data-cat],[data-open],[data-add],[data-q],[data-rm],[data-close],[data-dclose],[data-checkout],#cartBtn,#overlay,#reset');
  if (!t) return;
  const d = t.dataset;
  if (d.cat) { cat = d.cat; route(); }
  else if (d.open) location.hash = '#/product/' + d.open;
  else if (d.add) { const l = cart.find(x => x.id == d.add); if (!l) cart.push({id: +d.add, q: 1}); else if (l.q < stock[d.add]) l.q++; save(); closeModal(); openDrawer(true); }
  else if (d.q) { const [id, n] = d.q.split(':'), l = cart.find(x => x.id == id); l.q += +n; if (l.q < 1) cart = cart.filter(x => x != l); save(); drawer(); }
  else if (d.rm) { cart = cart.filter(x => x.id != d.rm); save(); drawer(); }
  else if (d.checkout !== undefined) checkout();
  else if (d.dclose !== undefined) openDrawer(false);
  else if (d.close !== undefined || t.id == 'overlay') { closeModal(); openDrawer(false); }
  else if (t.id == 'cartBtn') openDrawer(true);
  else if (t.id == 'reset') { cart = []; orders = []; stock = Object.fromEntries(P.map(p => [p.id, p.stock])); save(); drawer(); route(); }
});
document.addEventListener('change', e => { if (e.target.id == 'sort') { sort = e.target.value; route(); } });
document.addEventListener('submit', e => { if (e.target.id == 'f') place(e); });
document.addEventListener('keydown', e => { if (e.key == 'Escape') { closeModal(); openDrawer(false); } });
addEventListener('hashchange', route);
drawer(); route();
