// ===== STORAGE (datos en memoria — reemplazar con Supabase/Firebase para persistencia) =====

const _hoy = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
};
const _mesActual = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
};

const D = {
  tareas: [
    { id: 1, dia: _hoy(), nombre: 'Revisar correos del día', cat: 'Trabajo', pri: 'Alta', fecha: '', done: false },
    { id: 2, dia: _hoy(), nombre: 'Llamar al proveedor', cat: 'Negocio', pri: 'Media', fecha: '', done: true },
    { id: 3, dia: _hoy(), nombre: 'Organizar agenda semanal', cat: 'Personal', pri: 'Baja', fecha: '', done: false },
    { id: 4, dia: _hoy(), nombre: 'Pagar factura de servicios', cat: 'Personal', pri: 'Alta', fecha: '2026-06-01', done: false },
  ],
  ingresos: [
    { id: 1, fecha: '2026-06-17', desc: 'Ingreso del mes', monto: 2000000, cat: 'Trabajo', met: 'Banco', tipo: 'ingreso' },
    { id: 2, fecha: '2026-06-20', desc: 'Venta de servicios', monto: 350000, cat: 'Negocio', met: 'Efectivo', tipo: 'ingreso' },
    { id: 3, fecha: '2026-06-22', desc: 'Gastos varios', monto: 150000, cat: 'Personal', met: 'Banco', tipo: 'egreso' },
    { id: 4, fecha: '2026-06-25', desc: 'Pago de servicios públicos', monto: 85000, cat: 'Otros', met: 'Nequi', tipo: 'egreso' },
  ],
  deudas: [
    { id: 1, nombre: 'Préstamo banco', desc: 'Crédito personal', total: 2000000, pagado: 1300000, fecha: '2026-07-15' },
    { id: 2, nombre: 'Tarjeta crédito', desc: 'Compras 2024', total: 500000, pagado: 500000, fecha: '2026-06-30' },
    { id: 3, nombre: 'Deuda familiar', desc: 'Préstamo personal', total: 300000, pagado: 0, fecha: '2026-08-01' },
  ],
  pagos: [
    { id: 1, deuda_id: 1, nombre: 'Préstamo banco', monto: 650000, fecha: '2026-06-10' },
    { id: 2, deuda_id: 1, nombre: 'Préstamo banco', monto: 650000, fecha: '2026-05-10' },
  ],
  habitos: {},
  eventos: {},
  compras: [
    { id: 1, nombre: 'Tenis deportivos', emoji: '👟', foto: null, ppto: 250000, comprado: false },
    { id: 2, nombre: 'Mochila nueva', emoji: '🎒', foto: null, ppto: 150000, comprado: false },
    { id: 3, nombre: 'Audífonos', emoji: '🎧', foto: null, ppto: 200000, comprado: true, total_real: 185000, fecha_compra: '2026-06-15' },
  ],
  ahorros: [
    { id: 1, nombre: 'Vacaciones', desc: 'Viaje soñado', emoji: '✈️', foto: null, meta: 500000, ahorrado: 420000 },
    { id: 2, nombre: 'Fondo emergencias', desc: 'Ahorros de seguridad', emoji: '🏦', foto: null, meta: 1000000, ahorrado: 350000 },
  ],
  abonos: [
    { id: 1, ahorro_id: 1, monto: 200000, resta: false, fecha: '2026-05-15' },
    { id: 2, ahorro_id: 1, monto: 220000, resta: true, fecha: '2026-06-10' },
  ],
  notas: [
    { id: 1, texto: 'Recordar pagar servicios antes del 30', fecha: _hoy() },
    { id: 2, texto: 'Reunión con cliente el jueves', fecha: _hoy() },
  ],
  config: {
    nombre: 'Mi Planner 2026',
    meta: 2500000,
    habitos: ['Ejercicio', 'Lectura', 'Agua 2L', 'Meditación']
  },
  mesSel: null,
  simGastos: []
};
