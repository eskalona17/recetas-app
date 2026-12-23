import { useState, useEffect } from 'react';

const CATEGORIAS = [
  'todas',
  'brownies',
  'tartas de queso',
  'galletas',
  'magdalenas',
  'platos principales'
];

function App() {
  const [recetas, setRecetas] = useState([]);
  const [categoriaActiva, setCategoriaActiva] = useState('todas');

  useEffect(() => {
    // Llamada a tu backend filtrando por categoría
    fetch(`http://localhost:3001/api/recetas?categoria=${encodeURIComponent(categoriaActiva)}`)
      .then(res => res.json())
      .then(data => setRecetas(data))
      .catch(err => console.error('Error cargando recetas:', err));
  }, [categoriaActiva]);

  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
      <h1>Mis Recetas</h1>

      {/* Botones de filtro por categoría */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {CATEGORIAS.map(cat => (
          <button
            key={cat}
            onClick={() => setCategoriaActiva(cat)}
            style={{
              padding: '0.5rem 1rem',
              cursor: 'pointer',
              fontWeight: categoriaActiva === cat ? 'bold' : 'normal',
              backgroundColor: categoriaActiva === cat ? '#333' : '#eee',
              color: categoriaActiva === cat ? '#fff' : '#000',
              border: 'none',
              borderRadius: '6px',
              textTransform: 'capitalize'
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Listado de recetas filtradas */}
      <div style={{ display: 'grid', gap: '1rem' }}>
        {recetas.length === 0 ? (
          <p>No hay recetas en esta categoría todavía.</p>
        ) : (
          recetas.map(receta => (
            <div key={receta.id} style={{ border: '1px solid #ddd', padding: '1rem', borderRadius: '8px' }}>
              <span style={{ fontSize: '0.8rem', color: '#666', textTransform: 'uppercase' }}>
                {receta.categoria}
              </span>
              <h2 style={{ margin: '0.25rem 0' }}>{receta.titulo}</h2>
              <p style={{ margin: 0 }}>⏱️ {receta.tiempo}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default App;
