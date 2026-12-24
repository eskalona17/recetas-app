import React from 'react';
import { Search, Clock, Users, Star, Trash2 } from 'lucide-react';

export function RecipeFilters({ 
  searchQuery, 
  setSearchQuery, 
  selectedCategory, 
  setSelectedCategory, 
  categories 
}) {
  return (
    <div className="filters-bar">
      <div className="search-box">
        <Search size={18} className="search-icon" />
        <input 
          type="text" 
          placeholder="Buscar recetas por título, ingrediente..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>
      <div className="category-select-wrapper">
        <select 
          value={selectedCategory} 
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <option value="todas">Todas las categorías</option>
          {categories.map(cat => (
            <option key={cat.id} value={cat.normalized_name}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

export function RecipeCard({ recipe, onSelect, onToggleFavorite, onDelete }) {
  return (
    <div className="recipe-card" onClick={onSelect}>
      {recipe.image_url ? (
        <img src={recipe.image_url} alt={recipe.title} className="recipe-img" />
      ) : (
        <div className="recipe-img-placeholder">🍳</div>
      )}
      <div className="recipe-content">
        <div className="recipe-header-row">
          <span className="recipe-category-tag">{recipe.category_name || 'General'}</span>
          <div className="recipe-actions-top">
            <button 
              className={`btn-fav ${recipe.is_favorite ? 'active' : ''}`}
              onClick={(e) => onToggleFavorite(recipe, e)}
              title="Favorito"
            >
              <Star size={18} fill={recipe.is_favorite ? '#f59e0b' : 'none'} color={recipe.is_favorite ? '#f59e0b' : 'currentColor'} />
            </button>
            <button 
              className="btn-delete"
              onClick={(e) => onDelete(recipe.id, e)}
              title="Eliminar"
            >
              <Trash2 size={18} />
            </button>
          </div>
        </div>
        <h3>{recipe.title}</h3>
        <p className="recipe-desc">{recipe.short_description || 'Sin descripción corta...'}</p>
        <div className="recipe-meta">
          {recipe.estimated_time && (
            <span><Clock size={14} /> {recipe.estimated_time}</span>
          )}
          {recipe.servings && (
            <span><Users size={14} /> {recipe.servings} porc.</span>
          )}
        </div>
      </div>
    </div>
  );
}

export function RecipeGrid({ recipes, loading, onSelectRecipe, onToggleFavorite, onDeleteRecipe }) {
  if (loading) {
    return <div className="loading-state">Cargando recetas...</div>;
  }

  if (recipes.length === 0) {
    return (
      <div className="empty-state">
        <p>No se encontraron recetas con los filtros seleccionados.</p>
      </div>
    );
  }

  return (
    <div className="recipes-grid">
      {recipes.map(recipe => (
        <RecipeCard 
          key={recipe.id}
          recipe={recipe}
          onSelect={() => onSelectRecipe(recipe.id)}
          onToggleFavorite={onToggleFavorite}
          onDelete={onDeleteRecipe}
        />
      ))}
    </div>
  );
}
