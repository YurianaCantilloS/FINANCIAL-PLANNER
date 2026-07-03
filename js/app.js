// ===== APP — Navegación y mobile =====

// Render map
const renders = {
  dashboard: renderDash,
  diario: renderDiario,
  semanal: renderSemanal,
  finanzas: renderFinanzas,
  deudas: renderDeudas,
  mes: renderMes,
  compras: renderCompras,
  ahorros: renderAhorros,
  config: renderConfig
};

// PC Sidebar nav
function goTo(id, el) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  if (el) el.classList.add('active');
  if (renders[id]) renders[id]();
}

// Mobile drawer nav
function goToMob(id, title, el) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  const titleEl = document.getElementById('mob-topbar-title');
  if (titleEl) titleEl.textContent = title || id;
  document.querySelectorAll('.mob-nav-item').forEach(n => n.classList.remove('active'));
  if (el) el.classList.add('active');
  toggleDrawer(false);
  if (renders[id]) renders[id]();
}

// Bottom nav
function setBottomActive(id) {
  document.querySelectorAll('.bnav').forEach(b => b.classList.remove('active'));
  const el = document.getElementById(id);
  if (el) el.classList.add('active');
}

// Drawer toggle
function toggleDrawer(force) {
  const drawer = document.getElementById('mob-drawer');
  const overlay = document.getElementById('mob-overlay');
  if (force === false) {
    drawer.classList.remove('open');
    overlay.classList.remove('open');
  } else {
    drawer.classList.toggle('open');
    overlay.classList.toggle('open');
  }
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  // Render inicial
  renderDash();

  // Foto compra
  const cFoto = document.getElementById('c-foto-input');
  if (cFoto) {
    cFoto.addEventListener('change', function () {
      if (this.files && this.files[0]) {
        const r = new FileReader();
        r.onload = e => {
          Compras._foto = e.target.result;
          document.getElementById('c-foto-img').src = e.target.result;
          document.getElementById('c-foto-preview').style.display = 'block';
          document.getElementById('c-foto-zone').style.display = 'none';
        };
        r.readAsDataURL(this.files[0]);
      }
    });
  }

  // Cerrar modales al click fondo
  document.querySelectorAll('.modal-bg').forEach(m => {
    m.addEventListener('click', e => { if (e.target === m) m.classList.remove('open'); });
  });
});
