import React from 'react';
import { X } from 'lucide-react';

export function NewRecipeModal({ isOpen, onClose, onSubmit, form, setForm, categories }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Nueva Receta</h2>
          <button className="btn-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        <form onSubmit={onSubmit}>
          <div className="form-group">
            <label>Título *</label>
            <input 
              type="text" 
              value={form.title} 
              onChange={e => setForm({...form, title: e.target.value})} 
              required 
              placeholder="Ej. Tarta de Manzana Casera"
            />
          </div>
          <div className="form-group">
            <label>Descripción corta</label>
            <input 
              type="text" 
              value={form.short_description} 
              onChange={e => setForm({...form, short_description: e.target.value})} 
              placeholder="Breve resumen de la receta"
            />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Tiempo estimado</label>
              <input 
                type="text" 
                value={form.estimated_time} 
                onChange={e => setForm({...form, estimated_time: e.target.value})} 
                placeholder="Ej. 45 mins"
              />
            </div>
            <div className="form-group">
              <label>Porciones</label>
              <input 
                type="text" 
                value={form.servings} 
                onChange={e => setForm({...form, servings: e.target.value})} 
                placeholder="Ej. 4"
              />
            </div>
            <div className="form-group">
              <label>Categoría</label>
              <select 
                value={form.category_id} 
                onChange={e => setForm({...form, category_id: e.target.value})}
              >
                <option value="">Seleccionar...</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>URL de Imagen</label>
            <input 
              type="text" 
              value={form.image_url} 
              onChange={e => setForm({...form, image_url: e.target.value})} 
              placeholder="https://..."
            />
          </div>
          <div className="form-group">
            <label>Ingredientes (uno por línea)</label>
            <textarea 
              rows={4} 
              value={form.ingredients} 
              onChange={e => setForm({...form, ingredients: e.target.value})} 
              placeholder="2 tazas de harina&#10;1 taza de azúcar"
            />
          </div>
          <div className="form-group">
            <label>Pasos de preparación (uno por línea)</label>
            <textarea 
              rows={4} 
              value={form.steps} 
              onChange={e => setForm({...form, steps: e.target.value})} 
              placeholder="1. Precalentar el horno&#10;2. Mezclar los ingredientes"
            />
          </div>
          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn-primary">Crear Receta</button>
          </div>
        </form>
      </div>
    </div>
  );
}
