// ===== UTILS =====

const hoy = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
};
const mesActual = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
};
const fmt = n => '$' + new Intl.NumberFormat('es-CO').format(Math.round(n || 0));
const parse = s => parseFloat((s || '').toString().replace(/\./g, '').replace(',', '.')) || 0;
const fmtFecha = s => { if (!s) return ''; const p = s.split('-'); return `${p[2]}/${p[1]}`; };

function fmtInput(el) {
  const r = el.value.replace(/\D/g, '');
  el.value = r ? new Intl.NumberFormat('es-CO').format(parseInt(r)) : '';
}

const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const MESES_C = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

const $ = id => document.getElementById(id);
const html = (id, c) => { const e = $(id); if (e) e.innerHTML = c; };

function catTag(cat) {
  const m = { Trabajo: 'tag-trabajo', Personal: 'tag-personal', Negocio: 'tag-negocio' };
  return `<span class="tag ${m[cat] || 'tag-otros'}">${cat}</span>`;
}
function priTag(pri) {
  const m = { Alta: 'tag-trabajo', Media: 'tag-otros', Baja: 'tag-personal' };
  return `<span class="tag ${m[pri] || 'tag-otros'}">${pri}</span>`;
}

// ===== MODAL =====
function openModal(id) { $(id).classList.add('open'); }
function closeModal(id) { $(id).classList.remove('open'); }

// ===== CONFIRM =====
let _confirmCb = null;
function confirm2(icon, title, sub, cb) {
  $('c-icon').textContent = icon;
  $('c-title').textContent = title;
  $('c-sub').textContent = sub;
  _confirmCb = cb;
  $('confirm-bg').classList.add('open');
}
function closeConfirm() { $('confirm-bg').classList.remove('open'); _confirmCb = null; }
function okConfirm() { if (_confirmCb) _confirmCb(); closeConfirm(); }

// ===== TOAST =====
function toast(msg, tipo = 'ok') {
  const c = $('toasts');
  const t = document.createElement('div');
  t.className = `toast toast-${tipo}`;
  t.textContent = msg;
  c.appendChild(t);
  setTimeout(() => t.classList.add('show'), 10);
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 400); }, 3000);
}

// ===== CELEBRATE =====
function celebrate(emoji, title, sub) {
  const c = $('celebration'), m = $('cel-msg');
  $('cel-emoji').textContent = emoji;
  $('cel-title').textContent = title;
  $('cel-sub').textContent = sub || '';
  c.style.display = 'flex';
  setTimeout(() => m.classList.add('show'), 10);
  setTimeout(() => { m.classList.remove('show'); setTimeout(() => { c.style.display = 'none'; }, 400); }, 2800);
}

// ===== COIN ANIMATION =====
function animarMonedas() {
  const anim = $('anim-monedas');
  anim.style.display = 'block';
  for (let i = 0; i < 10; i++) {
    setTimeout(() => {
      const c = document.createElement('div');
      c.className = 'coin';
      c.style.cssText = `left:${15 + Math.random() * 70}%;top:${5 + Math.random() * 25}%;animation-delay:${Math.random() * .4}s`;
      anim.appendChild(c);
      setTimeout(() => c.remove(), 1800);
    }, i * 80);
  }
  setTimeout(() => { anim.style.display = 'none'; }, 2200);
}

// ===== SEMANA KEY (para hábitos) =====
function semanaKey() {
  const d = new Date(), l = new Date(d);
  l.setDate(d.getDate() - (d.getDay() === 0 ? 6 : d.getDay() - 1));
  return `${l.getFullYear()}-${String(l.getMonth()+1).padStart(2,'0')}-${String(l.getDate()).padStart(2,'0')}`;
}
