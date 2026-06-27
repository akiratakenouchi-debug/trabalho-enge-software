// ── ESTADO ──
const USERS = { admin: '1234', atendente: '1234' };
let currentUser = null;

let produtos = [
  { id: 1, nome: 'Teclado HyperX Alloy', cat: 'Teclados', preco: 349.90, qty: 8 },
  { id: 2, nome: 'Mouse Logitech G502 X', cat: 'Mouses', preco: 419.90, qty: 5 },
  { id: 3, nome: 'Headset JBL Quantum 300', cat: 'Headsets', preco: 279.90, qty: 12 },
  { id: 4, nome: 'Monitor LG 24" 144Hz', cat: 'Monitores', preco: 1299.00, qty: 3 },
  { id: 5, nome: 'Mousepad Speed XL', cat: 'Mousepad', preco: 89.90, qty: 20 },
  { id: 6, nome: 'Webcam Logitech C920', cat: 'Webcam', preco: 599.90, qty: 4 },
  { id: 7, nome: 'Mouse Razer DeathAdder V3', cat: 'Mouses', preco: 349.90, qty: 7 },
  { id: 8, nome: 'Headset HyperX Cloud II', cat: 'Headsets', preco: 449.90, qty: 6 },
];
let nextProdId = 9;

let clientes = [
  { id: 1, nome: 'Carlos Mendes', tel: '(11) 99812-3456', data: '2025-06-01' },
  { id: 2, nome: 'Fernanda Costa', tel: '(11) 97654-3210', data: '2025-06-10' },
];
let nextCliId = 3;

let vendas = [
  { id: 1, data: new Date().toISOString().split('T')[0], hora: '09:30', cliente: 'Carlos Mendes', itens: [{ nome: 'Mouse Logitech G502 X', qty: 1, preco: 419.90 }], pagamento: 'Pix', total: 419.90 },
  { id: 2, data: new Date().toISOString().split('T')[0], hora: '11:15', cliente: '—', itens: [{ nome: 'Mousepad Speed XL', qty: 2, preco: 89.90 }], pagamento: 'Dinheiro', total: 179.80 },
];
let nextVendaId = 3;

// Carrinho
let cart = [];
let payMethod = null;

// Edição
let editProdId = null;
let editCliId = null;

// ── LOGIN ──
function doLogin() {
  const u = document.getElementById('login-user').value.trim();
  const p = document.getElementById('login-pass').value;
  if (USERS[u] && USERS[u] === p) {
    currentUser = u;
    document.getElementById('login-screen').style.display = 'none';
    document.getElementById('app').style.display = 'block';
    document.getElementById('topbar-user').textContent = u;
    initApp();
  } else {
    document.getElementById('login-err').style.display = 'block';
  }
}

document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && document.getElementById('login-screen').style.display !== 'none') doLogin();
});

function doLogout() {
  currentUser = null;
  document.getElementById('login-screen').style.display = 'flex';
  document.getElementById('app').style.display = 'none';
  document.getElementById('login-user').value = '';
  document.getElementById('login-pass').value = '';
  document.getElementById('login-err').style.display = 'none';
}

// ── NAVIGATION ──
function goTo(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('page-' + page).classList.add('active');
  document.querySelector(`.nav-btn[onclick="goTo('${page}')"]`).classList.add('active');
  if (page === 'pdv') renderPDV();
  if (page === 'produtos') renderProdutos();
  if (page === 'clientes') renderClientes();
  if (page === 'historico') renderHistorico();
  if (page === 'relatorio') renderRelatorio();
}

function initApp() {
  populateCatFilters();
  renderPDV();
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('hist-date').value = today;
  document.getElementById('rel-mes').value = today.slice(0, 7);
}

function populateCatFilters() {
  const cats = [...new Set(produtos.map(p => p.cat))].sort();
  ['pdv-cat', 'prod-cat-filter'].forEach(id => {
    const sel = document.getElementById(id);
    const cur = sel.value;
    sel.innerHTML = '<option value="">Todas as categorias</option>';
    cats.forEach(c => {
      const o = document.createElement('option');
      o.value = c;
      o.textContent = c;
      sel.appendChild(o);
    });
    sel.value = cur;
  });
}

