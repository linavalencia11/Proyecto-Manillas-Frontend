const colores = (() => {
  const COLS = [
    { key: 'idColor', label: 'ID' },
    { key: 'nombre',  label: 'Nombre',
      render: r => `<span class="color-dot" style="background:${r.codigoHex}"></span>${r.nombre}` },
    { key: 'codigoHex',   label: 'Hex',  render: r => `<code>${r.codigoHex}</code>` },
    { key: 'idManillaFk', label: 'Manilla ID' },
  ];

  async function load() {
    const content = document.getElementById('content');
    content.innerHTML = '<div class="loading">Cargando colores...</div>';
    try {
      const data = await api.get('/colores');
      content.innerHTML = renderTable(COLS, data, r => [
        editBtn(`colores.openEdit(${JSON.stringify(JSON.stringify(r))})`),
        deleteBtn(`colores.confirmDelete(${r.idColor})`),
      ].join(''));
    } catch (e) {
      content.innerHTML = `<div class="empty"><div class="empty-icon">⚠️</div><div class="empty-text">${e.message}</div></div>`;
    }
  }

  function buildForm(c = {}) {
    return formRow(
        field('col-nombre', 'Nombre del color', 'text', true, `value="${c.nombre ?? ''}"`),
        `<div class="form-group">
          <label class="form-label" for="col-hex">Color <span class="required">*</span></label>
          <input type="color" id="col-hex" name="col-hex" class="form-control" value="${c.codigoHex ?? '#000000'}" style="height:40px;padding:2px 4px;cursor:pointer">
        </div>`
      ) +
      field('col-manilla', 'ID Manilla', 'number', true, `value="${c.idManillaFk ?? ''}" min="1"`);
  }

  function openCreate() {
    openModal('Nuevo Color', buildForm(), async () => {
      const nombre     = getVal('col-nombre');
      const codigoHex  = getVal('col-hex');
      const idManillaFk = parseInt(getVal('col-manilla'));
      if (!nombre || !idManillaFk) { toast('Nombre y manilla son obligatorios', 'error'); return; }
      try {
        await api.post('/colores', { nombre, codigoHex, idManillaFk });
        closeModal();
        toast('Color creado correctamente');
        load();
      } catch (e) { toast(e.message, 'error'); }
    });
  }

  function openEdit(jsonStr) {
    const c = JSON.parse(jsonStr);
    openModal('Editar Color', buildForm(c), async () => {
      const nombre      = getVal('col-nombre');
      const codigoHex   = getVal('col-hex');
      const idManillaFk = parseInt(getVal('col-manilla'));
      if (!nombre || !idManillaFk) { toast('Nombre y manilla son obligatorios', 'error'); return; }
      try {
        await api.put(`/colores/${c.idColor}`, { nombre, codigoHex, idManillaFk });
        closeModal();
        toast('Color actualizado correctamente');
        load();
      } catch (e) { toast(e.message, 'error'); }
    });
  }

  async function confirmDelete(id) {
    if (!confirm('¿Eliminar este color?')) return;
    try {
      await api.delete(`/colores/${id}`);
      toast('Color eliminado');
      load();
    } catch (e) { toast(e.message, 'error'); }
  }

  return { load, openCreate, openEdit, confirmDelete };
})();
