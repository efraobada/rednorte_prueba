const $ = (id) => document.getElementById(id);

// ------- Helpers --------
function parsePeriodo(raw) {
  if (!raw) return null;
  raw = raw.trim();
  let m = raw.match(/^(\d{4})-(\d{2})$/);
  if (m) return { anio: m[1], mes: m[2], yyyymm: m[1] + m[2] };
  m = raw.match(/^(\d{4})(\d{2})$/);
  if (m) return { anio: m[1], mes: m[2], yyyymm: raw };
  raw = raw.replace(/[^\d]/g, '');
  if (raw.length >= 6) {
    return { anio: raw.slice(0, 4), mes: raw.slice(4, 6), yyyymm: raw.slice(0, 6) };
  }
  return null;
}

function normInt(v) {
  const n = parseInt(v, 10);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

function padIpres(v) {
  const n = normInt(v);
  return String(n).padStart(8, '0');
}

function esCodigo8Digitos(valor) {
  return /^\d{8}$/.test(String(valor).trim());
}

function validarCodigos(ipId, ugId) {
  const ipEl = $(ipId);
  const ugEl = $(ugId);
  const ip = ipEl.value.trim();
  const ug = ugEl.value.trim();

  if (!esCodigo8Digitos(ip)) {
    alert('El código de la IPRESS debe tener exactamente 8 dígitos (ejemplo: 00002389).');
    ipEl.focus();
    return false;
  }
  if (!esCodigo8Digitos(ug)) {
    alert('El código de la UGIPRESS debe tener exactamente 8 dígitos (ejemplo: 00002389).');
    ugEl.focus();
    return false;
  }
  return true;
}

// Limitar siempre a 8 dígitos en todos los códigos IPRESS/UGIPRESS
const camposCodigos8 = [
  'a_ipress', 'a_ugipress',
  'd1_ipress', 'd1_ugipress',
  'd2_ipress', 'd2_ugipress',
  'e_ipress', 'e_ugipress',
  'f_ipress', 'f_ugipress',
  'j_ipress', 'j_ugipress'
];
camposCodigos8.forEach(id => {
  const el = $(id);
  if (!el) return;
  el.addEventListener('input', () => {
    let val = String(el.value).replace(/\D/g, '');
    if (val.length > 8) val = val.slice(0, 8);
    el.value = val;
  });
});

// Nombre de archivo: [IPRESS]_[AÑO]_[MES].[TRAMA].TXT
function buildFileName(ipress, periodoRaw, tramaCode) {
  const info = parsePeriodo(periodoRaw);
  if (!info) return null;
  const ip = padIpres(ipress);
  return ip + '_' + info.anio + '_' + info.mes + '.' + tramaCode + '.TXT';
}

function descargarTexto(cadena, fileName) {
  if (!cadena) {
    alert('No hay contenido para descargar.');
    return;
  }
  if (!fileName) {
    alert('Periodo inválido. Use YYYY-MM.');
    return;
  }
  const blob = new Blob([cadena + '\n'], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}

function copiarAlPortapapeles(texto) {
  const txt = (texto || '').trim();
  if (!txt || txt === '—') {
    alert('No hay cadena generada para copiar.');
    return;
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt)
      .then(() => alert('Cadena copiada al portapapeles.'))
      .catch(() => fallbackCopiar(txt));
  } else {
    fallbackCopiar(txt);
  }
}

function fallbackCopiar(txt) {
  const area = document.createElement('textarea');
  area.value = txt;
  document.body.appendChild(area);
  area.select();
  try { document.execCommand('copy'); alert('Cadena copiada al portapapeles.'); }
  catch (e) { alert('No se pudo copiar automáticamente. Copie manualmente.'); }
  document.body.removeChild(area);
}

// ============ Navegación entre tramas ============
const tramaButtons = document.querySelectorAll('[data-target]');
const tramaSections = document.querySelectorAll('section[data-trama]');

tramaButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.target;
    tramaSections.forEach(sec => {
      sec.classList.toggle('hidden', sec.id !== target);
    });
    tramaButtons.forEach(b => {
      if (b === btn) {
        b.classList.add('bg-indigo-600', 'text-white', 'border-indigo-600');
        b.classList.remove('bg-slate-50', 'text-slate-700');
      } else {
        b.classList.remove('bg-indigo-600', 'text-white', 'border-indigo-600');
        b.classList.add('bg-slate-50', 'text-slate-700');
      }
    });
  });
});

