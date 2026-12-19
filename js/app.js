(() => {
'use strict';
const DB = 'https://caso-aurora-default-rtdb.firebaseio.com';
const $ = (s, el=document) => el.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

// ---------- estado ----------
let SALA = 'familia', NOME = 'Investigador';
let S = { items:{}, notas:{}, links:{}, env2:null, final:null, dicas1:0, dicas2:0 };
const DOCS = {};            // id -> doc
let ENV2_PAYLOAD = null;    // conteúdo do envelope 2 já aberto
const els = {};             // id do item -> elemento
let view = { x: 0, y: 0, s: 0.6 };
let modoFio = false, escolhido = null;
let local = !1;             // true se sem conexão (modo offline)
let zTop = 10;

window.ENV1.forEach(d => { d.env = 1; DOCS[d.id] = d; });

// ---------- Firebase (REST + streaming) ----------
const caminho = p => `${DB}/salas/${encodeURIComponent(SALA)}${p}.json`;
async function grava(p, valor, metodo='PUT') {
  aplica(p, valor, metodo === 'PATCH');
  render();
  if (local) return salvaLocal();
  try {
    await fetch(caminho(p), { method: valor === null ? 'DELETE' : metodo, body: valor === null ? undefined : JSON.stringify(valor) });
  } catch (e) { setStatus(false); }
}
function aplica(path, data, merge) {
  const partes = path.split('/').filter(Boolean);
  if (!partes.length) {
    if (merge) Object.assign(S, data || {}); else S = Object.assign({ items:{}, notas:{}, links:{} }, data || {});
    for (const k of ['items','notas','links']) if (!S[k]) S[k] = {};
    return;
  }
  let o = S;
  for (let i = 0; i < partes.length - 1; i++) { if (typeof o[partes[i]] !== 'object' || o[partes[i]] === null) o[partes[i]] = {}; o = o[partes[i]]; }
  const ult = partes[partes.length - 1];
  if (merge) { if (typeof o[ult] !== 'object' || o[ult] === null) o[ult] = {}; for (const [k,v] of Object.entries(data||{})) { if (v === null) delete o[ult][k]; else o[ult][k] = v; } }
  else if (data === null) delete o[ult]; else o[ult] = data;
}
function conecta() {
  let es;
  try { es = new EventSource(caminho('')); } catch (e) { return modoLocal(); }
  let abriu = false;
  const t = setTimeout(() => { if (!abriu) { es.close(); modoLocal(); } }, 9000);
  es.addEventListener('put', ev => { abriu = true; clearTimeout(t); setStatus(true); const m = JSON.parse(ev.data); aplica(m.path, m.data, false); depoisDeSync(); });
  es.addEventListener('patch', ev => { const m = JSON.parse(ev.data); aplica(m.path, m.data, true); depoisDeSync(); });
  es.onerror = () => setStatus(false);
}
function modoLocal() { local = true; setStatus(false, 'offline (só neste iPad)'); try { S = Object.assign(S, JSON.parse(localStorage.getItem('aurora_'+SALA) || '{}')); } catch(e){} depoisDeSync(); }
function salvaLocal() { try { localStorage.setItem('aurora_'+SALA, JSON.stringify(S)); } catch(e){} }
function setStatus(on, txt) { const el = $('#status'); el.textContent = txt || (on ? 'ao vivo · sala ' + SALA : 'reconectando…'); el.classList.toggle('on', !!on); }

async function depoisDeSync() {
  if (S.env2 && !ENV2_PAYLOAD) await abreEnv2(S.env2);
  $('#btEnv2').textContent = ENV2_PAYLOAD ? '✉️ Envelope 2' : '🔒 Envelope 2';
  render();
  if (!$('#gaveta').hidden) listaGaveta(gavetaAtual);
}

// ---------- criptografia do envelope 2 ----------
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function decifra(pkg, senha) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha), 'PBKDF2', false, ['deriveKey']);
  const chave = await crypto.subtle.deriveKey({ name:'PBKDF2', salt:b64(pkg.salt), iterations:150000, hash:'SHA-256' }, base, { name:'AES-GCM', length:256 }, false, ['decrypt']);
  const claro = await crypto.subtle.decrypt({ name:'AES-GCM', iv:b64(pkg.iv) }, chave, b64(pkg.data));
  return JSON.parse(new TextDecoder().decode(claro));
}
async function carregaEnc() {
  if (window.ENV2_ENC) return window.ENV2_ENC;
  await new Promise((ok, erro) => { const s = document.createElement('script'); s.src = 'js/env2.enc.js?v=3'; s.onload = ok; s.onerror = erro; document.head.appendChild(s); });
  return window.ENV2_ENC;
}
async function abreEnv2(senha) {
  try {
    const pkg = await carregaEnc();
    ENV2_PAYLOAD = await decifra(pkg, senha.trim().toUpperCase());
    ENV2_PAYLOAD.docs.forEach(d => { d.env = 2; DOCS[d.id] = d; });
    return true;
  } catch (e) { return false; }
}

