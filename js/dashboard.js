// ===== DASHBOARD =====

function renderDash() {
  const now = new Date();
  const fs = now.toLocaleDateString('es-CO', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const fsCap = fs.charAt(0).toUpperCase() + fs.slice(1);
  html('dash-fecha', fsCap);
  const sideDate = $('sidebar-date'); if (sideDate) sideDate.textContent = fsCap;
  const drawerFecha = $('drawer-fecha-mob'); if (drawerFecha) drawerFecha.textContent = fsCap;
  const dashTitulo = $('dash-titulo'); if (dashTitulo) dashTitulo.textContent = D.config.nombre || 'Mi Planner';
  const drawerNombre = $('drawer-nombre'); if (drawerNombre) drawerNombre.textContent = D.config.nombre || 'Mi Planner';

  const mes = mesActual();
  const tareasHoy = D.tareas.filter(t => t.dia === hoy());
  const done = tareasHoy.filter(t => t.done).length, total = tareasHoy.length;
  const pct = total ? Math.round(done / total * 100) : 0;
  const ingMes = D.ingresos.filter(i => i.fecha.startsWith(mes) && i.tipo !== 'egreso').reduce((s, i) => s + i.monto, 0);
  const egrMes = D.ingresos.filter(i => i.fecha.startsWith(mes) && i.tipo === 'egreso').reduce((s, i) => s + i.monto, 0);
  const saldo = D.ingresos.reduce((s, i) => i.tipo === 'egreso' ? s - i.monto : s + i.monto, 0);
  const totalDeuda = D.deudas.reduce((s, d) => s + (d.total - (d.pagado || 0)), 0);
  const meta = D.config.meta || 0;
  const metaPct = meta ? Math.min(100, Math.round(ingMes / meta * 100)) : 0;

  html('dash-saldo', fmt(saldo));
  $('dash-pct').textContent = pct + '%';
  $('dash-bar').style.width = pct + '%';

  html('dash-cards', `
    <div class="card"><div class="card-bar" style="background:var(--p)"></div><div class="card-lbl">Tareas hoy</div><div class="card-val">${done}/${total}</div><div class="card-desc">${pct}% completado</div></div>
    <div class="card"><div class="card-bar" style="background:var(--g)"></div><div class="card-lbl">Ingresos mes</div><div class="card-val" style="font-size:17px">${fmt(ingMes)}</div><div class="card-desc">este mes</div></div>
    <div class="card"><div class="card-bar" style="background:var(--r)"></div><div class="card-lbl">Egresos mes</div><div class="card-val" style="font-size:17px;color:var(--r)">${fmt(egrMes)}</div><div class="card-desc">este mes</div></div>
    <div class="card"><div class="card-bar" style="background:var(--a)"></div><div class="card-lbl">Deudas activas</div><div class="card-val" style="font-size:17px">${fmt(totalDeuda)}</div><div class="card-desc">${D.deudas.filter(d => (d.pagado || 0) < d.total).length} deuda(s)</div></div>`);

  renderCalendario();
  renderHabitos();
  renderChart(ingMes, meta, metaPct);
}

// ===== CALENDARIO =====
function renderCalendario() {
  const now = new Date();
  html('cal-mes', `${MESES[now.getMonth()]} ${now.getFullYear()}`);
  const primer = new Date(now.getFullYear(), now.getMonth(), 1);
  const ultimo = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  let h2 = DIAS.map(d => `<div class="cal-dn">${d.charAt(0)}</div>`).join('');
  for (let i = 0; i < primer.getDay(); i++) h2 += `<div class="cal-d other"></div>`;
  for (let d = 1; d <= ultimo; d++) {
    const fkey = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const isT = d === now.getDate();
    const hasEv = D.eventos[fkey] && D.eventos[fkey].length > 0;
    h2 += `<div class="cal-d ${isT ? 'today' : ''} ${hasEv ? 'has-event' : ''}" onclick="abrirEvento('${fkey}',${d})">${d}</div>`;
  }
  html('cal-grid', h2);
}

// ===== HÁBITOS =====
function renderHabitos() {
  const semana = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  const diaIdx = new Date().getDay() === 0 ? 6 : new Date().getDay() - 1;
  const sk = semanaKey(), mes = mesActual();
  html('dash-habitos', (D.config.habitos || []).map(hab => {
    const hk = hab.replace(/[^\w\s]/gi, '').trim().replace(/\s+/g, '_');
    const cnt = parseInt(D.habitos[`CNT__${hk}__${mes}`]) || 0;
    const checks = semana.map((s, i) => {
      const key = `${hk}__${sk}__dia${i}`;
      const done2 = D.habitos[key] === true || D.habitos[key] === 'true';
      return `<div class="hcheck-col"><div class="hday-lbl">${s}</div><div class="hcheck ${done2 ? 'done' : ''} ${i === diaIdx ? 'hoy' : ''}" onclick="toggleHabito('${hab.replace(/'/g, "\\'")}',${i})">${done2 ? '✓' : ''}</div></div>`;
    }).join('');
    return `<div class="habit-row"><div class="habit-name">${hab}</div><div class="hchecks">${checks}</div><div class="habit-cnt">${cnt}/30</div></div>`;
  }).join(''));
}

function toggleHabito(hab, i) {
  const sk = semanaKey(), mes = mesActual();
  const hk = hab.replace(/[^\w\s]/gi, '').trim().replace(/\s+/g, '_');
  const key = `${hk}__${sk}__dia${i}`;
  const actual = D.habitos[key] === true || D.habitos[key] === 'true';
  D.habitos[key] = !actual;
  const cntKey = `CNT__${hk}__${mes}`;
  const cnt = parseInt(D.habitos[cntKey]) || 0;
  D.habitos[cntKey] = !actual ? cnt + 1 : Math.max(0, cnt - 1);
  renderHabitos();
}

// ===== CHART =====
function renderChart(ingMes, meta, metaPct) {
  const now = new Date();
  const meses = Array.from({ length: 6 }, (_, i) => {
    const m = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    const key = `${m.getFullYear()}-${String(m.getMonth()+1).padStart(2,'0')}`;
    const val = D.ingresos.filter(x => x.fecha.startsWith(key) && x.tipo !== 'egreso').reduce((s, x) => s + x.monto, 0);
    return { label: MESES_C[m.getMonth()], val, key };
  });
  const maxVal = Math.max(...meses.map(m => m.val), 1);
  html('dash-chart', meses.map(m => {
    const h2 = Math.max(4, Math.round(m.val / maxVal * 90));
    const isNow = m.key === mesActual();
    return `<div class="bar-w"><div class="bar-val">${m.val ? fmt(m.val) : '—'}</div><div class="bar-b" style="height:${h2}px;background:${isNow ? 'var(--p)' : 'var(--pl)'}"></div><div class="bar-lbl" style="${isNow ? 'color:var(--p);font-weight:600' : ''}">${m.label}</div></div>`;
  }).join(''));

  const offset = 176 - (176 * metaPct / 100);
  const arc = $('donut-arc'), txt = $('donut-txt');
  if (arc) arc.setAttribute('stroke-dashoffset', offset);
  if (txt) txt.textContent = metaPct + '%';
  html('leg-ing', `Ingresado: ${fmt(ingMes)}`);
  html('leg-falt', `Faltante: ${fmt(Math.max(0, (meta || 0) - ingMes))}`);
  html('leg-meta', meta ? `Meta: ${fmt(meta)}` : 'Sin meta');
}

// ===== EVENTOS =====
let evFechaActiva = null;
function abrirEvento(fkey, d) {
  evFechaActiva = fkey;
  $('ev-fecha-txt').textContent = `${d} de ${MESES[new Date().getMonth()]}`;
  $('ev-texto').value = '';
  renderEvLista(fkey);
  openModal('modal-evento');
}
function renderEvLista(fkey) {
  const lista = D.eventos[fkey] || [];
  html('ev-lista', lista.length
    ? lista.map(e => `<div class="evento-item"><span>${e.texto}</span><button class="btn-icon" onclick="elimEvento('${fkey}',${e.id})">✕</button></div>`).join('')
    : '<div style="font-size:12px;color:var(--m);text-align:center;padding:8px">Sin eventos este día</div>');
}
function guardarEvento() {
  const t = $('ev-texto').value.trim();
  if (!t || !evFechaActiva) return;
  if (!D.eventos[evFechaActiva]) D.eventos[evFechaActiva] = [];
  D.eventos[evFechaActiva].push({ id: Date.now(), texto: t });
  $('ev-texto').value = '';
  renderEvLista(evFechaActiva);
  renderCalendario();
  toast('Evento agregado', 'ok');
}
function elimEvento(fkey, id) {
  if (D.eventos[fkey]) D.eventos[fkey] = D.eventos[fkey].filter(x => x.id != id);
  renderEvLista(fkey);
  renderCalendario();
}
