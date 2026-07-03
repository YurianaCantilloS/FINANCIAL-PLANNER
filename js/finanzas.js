// ===== FINANZAS =====

function renderFinanzas() {
  const now = new Date();
  const mes = D.mesSel || mesActual();
  const esActual = mes === mesActual();
  const del = D.ingresos.filter(i => i.fecha.startsWith(mes));
  const ing = del.filter(i => i.tipo !== 'egreso').reduce((s, i) => s + i.monto, 0);
  const egr = del.filter(i => i.tipo === 'egreso').reduce((s, i) => s + i.monto, 0);
  const saldo = D.ingresos.reduce((s, i) => i.tipo === 'egreso' ? s - i.monto : s + i.monto, 0);
  const meta = D.config.meta || 0;
  const metaPct = meta ? Math.min(100, Math.round(ing / meta * 100)) : 0;
  const porCat = del.filter(i => i.tipo !== 'egreso').reduce((a, i) => { a[i.cat] = (a[i.cat] || 0) + i.monto; return a; }, {});
  const mejor = Object.entries(porCat).sort((a, b) => b[1] - a[1])[0];

  html('fin-sub', `${MESES[now.getMonth()]} ${now.getFullYear()}${meta ? ' · Meta: ' + fmt(meta) : ''}`);
  html('fin-hero', `<div class="hero"><div class="hero-lbl">Saldo disponible</div><div class="hero-val">${fmt(saldo)}</div><div class="hero-sub">Ingresos − Egresos acumulado</div></div>`);
  html('fin-cards', `
    <div class="card"><div class="card-bar" style="background:var(--g)"></div><div class="card-lbl">Ingresos mes</div><div class="card-val" style="font-size:17px">${fmt(ing)}</div><div class="card-desc">este mes</div></div>
    <div class="card"><div class="card-bar" style="background:var(--r)"></div><div class="card-lbl">Egresos mes</div><div class="card-val" style="font-size:17px;color:var(--r)">${fmt(egr)}</div><div class="card-desc">este mes</div></div>
    <div class="card"><div class="card-bar" style="background:var(--p)"></div><div class="card-lbl">Mejor cat.</div><div class="card-val" style="font-size:15px">${mejor ? mejor[0] : '—'}</div><div class="card-desc">${mejor ? fmt(mejor[1]) : ''}</div></div>
    <div class="card"><div class="card-bar" style="background:var(--a)"></div><div class="card-lbl">Meta</div><div class="card-val">${meta ? metaPct + '%' : '—'}</div><div class="card-desc">${meta ? fmt(Math.max(0, meta - ing)) + ' faltante' : 'Sin meta'}</div></div>`);

  // Selector mes
  const sel = $('fin-mes-sel');
  if (sel) {
    const anio = now.getFullYear();
    const meses = []; for (let m = 11; m >= 0; m--) meses.push(`${anio}-${String(m + 1).padStart(2, '0')}`);
    sel.innerHTML = meses.map(m => { const [a, mo] = m.split('-'); return `<option value="${m}" ${m === (D.mesSel || mesActual()) ? 'selected' : ''}>${MESES[parseInt(mo) - 1]} ${a}${m === mesActual() ? ' (actual)' : ''}</option>`; }).join('');
  }

  // Tabla PC
  html('fin-tbody', del.length
    ? del.map(i => { const esE = i.tipo === 'egreso'; return `<tr style="${!esActual ? 'opacity:.6' : ''}"><td>${fmtFecha(i.fecha)}</td><td>${i.desc || ''}</td><td><span class="badge ${esE ? 'badge-egreso' : 'badge-ingreso'}">${esE ? 'Egreso' : 'Ingreso'}</span></td><td>${catTag(i.cat)}</td><td>${i.met}</td><td class="${esE ? 'amount-neg' : 'amount-pos'}">${esE ? '-' : '+'}${fmt(i.monto)}</td><td>${esActual ? `<button class="btn-icon" onclick="elimIngreso(${i.id})">✕</button>` : ''}</td></tr>`; }).join('')
    : `<tr><td colspan="7" class="empty-td">Sin registros este mes</td></tr>`);

  // Cards mobile
  let mob = $('fin-mob-list');
  if (!mob) { mob = document.createElement('div'); mob.id = 'fin-mob-list'; mob.className = 'fin-cards-mob'; $('finanzas').appendChild(mob); }
  mob.innerHTML = del.length
    ? del.map(i => { const esE = i.tipo === 'egreso'; return `<div class="fin-card-mob" style="${!esActual ? 'opacity:.6' : ''}"><div class="fin-card-mob-top"><div class="fin-card-mob-name">${i.desc || ''}</div><div class="fin-card-mob-amt" style="color:${esE ? 'var(--r)' : 'var(--g)'}">${esE ? '-' : '+'}${fmt(i.monto)}</div>${esActual ? `<button class="btn-icon" onclick="elimIngreso(${i.id})" style="margin-left:4px">✕</button>` : ''}</div><div class="fin-card-mob-meta"><span class="fin-card-mob-fecha">📅 ${fmtFecha(i.fecha)}</span><span class="badge ${esE ? 'badge-egreso' : 'badge-ingreso'}">${esE ? 'Egreso' : 'Ingreso'}</span>${catTag(i.cat)}</div></div>`; }).join('')
    : '<div class="empty-state">Sin registros este mes</div>';

  // Notas dot
  const dot = $('nota-dot'), btnN = $('btn-notas');
  if (dot) dot.style.display = D.notas.length ? 'block' : 'none';
  if (btnN && D.notas.length) { btnN.style.color = 'var(--g)'; const svg = btnN.querySelector('svg'); if (svg) svg.style.stroke = 'var(--g)'; }
  else if (btnN) { btnN.style.color = ''; const svg = btnN.querySelector('svg'); if (svg) svg.style.stroke = ''; }
}

