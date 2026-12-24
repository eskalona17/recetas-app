import React, { useState } from 'react';
import { Check, X, Sparkles } from 'lucide-react';

export function ReviewQueue({ reviewQueue, categories, onApprove, onReject, loading }) {
  const [selectedCategoryPerRecipe, setSelectedCategoryPerRecipe] = useState({});

  const handleCategoryChange = (recipeId, catId) => {
    setSelectedCategoryPerRecipe(prev => ({
      ...prev,
      [recipeId]: catId
    }));
  };

  if (loading) {
    return <div className="loading-state">Cargando cola de revisión...</div>;
  }

  if (reviewQueue.length === 0) {
    return (
      <div className="empty-state">
        <Sparkles size={48} color="#f59e0b" style={{ marginBottom: '16px' }} />
        <h2>¡Cola de revisión vacía!</h2>
        <p>No hay recetas pendientes de moderación en este momento.</p>
      </div>
    );
  }

  return (
    <div className="review-container">
      <h2>Recetas pendientes de revisión ({reviewQueue.length})</h2>
      <div className="review-list">
        {reviewQueue.map(recipe => {
          const currentCat = selectedCategoryPerRecipe[recipe.id] || recipe.category_id || '';
          return (
            <div key={recipe.id} className="review-card">
              <div className="review-card-header">
                <h3>{recipe.title}</h3>
                <span className="badge-pending">{recipe.review_status}</span>
              </div>
              <p className="review-desc">{recipe.short_description || recipe.raw_text?.substring(0, 150) + '...'}</p>
              
              <div className="review-ingredients-preview">
                <strong>Ingredientes detectados:</strong>
                <ul>
                  {Array.isArray(recipe.ingredients) && recipe.ingredients.slice(0, 5).map((ing, idx) => (
                    <li key={idx}>{ing}</li>
                  ))}
                  {Array.isArray(recipe.ingredients) && recipe.ingredients.length > 5 && (
                    <li className="more-items">...y {recipe.ingredients.length - 5} más</li>
                  )}
                </ul>
              </div>

              <div className="review-actions-row">
                <div className="select-category-group">
                  <label>Asignar categoría:</label>
                  <select 
                    value={currentCat} 
                    onChange={(e) => handleCategoryChange(recipe.id, e.target.value)}
                  >
                    <option value="">Seleccionar categoría...</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="action-buttons">
                  <button 
                    className="btn-approve"
                    onClick={() => onApprove(recipe.id, currentCat ? Number(currentCat) : null)}
                  >
                    <Check size={16} style={{ marginRight: '4px' }} /> Aprobar
                  </button>
                  <button 
                    className="btn-reject"
                    onClick={() => onReject(recipe.id)}
                  >
                    <X size={16} style={{ marginRight: '4px' }} /> Rechazar
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
