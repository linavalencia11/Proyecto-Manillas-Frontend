const SECTIONS = {
  manillas: { title: 'Manillas',  module: manillas },
  clientes: { title: 'Clientes',  module: clientes },
  pedidos:  { title: 'Pedidos',   module: pedidos  },
  colores:  { title: 'Colores',   module: colores  },
  disenos:  { title: 'Diseños',   module: disenos  },
};

let currentSection = 'manillas';

function navigate(section) {
  if (!SECTIONS[section]) return;
  currentSection = section;

  // Actualizar nav activo
  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.section === section);
  });

  // Actualizar título
  document.getElementById('page-title').textContent = SECTIONS[section].title;

  // Cargar contenido
  SECTIONS[section].module.load();
}

// Navegación
document.querySelectorAll('.nav-item').forEach(btn => {
  btn.addEventListener('click', () => navigate(btn.dataset.section));
});

// Botón "Nuevo"
document.getElementById('btn-nuevo').addEventListener('click', () => {
  SECTIONS[currentSection].module.openCreate();
});

// Carga inicial
navigate('manillas');
