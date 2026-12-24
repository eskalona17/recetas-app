import { motion } from 'framer-motion';
import { Search } from 'lucide-react';

import React, { useState } from 'react';
import { Check, Sparkles, Clock, ListChecks, Eye, Edit, Trash2 } from 'lucide-react';

export function ReviewQueue({ 
  queue = [], 
  categories = [], 
  onApprove, 
  onDelete,
  onView,
  onUpdateRecipe,
  loading,
  pagination,
  page,
  onPageChange
}) {
  const [editingRecipeId, setEditingRecipeId] = useState(null);
  const [editForm, setEditForm] = useState({
    title: '',
    short_description: '',
    category_id: ''
  });
  const [searchQuery, setSearchQuery] = useState('');
  const filteredQueue = React.useMemo(() => {
    if (!searchQuery) return queue;
    const q = searchQuery.toLowerCase();
    return queue.filter(r => r.title?.toLowerCase().includes(q) || r.short_description?.toLowerCase().includes(q));
  }, [queue, searchQuery]);


  if (loading) {
    return <div className="loading-state">Cargando cola de revisión...</div>;
  }

  const safeQueue = Array.isArray(queue) ? queue : [];

  if (safeQueue.length === 0) {
    return (
      <div className="empty-state">
        <Sparkles size={48} color="#f59e0b" style={{ marginBottom: '16px' }} />
        <h2>¡Cola de revisión vacía!</h2>
        <p>No hay recetas pendientes de moderación en este momento.</p>
      </div>
    );
  }

  const totalPages = pagination?.totalPages || 1;

  const handleStartEdit = (recipe) => {
    setEditingRecipeId(recipe.id);
    setEditForm({
      title: recipe.title || '',
      short_description: recipe.short_description || '',
      category_id: recipe.category_id || ''
    });
  };

  const handleSaveEdit = async (recipeId) => {
    if (onUpdateRecipe) {
      await onUpdateRecipe(recipeId, {
        title: editForm.title,
        short_description: editForm.short_description,
        category_id: editForm.category_id ? Number(editForm.category_id) : null
      });
    }
    setEditingRecipeId(null);
  };

  const handleDeleteWithConfirm = (recipeId) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar esta receta?')) {
      if (onDelete) {
        onDelete(recipeId);
      }
    }
  };

  return (
    <div className="review-container">
      <h2>
      <div className="filters-bar" style={{ marginBottom: '16px' }}>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <Search size={18} style={{ position: 'absolute', left: '10px', color: '#666' }} />
          <input 
            type="text"
            placeholder="Buscar en la cola..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ width: '100%', padding: '8px 8px 8px 35px', borderRadius: '8px', border: '1px solid #ccc' }}
          />
        </div>
      </div>

        <ListChecks size={24} style={{ marginRight: '8px', verticalAlign: 'middle', color: '#f59e0b' }} />
        Gestión y Cola de Revisión de Recetas ({pagination?.total || safeQueue.length})
      </h2>
      <p style={{ marginBottom: '16px', color: 'var(--text)' }}>
        Administra todas las recetas de la base de datos (9 por página). Puedes verlas en detalle, modificarlas, aprobarlas o eliminarlas.
      </p>

      <div className="review-table-container">
        <table className="review-table">
          <thead>
            <tr>
              <th>Título</th>
              <th>Descripción Corta</th>
              <th>Categoría</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filteredQueue.map(recipe => {
              const isEditing = editingRecipeId === recipe.id;
              const catObj = categories.find(c => c.id === recipe.category_id);

              return (
                <tr key={recipe.id}>
                  <td>
                    {isEditing ? (
                      <input 
                        type="text" 
                        value={editForm.title} 
                        onChange={e => setEditForm({...editForm, title: e.target.value})}
                        style={{ width: '100%', padding: '6px', borderRadius: '4px', border: '1px solid var(--border)' }}
                      />
                    ) : (
                      <strong>{recipe.title}</strong>
                    )}
                  </td>
                  <td>
                    {isEditing ? (
                      <input 
                        type="text" 
                        value={editForm.short_description} 
                        onChange={e => setEditForm({...editForm, short_description: e.target.value})}
                        style={{ width: '100%', padding: '6px', borderRadius: '4px', border: '1px solid var(--border)' }}
                      />
                    ) : (
                      <span>{recipe.short_description || recipe.raw_text?.substring(0, 80) + '...'}</span>
                    )}
                  </td>
                  <td>
                    {isEditing ? (
                      <select 
                        value={editForm.category_id} 
                        onChange={e => setEditForm({...editForm, category_id: e.target.value})}
                        style={{ width: '100%', padding: '6px', borderRadius: '4px', border: '1px solid var(--border)' }}
                      >
                        <option value="">Sin categoría</option>
                        {categories.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    ) : (
                      <span>{catObj ? catObj.name : 'Sin categoría'}</span>
                    )}
                  </td>
                  <td>
                    <span className="badge-pending">
                      <Clock size={12} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                      {recipe.review_status || 'Pendiente'}
                    </span>
                  </td>
                  <td>
                    <div className="table-actions">
                      {isEditing ? (
                        <>
                          <button 
                            className="btn-icon-action" 
                            style={{ background: 'var(--accent)', color: '#fff', borderColor: 'var(--accent)' }}
                            onClick={() => handleSaveEdit(recipe.id)}
                            title="Guardar"
                          >
                            Guardar
                          </button>
                          <button 
                            className="btn-icon-action" 
                            onClick={() => setEditingRecipeId(null)}
                            title="Cancelar"
                          >
                            Cancelar
                          </button>
                        </>
                      ) : (
                        <>
                          <button 
                            className="btn-icon-action" 
                            onClick={() => onView && onView(recipe.id)}
                            title="Ver receta"
                          >
                            <Eye size={16} /> Ver
                          </button>
                          <button 
                            className="btn-icon-action" 
                            onClick={() => handleStartEdit(recipe)}
                            title="Modificar receta"
                          >
                            <Edit size={16} /> Modificar
                          </button>
                          <button 
                            className="btn-icon-action btn-icon-danger" 
                            onClick={() => handleDeleteWithConfirm(recipe.id)}
                            title="Eliminar receta"
                          >
                            <Trash2 size={16} /> Eliminar
                          </button>
                          <button 
                            className="btn-approve" 
                            style={{ padding: '6px 10px', fontSize: '13px' }}
                            onClick={() => onApprove(recipe.id, recipe.category_id)}
                            title="Aprobar"
                          >
                            <Check size={14} /> Aprobar
                          </button>
                          {recipe.review_status !== 'approved' && (
                            <button 
                              className="btn-approve" 
                              style={{ padding: '6px 10px', fontSize: '13px' }}
                              onClick={() => onApprove(recipe.id, recipe.category_id)}
                              title="Aprobar"
                            >
                              <Check size={14} /> Aprobar
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="pagination-container">
          <button
            className="pagination-btn"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            ← Anterior
          </button>
          <div className="pagination-info">
            Página <strong>{page}</strong> de <strong>{totalPages}</strong>
          </div>
          <button
            className="pagination-btn"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            Siguiente →
          </button>
        </div>
      )}
    </div>
  );
}

