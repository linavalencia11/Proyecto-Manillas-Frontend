const clientes = (() => {
  const COLS = [
    { key: 'idCliente', label: 'ID' },
    { key: 'nombre',    label: 'Nombre' },
    { key: 'email',     label: 'Email' },
    { key: 'telefono',  label: 'Teléfono', render: r => r.telefono || '—' },
    { key: 'fechaRegistro', label: 'Registro',
      render: r => r.fechaRegistro ? new Date(r.fechaRegistro).toLocaleDateString('es-CO') : '—' },
  ];

  async function load() {
    const content = document.getElementById('content');
    content.innerHTML = '<div class="loading">Cargando clientes...</div>';
    try {
      const data = await api.get('/clientes');
      content.innerHTML = renderTable(COLS, data, r => [
        editBtn(`clientes.openEdit(${JSON.stringify(JSON.stringify(r))})`),
        deleteBtn(`clientes.confirmDelete(${r.idCliente})`),
      ].join(''));
    } catch (e) {
      content.innerHTML = `<div class="empty"><div class="empty-icon">⚠️</div><div class="empty-text">${e.message}</div></div>`;
    }
  }

  function buildCreateForm() {
    return formRow(
        field('c-nombre', 'Nombre completo', 'text', true),
        field('c-email',  'Email',           'email', true)
      ) +
      formRow(
        field('c-telefono', 'Teléfono', 'tel'),
        field('c-password', 'Contraseña', 'password', true)
      );
  }

  function buildEditForm(c) {
    return formRow(
        field('c-nombre', 'Nombre completo', 'text', true, `value="${c.nombre ?? ''}"`),
        field('c-email',  'Email',           'email', true, `value="${c.email ?? ''}"`)
      ) +
      field('c-telefono', 'Teléfono', 'tel', false, `value="${c.telefono ?? ''}"`);
  }

  function openCreate() {
    openModal('Nuevo Cliente', buildCreateForm(), async () => {
      const nombre = getVal('c-nombre');
      const email  = getVal('c-email');
      const telefono  = getVal('c-telefono');
      const passwordHash = getVal('c-password');
      if (!nombre || !email) { toast('Nombre y email son obligatorios', 'error'); return; }
      try {
        await api.post('/clientes', { nombre, email, telefono, passwordHash });
        closeModal();
        toast('Cliente registrado correctamente');
        load();
      } catch (e) { toast(e.message, 'error'); }
    });
  }

  function openEdit(jsonStr) {
    const c = JSON.parse(jsonStr);
    openModal('Editar Cliente', buildEditForm(c), async () => {
      const nombre   = getVal('c-nombre');
      const email    = getVal('c-email');
      const telefono = getVal('c-telefono');
      if (!nombre || !email) { toast('Nombre y email son obligatorios', 'error'); return; }
      try {
        await api.put(`/clientes/${c.idCliente}`, { ...c, nombre, email, telefono });
        closeModal();
        toast('Cliente actualizado correctamente');
        load();
      } catch (e) { toast(e.message, 'error'); }
    });
  }

  async function confirmDelete(id) {
    if (!confirm('¿Eliminar este cliente?')) return;
    try {
      await api.delete(`/clientes/${id}`);
      toast('Cliente eliminado');
      load();
    } catch (e) { toast(e.message, 'error'); }
  }

  return { load, openCreate, openEdit, confirmDelete };
})();
