/* ── Toast ─────────────────────────────────────── */
let toastTimer = null;
function toast(msg, type = 'success') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = `toast-${type}`;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 3200);
}

/* ── Modal ─────────────────────────────────────── */
let _onSave = null;

function openModal(title, formHtml, onSave) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-form').innerHTML = formHtml;
  document.getElementById('modal-overlay').classList.remove('hidden');
  _onSave = onSave;
}

function closeModal() {
  document.getElementById('modal-overlay').classList.add('hidden');
  document.getElementById('modal-form').innerHTML = '';
  _onSave = null;
}

document.getElementById('modal-close').addEventListener('click', closeModal);
document.getElementById('btn-cancelar').addEventListener('click', closeModal);
document.getElementById('modal-overlay').addEventListener('click', e => {
  if (e.target === document.getElementById('modal-overlay')) closeModal();
});
document.getElementById('btn-guardar').addEventListener('click', async () => {
  if (_onSave) {
    document.getElementById('btn-guardar').disabled = true;
    try {
      await _onSave();
    } finally {
      document.getElementById('btn-guardar').disabled = false;
    }
  }
});

/* ── Tabla ─────────────────────────────────────── */
function renderTable(columns, rows, buildActions) {
  if (!rows.length) {
    return `<div class="empty">
      <div class="empty-icon">📭</div>
      <div class="empty-text">No hay registros para mostrar</div>
    </div>`;
  }

  const thead = columns.map(c => `<th>${c.label}</th>`).join('');
  const tbody = rows.map(row => {
    const cells = columns.map(c => `<td>${c.render ? c.render(row) : (row[c.key] ?? '—')}</td>`).join('');
    const actions = buildActions(row);
    return `<tr>${cells}<td class="actions">${actions}</td></tr>`;
  }).join('');

  return `<div class="table-card">
    <table>
      <thead><tr>${thead}<th>Acciones</th></tr></thead>
      <tbody>${tbody}</tbody>
    </table>
  </div>`;
}

/* ── Formulario helpers ────────────────────────── */
function field(id, label, type = 'text', required = false, extra = '') {
  const req = required ? '<span class="required">*</span>' : '';
  return `<div class="form-group">
    <label class="form-label" for="${id}">${label} ${req}</label>
    <input type="${type}" id="${id}" name="${id}" class="form-control" ${required ? 'required' : ''} ${extra}>
  </div>`;
}

function selectField(id, label, options, required = false) {
  const req = required ? '<span class="required">*</span>' : '';
  const opts = options.map(o => `<option value="${o.value}">${o.label}</option>`).join('');
  return `<div class="form-group">
    <label class="form-label" for="${id}">${label} ${req}</label>
    <select id="${id}" name="${id}" class="form-control" ${required ? 'required' : ''}>${opts}</select>
  </div>`;
}

function checkField(id, label, checked = true) {
  return `<div class="form-group">
    <div class="form-check-wrapper">
      <input type="checkbox" id="${id}" name="${id}" ${checked ? 'checked' : ''}>
      <label for="${id}">${label}</label>
    </div>
  </div>`;
}

function getVal(id) {
  return document.getElementById(id)?.value?.trim() ?? '';
}

function setVal(id, val) {
  const el = document.getElementById(id);
  if (el) el.value = val ?? '';
}

function getCheck(id) {
  return document.getElementById(id)?.checked ?? false;
}

function formRow(...fields) {
  return `<div class="form-row">${fields.join('')}</div>`;
}

/* ── Botones de acción ─────────────────────────── */
function editBtn(onclick) {
  return `<button class="btn btn-warning btn-sm" onclick="${onclick}">Editar</button>`;
}
function deleteBtn(onclick) {
  return `<button class="btn btn-danger btn-sm" onclick="${onclick}">Eliminar</button>`;
}
