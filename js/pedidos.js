const pedidos = (() => {
  const ESTADOS = ['PENDIENTE', 'EN_PRODUCCION', 'LISTO', 'ENTREGADO'];

  const COLS = [
    { key: 'idPedido',   label: 'ID' },
    { key: 'idClienteFk', label: 'Cliente ID' },
    { key: 'fechaPedido', label: 'Fecha',
      render: r => r.fechaPedido ? new Date(r.fechaPedido).toLocaleDateString('es-CO') : '—' },
    { key: 'estado', label: 'Estado',
      render: r => `<span class="badge badge-${r.estado}">${r.estado.replace('_', ' ')}</span>` },
    { key: 'total', label: 'Total',
      render: r => r.total != null ? `$${Number(r.total).toLocaleString('es-CO')}` : '—' },
    { key: 'descuentoAplicado', label: 'Descuento',
      render: r => r.descuentoAplicado != null ? `${r.descuentoAplicado}%` : '0%' },
    { key: 'numeroSeguimiento', label: 'N° Seguimiento', render: r => r.numeroSeguimiento || '—' },
  ];

  async function load() {
    const content = document.getElementById('content');
    content.innerHTML = '<div class="loading">Cargando pedidos...</div>';
    try {
      const data = await api.get('/pedidos');
      content.innerHTML = renderTable(COLS, data, r => {
        const actions = [editBtn(`pedidos.openEdit(${JSON.stringify(JSON.stringify(r))})`)];
        if (r.estado === 'PENDIENTE') {
          actions.push(deleteBtn(`pedidos.confirmDelete(${r.idPedido})`));
        }
        return actions.join('');
      });
    } catch (e) {
      content.innerHTML = `<div class="empty"><div class="empty-icon">⚠️</div><div class="empty-text">${e.message}</div></div>`;
    }
  }

  function buildForm(p = {}) {
    const estadoOpts = ESTADOS.map(e => ({ value: e, label: e.replace('_', ' ') }));
    return formRow(
        field('p-idClienteFk', 'ID Cliente', 'number', true, `value="${p.idClienteFk ?? ''}"`),
        selectField('p-estado', 'Estado', estadoOpts, true)
      ) +
      formRow(
        field('p-total', 'Total ($)', 'number', false, `value="${p.total ?? ''}" step="0.01" min="0"`),
        field('p-descuento', 'Descuento (%)', 'number', false, `value="${p.descuentoAplicado ?? 0}" step="0.01" min="0" max="100"`)
      ) +
      field('p-seguimiento', 'Número de seguimiento', 'text', false, `value="${p.numeroSeguimiento ?? ''}"`);
  }

  function applyEstado(estado) {
    const el = document.getElementById('p-estado');
    if (el) el.value = estado;
  }

  function openCreate() {
    openModal('Nuevo Pedido', buildForm(), async () => {
      const idClienteFk = parseInt(getVal('p-idClienteFk'));
      if (!idClienteFk) { toast('El ID de cliente es obligatorio', 'error'); return; }
      const data = {
        idClienteFk,
        estado:             getVal('p-estado') || 'PENDIENTE',
        total:              parseFloat(getVal('p-total'))    || null,
        descuentoAplicado:  parseFloat(getVal('p-descuento')) || 0,
        numeroSeguimiento:  getVal('p-seguimiento') || null,
      };
      try {
        await api.post('/pedidos', data);
        closeModal();
        toast('Pedido creado correctamente');
        load();
      } catch (e) { toast(e.message, 'error'); }
    });
  }

  function openEdit(jsonStr) {
    const p = JSON.parse(jsonStr);
    openModal('Editar Pedido', buildForm(p), async () => {
      setTimeout(() => applyEstado(p.estado), 0);
      const data = {
        idClienteFk:        parseInt(getVal('p-idClienteFk')),
        estado:             getVal('p-estado'),
        total:              parseFloat(getVal('p-total'))    || null,
        descuentoAplicado:  parseFloat(getVal('p-descuento')) || 0,
        numeroSeguimiento:  getVal('p-seguimiento') || null,
      };
      try {
        await api.put(`/pedidos/${p.idPedido}`, data);
        closeModal();
        toast('Pedido actualizado correctamente');
        load();
      } catch (e) { toast(e.message, 'error'); }
    });
    setTimeout(() => applyEstado(p.estado), 50);
  }

  async function confirmDelete(id) {
    if (!confirm('¿Cancelar este pedido? Solo se pueden cancelar pedidos en estado PENDIENTE.')) return;
    try {
      await api.delete(`/pedidos/${id}`);
      toast('Pedido cancelado');
      load();
    } catch (e) { toast(e.message, 'error'); }
  }

  return { load, openCreate, openEdit, confirmDelete };
})();
