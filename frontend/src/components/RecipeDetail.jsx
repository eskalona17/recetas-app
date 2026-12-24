import React, { useState } from 'react';
import { Clock, Users, Globe, ExternalLink, ArrowLeft, Star, Edit2 } from 'lucide-react';

export function RecipeDetail({ recipe, categories, onBack, onToggleFavorite, onUpdate }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    title: recipe.title || '',
    short_description: recipe.short_description || '',
    ingredients: Array.isArray(recipe.ingredients) ? recipe.ingredients.join('\n') : '',
    steps: Array.isArray(recipe.steps) ? recipe.steps.join('\n') : '',
    estimated_time: recipe.estimated_time || '',
    servings: recipe.servings || '',
    category_id: recipe.category_id || '',
    image_url: recipe.image_url || ''
  });

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = {
      ...editForm,
      ingredients: editForm.ingredients.split('\n').filter(Boolean),
      steps: editForm.steps.split('\n').filter(Boolean),
      category_id: editForm.category_id ? Number(editForm.category_id) : null
    };
    await onUpdate(recipe.id, payload);
    setIsEditing(false);
  };
  return (
    <div className="recipe-detail-container">
      <div className="detail-top-bar">
        <button className="btn-back" onClick={onBack}>
          <ArrowLeft size={18} style={{ marginRight: '6px' }} /> Volver
        </button>
        <div className="detail-actions">
          <button 
            className={`btn-fav ${recipe.is_favorite ? 'active' : ''}`}
            onClick={(e) => onToggleFavorite(recipe, e)}
          >
            <Star size={18} fill={recipe.is_favorite ? '#f59e0b' : 'none'} color={recipe.is_favorite ? '#f59e0b' : 'currentColor'} /> 
            {recipe.is_favorite ? ' Favorito' : ' Marcar favorito'}
          </button>
          {!isEditing && (
            <button className="btn-secondary" onClick={() => setIsEditing(true)}>
              <Edit2 size={16} style={{ marginRight: '6px' }} /> Editar
            </button>
          )}
        </div>
      </div>

      {isEditing ? (
        <form onSubmit={handleSave} className="edit-recipe-form">
          <h2>Editar Receta</h2>
          <div className="form-group">
            <label>Título</label>
            <input 
              type="text" 
              value={editForm.title} 
              onChange={e => setEditForm({...editForm, title: e.target.value})} 
              required 
            />
          </div>
          <div className="form-group">
            <label>Descripción corta</label>
            <input 
              type="text" 
              value={editForm.short_description} 
              onChange={e => setEditForm({...editForm, short_description: e.target.value})} 
            />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Tiempo estimado</label>
              <input 
                type="text" 
                value={editForm.estimated_time} 
                onChange={e => setEditForm({...editForm, estimated_time: e.target.value})} 
              />
            </div>
            <div className="form-group">
              <label>Porciones</label>
              <input 
                type="text" 
                value={editForm.servings} 
                onChange={e => setEditForm({...editForm, servings: e.target.value})} 
              />
            </div>
          </div>
          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={() => setIsEditing(false)}>Cancelar</button>
            <button type="submit" className="btn-primary">Guardar Cambios</button>
          </div>
        </form>
      ) : (
        <div className="recipe-detail-content">
          <div className="recipe-detail-header">
            {recipe.image_url && (
              <img src={recipe.image_url} alt={recipe.title} className="detail-image" />
            )}
            <div className="detail-header-info">
              <span className="recipe-category-tag">{recipe.category_name || 'General'}</span>
              <h1>{recipe.title}</h1>
              <p className="detail-short-desc">{recipe.short_description}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
