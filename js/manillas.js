const manillas = (() => {
  const COLS = [
    { key: 'idManilla', label: 'ID' },
    { key: 'tipo',      label: 'Tipo' },
    { key: 'material',  label: 'Material' },
    { key: 'precioBase', label: 'Precio base',
      render: r => `$${Number(r.precioBase).toLocaleString('es-CO')}` },
    { key: 'stockActual', label: 'Stock' },
    { key: 'activa', label: 'Estado',
      render: r => r.activa
        ? '<span class="badge badge-active">Activa</span>'
        : '<span class="badge badge-inactive">Inactiva</span>' },
  ];

  async function load() {
    const content = document.getElementById('content');
    content.innerHTML = '<div class="loading">Cargando manillas...</div>';
    try {
      const data = await api.get('/manillas');
      content.innerHTML = renderTable(COLS, data, r => [
        editBtn(`manillas.openEdit(${JSON.stringify(JSON.stringify(r))})`),
        deleteBtn(`manillas.confirmDelete(${r.idManilla})`),
      ].join(''));
    } catch (e) {
      content.innerHTML = `<div class="empty"><div class="empty-icon">⚠️</div><div class="empty-text">${e.message}</div></div>`;
    }
  }

  function buildForm(m = {}) {
    return formRow(
        field('m-tipo', 'Tipo', 'text', true, `value="${m.tipo ?? ''}"`),
        field('m-material', 'Material', 'text', true, `value="${m.material ?? ''}"`)
      ) +
      formRow(
        field('m-precioBase', 'Precio base', 'number', true, `value="${m.precioBase ?? ''}" step="0.01" min="0"`),
        field('m-stockActual', 'Stock actual', 'number', false, `value="${m.stockActual ?? 0}" min="0"`)
      ) +
      field('m-stockMinimo', 'Stock mínimo', 'number', false, `value="${m.stockMinimo ?? 10}" min="0"`) +
      checkField('m-activa', 'Manilla activa', m.activa !== false);
  }

  function getFormData() {
    return {
      tipo:        getVal('m-tipo'),
      material:    getVal('m-material'),
      precioBase:  parseFloat(getVal('m-precioBase')) || 0,
      stockActual: parseInt(getVal('m-stockActual'))  || 0,
      stockMinimo: parseInt(getVal('m-stockMinimo'))  || 10,
      activa:      getCheck('m-activa'),
    };
  }

  function openCreate() {
    openModal('Nueva Manilla', buildForm(), async () => {
      const data = getFormData();
      if (!data.tipo || !data.material) { toast('Tipo y material son obligatorios', 'error'); return; }
      try {
        await api.post('/manillas', data);
        closeModal();
        toast('Manilla creada correctamente');
        load();
      } catch (e) { toast(e.message, 'error'); }
    });
  }

  function openEdit(jsonStr) {
    const m = JSON.parse(jsonStr);
    openModal('Editar Manilla', buildForm(m), async () => {
      const data = getFormData();
      if (!data.tipo || !data.material) { toast('Tipo y material son obligatorios', 'error'); return; }
      try {
        await api.put(`/manillas/${m.idManilla}`, data);
        closeModal();
        toast('Manilla actualizada correctamente');
        load();
      } catch (e) { toast(e.message, 'error'); }
    });
  }

  async function confirmDelete(id) {
    if (!confirm('¿Eliminar esta manilla? Esta acción no se puede deshacer.')) return;
    try {
      await api.delete(`/manillas/${id}`);
      toast('Manilla eliminada');
      load();
    } catch (e) { toast(e.message, 'error'); }
  }

  return { load, openCreate, openEdit, confirmDelete };
})();