// ---------- renderização do mural ----------
function aplicaView() { $('#mural').style.transform = `translate(${view.x}px,${view.y}px) scale(${view.s})`; }
function thumb(d) {
  if (d.kind === 'photo') return `<div class="polaroid"><img src="${d.img}" alt=""><div class="leg">${esc(d.title)}</div></div>`;
  if (d.kind === 'ficha') return `<div class="polaroid"><img src="${d.img}" alt=""><div class="leg">${esc(d.title.replace(/^Ficha — /,''))}</div></div>`;
  const rot = { oficio:'Ofício', form:'Registro', laudo:'Laudo', log:'Registro', wpp:'WhatsApp', email:'E-mail', depo:'Depoimento', planta:'Planta' }[d.kind] || 'Documento';
  return `<div class="papel"><div class="tp">${rot} · ${esc(d.tag)}</div><div class="tt">${esc(d.title)}</div><div class="linhas"></div><div class="id">${d.id}</div></div>`;
}
function render() {
  const vivos = new Set();
  for (const [id, p] of Object.entries(S.items || {})) {
    const d = DOCS[id]; if (!d) continue;
    vivos.add(id);
    let el = els[id];
    if (!el) {
      el = document.createElement('div');
      el.className = `item k-${d.kind}` + (d.kind === 'ficha' ? ' ret' : '');
      el.dataset.id = id; el.innerHTML = thumb(d);
      el.style.zIndex = ++zTop;
      $('#itens').appendChild(el); els[id] = el;
    }
    if (!el.classList.contains('arrastando')) { el.style.left = p.x + 'px'; el.style.top = p.y + 'px'; el.style.transform = `rotate(${p.r||0}deg)`; }
  }
  for (const [nid, n] of Object.entries(S.notas || {})) {
    const id = 'n_' + nid; vivos.add(id);
    let el = els[id];
    if (!el) { el = document.createElement('div'); el.dataset.id = id; el.style.zIndex = ++zTop; $('#itens').appendChild(el); els[id] = el; }
    el.className = `item nota c${n.c||0}` + (el.classList.contains('arrastando') ? ' arrastando' : '');
    el.innerHTML = `<div class="post">${esc(n.t||'')}<div class="autor">— ${esc(n.a||'')}</div></div>`;
    if (!el.classList.contains('arrastando')) { el.style.left = n.x + 'px'; el.style.top = n.y + 'px'; el.style.transform = `rotate(${n.r||0}deg)`; }
  }
  for (const [id, el] of Object.entries(els)) if (!vivos.has(id)) { el.remove(); delete els[id]; }
  if (escolhido && els[escolhido]) els[escolhido].classList.add('escolhido');
  desenhaFios();
}
function centro(id) {
  const el = els[id]; if (!el) return null;
  return { x: parseFloat(el.style.left) + el.offsetWidth / 2, y: parseFloat(el.style.top) + 30 };
}
function desenhaFios() {
  const svg = $('#fios'); let h = '';
  for (const [lid, l] of Object.entries(S.links || {})) {
    const a = centro(l.a), b = centro(l.b); if (!a || !b) continue;
    h += `<line data-l="${lid}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`;
  }
  svg.innerHTML = h;
}

