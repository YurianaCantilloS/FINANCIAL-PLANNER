// ===== DIARIO =====

function renderDiario() {
  const now = new Date();
  const fs = now.toLocaleDateString('es-CO', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  html('diario-fecha', fs.charAt(0).toUpperCase() + fs.slice(1));
  const tareas = D.tareas.filter(t => t.dia === hoy());
  const done = tareas.filter(t => t.done).length, total = tareas.length;
  const pct = total ? Math.round(done / total * 100) : 0;
  $('diario-pct').textContent = pct + '%';
  $('diario-bar').style.width = pct + '%';
  html('diario-cards', `
    <div class="card"><div class="card-bar" style="background:var(--g)"></div><div class="card-lbl">Completadas</div><div class="card-val">${done}</div></div>
    <div class="card"><div class="card-bar" style="background:var(--a)"></div><div class="card-lbl">Pendientes</div><div class="card-val">${total - done}</div></div>
    <div class="card"><div class="card-bar" style="background:var(--p)"></div><div class="card-lbl">Total</div><div class="card-val">${total}</div></div>
    <div class="card"><div class="card-bar" style="background:var(--p)"></div><div class="card-lbl">Progreso</div><div class="card-val">${pct}%</div></div>`);
  if (!tareas.length) { html('todo-list', '<div class="empty-state">Sin tareas hoy. ¡Agrega una!</div>'); return; }
  html('todo-list', tareas.map(t => {
    const esV = !t.done && t.fecha && t.fecha < hoy();
    return `<div class="todo-item">
      <div class="todo-check ${t.done ? 'done' : ''}" onclick="toggleTarea(${t.id})">${t.done ? '✓' : ''}</div>
      <div class="todo-info"><div class="todo-text ${t.done ? 'done' : ''}" style="${esV ? 'color:var(--r)' : ''}">${esV ? '⚠️ ' : ''}${t.nombre}</div><div class="todo-meta">${catTag(t.cat)} ${priTag(t.pri)}</div></div>
      <button class="btn-icon" onclick="eliminarTarea(${t.id})">✕</button>
    </div>`;
  }).join(''));
}

function toggleTarea(id) {
  const t = D.tareas.find(x => x.id == id);
  if (t) t.done = !t.done;
  renderDiario();
  renderDash();
  if (D.tareas.filter(x => x.dia === hoy()).every(x => x.done) && D.tareas.some(x => x.dia === hoy())) {
    celebrate('🎉', '¡Completaste todas!', 'Excelente trabajo');
  }
}

function eliminarTarea(id) {
  confirm2('🗑', '¿Eliminar tarea?', 'No se puede deshacer', () => {
    D.tareas = D.tareas.filter(x => x.id != id);
    toast('Tarea eliminada', 'danger');
    renderDiario();
    renderDash();
  });
}

function guardarTarea() {
  const n = $('t-nombre').value.trim();
  if (!n) { alert('Escribe el nombre'); return; }
  D.tareas.push({ id: Date.now(), dia: hoy(), nombre: n, cat: $('t-cat').value, pri: $('t-pri').value, fecha: $('t-fecha').value, done: false });
  closeModal('modal-tarea');
  $('t-nombre').value = ''; $('t-fecha').value = '';
  toast('Tarea agregada', 'success');
  renderDiario();
  renderDash();
}

// ===== SEMANAL =====

function renderSemanal() {
  const now = new Date(), ds = now.getDay();
  const lun = new Date(now); lun.setDate(now.getDate() - (ds === 0 ? 6 : ds - 1));
  const dom = new Date(lun); dom.setDate(lun.getDate() + 6);
  const fmtD = d => `${d.getDate()} de ${MESES[d.getMonth()]}`;
  html('semana-label', `${fmtD(lun)} al ${fmtD(dom)} · ${now.getFullYear()}`);
  const h2 = hoy();
  const grid = Array.from({ length: 7 }, (_, i) => {
    const dia = new Date(lun); dia.setDate(lun.getDate() + i);
    const dk = `${dia.getFullYear()}-${String(dia.getMonth()+1).padStart(2,'0')}-${String(dia.getDate()).padStart(2,'0')}`;
    const isT = dk === h2;
    const dt = D.tareas.filter(t => t.dia === dk);
    const dd = dt.filter(t => t.done).length;
    const pct = dt.length ? Math.round(dd / dt.length * 100) : 0;
    const tarHtml = dt.length
      ? dt.map(t => { const esV = !t.done && dk < h2; return `<div class="day-task-item"><div class="dt-check ${t.done ? 'done' : ''}" onclick="toggleTareaSem(${t.id})"></div><div class="dt-text ${t.done ? 'done' : ''}" style="${esV ? 'color:var(--r)' : ''}">${esV ? '⚠️ ' : ''}${t.nombre}</div><button class="btn-icon" style="font-size:9px;padding:1px 4px" onclick="elimTareaSem(${t.id})">✕</button></div>`; }).join('')
      : '<div class="day-empty">Sin tareas</div>';
    return `<div class="day-col ${isT ? 'today-col' : ''}"><div class="day-header"><div class="day-name">${DIAS[dia.getDay()]}</div><div class="day-num">${dia.getDate()}</div></div><div class="day-sec"><div class="day-sec-title">✅ Tareas (${dd}/${dt.length})</div>${tarHtml}</div><div class="day-prog-row"><div class="dpb"><div class="dpb-fill" style="width:${pct}%;background:var(--p)"></div></div><div class="dpb-pct">${pct}%</div></div></div>`;
  }).join('');
  html('semanal-wrap', `<div style="display:flex;justify-content:flex-end;margin-bottom:14px"><button class="btn" onclick="abrirModalSemana()">+ Planificar tarea</button></div><div class="weekly-grid">${grid}</div>`);
}

function toggleTareaSem(id) { const t = D.tareas.find(x => x.id == id); if (t) t.done = !t.done; renderSemanal(); renderDash(); }
function elimTareaSem(id) { confirm2('🗑', '¿Eliminar tarea?', 'No se puede deshacer', () => { D.tareas = D.tareas.filter(x => x.id != id); renderSemanal(); renderDash(); }); }

function abrirModalSemana() {
  const now = new Date(), ds = now.getDay();
  const lun = new Date(now); lun.setDate(now.getDate() - (ds === 0 ? 6 : ds - 1));
  const opts = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(lun); d.setDate(lun.getDate() + i);
    const dk = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    return `<option value="${dk}">${DIAS[d.getDay()]} ${d.getDate()}</option>`;
  }).join('');
  let modal = $('modal-sem-tarea');
  if (!modal) {
    modal = document.createElement('div');
    modal.className = 'modal-bg'; modal.id = 'modal-sem-tarea';
    modal.innerHTML = `<div class="modal"><div class="modal-title">Planificar tarea</div><div class="form-group"><label class="form-label">Tarea *</label><input type="text" id="st-nombre" placeholder="Ej: Revisar reportes"></div><div class="form-group"><label class="form-label">Día</label><select id="st-dia">${opts}</select></div><div class="form-group"><label class="form-label">Categoría</label><select id="st-cat2"><option>Trabajo</option><option>Personal</option><option>Negocio</option><option>Otros</option></select></div><div class="modal-btns"><button class="btn btn-cancel" onclick="closeModal('modal-sem-tarea')">Cancelar</button><button class="btn" onclick="guardarTareaSem()">Programar</button></div></div>`;
    modal.addEventListener('click', e => { if (e.target === modal) modal.classList.remove('open'); });
    document.body.appendChild(modal);
  } else {
    $('st-dia').innerHTML = opts;
  }
  openModal('modal-sem-tarea');
}

function guardarTareaSem() {
  const n = $('st-nombre').value.trim();
  if (!n) { alert('Escribe el nombre'); return; }
  D.tareas.push({ id: Date.now(), dia: $('st-dia').value, nombre: n, cat: $('st-cat2').value, pri: 'Media', fecha: '', done: false });
  closeModal('modal-sem-tarea');
  $('st-nombre').value = '';
  toast('Tarea programada', 'success');
  renderSemanal();
}