// Mostrar TRAMA A al inicio
const btnDefault = document.querySelector('[data-target="tramaA"]');
if (btnDefault) btnDefault.click();

// ================= TRAMA A =================
const aInputs = [
  'a_periodo', 'a_ipress', 'a_ugipress', 'a_cf', 'a_cfunc', 'a_camas', 'a_tmed', 'a_serums',
  'a_res', 'a_enf', 'a_odo', 'a_psi', 'a_nut', 'a_tec', 'a_obs', 'a_far', 'a_aux', 'a_asis', 'a_otros', 'a_ambu'
].map($);

function buildTramaACadena() {
  const info = parsePeriodo($('a_periodo').value);
  if (!info) return '';
  const arr = [
    info.yyyymm,
    padIpres($('a_ipress').value),
    padIpres($('a_ugipress').value),
    normInt($('a_cf').value),
    normInt($('a_cfunc').value),
    normInt($('a_camas').value),
    normInt($('a_tmed').value),
    normInt($('a_serums').value),
    normInt($('a_res').value),
    normInt($('a_enf').value),
    normInt($('a_odo').value),
    normInt($('a_psi').value),
    normInt($('a_nut').value),
    normInt($('a_tec').value),
    normInt($('a_obs').value),
    normInt($('a_far').value),
    normInt($('a_aux').value),
    normInt($('a_asis').value),
    normInt($('a_otros').value),
    normInt($('a_ambu').value)
  ];
  return arr.join('|');
}