// ---------- gestos: arrastar, mover mural, pinça ----------
const ptrs = new Map();
let drag = null, pan = null, pinca = null;
const vp = $('#viewport');
const paraMural = (cx, cy) => ({ x: (cx - view.x) / view.s, y: (cy - view.y) / view.s });

vp.addEventListener('pointerdown', e => {
  if (e.target.closest('line')) return;
  vp.setPointerCapture(e.pointerId);
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ptrs.size === 2) {
    if (drag) { soltaItem(false); }
    const [p1, p2] = [...ptrs.values()];
    pinca = { d: Math.hypot(p1.x - p2.x, p1.y - p2.y), s: view.s, mx: (p1.x + p2.x) / 2, my: (p1.y + p2.y) / 2, vx: view.x, vy: view.y };
    pan = null; return;
  }
  const it = e.target.closest('.item');
  if (it) {
    const id = it.dataset.id, m = paraMural(e.clientX, e.clientY);
    drag = { id, el: it, ox: m.x - parseFloat(it.style.left), oy: m.y - parseFloat(it.style.top), sx: e.clientX, sy: e.clientY, t: Date.now(), moveu: false };
  } else {
    pan = { sx: e.clientX, sy: e.clientY, vx: view.x, vy: view.y };
  }
});
vp.addEventListener('pointermove', e => {
  if (!ptrs.has(e.pointerId)) return;
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pinca && ptrs.size >= 2) {
    const [p1, p2] = [...ptrs.values()];
    const d = Math.hypot(p1.x - p2.x, p1.y - p2.y);
    const s = Math.min(1.8, Math.max(0.22, pinca.s * d / pinca.d));
    const mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2;
    const wx = (pinca.mx - pinca.vx) / pinca.s, wy = (pinca.my - pinca.vy) / pinca.s;
    view.s = s; view.x = mx - wx * s; view.y = my - wy * s; aplicaView(); return;
  }
  if (drag) {
    if (!drag.moveu && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 7) return;
    if (!drag.moveu) { drag.moveu = true; drag.el.classList.add('arrastando'); drag.el.style.zIndex = ++zTop; }
    const m = paraMural(e.clientX, e.clientY);
    drag.el.style.left = Math.max(10, Math.min(3780, m.x - drag.ox)) + 'px';
    drag.el.style.top = Math.max(10, Math.min(2440, m.y - drag.oy)) + 'px';
    desenhaFios();
  } else if (pan) {
    view.x = pan.vx + (e.clientX - pan.sx); view.y = pan.vy + (e.clientY - pan.sy); aplicaView();
  }
});
function soltaItem(comToque) {
  const d = drag; drag = null; if (!d) return;
  d.el.classList.remove('arrastando');
  if (d.moveu) {
    const x = Math.round(parseFloat(d.el.style.left)), y = Math.round(parseFloat(d.el.style.top));
    if (d.id.startsWith('n_')) grava(`/notas/${d.id.slice(2)}`, { x, y }, 'PATCH');
    else grava(`/items/${d.id}`, { x, y }, 'PATCH');
  } else if (comToque && Date.now() - d.t < 600) toque(d.id);
}
function fimPtr(e) {
  ptrs.delete(e.pointerId);
  if (pinca && ptrs.size < 2) { pinca = null; pan = null; return; }
  if (drag) soltaItem(true);
  pan = null;
}
vp.addEventListener('pointerup', fimPtr);
vp.addEventListener('pointercancel', fimPtr);
vp.addEventListener('wheel', e => {
  e.preventDefault();
  const s = Math.min(1.8, Math.max(0.22, view.s * (e.deltaY < 0 ? 1.1 : 0.9)));
  const w = paraMural(e.clientX, e.clientY);
  view.s = s; view.x = e.clientX - w.x * s; view.y = e.clientY - w.y * s; aplicaView();
}, { passive: false });
$('#fios').addEventListener('click', e => {
  const l = e.target.closest('line'); if (!l) return;
  confirma('Cortar este fio?', () => grava(`/links/${l.dataset.l}`, null));
});

