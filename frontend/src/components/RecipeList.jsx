import React from 'react';

export function RecipeList({
  recipes,
  categories,
  loading,
  pagination,
  page,
  onPageChange,
  onSelectRecipe,
  onToggleFavorite,
  onDeleteRecipe,
}) {
  const getCategoryName = (categoryId) => {
    const found = categories.find((c) => c.id === categoryId);
    return found ? found.name : 'Sin categoría';
  };

  if (loading) {
    return (
      <div className="loading-state-container">
        <div className="spinner"></div>
        <p>Cargando deliciosas recetas...</p>
      </div>
    );
  }

  if (recipes.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">🍳</div>
        <h3>No se encontraron recetas</h3>
        <p>Prueba con otros términos de búsqueda o selecciona otra categoría.</p>
      </div>
    );
  }

  const { totalPages } = pagination;

  return (
    <div className="recipe-list-wrapper">
      <div className="recipes-grid">
        {recipes.map((recipe) => (
          <article
            key={recipe.id}
            className="recipe-card"
            onClick={() => onSelectRecipe(recipe.id)}
          >
            <div className="recipe-card-image-container">
              {recipe.image_url ? (
                <img
                  src={recipe.image_url}
                  alt={recipe.title}
                  className="recipe-card-image"
                  loading="lazy"
                />
              ) : (
                <div className="recipe-card-placeholder">
                  <span>🍲</span>
                </div>
              )}
              <span className="recipe-category-badge">
                {recipe.category_name || getCategoryName(recipe.category_id)}
              </span>
              <div className="recipe-card-top-actions">
                <button
                  type="button"
                  className={`btn-icon-float ${recipe.is_favorite ? 'is-favorite' : ''}`}
                  title={recipe.is_favorite ? 'Quitar de favoritos' : 'Añadir a favoritos'}
                  onClick={(e) => onToggleFavorite(recipe, e)}
                >
                  {recipe.is_favorite ? '⭐' : '☆'}
                </button>
                <button
                  type="button"
                  className="btn-icon-float btn-delete"
                  title="Eliminar receta"
                  onClick={(e) => onDeleteRecipe(recipe.id, e)}
                >
                  🗑️
                </button>
              </div>
            </div>

            <div className="recipe-card-body">
              <h3 className="recipe-card-title">{recipe.title}</h3>
              {recipe.short_description && (
                <p className="recipe-card-desc">{recipe.short_description}</p>
              )}

              <div className="recipe-card-meta">
                {recipe.estimated_time && (
                  <span className="meta-item">⏱️ {recipe.estimated_time}</span>
                )}
                {recipe.servings && (
                  <span className="meta-item">🍽️ {recipe.servings} porciones</span>
                )}
              </div>
            </div>
          </article>
        ))}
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