// ── PDV ──
function renderPDV() {
  const q = document.getElementById('pdv-search').value.toLowerCase();
  const cat = document.getElementById('pdv-cat').value;
  const filtered = produtos.filter(p =>
    (!q || p.nome.toLowerCase().includes(q)) && (!cat || p.cat === cat)
  );
  const wrap = document.getElementById('pdv-items');
  if (!filtered.length) {
    wrap.innerHTML = '<div style="color:var(--muted);padding:20px;grid-column:1/-1">Nenhum produto encontrado.</div>';
    return;
  }
  wrap.innerHTML = filtered.map(p => `
    <div class="prod-card ${p.qty === 0 ? 'out' : ''}" onclick="addToCart(${p.id})">
      <div class="prod-cat">${p.cat}</div>
      <div class="prod-name">${p.nome}</div>
      <div class="prod-price">R$ ${p.preco.toFixed(2).replace('.', ',')}</div>
      <div class="prod-stock">${p.qty === 0 ? '<span style="color:var(--red)">Sem estoque</span>' : `${p.qty} em estoque`}</div>
    </div>
  `).join('');

  const sel = document.getElementById('cart-cliente');
  const cur = sel.value;
  sel.innerHTML = '<option value="">— Cliente (opcional) —</option>';
  clientes.forEach(c => {
    const o = document.createElement('option');
    o.value = c.nome;
    o.textContent = c.nome;
    sel.appendChild(o);
  });
  sel.value = cur;
}

function addToCart(id) {
  const prod = produtos.find(p => p.id === id);
  if (!prod || prod.qty === 0) return;
  const existing = cart.find(i => i.id === id);
  if (existing) {
    if (existing.qty >= prod.qty) { toast('Estoque insuficiente!', 'error'); return; }
    existing.qty++;
  } else {
    cart.push({ id, nome: prod.nome, preco: prod.preco, qty: 1 });
  }
  renderCart();
}

function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  const prod = produtos.find(p => p.id === id);
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter(i => i.id !== id);
  } else if (prod && item.qty > prod.qty) {
    item.qty = prod.qty;
    toast('Limite de estoque atingido.', 'error');
  }
  renderCart();
}

function renderCart() {
  const wrap = document.getElementById('cart-items');
  document.getElementById('cart-count').textContent = cart.length + ' ' + (cart.length === 1 ? 'item' : 'itens');
  if (!cart.length) {
    wrap.innerHTML = '<div class="empty-cart"><span style="font-size:32px">🛒</span><span>Nenhum item adicionado</span></div>';
    document.getElementById('cart-sub').textContent = 'R$ 0,00';
    document.getElementById('cart-total').textContent = 'R$ 0,00';
    document.getElementById('troco-row').style.display = 'none';
    return;
  }
  wrap.innerHTML = cart.map(i => `
    <div class="cart-item">
      <div class="ci-info">
        <div class="ci-name">${i.nome}</div>
        <div class="ci-price">R$ ${(i.preco * i.qty).toFixed(2).replace('.', ',')}</div>
      </div>
      <div class="ci-qty">
        <button class="qty-btn" onclick="changeQty(${i.id}, -1)">−</button>
        <span class="qty-num">${i.qty}</span>
        <button class="qty-btn" onclick="changeQty(${i.id}, 1)">+</button>
      </div>
    </div>
  `).join('');
  const total = cart.reduce((s, i) => s + i.preco * i.qty, 0);
  document.getElementById('cart-sub').textContent = 'R$ ' + total.toFixed(2).replace('.', ',');
  document.getElementById('cart-total').textContent = 'R$ ' + total.toFixed(2).replace('.', ',');
  calcTroco();
}

