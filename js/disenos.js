const disenos = (() => {
  const COLS = [
    { key: 'idDiseno',    label: 'ID' },
    { key: 'nombre',      label: 'Nombre' },
    { key: 'imagenUrl',   label: 'URL imagen',
      render: r => r.imagenUrl
        ? `<span title="${r.imagenUrl}">🖼 ${r.imagenUrl.split('/').pop()}</span>`
        : '<span style="color:var(--text-muted)">Sin imagen</span>' },
    { key: 'idManillaFk', label: 'Manilla ID' },
  ];

  async function load() {
    const content = document.getElementById('content');
    content.innerHTML = '<div class="loading">Cargando diseños...</div>';
    try {
      const data = await api.get('/disenos');
      content.innerHTML = renderTable(COLS, data, r => [
        editBtn(`disenos.openEdit(${JSON.stringify(JSON.stringify(r))})`),
        deleteBtn(`disenos.confirmDelete(${r.idDiseno})`),
      ].join(''));
    } catch (e) {
      content.innerHTML = `<div class="empty"><div class="empty-icon">⚠️</div><div class="empty-text">${e.message}</div></div>`;
    }
  }

  function buildForm(d = {}) {
    return formRow(
        field('d-nombre',   'Nombre del diseño', 'text',   true, `value="${d.nombre ?? ''}"`),
        field('d-manilla',  'ID Manilla',         'number', true, `value="${d.idManillaFk ?? ''}" min="1"`)
      ) +
      field('d-imagenUrl', 'URL de imagen', 'text', false, `value="${d.imagenUrl ?? ''}" placeholder="ej: disenos/floral.png"`);
  }

  function openCreate() {
    openModal('Nuevo Diseño', buildForm(), async () => {
      const nombre      = getVal('d-nombre');
      const idManillaFk = parseInt(getVal('d-manilla'));
      const imagenUrl   = getVal('d-imagenUrl') || null;
      if (!nombre || !idManillaFk) { toast('Nombre y manilla son obligatorios', 'error'); return; }
      try {
        await api.post('/disenos', { nombre, idManillaFk, imagenUrl });
        closeModal();
        toast('Diseño creado correctamente');
        load();
      } catch (e) { toast(e.message, 'error'); }
    });
  }

  function openEdit(jsonStr) {
    const d = JSON.parse(jsonStr);
    openModal('Editar Diseño', buildForm(d), async () => {
      const nombre      = getVal('d-nombre');
      const idManillaFk = parseInt(getVal('d-manilla'));
      const imagenUrl   = getVal('d-imagenUrl') || null;
      if (!nombre || !idManillaFk) { toast('Nombre y manilla son obligatorios', 'error'); return; }
      try {
        await api.put(`/disenos/${d.idDiseno}`, { nombre, idManillaFk, imagenUrl });
        closeModal();
        toast('Diseño actualizado correctamente');
        load();
      } catch (e) { toast(e.message, 'error'); }
    });
  }

  async function confirmDelete(id) {
    if (!confirm('¿Eliminar este diseño?')) return;
    try {
      await api.delete(`/disenos/${id}`);
      toast('Diseño eliminado');
      load();
    } catch (e) { toast(e.message, 'error'); }
  }

  return { load, openCreate, openEdit, confirmDelete };
})();