function toque(id) {
  if (modoFio) {
    if (!escolhido) { escolhido = id; els[id]?.classList.add('escolhido'); return; }
    if (escolhido === id) { els[id]?.classList.remove('escolhido'); escolhido = null; return; }
    const a = escolhido; els[a]?.classList.remove('escolhido'); escolhido = null;
    grava(`/links/${Date.now().toString(36)}`, { a, b: id });
    return;
  }
  if (id.startsWith('n_')) return editaNota(id.slice(2));
  abreDoc(id);
}

// ---------- leitor ----------
let docAberto = null;
function corpoDoc(d) {
  let h = d.html.replace('__PLANTA__', window.SVG_PLANTA).replace('__WIFI__', window.SVG_WIFI);
  if (d.kind === 'photo') return `<img class="foto" src="${d.img}" alt="">` + h;
  if (d.kind === 'ficha') return `<div class="ficha"><img src="${d.img}" alt=""><div class="dados">${h}</div></div>`;
  if (d.kind === 'depo' && d.img) return `<img class="depo-foto" src="${d.img}" alt="">` + h;
  return h;
}
function abreDoc(id) {
  const d = DOCS[id]; if (!d) return;
  docAberto = id;
  $('#leitorTag').textContent = `Envelope ${d.env} · ${d.tag}`;
  $('#leitorTitulo').textContent = d.title;
  $('#leitorCorpo').innerHTML = corpoDoc(d);
  $('#leitorCorpo').scrollTop = 0;
  const no = !!S.items[id];
  $('#leitorPregar').hidden = no; $('#leitorTirar').hidden = !no;
  $('#leitor').hidden = false;
}
$('#leitorFechar').onclick = () => { $('#leitor').hidden = true; };
$('#leitor').addEventListener('click', e => { if (e.target.id === 'leitor') $('#leitor').hidden = true; });
$('#leitorPregar').onclick = () => { prega(docAberto); $('#leitor').hidden = true; };
$('#leitorTirar').onclick = () => {
  const id = docAberto;
  for (const [lid, l] of Object.entries(S.links)) if (l.a === id || l.b === id) grava(`/links/${lid}`, null);
  grava(`/items/${id}`, null); $('#leitor').hidden = true;
};
function posLivre() {
  // procura, em espiral a partir do centro da tela, uma vaga sem peça
  const r = vp.getBoundingClientRect();
  const c = paraMural(r.width / 2, r.height / 2 + 30);
  const W = 250, H = 300;
  const ocupados = Object.values(els).map(el => ({ x: parseFloat(el.style.left), y: parseFloat(el.style.top) }));
  const livre = (x, y) => x > 20 && y > 20 && x < 3760 && y < 2300 && ocupados.every(p => Math.abs(p.x - x) > W - 30 || Math.abs(p.y - y) > H - 40);
  const x0 = c.x - 105, y0 = c.y - 140;
  for (let anel = 0; anel < 12; anel++) {
    for (let i = -anel; i <= anel; i++) for (let j = -anel; j <= anel; j++) {
      if (Math.max(Math.abs(i), Math.abs(j)) !== anel) continue;
      const x = x0 + i * W, y = y0 + j * H;
      if (livre(x, y)) { ocupados.push({ x, y }); return { x: Math.round(x + Math.random() * 16 - 8), y: Math.round(y + Math.random() * 16 - 8), r: +(Math.random() * 6 - 3).toFixed(1) }; }
    }
  }
  return { x: Math.round(x0), y: Math.round(y0), r: 0 };
}
function prega(id) { if (!S.items[id]) grava(`/items/${id}`, posLivre()); }

