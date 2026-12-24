import React from 'react';

export function RecipeFilters({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  categories,
}) {
  return (
    <div className="filters-bar">
      <input
        type="text"
        className="search-input"
        placeholder="🔍 Buscar recetas por nombre o ingrediente..."
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
      />

      <select
        className="category-select"
        value={selectedCategory}
        onChange={(e) => onCategoryChange(e.target.value)}
      >
        <option value="todas">Todas las categorías</option>
        {categories.map((cat) => (
          <option key={cat.id} value={cat.id}>
            {cat.name}
          </option>
        ))}
      </select>
    </div>
  );
}