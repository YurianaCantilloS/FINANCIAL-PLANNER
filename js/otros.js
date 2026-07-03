// ===== DEUDAS =====

function renderDeudas() {
  const totalD = D.deudas.reduce((s, d) => s + d.total, 0);
  const totalP = D.deudas.reduce((s, d) => s + (d.pagado || 0), 0);
  const totalS = totalD - totalP;
  html('deu-sub', `Pendiente: ${fmt(totalS)} · ${D.deudas.length} deuda(s)`);
  html('deu-cards', `
    <div class="card"><div class="card-bar" style="background:var(--r)"></div><div class="card-lbl">Total deuda</div><div class="card-val" style="font-size:17px;color:var(--r)">${fmt(totalD)}</div></div>
    <div class="card"><div class="card-bar" style="background:var(--g)"></div><div class="card-lbl">Ya pagué</div><div class="card-val" style="font-size:17px;color:var(--g)">${fmt(totalP)}</div></div>
    <div class="card"><div class="card-bar" style="background:var(--a)"></div><div class="card-lbl">Falta</div><div class="card-val" style="font-size:17px">${fmt(totalS)}</div></div>`);
  if (!D.deudas.length) { html('deudas-list', '<div class="empty-state">Sin deudas 🎉</div>'); return; }
  html('deudas-list', D.deudas.map(d => {
    const saldo = d.total - (d.pagado || 0), pct = Math.min(100, Math.round((d.pagado || 0) / d.total * 100));
    const esPag = saldo <= 0;
    const pagsDesta = D.pagos.filter(p => p.deuda_id == d.id);
    const histHtml = pagsDesta.length
      ? `<div style="background:var(--bg);border-radius:8px;padding:8px 10px;margin-top:8px">${pagsDesta.map(p => `<div style="display:flex;gap:8px;padding:3px 0;border-bottom:1px solid var(--b);font-size:11px"><span style="color:var(--m)">📅 ${fmtFecha(p.fecha)}</span><span style="color:var(--g);font-weight:600;flex:1">— ${fmt(p.monto)}</span><button class="btn-icon" onclick="elimPago('${p.id}')">✕</button></div>`).join('')}</div>` : '';
    return `<div class="deuda-row" style="${esPag ? 'opacity:.7' : ''}">
      <div class="deuda-top">
        <div><div class="deuda-name">${d.nombre} ${esPag ? '<span class="badge badge-pagada">✅ Pagada</span>' : ''}</div><div class="deuda-desc">${d.desc || ''}</div></div>
        <div><div class="deuda-saldo" style="${esPag ? 'color:var(--g)' : ''}">${esPag ? '$0' : fmt(saldo)}</div><div class="deuda-total-txt">de ${fmt(d.total)}</div></div>
      </div>
      <div class="dprog"><div class="dprog-fill" style="width:${pct}%;background:${esPag ? 'var(--g)' : 'var(--p)'}"></div></div>
      <div class="deuda-footer"><span style="font-size:11px;color:var(--m)">Pagado: ${pct}%</span>
        <div class="deuda-btns">${!esPag ? `<button class="btn btn-sm" onclick="abrirPago('${d.id}','${d.nombre.replace(/'/g,"\\'")}')">+ Pago</button>` : ''}<button class="btn-icon" onclick="elimDeuda('${d.id}')">✕</button></div>
      </div>
      ${histHtml}
    </div>`;
  }).join(''));
}

function guardarDeuda() {
  const n = $('d-nombre').value.trim(); const total = parse($('d-total').value);
  if (!n || !total) { alert('Completa nombre y monto'); return; }
  D.deudas.push({ id: Date.now(), nombre: n, desc: $('d-desc').value, total, pagado: parse($('d-pagado').value), fecha: $('d-fecha').value });
  closeModal('modal-deuda'); ['d-nombre', 'd-desc', 'd-total', 'd-pagado', 'd-fecha'].forEach(id => $(id).value = '');
  toast('Deuda registrada', 'success'); renderDeudas(); renderDash();
}

function abrirPago(id, nombre) { $('p-idx').value = id; $('p-monto').value = ''; openModal('modal-pago'); }

function guardarPago() {
  const id = $('p-idx').value; const monto = parse($('p-monto').value);
  if (!monto) { alert('Ingresa un monto'); return; }
  const d = D.deudas.find(x => String(x.id) === String(id));
  if (d) { d.pagado = Math.min(d.total, (d.pagado || 0) + monto); }
  D.pagos.push({ id: Date.now(), deuda_id: id, nombre: d?.nombre || '', monto, fecha: hoy() });
  D.ingresos.push({ id: Date.now(), fecha: hoy(), desc: `Pago deuda: ${d?.nombre || ''}`, monto, cat: 'Otros', met: 'Efectivo', tipo: 'egreso' });
  closeModal('modal-pago');
  if (d && (d.pagado || 0) >= d.total) celebrate('🎉', '¡Deuda pagada!', 'Una menos en la lista');
  else toast('Pago registrado', 'success');
  renderDeudas(); renderDash(); renderFinanzas();
}

function elimDeuda(id) {
  confirm2('🗑', '¿Eliminar deuda?', 'No se puede deshacer', () => {
    D.deudas = D.deudas.filter(x => String(x.id) !== String(id));
    toast('Eliminada', 'danger'); renderDeudas(); renderDash();
  });
}

function elimPago(id) {
  confirm2('🗑', '¿Eliminar abono?', 'Se revertirá el pago', () => {
    const p = D.pagos.find(x => String(x.id) === String(id));
    if (p) { const d = D.deudas.find(x => String(x.id) === String(p.deuda_id)); if (d) d.pagado = Math.max(0, (d.pagado || 0) - p.monto); }
    D.pagos = D.pagos.filter(x => String(x.id) !== String(id));
    toast('Abono eliminado', 'danger'); renderDeudas();
  });
}

// ===== MES =====
let mesCalAnio = new Date().getFullYear(), mesCalMes = new Date().getMonth();

function cambiarMesCal(delta) {
  mesCalMes += delta;
  if (mesCalMes > 11) { mesCalMes = 0; mesCalAnio++; }
  else if (mesCalMes < 0) { mesCalMes = 11; mesCalAnio--; }
  renderMes();
}

function renderMes() {
  $('mes-titulo').textContent = `${MESES[mesCalMes]} ${mesCalAnio}`;
  const primer = new Date(mesCalAnio, mesCalMes, 1);
  const ultimo = new Date(mesCalAnio, mesCalMes + 1, 0).getDate();
  const h2 = hoy();
  html('mes-header-grid', DIAS.map(d => `<div style="text-align:center;font-size:9px;font-weight:600;color:var(--m);padding:3px 0">${d.charAt(0)}</div>`).join(''));
  let g = '';
  for (let i = 0; i < primer.getDay(); i++) g += `<div class="mes-cel other"></div>`;
  for (let d = 1; d <= ultimo; d++) {
    const fkey = `${mesCalAnio}-${String(mesCalMes+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const isT = fkey === h2;
    const evs = D.eventos[fkey] || [];
    g += `<div class="mes-cel ${isT ? 'today' : ''}" onclick="abrirEvento('${fkey}',${d})"><div class="mes-cel-num">${d}</div>${evs.map(e => `<div class="mes-ev">${e.texto}</div>`).join('')}</div>`;
  }
  html('mes-grid', g);
}

// ===== COMPRAS =====
function renderCompras() {
  const pend = D.compras.filter(c => !c.comprado);
  const comp = D.compras.filter(c => c.comprado);
  html('compras-pendientes', pend.length
    ? `<div class="compras-grid">${pend.map(c => `<div class="compra-card"><div class="compra-img">${c.foto ? `<img src="${c.foto}">` : (c.emoji || '🛍️')}</div><div class="compra-info"><div class="compra-name">${c.nombre}</div><div class="compra-price">${c.ppto ? fmt(c.ppto) : 'Sin presupuesto'}</div></div><button class="compra-action" onclick="abrirMarcar('${c.id}')">✓ Compré</button></div>`).join('')}</div>`
    : '<div class="empty-state">Sin items por comprar</div>');
  html('compras-comprados', comp.length
    ? `<div style="display:flex;flex-direction:column;gap:8px">${comp.map(c => `<div style="display:flex;align-items:center;gap:10px;background:#f3f4f6;border-radius:10px;border:1px solid var(--b);padding:8px 10px;opacity:.8"><div style="width:34px;height:34px;border-radius:7px;background:#e5e7eb;display:flex;align-items:center;justify-content:center;font-size:16px;overflow:hidden;flex-shrink:0">${c.foto ? `<img src="${c.foto}" style="width:100%;height:100%;object-fit:cover">` : (c.emoji || '🛍️')}</div><div style="flex:1"><div style="font-size:12px;font-weight:600;text-decoration:line-through">${c.nombre}</div>${c.total_real ? `<div style="font-size:10px;color:var(--m)">Costó: ${fmt(c.total_real)}</div>` : ''}</div><button class="btn-icon" onclick="elimCompra('${c.id}')">✕</button></div>`).join('')}</div>`
    : '<div class="empty-state">Nada comprado aún</div>');
}

function guardarCompra() {
  const n = $('c-nombre').value.trim(); if (!n) { alert('Escribe el nombre'); return; }
  D.compras.push({ id: Date.now(), nombre: n, emoji: $('c-emoji').value || '🛍️', foto: Compras._foto || null, ppto: parse($('c-ppto').value), comprado: false });
  closeModal('modal-compra'); $('c-nombre').value = ''; $('c-emoji').value = ''; $('c-ppto').value = ''; Compras._foto = null;
  toast('Item agregado', 'success'); renderCompras();
}

function abrirMarcar(id) { $('m-id').value = id; $('m-total').value = ''; $('m-fecha').value = hoy(); openModal('modal-marcar'); }

function marcarComprado() {
  const id = $('m-id').value; const total = parse($('m-total').value);
  const c = D.compras.find(x => String(x.id) === String(id));
  if (c) { c.comprado = true; c.total_real = total; c.fecha_compra = $('m-fecha').value || hoy(); }
  if (total > 0) D.ingresos.push({ id: Date.now(), fecha: hoy(), desc: 'Lista de compras', monto: total, cat: 'Otros', met: 'Efectivo', tipo: 'egreso' });
  closeModal('modal-marcar'); celebrate('🎉', '¡Compra realizada!', 'Lo tienes');
  renderCompras();
}

function elimCompra(id) {
  confirm2('🗑', '¿Eliminar item?', 'No se puede deshacer', () => {
    D.compras = D.compras.filter(x => String(x.id) !== String(id));
    toast('Eliminado', 'danger'); renderCompras();
  });
}

const Compras = { _foto: null };

// ===== AHORROS =====
function renderAhorros() {
  if (!D.ahorros.length) { html('ahorros-list', '<div class="empty-state">Sin metas de ahorro aún</div>'); return; }
  html('ahorros-list', D.ahorros.map(a => {
    const pct = Math.min(100, Math.round((a.ahorrado || 0) / a.meta * 100));
    const faltan = Math.max(0, a.meta - (a.ahorrado || 0));
    const esPag = faltan <= 0;
    const abonos = D.abonos.filter(ab => ab.ahorro_id == a.id);
    return `<div class="ahorro-card" style="${esPag ? 'border-color:var(--g);background:#f0fdf4' : ''}">
      <div class="ahorro-top">
        <div class="ahorro-foto">${a.foto ? `<img src="${a.foto}">` : (a.emoji || '💰')}</div>
        <div style="flex:1">
          <div class="ahorro-nombre">${a.nombre} ${esPag ? '<span class="badge badge-pagada">✅ Lograda</span>' : ''}</div>
          <div class="ahorro-desc">${a.desc || ''}</div>
          <div class="ahorro-montos"><span class="ahorro-actual" style="${esPag ? 'color:var(--g)' : ''}">${fmt(a.ahorrado || 0)}</span><span class="ahorro-meta-txt">de ${fmt(a.meta)}</span></div>
        </div>
        <button class="btn-icon" onclick="elimAhorro('${a.id}')">✕</button>
      </div>
      <div class="ahorro-prog"><div class="ahorro-prog-fill" style="width:${pct}%;background:${esPag ? 'var(--g)' : 'var(--p)'}"></div></div>
      <div class="ahorro-pct">${esPag ? '🎉 ¡Meta lograda!' : `${pct}% · Faltan ${fmt(faltan)}`}</div>
      <div class="ahorro-footer">
        ${!esPag ? `<button class="ahorro-btn" onclick="abrirAbono('${a.id}','${a.nombre.replace(/'/g, "\\'")}')">+ Abonar</button>` : '<div></div>'}
        <button class="ahorro-hist-btn" onclick="toggleHist(this,'${a.id}')">Ver abonos</button>
      </div>
      <div id="hist-${a.id}" style="display:none;margin-top:10px;background:var(--bg);border-radius:8px;padding:8px 10px">
        ${abonos.length ? abonos.map(ab => `<div style="display:flex;gap:8px;padding:4px 0;border-bottom:1px solid var(--b);font-size:11px"><span style="color:var(--m)">📅 ${fmtFecha(ab.fecha)}</span><span style="color:var(--p);font-weight:600;flex:1">+${fmt(ab.monto)}</span>${ab.resta ? '<span style="font-size:9px;background:var(--rl);color:var(--r);border-radius:99px;padding:2px 6px">💸</span>' : ''}</div>`).join('') : '<div style="font-size:11px;color:var(--m)">Sin abonos aún</div>'}
      </div>
    </div>`;
  }).join(''));
}

function toggleHist(btn, id) {
  const d = $(`hist-${id}`);
  const ab = d.style.display === 'none';
  d.style.display = ab ? 'block' : 'none';
  btn.textContent = ab ? 'Ocultar' : 'Ver abonos';
}

function guardarAhorro() {
  const n = $('ah-nombre').value.trim(); const meta = parse($('ah-meta').value);
  if (!n || !meta) { alert('Completa los campos'); return; }
  D.ahorros.push({ id: Date.now(), nombre: n, desc: $('ah-desc').value, emoji: $('ah-emoji').value || '💰', foto: null, meta, ahorrado: 0 });
  closeModal('modal-ahorro'); ['ah-nombre', 'ah-desc', 'ah-emoji', 'ah-meta'].forEach(id => $(id).value = '');
  toast('Meta creada', 'success'); renderAhorros();
}

function abrirAbono(id, nombre) {
  $('ab-id').value = id; $('ab-nombre').value = nombre;
  $('ab-monto').value = ''; $('ab-resta').checked = false;
  openModal('modal-abono');
}

function guardarAbono() {
  const id = $('ab-id').value; const nombre = $('ab-nombre').value;
  const monto = parse($('ab-monto').value); const resta = $('ab-resta').checked;
  if (!monto) { alert('Ingresa un monto'); return; }
  const a = D.ahorros.find(x => String(x.id) === String(id));
  if (a) a.ahorrado = Math.min(a.meta, (a.ahorrado || 0) + monto);
  D.abonos.push({ id: Date.now(), ahorro_id: id, monto, resta, fecha: hoy() });
  if (resta) D.ingresos.push({ id: Date.now(), fecha: hoy(), desc: `Ahorro: ${nombre}`, monto, cat: 'Otros', met: 'Efectivo', tipo: 'egreso' });
  closeModal('modal-abono');
  animarMonedas();
  setTimeout(() => {
    if (a && a.ahorrado >= a.meta) celebrate('🎉', '¡Meta lograda!', 'Tu esfuerzo valió la pena');
    else toast('¡Abono registrado!', 'money');
    renderAhorros(); renderDash(); if (resta) renderFinanzas();
  }, 2300);
}

function elimAhorro(id) {
  confirm2('🗑', '¿Eliminar meta?', 'Se eliminarán todos los abonos', () => {
    D.ahorros = D.ahorros.filter(x => String(x.id) !== String(id));
    D.abonos = D.abonos.filter(x => String(x.ahorro_id) !== String(id));
    toast('Meta eliminada', 'danger'); renderAhorros();
  });
}

// ===== CONFIG =====
function renderConfig() {
  $('cfg-meta').value = D.config.meta ? new Intl.NumberFormat('es-CO').format(D.config.meta) : '';
  $('cfg-nombre').value = D.config.nombre || '';
  $('cfg-meta-txt').textContent = D.config.meta ? `Meta actual: ${fmt(D.config.meta)}` : 'Sin meta definida';
  html('cfg-habitos-list', (D.config.habitos || []).map((h, i) => `<div style="display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid var(--b)"><span style="flex:1;font-size:13px">${h}</span><button class="btn-icon" onclick="elimHabito(${i})">✕</button></div>`).join(''));
}

function guardarMeta() {
  const m = parse($('cfg-meta').value);
  D.config.meta = m; toast('Meta guardada', 'success');
  renderConfig(); renderDash(); renderFinanzas();
}

function guardarNombre() {
  const n = $('cfg-nombre').value.trim(); if (!n) return;
  D.config.nombre = n; toast('Nombre guardado', 'success'); renderDash();
}

function agregarHabito() {
  const v = $('cfg-nuevo-habito').value.trim(); if (!v) return;
  D.config.habitos.push(v); $('cfg-nuevo-habito').value = '';
  renderConfig(); renderDash(); toast('Hábito agregado', 'success');
}

function elimHabito(i) { D.config.habitos.splice(i, 1); renderConfig(); renderDash(); }