// ---------- gaveta (envelopes) ----------
let gavetaAtual = 1;
function listaGaveta(env) {
  gavetaAtual = env;
  const lista = Object.values(DOCS).filter(d => d.env === env);
  $('#gavTitulo').textContent = `Envelope ${env} · ${lista.length} itens`;
  const grupos = {};
  lista.forEach(d => (grupos[d.tag] = grupos[d.tag] || []).push(d));
  let h = '';
  for (const [g, ds] of Object.entries(grupos)) {
    h += `<div class="gav-grupo">${esc(g)}</div>`;
    for (const d of ds) {
      const ic = d.img ? `<img src="${d.img}" alt="">` : `<div class="ic">${{wpp:'💬',email:'✉️',log:'🧾',laudo:'🔬',planta:'🗺️',depo:'🗣️'}[d.kind]||'📄'}</div>`;
      h += `<div class="gav-item ${S.items[d.id] ? 'no-mural' : ''}" data-id="${d.id}">${ic}<div class="tx">${esc(d.title)}<small>${S.items[d.id] ? 'já está no mural' : d.id}</small></div>${S.items[d.id] ? '' : '<button class="bt fino" data-pregar="1">📌</button>'}</div>`;
    }
  }
  $('#gavLista').innerHTML = h;
  $('#gaveta').hidden = false;
}
$('#gavLista').addEventListener('click', e => {
  const it = e.target.closest('.gav-item'); if (!it) return;
  if (e.target.dataset.pregar) { prega(it.dataset.id); return; }
  abreDoc(it.dataset.id);
});
$('#gavFechar').onclick = () => { $('#gaveta').hidden = true; };

// ---------- notas ----------
function editaNota(nid) {
  const n = nid ? S.notas[nid] : null;
  let cor = n ? (n.c || 0) : 0;
  modal(`<h3>📝 ${n ? 'Editar nota' : 'Nova nota'}</h3>
    <textarea id="txNota" rows="4" placeholder="Escreva uma suspeita, uma conta, uma pergunta…">${esc(n ? n.t : '')}</textarea>
    <div class="cores">${['#ffe866','#ffb3c7','#a8e6ff','#b9f5a6'].map((c,i)=>`<button data-c="${i}" style="background:${c}"></button>`).join('')}</div>
    <div class="acoes">${n ? '<button class="bt" id="btApagaNota">Apagar</button>' : ''}<button class="bt" id="btCancNota">Cancelar</button><button class="bt" id="btOkNota">Pregar</button></div>`, true);
  $('.cores').onclick = e => { if (e.target.dataset.c) { cor = +e.target.dataset.c; $('.cores').querySelectorAll('button').forEach(b => b.style.outline = b.dataset.c == cor ? '3px solid #333' : ''); } };
  $('#btCancNota').onclick = fechaModal;
  if (n) $('#btApagaNota').onclick = () => {
    for (const [lid, l] of Object.entries(S.links)) if (l.a === 'n_' + nid || l.b === 'n_' + nid) grava(`/links/${lid}`, null);
    grava(`/notas/${nid}`, null); fechaModal();
  };
  $('#btOkNota').onclick = () => {
    const t = $('#txNota').value.trim(); if (!t) return fechaModal();
    if (n) grava(`/notas/${nid}`, { t, c: cor }, 'PATCH');
    else grava(`/notas/${Date.now().toString(36)}`, Object.assign(posLivre(), { t, c: cor, a: NOME }));
    fechaModal();
  };
  setTimeout(() => $('#txNota').focus(), 50);
}

// ---------- modal ----------
function modal(html, claro) { const c = $('#modalCaixa'); c.className = 'modal-caixa' + (claro ? ' claro' : ''); c.innerHTML = html; $('#modal').hidden = false; c.scrollTop = 0; }
function fechaModal() { $('#modal').hidden = true; }
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') fechaModal(); });
function confirma(txt, sim) {
  modal(`<h3>${esc(txt)}</h3><div class="acoes"><button class="bt" id="cNao">Não</button><button class="bt" id="cSim">Sim</button></div>`, true);
  $('#cNao').onclick = fechaModal; $('#cSim').onclick = () => { fechaModal(); sim(); };
}