function selectPay(btn) {
  document.querySelectorAll('.pay-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  payMethod = btn.dataset.pay;
  const ci = document.getElementById('cash-input');
  if (payMethod === 'Dinheiro') { ci.style.display = 'block'; calcTroco(); }
  else { ci.style.display = 'none'; document.getElementById('troco-row').style.display = 'none'; }
}

function calcTroco() {
  if (payMethod !== 'Dinheiro') return;
  const total = cart.reduce((s, i) => s + i.preco * i.qty, 0);
  const rec = parseFloat(document.getElementById('cash-value').value) || 0;
  const troco = rec - total;
  const row = document.getElementById('troco-row');
  if (rec > 0) {
    row.style.display = 'flex';
    document.getElementById('troco-val').textContent = 'R$ ' + Math.max(0, troco).toFixed(2).replace('.', ',');
    document.getElementById('troco-val').style.color = troco < 0 ? 'var(--red)' : 'var(--green)';
  } else {
    row.style.display = 'none';
  }
}

function finalizarVenda() {
  if (!cart.length) { toast('Adicione produtos ao carrinho.', 'error'); return; }
  if (!payMethod) { toast('Selecione uma forma de pagamento. (RN02)', 'error'); return; }
  for (const item of cart) {
    const prod = produtos.find(p => p.id === item.id);
    if (!prod || prod.qty < item.qty) { toast(`Estoque insuficiente: ${item.nome}`, 'error'); return; }
  }
  // RF05 — baixa no estoque
  cart.forEach(item => {
    const p = produtos.find(x => x.id === item.id);
    if (p) p.qty -= item.qty;
  });
  const total = cart.reduce((s, i) => s + i.preco * i.qty, 0);
  const now = new Date();
  const hora = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
  const data = now.toISOString().split('T')[0];
  const cliente = document.getElementById('cart-cliente').value || '—';
  vendas.push({
    id: nextVendaId++, data, hora, cliente,
    itens: [...cart.map(i => ({ nome: i.nome, qty: i.qty, preco: i.preco }))],
    pagamento: payMethod, total
  });
  toast('Venda finalizada! ✓', 'success');
  cancelarVenda();
}

function cancelarVenda() {
  cart = [];
  payMethod = null;
  document.querySelectorAll('.pay-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('cash-input').style.display = 'none';
  document.getElementById('cash-value').value = '';
  document.getElementById('troco-row').style.display = 'none';
  document.getElementById('cart-cliente').value = '';
  renderCart();
  renderPDV();
}

// ── PRODUTOS ──
function renderProdutos() {
  const q = document.getElementById('prod-search').value.toLowerCase();
  const cat = document.getElementById('prod-cat-filter').value;
  const filtered = produtos.filter(p =>
    (!q || p.nome.toLowerCase().includes(q)) && (!cat || p.cat === cat)
  );
  const tb = document.getElementById('prod-table');
  if (!filtered.length) {
    tb.innerHTML = '<tr><td colspan="6" class="empty-state">Nenhum produto encontrado.</td></tr>';
    return;
  }
  tb.innerHTML = filtered.map(p => {
    const badge = p.qty === 0 ? 'badge-red' : p.qty <= 3 ? 'badge-yellow' : 'badge-green';
    const status = p.qty === 0 ? 'Sem estoque' : p.qty <= 3 ? 'Baixo' : 'Normal';
    return `<tr>
      <td style="font-weight:500;">${p.nome}</td>
      <td><span class="badge badge-purple">${p.cat}</span></td>
      <td style="font-family:var(--mono)">R$ ${p.preco.toFixed(2).replace('.', ',')}</td>
      <td style="font-family:var(--mono)">${p.qty}</td>
      <td><span class="badge ${badge}">${status}</span></td>
      <td style="display:flex;gap:6px;">
        <button class="btn-sm btn-outline" onclick="openProdModal(${p.id})">Editar</button>
        <button class="btn-sm btn-danger" onclick="deleteProd(${p.id})">Excluir</button>
      </td>
    </tr>`;
  }).join('');
}

function openProdModal(id) {
  editProdId = id || null;
  document.getElementById('mprod-title').textContent = id ? 'Editar Produto' : 'Novo Produto';
  if (id) {
    const p = produtos.find(x => x.id === id);
    document.getElementById('mp-nome').value = p.nome;
    document.getElementById('mp-cat').value = p.cat;
    document.getElementById('mp-preco').value = p.preco;
    document.getElementById('mp-qty').value = p.qty;
  } else {
    document.getElementById('mp-nome').value = '';
    document.getElementById('mp-preco').value = '';
    document.getElementById('mp-qty').value = '';
  }
  document.getElementById('modal-produto').classList.add('open');
}

function salvarProduto() {
  const nome = document.getElementById('mp-nome').value.trim();
  const cat = document.getElementById('mp-cat').value;
  const preco = parseFloat(document.getElementById('mp-preco').value);
  const qty = parseInt(document.getElementById('mp-qty').value);
  if (!nome || isNaN(preco) || isNaN(qty) || preco < 0 || qty < 0) {
    toast('Preencha todos os campos corretamente.', 'error'); return;
  }
  if (editProdId) {
    const p = produtos.find(x => x.id === editProdId);
    Object.assign(p, { nome, cat, preco, qty });
    toast('Produto atualizado.', 'success');
  } else {
    produtos.push({ id: nextProdId++, nome, cat, preco, qty });
    toast('Produto cadastrado.', 'success');
  }
  closeModal('modal-produto');
  populateCatFilters();
  renderProdutos();
}

function deleteProd(id) {
  if (!confirm('Excluir produto?')) return;
  produtos = produtos.filter(p => p.id !== id);
  renderProdutos();
  toast('Produto excluído.', 'success');
}

// ── CLIENTES ──
function renderClientes() {
  const q = document.getElementById('cli-search').value.toLowerCase();
  const filtered = clientes.filter(c => c.nome.toLowerCase().includes(q) || c.tel.includes(q));
  const tb = document.getElementById('cli-table');
  if (!filtered.length) {
    tb.innerHTML = '<tr><td colspan="4" class="empty-state">Nenhum cliente encontrado.</td></tr>'; return;
  }
  tb.innerHTML = filtered.map(c => `<tr>
    <td style="font-weight:500;">${c.nome}</td>
    <td style="font-family:var(--mono)">${c.tel}</td>
    <td style="color:var(--muted)">${c.data}</td>
    <td style="display:flex;gap:6px;">
      <button class="btn-sm btn-outline" onclick="openCliModal(${c.id})">Editar</button>
      <button class="btn-sm btn-danger" onclick="deleteCli(${c.id})">Excluir</button>
    </td>
  </tr>`).join('');
}

function openCliModal(id) {
  editCliId = id || null;
  document.getElementById('mcli-title').textContent = id ? 'Editar Cliente' : 'Novo Cliente';
  if (id) {
    const c = clientes.find(x => x.id === id);
    document.getElementById('mc-nome').value = c.nome;
    document.getElementById('mc-tel').value = c.tel;
  } else {
    document.getElementById('mc-nome').value = '';
    document.getElementById('mc-tel').value = '';
  }
  document.getElementById('modal-cliente').classList.add('open');
}

function salvarCliente() {
  const nome = document.getElementById('mc-nome').value.trim();
  const tel = document.getElementById('mc-tel').value.trim();
  if (!nome || !tel) { toast('Preencha nome e telefone.', 'error'); return; }
  const today = new Date().toISOString().split('T')[0];
  if (editCliId) {
    const c = clientes.find(x => x.id === editCliId);
    Object.assign(c, { nome, tel });
    toast('Cliente atualizado.', 'success');
  } else {
    clientes.push({ id: nextCliId++, nome, tel, data: today });
    toast('Cliente cadastrado.', 'success');
  }
  closeModal('modal-cliente');
  renderClientes();
}

function deleteCli(id) {
  if (!confirm('Excluir cliente?')) return;
  clientes = clientes.filter(c => c.id !== id);
  renderClientes();
  toast('Cliente excluído.', 'success');
}

// ── HISTÓRICO ──
function renderHistorico() {
  const date = document.getElementById('hist-date').value;
  const filtered = vendas.filter(v => v.data === date);
  const total = filtered.reduce((s, v) => s + v.total, 0);
  const avg = filtered.length ? total / filtered.length : 0;
  document.getElementById('hist-count').textContent = filtered.length;
  document.getElementById('hist-fat').textContent = 'R$ ' + total.toFixed(2).replace('.', ',');
  document.getElementById('hist-avg').textContent = 'R$ ' + avg.toFixed(2).replace('.', ',');
  const tb = document.getElementById('hist-table');
  if (!filtered.length) {
    tb.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:32px;color:var(--muted)">Nenhuma venda nesta data.</td></tr>'; return;
  }
  tb.innerHTML = filtered.map(v => `<tr>
    <td style="font-family:var(--mono);color:var(--muted)">#${v.id}</td>
    <td style="font-family:var(--mono)">${v.hora}</td>
    <td>${v.cliente}</td>
    <td style="font-size:12px;color:var(--muted)">${v.itens.map(i => `${i.qty}× ${i.nome}`).join(', ')}</td>
    <td><span class="badge badge-purple">${v.pagamento}</span></td>
    <td style="font-family:var(--mono);font-weight:600;color:var(--green)">R$ ${v.total.toFixed(2).replace('.', ',')}</td>
  </tr>`).join('');
}

// ── RELATÓRIO ──
function renderRelatorio() {
  const mes = document.getElementById('rel-mes').value;
  const filtered = vendas.filter(v => v.data.startsWith(mes));
  const total = filtered.reduce((s, v) => s + v.total, 0);
  document.getElementById('rel-total').textContent = 'R$ ' + total.toFixed(2).replace('.', ',');
  document.getElementById('rel-count').textContent = filtered.length;

  const pays = {};
  filtered.forEach(v => { pays[v.pagamento] = (pays[v.pagamento] || 0) + v.total; });
  const relPag = document.getElementById('rel-pagamentos');
  relPag.innerHTML = !Object.keys(pays).length
    ? '<div style="color:var(--muted);font-size:13px">Sem dados.</div>'
    : Object.entries(pays).map(([k, v]) => `
        <div style="display:flex;justify-content:space-between;margin-bottom:10px;font-size:13px;">
          <span>${k}</span><span style="font-family:var(--mono);font-weight:600">R$ ${v.toFixed(2).replace('.', ',')}</span>
        </div>`).join('');

  const prods = {};
  filtered.forEach(v => v.itens.forEach(i => { prods[i.nome] = (prods[i.nome] || 0) + i.qty; }));
  const sorted = Object.entries(prods).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const relTop = document.getElementById('rel-top-produtos');
  relTop.innerHTML = !sorted.length
    ? '<div style="color:var(--muted);font-size:13px">Sem dados.</div>'
    : sorted.map(([nome, qty], i) => `
        <div style="display:flex;justify-content:space-between;margin-bottom:10px;font-size:13px;align-items:center;">
          <span style="flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-right:10px;">${i + 1}. ${nome}</span>
          <span class="badge badge-purple">${qty} un.</span>
        </div>`).join('');

  const tb = document.getElementById('rel-table');
  if (!filtered.length) {
    tb.innerHTML = '<tr><td colspan="5" style="text-align:center;padding:32px;color:var(--muted)">Nenhuma venda neste mês.</td></tr>'; return;
  }
  tb.innerHTML = filtered.map(v => `<tr>
    <td style="font-family:var(--mono);color:var(--muted)">#${v.id}</td>
    <td style="font-family:var(--mono)">${v.data} ${v.hora}</td>
    <td>${v.cliente}</td>
    <td><span class="badge badge-purple">${v.pagamento}</span></td>
    <td style="font-family:var(--mono);font-weight:600;color:var(--green)">R$ ${v.total.toFixed(2).replace('.', ',')}</td>
  </tr>`).join('');
}

// ── MODAL / TOAST ──
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

document.querySelectorAll('.modal-overlay').forEach(m => {
  m.addEventListener('click', e => { if (e.target === m) m.classList.remove('open'); });
});

let toastTimer;
function toast(msg, type = 'success') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = 'show ' + type;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.className = ''; }, 2800);
}