function cambiarMes(m) { D.mesSel = m; renderFinanzas(); }

function guardarIngreso() {
  const desc = $('i-desc').value.trim(); const monto = parse($('i-monto').value);
  if (!desc || !monto) { alert('Completa los campos'); return; }
  D.ingresos.push({ id: Date.now(), fecha: hoy(), desc, monto, cat: $('i-cat').value, met: $('i-met').value, tipo: 'ingreso' });
  closeModal('modal-ingreso'); $('i-desc').value = ''; $('i-monto').value = '';
  toast('Ingreso registrado', 'money'); celebrate('💰', '¡Ingreso registrado!');
  renderFinanzas(); renderDash();
}

function guardarEgreso() {
  const desc = $('e-desc').value.trim(); const monto = parse($('e-monto').value);
  if (!desc || !monto) { alert('Completa los campos'); return; }
  D.ingresos.push({ id: Date.now(), fecha: hoy(), desc, monto, cat: $('e-cat').value, met: $('e-met').value, tipo: 'egreso' });
  closeModal('modal-egreso'); $('e-desc').value = ''; $('e-monto').value = '';
  toast('Egreso registrado', 'danger'); renderFinanzas(); renderDash();
}

function elimIngreso(id) {
  confirm2('🗑', '¿Eliminar registro?', 'No se puede deshacer', () => {
    D.ingresos = D.ingresos.filter(x => x.id != id);
    toast('Eliminado', 'danger'); renderFinanzas(); renderDash();
  });
}

// ===== NOTAS =====
function renderNotas() {
  html('notas-lista', D.notas.length
    ? D.notas.map(n => `<div style="display:flex;align-items:center;gap:8px;padding:10px 0;border-bottom:1px solid var(--b)"><div style="flex:1;font-size:13px">${n.texto}</div><button onclick="elimNota(${n.id})" style="background:none;border:1px solid var(--b);border-radius:6px;width:22px;height:22px;display:flex;align-items:center;justify-content:center;font-size:11px;color:var(--m);cursor:pointer">✕</button></div>`).join('')
    : '<div class="empty-state">Sin notas aún</div>');
}
function abrirNotas() { renderNotas(); openModal('modal-notas'); }
function guardarNota() {
  const t = $('nota-inp').value.trim(); if (!t) return;
  D.notas.push({ id: Date.now(), texto: t, fecha: hoy() });
  $('nota-inp').value = ''; toast('Nota guardada', 'success');
  renderNotas(); renderFinanzas();
}
function elimNota(id) {
  D.notas = D.notas.filter(x => x.id != id);
  renderNotas(); renderFinanzas();
}

// ===== SIMULADOR =====
function simCalc() {
  const ing = parse($('sim-ing-inp').value);
  const tot = D.simGastos.reduce((s, g) => s + g.m, 0);
  const q = ing - tot;
  const pct = ing > 0 ? Math.max(0, Math.min(100, Math.round(q / ing * 100))) : 0;
  $('sim-ing').textContent = fmt(ing);
  $('sim-gas').textContent = fmt(tot);
  const qEl = $('sim-queda'); qEl.textContent = fmt(q); qEl.style.color = q >= 0 ? '#fff' : '#fca5a5';
  const b = $('sim-barra'); b.style.width = pct + '%'; b.style.background = q >= 0 ? 'rgba(255,255,255,.85)' : '#fca5a5';
  $('sim-pct').textContent = pct + '% del ingreso';
  renderSimLista();
}
function renderSimLista() {
  html('sim-lista', D.simGastos.length
    ? D.simGastos.map((g, i) => `<div style="display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid var(--b)"><span style="flex:1;font-size:12px">${g.n}</span><span style="font-size:12px;font-weight:600">${fmt(g.m)}</span><button class="btn-icon" onclick="simElim(${i})">✕</button></div>`).join('')
    : '<div style="font-size:12px;color:var(--m);padding:6px 0">Sin gastos aún</div>');
}
function simAgregar() {
  const n = $('sim-nombre').value.trim(); const m = parse($('sim-monto-inp').value);
  if (!n || !m) return;
  D.simGastos.push({ n, m }); $('sim-nombre').value = ''; $('sim-monto-inp').value = '';
  simCalc();
}
function simElim(i) { D.simGastos.splice(i, 1); simCalc(); }
function simLimpiar() { D.simGastos = []; $('sim-ing-inp').value = ''; simCalc(); }
function abrirSim() { simCalc(); openModal('modal-sim'); }