// ---------- terminal do investigador-chefe ----------
const DICAS1 = [
  'Quem podia operar o elevador naquela noite? O Henrique podia subir sozinho?',
  'Comparem os pesos do log do elevador com o laudo do IML.',
  'Onde estava o Diego às 21h52? Olhem as fotos do sorteio.',
  'Leiam as mensagens antigas do Henrique para a filha. Como ele escreve?',
  'O celular estava a 45 metros do ponto da queda. Ele chegou lá sozinho?'
];
function terminal() {
  if (!ENV2_PAYLOAD) return terminal1();
  return terminal2();
}
function terminal1() {
  modal(`<h3 class="cursor">TERMINAL — INVESTIGADOR-CHEFE</h3>
  <div>Dra. Helena Prado quer 4 respostas. Respondam juntos.</div>
  <div class="q"><b>1. Foi acidente ou crime?</b><select id="r1"><option value="">—</option><option value="a">Acidente: ele subiu sozinho e caiu</option><option value="s">Ele se jogou</option><option value="c">Crime: alguém estava com ele</option></select></div>
  <div class="q"><b>2. Por volta de que horas Henrique caiu?</b><input type="time" id="r2"></div>
  <div class="q"><b>3. Quanto pesa, aproximadamente, a pessoa que estava com ele? (kg)</b><input type="number" id="r3" inputmode="numeric" placeholder="kg"></div>
  <div class="q"><b>4. Quem escreveu a mensagem das 22h31?</b><select id="r4"><option value="">—</option><option value="h">O próprio Henrique</option><option value="b">A Beatriz, para se dar um álibi</option><option value="o">Outra pessoa, com o celular do Henrique</option><option value="d">O Diego</option></select></div>
  <div id="resp"></div>
  <div class="acoes"><button class="bt" id="btDica">💡 Dica (${S.dicas1||0}/${DICAS1.length})</button><button class="bt" id="btSenha">Já tenho a senha</button><button class="bt" id="btFechaT">Fechar</button><button class="bt" id="btEnvia">Enviar à delegada</button></div>`);
  $('#btFechaT').onclick = fechaModal;
  $('#btDica').onclick = () => {
    const n = Math.min((S.dicas1||0) + 1, DICAS1.length);
    grava('/dicas1', n);
    resposta(`DICA ${n}: ${DICAS1[n-1]}`);
    $('#btDica').textContent = `💡 Dica (${n}/${DICAS1.length})`;
  };
  $('#btSenha').onclick = pedeSenha;
  $('#btEnvia').onclick = async () => {
    const r1 = $('#r1').value, r2 = $('#r2').value, r3 = parseFloat($('#r3').value), r4 = $('#r4').value;
    const min = r2 ? (+r2.slice(0,2)) * 60 + (+r2.slice(3,5)) : -1;
    const ok = [r1 === 'c', min >= 1312 && min <= 1321, r3 >= 75 && r3 <= 83, r4 === 'o'];
    const marca = ok.map((v,i) => `${i+1}. ${v ? '✓ certo' : '✗ ainda não'}`).join('\n');
    if (ok.every(Boolean)) {
      resposta(`${marca}\n\nDRA. HELENA: "Era isso. Homicídio. Ele subiu com alguém às 21h52, caiu antes das 22h01, e a pessoa desceu sozinha. A mensagem das 22h31 foi forjada."\n\nSENHA DO ENVELOPE 2: CREMALHEIRA\nAbrindo o envelope 2 em todos os iPads…`, 'certo');
      if (await abreEnv2('CREMALHEIRA')) { grava('/env2', 'CREMALHEIRA'); depoisDeSync(); }
    } else {
      const n = ok.filter(Boolean).length;
      resposta(`${marca}\n\nDRA. HELENA: "${n >= 3 ? 'Quase. Falta uma peça.' : n === 2 ? 'Metade do caminho. Voltem aos documentos.' : 'Isso não para em pé. Releiam o material com calma.'}"`, 'erro');
    }
  };
}
function resposta(txt, tipo) { $('#resp').innerHTML = `<div class="resp ${tipo||''}">${esc(txt)}</div>`; $('#resp').scrollIntoView({ block: 'nearest' }); }
function pedeSenha() {
  modal(`<h3>Senha do envelope 2</h3><input type="text" id="inSenha" autocapitalize="characters" autocomplete="off"><div id="resp"></div><div class="acoes"><button class="bt" id="btV">Voltar</button><button class="bt" id="btAbrir">Abrir</button></div>`);
  $('#btV').onclick = terminal;
  $('#btAbrir').onclick = async () => {
    const s = $('#inSenha').value.trim().toUpperCase();
    if (await abreEnv2(s)) { grava('/env2', s); depoisDeSync(); resposta('Envelope 2 aberto.', 'certo'); }
    else resposta('Senha incorreta.', 'erro');
  };
}
function terminal2() {
  const P = ENV2_PAYLOAD.check;
  if (S.final) return revela();
  modal(`<h3 class="cursor">TERMINAL — RELATÓRIO FINAL</h3>
  <div>Quem, por quê e como. Cada afirmação precisa de um documento por trás.</div>
  <div class="q"><b>1. Quem matou Henrique Valadares?</b><select id="f1"><option value="">—</option>${P.suspeitos.map(s=>`<option value="${s[0]}">${esc(s[1])}</option>`).join('')}</select></div>
  <div class="q"><b>2. Por quê?</b><select id="f2"><option value="">—</option>${P.motivos.map(s=>`<option value="${s[0]}">${esc(s[1])}</option>`).join('')}</select></div>
  <div class="q"><b>3. Como? Marquem tudo o que vocês conseguem provar.</b>${P.como.map((s,i)=>`<label class="chk"><input type="checkbox" value="${i}"> ${esc(s[1])}</label>`).join('')}</div>
  <div id="resp"></div>
  <div class="acoes"><button class="bt" id="btDica2">💡 Dica (${S.dicas2||0}/${P.dicas.length})</button><button class="bt" id="btDesisto">Desistimos</button><button class="bt" id="btFechaT">Fechar</button><button class="bt" id="btAcusa">Acusar</button></div>`);
  $('#btFechaT').onclick = fechaModal;
  $('#btDica2').onclick = () => {
    const n = Math.min((S.dicas2||0) + 1, P.dicas.length);
    grava('/dicas2', n); resposta(`DICA ${n}: ${P.dicas[n-1]}`);
    $('#btDica2').textContent = `💡 Dica (${n}/${P.dicas.length})`;
  };
  $('#btDesisto').onclick = () => {
    modal(`<h3>Desistir e ver a solução?</h3><div>Digitem DESISTO para confirmar.</div><input type="text" id="inD" autocapitalize="characters"><div class="acoes"><button class="bt" id="btV">Voltar</button><button class="bt" id="btOkD">Ver solução</button></div>`);
    $('#btV').onclick = terminal2;
    $('#btOkD').onclick = () => { if ($('#inD').value.trim().toUpperCase() === 'DESISTO') { grava('/final', { por: NOME, desistiu: true }); revela(); } };
  };
  $('#btAcusa').onclick = () => {
    const quem = $('#f1').value, mot = $('#f2').value;
    const marc = [...document.querySelectorAll('.chk input:checked')].map(i => +i.value);
    const certos = marc.filter(i => P.como[i][0]).length, errados = marc.filter(i => !P.como[i][0]).length;
    const okQuem = quem === P.quem, okMot = mot === P.motivo;
    if (okQuem && okMot && certos >= 3 && errados === 0) {
      grava('/final', { por: NOME, desistiu: false, certos }); revela(); return;
    }
    let msg;
    if (!okQuem) msg = 'DRA. HELENA: "Não. Essa acusação não se sustenta. Se eu levar isso ao promotor, o verdadeiro culpado sai pela porta da frente."';
    else if (!okMot) msg = 'DRA. HELENA: "O nome… pode ser. Mas sem o motivo certo, a defesa desmonta tudo. Por que ele faria isso?"';
    else if (errados) msg = `DRA. HELENA: "O nome e o motivo estão certos. Mas vocês marcaram ${errados} coisa(s) que não aconteceu(ram). A defesa vai usar isso."`;
    else msg = `DRA. HELENA: "O nome e o motivo estão certos. Mas só ${certos} ponto(s) do 'como' estão provados. Preciso de pelo menos 3."`;
    resposta(msg, 'erro');
  };
}
function revela() {
  const P = ENV2_PAYLOAD;
  modal(`<div class="revel">${P.solucao}${S.final && S.final.desistiu ? '<p><i>(A equipe pediu a solução.)</i></p>' : `<p><b>Caso resolvido por ${esc((S.final && S.final.por) || NOME)} e equipe.</b></p>`}<p>Agora contem pro Claude, no chat, como vocês chegaram lá. Ele quer saber.</p></div><div class="acoes"><button class="bt" id="btFechaT">Fechar</button></div>`, true);
  $('#btFechaT').onclick = fechaModal;
}

