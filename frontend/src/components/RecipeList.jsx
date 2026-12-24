import React from 'react';

export function RecipeList({
  recipes,
  categories,
  loading,
  onSelectRecipe,
  onToggleFavorite,
  onDeleteRecipe,
}) {
  const getCategoryName = (categoryId) => {
    const found = categories.find((c) => c.id === categoryId);
    return found ? found.name : 'Sin categoría';
  };

  if (loading) {
    return <div className="loading-state">Cargando recetas...</div>;
  }

  if (recipes.length === 0) {
    return (
      <div className="empty-state">
        <p>No se encontraron recetas con los filtros actuales.</p>
      </div>
    );
  }

  return (
    <div className="recipes-grid">
      {recipes.map((recipe) => (
        <article
          key={recipe.id}
          className="recipe-card"
          onClick={() => onSelectRecipe(recipe.id)}
        >
          {recipe.image_url && (
            <img
              src={recipe.image_url}
              alt={recipe.title}
              className="recipe-card-image"
            />
          )}

          <div className="recipe-card-body">
            <div className="recipe-card-header">
              <span className="recipe-category-badge">
                {recipe.category_name || getCategoryName(recipe.category_id)}
              </span>
              <div className="recipe-card-actions">
                <button
                  type="button"
                  className={`btn-icon ${recipe.is_favorite ? 'is-favorite' : ''}`}
                  title={recipe.is_favorite ? 'Quitar de favoritos' : 'Añadir a favoritos'}
                  onClick={(e) => onToggleFavorite(recipe, e)}
                >
                  {recipe.is_favorite ? '⭐' : '☆'}
                </button>
                <button
                  type="button"
                  className="btn-icon btn-delete"
                  title="Eliminar receta"
                  onClick={(e) => onDeleteRecipe(recipe.id, e)}
                >
                  🗑️
                </button>
              </div>
            </div>

            <h3 className="recipe-card-title">{recipe.title}</h3>
            {recipe.short_description && (
              <p className="recipe-card-desc">{recipe.short_description}</p>
            )}

            <div className="recipe-card-meta">
              {recipe.estimated_time && <span>⏱️ {recipe.estimated_time}</span>}
              {recipe.servings && <span>🍽️ {recipe.servings}</span>}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}