function updatePreviewA() {
  const cad = buildTramaACadena();
  $('a_preview').textContent = cad || '—';
  if (!cad) {
    $('a_estado').textContent = 'Sin datos';
    $('a_estado').className = 'text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600';
    return;
  }
  const campos = cad.split('|').length;
  const ok = campos === 20;
  $('a_estado').textContent = ok ? 'OK: 20 campos' : ('Campos: ' + campos + '/20');
  $('a_estado').className = 'text-[11px] px-2 py-0.5 rounded-full ' +
    (ok ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700');
}

aInputs.forEach(el => el && el.addEventListener('input', updatePreviewA));

$('a_btnDescargar').addEventListener('click', () => {
  if (!validarCodigos('a_ipress', 'a_ugipress')) return;
  const cad = buildTramaACadena();
  const fn = buildFileName($('a_ipress').value, $('a_periodo').value, 'TAA0');
  descargarTexto(cad, fn);
});

$('a_btnEjemplo').addEventListener('click', () => {
  $('a_periodo').value = '2025-11';
  $('a_ipress').value = '00002389';
  $('a_ugipress').value = '00002389';
  const data = {
    a_cf: 5, a_cfunc: 8, a_camas: 10, a_tmed: 15, a_serums: 1, a_res: 1, a_enf: 10,
    a_odo: 1, a_psi: 1, a_nut: 1, a_tec: 2, a_obs: 3, a_far: 1, a_aux: 5, a_asis: 12, a_otros: 2, a_ambu: 1
  };
  Object.keys(data).forEach(id => { if ($(id)) $(id).value = String(data[id]); });
  updatePreviewA();
});

$('a_btnLimpiar').addEventListener('click', () => {
  aInputs.forEach(el => {
    if (!el) return;
    if (el.id === 'a_periodo' || el.id === 'a_ipress' || el.id === 'a_ugipress') el.value = '';
    else el.value = '0';
  });
  updatePreviewA();
});

$('a_btnCopiar').addEventListener('click', () => {
  copiarAlPortapapeles($('a_preview').textContent);
});

updatePreviewA();

// ================= TRAMA D1 =================
function createD1Row() {
  const tbody = $('d1_body');
  const tr = document.createElement('tr');
  tr.innerHTML = `
    <td class="px-2 py-1">
      <input type="text" class="d1_servicio w-full rounded-lg border border-slate-200 p-1.5" placeholder="Código / nombre UPS">
    </td>
    <td class="px-2 py-1 text-center">
      <input type="number" min="0" class="d1_ingresos w-full rounded-lg border border-slate-200 p-1.5" value="0">
    </td>
    <td class="px-2 py-1 text-center">
      <input type="number" min="0" class="d1_egresos w-full rounded-lg border border-slate-200 p-1.5" value="0">
    </td>
    <td class="px-2 py-1 text-center">
      <input type="number" min="0" class="d1_estancias w-full rounded-lg border border-slate-200 p-1.5" value="0">
    </td>
    <td class="px-2 py-1 text-center">
      <input type="number" min="0" class="d1_pacdias w-full rounded-lg border border-slate-200 p-1.5" value="0">
    </td>
    <td class="px-2 py-1 text-center">
      <input type="number" min="0" class="d1_camas w-full rounded-lg border border-slate-200 p-1.5" value="0">
    </td>
    <td class="px-2 py-1 text-center">
      <input type="number" min="0" class="d1_dcama w-full rounded-lg border border-slate-200 p-1.5" value="0">
    </td>
    <td class="px-2 py-1 text-center">
      <input type="number" min="0" class="d1_fallecidos w-full rounded-lg border border-slate-200 p-1.5" value="0">
    </td>
    <td class="px-2 py-1 text-center">
      <button type="button" class="d1_del text-[11px] text-rose-600 hover:underline">Quitar</button>
    </td>
  `;
  tbody.appendChild(tr);
  tr.querySelectorAll('input').forEach(inp => inp.addEventListener('input', updatePreviewD1));
  tr.querySelector('.d1_del').addEventListener('click', () => { tr.remove(); updatePreviewD1(); });
}

function buildTramaD1Cadena() {
  const info = parsePeriodo($('d1_periodo').value);
  if (!info) return '';
  const ip = padIpres($('d1_ipress').value);
  const ug = padIpres($('d1_ugipress').value);
  const rows = Array.from(document.querySelectorAll('#d1_body tr'));
  const lines = [];
  rows.forEach(tr => {
    const serv = tr.querySelector('.d1_servicio').value.trim();
    if (!serv) return;
    const ing = normInt(tr.querySelector('.d1_ingresos').value);
    const egr = normInt(tr.querySelector('.d1_egresos').value);
    const est = normInt(tr.querySelector('.d1_estancias').value);
    const pd = normInt(tr.querySelector('.d1_pacdias').value);
    const cam = normInt(tr.querySelector('.d1_camas').value);
    const dc = normInt(tr.querySelector('.d1_dcama').value);
    const fal = normInt(tr.querySelector('.d1_fallecidos').value);
    lines.push([info.yyyymm, ip, ug, serv, ing, egr, est, pd, cam, dc, fal].join('|'));
  });
  return lines.join('\n');
}

function updatePreviewD1() {
  const cad = buildTramaD1Cadena();
  $('d1_preview').textContent = cad || '—';
  const filas = cad ? cad.split('\n').length : 0;
  $('d1_estado').textContent = filas ? filas + ' fila(s)' : 'Sin filas';
}

$('d1_addRow').addEventListener('click', () => { createD1Row(); updatePreviewD1(); });
['d1_periodo', 'd1_ipress', 'd1_ugipress'].forEach(id => $(id).addEventListener('input', updatePreviewD1));

$('d1_btnDescargar').addEventListener('click', () => {
  if (!validarCodigos('d1_ipress', 'd1_ugipress')) return;
  const cad = buildTramaD1Cadena();
  const fn = buildFileName($('d1_ipress').value, $('d1_periodo').value, 'TAD1');
  descargarTexto(cad, fn);
});

$('d1_btnLimpiar').addEventListener('click', () => {
  $('d1_periodo').value = '';
  $('d1_ipress').value = '';
  $('d1_ugipress').value = '';
  $('d1_body').innerHTML = '';
  createD1Row();
  updatePreviewD1();
});

$('d1_btnCopiar').addEventListener('click', () => {
  copiarAlPortapapeles($('d1_preview').textContent);
});

createD1Row();
updatePreviewD1();

// ================= TRAMA D2 =================
function createD2Row() {
  const tbody = $('d2_body');

  let sexoDefault = '';
  let grupoDefault = '';
  let egrDefault = 0;

  const lastRow = tbody.lastElementChild;
  if (lastRow) {
    const s = lastRow.querySelector('.d2_sexoRow');
    const g = lastRow.querySelector('.d2_grupoRow');
    const e = lastRow.querySelector('.d2_egresosRow');
    if (s) sexoDefault = s.value || '';
    if (g) grupoDefault = g.value.trim();
    if (e) egrDefault = e.value;
  }

  const tr = document.createElement('tr');
  tr.innerHTML = `
    <td class="px-2 py-1">
      <select class="d2_sexoRow w-full rounded-lg border border-slate-200 p-1.5">
        <option value="">Seleccionar…</option>
        <option value="M"${sexoDefault === 'M' ? ' selected' : ''}>M</option>
        <option value="F"${sexoDefault === 'F' ? ' selected' : ''}>F</option>
        <option value="O"${sexoDefault === 'O' ? ' selected' : ''}>O</option>
      </select>
    </td>
    <td class="px-2 py-1">
      <input type="text"
             class="d2_grupoRow w-full rounded-lg border border-slate-200 p-1.5"
             placeholder="Ej. 15-19"
             value="${grupoDefault}">
    </td>
    <td class="px-2 py-1">
      <input type="text"
             class="d2_diag w-full rounded-lg border border-slate-200 p-1.5"
             placeholder="Código / descripción del diagnóstico">
    </td>
    <td class="px-2 py-1 text-center">
      <input type="number" min="0"
             class="d2_egresosRow w-full rounded-lg border border-slate-200 p-1.5"
             value="${egrDefault || 0}">
    </td>
    <td class="px-2 py-1 text-center">
      <button type="button"
              class="d2_del text-[11px] text-rose-600 hover:underline">Quitar</button>
    </td>
  `;
  tbody.appendChild(tr);

  tr.querySelectorAll('input, select').forEach(inp =>
    inp.addEventListener('input', updatePreviewD2)
  );
  tr.querySelector('.d2_del').addEventListener('click', () => {
    tr.remove();
    updatePreviewD2();
  });
}

function buildTramaD2Cadena() {
  const info = parsePeriodo($('d2_periodo').value);
  if (!info) return '';
  const ip = padIpres($('d2_ipress').value);
  const ug = padIpres($('d2_ugipress').value);

  const rows = Array.from(document.querySelectorAll('#d2_body tr'));
  const lines = [];

  rows.forEach(tr => {
    const sexo = tr.querySelector('.d2_sexoRow').value || '';
    const grupo = tr.querySelector('.d2_grupoRow').value.trim();
    const diag = tr.querySelector('.d2_diag').value.trim();
    const egresos = normInt(tr.querySelector('.d2_egresosRow').value);

    if (!diag) return;

    lines.push([info.yyyymm, ip, ug, sexo, grupo, diag, egresos].join('|'));
  });

  return lines.join('\n');
}

function updatePreviewD2() {
  const cad = buildTramaD2Cadena();
  $('d2_preview').textContent = cad || '—';
  const filas = cad ? cad.split('\n').length : 0;
  $('d2_estado').textContent = filas ? filas + ' fila(s)' : 'Sin filas';
}

$('d2_addRow').addEventListener('click', () => {
  createD2Row();
  updatePreviewD2();
});

['d2_periodo', 'd2_ipress', 'd2_ugipress']
  .forEach(id => $(id).addEventListener('input', updatePreviewD2));

$('d2_btnDescargar').addEventListener('click', () => {
  if (!validarCodigos('d2_ipress', 'd2_ugipress')) return;
  const cad = buildTramaD2Cadena();
  const fn = buildFileName($('d2_ipress').value, $('d2_periodo').value, 'TAD2');
  descargarTexto(cad, fn);
});

$('d2_btnLimpiar').addEventListener('click', () => {
  ['d2_periodo', 'd2_ipress', 'd2_ugipress'].forEach(id => $(id).value = '');
  $('d2_body').innerHTML = '';
  createD2Row();
  updatePreviewD2();
});

$('d2_btnCopiar').addEventListener('click', () => {
  copiarAlPortapapeles($('d2_preview').textContent);
});

createD2Row();
updatePreviewD2();

// ================= TRAMA E (desde Tipo de Parto) =================
function createERow() {
  const tbody = $('e_body');

  let tipoDef = '';
  let compDef = '';
  let partDef = 0;
  let totalDef = 0;
  let vivosDef = 0;
  let muertosDef = 0;

  const lastRow = tbody.lastElementChild;
  if (lastRow) {
    const t = lastRow.querySelector('.e_tipo');
    const c = lastRow.querySelector('.e_comp');
    const p = lastRow.querySelector('.e_partos');
    const to = lastRow.querySelector('.e_totalNac');
    const v = lastRow.querySelector('.e_vivos');
    const m = lastRow.querySelector('.e_muertos');
    if (t) tipoDef = t.value;
    if (c) compDef = c.value;
    if (p) partDef = p.value;
    if (to) totalDef = to.value;
    if (v) vivosDef = v.value;
    if (m) muertosDef = m.value;
  }

  const tr = document.createElement('tr');
  tr.innerHTML = `
    <td class="px-2 py-1">
      <input type="text" class="e_tipo w-full rounded-lg border border-slate-200 p-1.5"
             placeholder="Parto vaginal, Cesárea, etc."
             value="${tipoDef}">
    </td>
    <td class="px-2 py-1">
      <input type="text" class="e_comp w-full rounded-lg border border-slate-200 p-1.5"
             placeholder="Con / sin complicación"
             value="${compDef}">
    </td>
    <td class="px-2 py-1 text-center">
      <input type="number" min="0"
             class="e_partos w-full rounded-lg border border-slate-200 p-1.5"
             value="${partDef || 0}">
    </td>
    <td class="px-2 py-1 text-center">
      <input type="number" min="0"
             class="e_totalNac w-full rounded-lg border border-slate-200 p-1.5"
             value="${totalDef || 0}">
    </td>
    <td class="px-2 py-1 text-center">
      <input type="number" min="0"
             class="e_vivos w-full rounded-lg border border-slate-200 p-1.5"
             value="${vivosDef || 0}">
    </td>
    <td class="px-2 py-1 text-center">
      <input type="number" min="0"
             class="e_muertos w-full rounded-lg border border-slate-200 p-1.5"
             value="${muertosDef || 0}">
    </td>
    <td class="px-2 py-1 text-center">
      <button type="button"
              class="e_del text-[11px] text-rose-600 hover:underline">Quitar</button>
    </td>
  `;
  tbody.appendChild(tr);

  tr.querySelectorAll('input').forEach(inp => inp.addEventListener('input', updatePreviewE));
  tr.querySelector('.e_del').addEventListener('click', () => { tr.remove(); updatePreviewE(); });
}

function buildTramaECadena() {
  const info = parsePeriodo($('e_periodo').value);
  if (!info) return '';
  const ip = padIpres($('e_ipress').value);
  const ug = padIpres($('e_ugipress').value);

  const rows = Array.from(document.querySelectorAll('#e_body tr'));
  const lines = [];
  rows.forEach(tr => {
    const tipo = tr.querySelector('.e_tipo').value.trim();
    if (!tipo) return;
    const comp = tr.querySelector('.e_comp').value.trim();
    const partos = normInt(tr.querySelector('.e_partos').value);
    const totalNac = normInt(tr.querySelector('.e_totalNac').value);
    const vivos = normInt(tr.querySelector('.e_vivos').value);
    const muertos = normInt(tr.querySelector('.e_muertos').value);

    lines.push([info.yyyymm, ip, ug, tipo, comp, partos, totalNac, vivos, muertos].join('|'));
  });
  return lines.join('\n');
}

function updatePreviewE() {
  const cad = buildTramaECadena();
  $('e_preview').textContent = cad || '—';
  const filas = cad ? cad.split('\n').length : 0;
  $('e_estado').textContent = filas ? filas + ' fila(s)' : 'Sin filas';
}

$('e_addRow').addEventListener('click', () => { createERow(); updatePreviewE(); });
['e_periodo', 'e_ipress', 'e_ugipress']
  .forEach(id => $(id).addEventListener('input', updatePreviewE));

$('e_btnDescargar').addEventListener('click', () => {
  if (!validarCodigos('e_ipress', 'e_ugipress')) return;
  const cad = buildTramaECadena();
  const fn = buildFileName($('e_ipress').value, $('e_periodo').value, 'TAE0');
  descargarTexto(cad, fn);
});

$('e_btnLimpiar').addEventListener('click', () => {
  ['e_periodo', 'e_ipress', 'e_ugipress'].forEach(id => $(id).value = '');
  $('e_body').innerHTML = '';
  createERow();
  updatePreviewE();
});

$('e_btnCopiar').addEventListener('click', () => {
  copiarAlPortapapeles($('e_preview').textContent);
});

createERow();
updatePreviewE();

// ================= TRAMA F (desde Sexo del Paciente) =================
function createFRow() {
  const tbody = $('f_body');

  let sexoDef = '';
  let eventosDef = 0;
  let totalDef = 0;
  let grupoDef = '';

  const lastRow = tbody.lastElementChild;
  if (lastRow) {
    const s = lastRow.querySelector('.f_sexoRow');
    const e = lastRow.querySelector('.f_eventosRow');
    const t = lastRow.querySelector('.f_totalRow');
    const g = lastRow.querySelector('.f_grupo');
    if (s) sexoDef = s.value || '';
    if (e) eventosDef = e.value;
    if (t) totalDef = t.value;
    if (g) grupoDef = g.value;
  }

  const tr = document.createElement('tr');
  tr.innerHTML = `
    <td class="px-2 py-1">
      <select class="f_sexoRow w-full rounded-lg border border-slate-200 p-1.5">
        <option value="">Seleccionar…</option>
        <option value="M"${sexoDef === 'M' ? ' selected' : ''}>M</option>
        <option value="F"${sexoDef === 'F' ? ' selected' : ''}>F</option>
        <option value="O"${sexoDef === 'O' ? ' selected' : ''}>O</option>
      </select>
    </td>
    <td class="px-2 py-1">
      <input type="text"
             class="f_grupo w-full rounded-lg border border-slate-200 p-1.5"
             placeholder="0-4, 5-11, etc."
             value="${grupoDef}">
    </td>
    <td class="px-2 py-1 text-center">
      <input type="number" min="0"
             class="f_eventosRow w-full rounded-lg border border-slate-200 p-1.5"
             value="${eventosDef || 0}">
    </td>
    <td class="px-2 py-1 text-center">
      <input type="number" min="0"
             class="f_totalRow w-full rounded-lg border border-slate-200 p-1.5"
             value="${totalDef || 0}">
    </td>
    <td class="px-2 py-1 text-center">
      <button type="button"
              class="f_del text-[11px] text-rose-600 hover:underline">Quitar</button>
    </td>
  `;
  tbody.appendChild(tr);
  tr.querySelectorAll('input, select').forEach(inp => inp.addEventListener('input', updatePreviewF));
  tr.querySelector('.f_del').addEventListener('click', () => { tr.remove(); updatePreviewF(); });
}

function buildTramaFCadena() {
  const info = parsePeriodo($('f_periodo').value);
  if (!info) return '';
  const ip = padIpres($('f_ipress').value);
  const ug = padIpres($('f_ugipress').value);

  const rows = Array.from(document.querySelectorAll('#f_body tr'));
  const lines = [];
  rows.forEach(tr => {
    const sexo = tr.querySelector('.f_sexoRow').value || '';
    const grupo = tr.querySelector('.f_grupo').value.trim();
    const eventos = normInt(tr.querySelector('.f_eventosRow').value);
    const total = normInt(tr.querySelector('.f_totalRow').value);
    if (!grupo) return;
    lines.push([info.yyyymm, ip, ug, sexo, grupo, eventos, total].join('|'));
  });
  return lines.join('\n');
}

function updatePreviewF() {
  const cad = buildTramaFCadena();
  $('f_preview').textContent = cad || '—';
  const filas = cad ? cad.split('\n').length : 0;
  $('f_estado').textContent = filas ? filas + ' fila(s)' : 'Sin filas';
}

$('f_addRow').addEventListener('click', () => { createFRow(); updatePreviewF(); });
['f_periodo', 'f_ipress', 'f_ugipress']
  .forEach(id => $(id).addEventListener('input', updatePreviewF));

$('f_btnDescargar').addEventListener('click', () => {
  if (!validarCodigos('f_ipress', 'f_ugipress')) return;
  const cad = buildTramaFCadena();
  const fn = buildFileName($('f_ipress').value, $('f_periodo').value, 'TAF0');
  descargarTexto(cad, fn);
});

$('f_btnLimpiar').addEventListener('click', () => {
  ['f_periodo', 'f_ipress', 'f_ugipress'].forEach(id => $(id).value = '');
  $('f_body').innerHTML = '';
  createFRow();
  updatePreviewF();
});

$('f_btnCopiar').addEventListener('click', () => {
  copiarAlPortapapeles($('f_preview').textContent);
});

createFRow();
updatePreviewF();

// ================= TRAMA J =================
function createJRow() {
  const tbody = $('j_body');
  const tr = document.createElement('tr');
  tr.innerHTML = `
    <td class="px-2 py-1">
      <input type="text" class="j_cod w-full rounded-lg border border-slate-200 p-1.5" placeholder="CMP, CEP, CIP...">
    </td>
    <td class="px-2 py-1 text-center">
      <input type="number" min="0" class="j_total w-full rounded-lg border border-slate-200 p-1.5" value="0">
    </td>
    <td class="px-2 py-1 text-center">
      <input type="number" min="0" class="j_amb w-full rounded-lg border border-slate-200 p-1.5" value="0">
    </td>
    <td class="px-2 py-1 text-center">
      <input type="number" min="0" class="j_emerg w-full rounded-lg border border-slate-200 p-1.5" value="0">
    </td>
    <td class="px-2 py-1 text-center">
      <input type="number" min="0" class="j_hosp w-full rounded-lg border border-slate-200 p-1.5" value="0">
    </td>
    <td class="px-2 py-1 text-center">
      <input type="number" min="0" class="j_adm w-full rounded-lg border border-slate-200 p-1.5" value="0">
    </td>
    <td class="px-2 py-1 text-center">
      <input type="number" min="0" class="j_cap w-full rounded-lg border border-slate-200 p-1.5" value="0">
    </td>
    <td class="px-2 py-1 text-center">
      <input type="number" min="0" class="j_cq w-full rounded-lg border border-slate-200 p-1.5" value="0">
    </td>
    <td class="px-2 py-1 text-center">
      <input type="number" min="0" class="j_co w-full rounded-lg border border-slate-200 p-1.5" value="0">
    </td>
    <td class="px-2 py-1 text-center">
      <input type="number" min="0" class="j_proc w-full rounded-lg border border-slate-200 p-1.5" value="0">
    </td>
    <td class="px-2 py-1 text-center">
      <input type="number" min="0" class="j_otras w-full rounded-lg border border-slate-200 p-1.5" value="0">
    </td>
    <td class="px-2 py-1 text-center">
      <button type="button" class="j_del text-[11px] text-rose-600 hover:underline">Quitar</button>
    </td>
  `;
  tbody.appendChild(tr);
  tr.querySelectorAll('input').forEach(inp => inp.addEventListener('input', updatePreviewJ));
  tr.querySelector('.j_del').addEventListener('click', () => { tr.remove(); updatePreviewJ(); });
}

function buildTramaJCadena() {
  const info = parsePeriodo($('j_periodo').value);
  if (!info) return '';
  const ip = padIpres($('j_ipress').value);
  const ug = padIpres($('j_ugipress').value);
  const rows = Array.from(document.querySelectorAll('#j_body tr'));
  const lines = [];
  rows.forEach(tr => {
    const cod = tr.querySelector('.j_cod').value.trim();
    if (!cod) return;
    const total = normInt(tr.querySelector('.j_total').value);
    const amb = normInt(tr.querySelector('.j_amb').value);
    const emerg = normInt(tr.querySelector('.j_emerg').value);
    const hosp = normInt(tr.querySelector('.j_hosp').value);
    const adm = normInt(tr.querySelector('.j_adm').value);
    const cap = normInt(tr.querySelector('.j_cap').value);
    const cq = normInt(tr.querySelector('.j_cq').value);
    const co = normInt(tr.querySelector('.j_co').value);
    const proc = normInt(tr.querySelector('.j_proc').value);
    const otras = normInt(tr.querySelector('.j_otras').value);
    lines.push([
      info.yyyymm, ip, ug, cod, total, amb, emerg, hosp,
      adm, cap, cq, co, proc, otras
    ].join('|'));
  });
  return lines.join('\n');
}

function updatePreviewJ() {
  const cad = buildTramaJCadena();
  $('j_preview').textContent = cad || '—';
  const filas = cad ? cad.split('\n').length : 0;
  $('j_estado').textContent = filas ? filas + ' fila(s)' : 'Sin filas';
}

$('j_addRow').addEventListener('click', () => { createJRow(); updatePreviewJ(); });
['j_periodo', 'j_ipress', 'j_ugipress'].forEach(id => $(id).addEventListener('input', updatePreviewJ));

$('j_btnDescargar').addEventListener('click', () => {
  if (!validarCodigos('j_ipress', 'j_ugipress')) return;
  const cad = buildTramaJCadena();
  const fn = buildFileName($('j_ipress').value, $('j_periodo').value, 'TAJ0');
  descargarTexto(cad, fn);
});

$('j_btnLimpiar').addEventListener('click', () => {
  $('j_periodo').value = '';
  $('j_ipress').value = '';
  $('j_ugipress').value = '';
  $('j_body').innerHTML = '';
  createJRow();
  updatePreviewJ();
});

$('j_btnCopiar').addEventListener('click', () => {
  copiarAlPortapapeles($('j_preview').textContent);
});

createJRow();
updatePreviewJ();