// ---------- barra ----------
$('#barra').addEventListener('click', e => {
  const a = e.target.closest('[data-acao]')?.dataset.acao; if (!a) return;
  if (a === 'env1') listaGaveta(1);
  if (a === 'env2') { if (ENV2_PAYLOAD) listaGaveta(2); else { terminal(); } }
  if (a === 'nota') editaNota(null);
  if (a === 'terminal') terminal();
  if (a === 'centro') centraliza();
  if (a === 'fio') {
    modoFio = !modoFio; $('#btFio').classList.toggle('on', modoFio); $('#dicaFio').hidden = !modoFio;
    $('#fios').style.pointerEvents = modoFio ? 'auto' : 'none';
    if (!modoFio && escolhido) { els[escolhido]?.classList.remove('escolhido'); escolhido = null; }
  }
});
function centraliza() {
  const ps = Object.values(els).map(el => ({ x: parseFloat(el.style.left), y: parseFloat(el.style.top) }));
  const r = vp.getBoundingClientRect();
  if (!ps.length) { view.s = 0.6; view.x = r.width / 2 - 2000 * view.s; view.y = r.height / 2 - 1300 * view.s; return aplicaView(); }
  const minx = Math.min(...ps.map(p => p.x)), maxx = Math.max(...ps.map(p => p.x)) + 220;
  const miny = Math.min(...ps.map(p => p.y)), maxy = Math.max(...ps.map(p => p.y)) + 260;
  view.s = Math.max(0.22, Math.min(1.2, Math.min(r.width / (maxx - minx + 120), (r.height - 70) / (maxy - miny + 120))));
  view.x = r.width / 2 - (minx + maxx) / 2 * view.s; view.y = (r.height + 60) / 2 - (miny + maxy) / 2 * view.s;
  aplicaView();
}

// ---------- entrada ----------
try { $('#inNome').value = localStorage.getItem('aurora_nome') || ''; $('#inSala').value = localStorage.getItem('aurora_sala') || 'familia'; } catch(e){}
$('#btEntrar').onclick = () => {
  SALA = ($('#inSala').value.trim().toLowerCase().replace(/[^a-z0-9-]/g, '') || 'familia');
  NOME = $('#inNome').value.trim() || 'Investigador';
  try { localStorage.setItem('aurora_nome', NOME); localStorage.setItem('aurora_sala', SALA); } catch(e){}
  $('#entrada').hidden = true; $('#jogo').hidden = false;
  centraliza(); conecta();
  setTimeout(() => { if (!Object.keys(S.items).length && !Object.keys(S.notas).length) abreDoc('E1-01'); }, 900);
};
document.addEventListener('gesturestart', e => e.preventDefault());
})();
