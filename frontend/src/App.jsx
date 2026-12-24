import React, { useState } from 'react';
import { useRecipesApp } from './hooks/useRecipesApp';
import { RecipeFilters } from './components/RecipeFilters';
import { RecipeList } from './components/RecipeList';
import { RecipeDetail } from './components/RecipeDetail';
import { ReviewQueue } from './components/ReviewQueue';
import { TelegramImport } from './components/TelegramImport';
import { NewRecipeModal } from './components/NewRecipeModal';
import './App.css';

export function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const {
    activeTab,
    recipes,
    categories,
    reviewQueue,
    selectedRecipe,
    loading,
    error,
    successMessage,
    searchQuery,
    selectedCategory,
    setError,
    setSearchQuery,
    setSelectedCategory,
    setSelectedRecipe,
    handleTabChange,
    handleSelectRecipe,
    handleToggleFavorite,
    handleDeleteRecipe,
    handleApprove,
    handleReject,
    handleRunImport,
    handleCreateRecipe,
  } = useRecipesApp();

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="logo-area">
          <h1>🍳 Recetas de Telegram</h1>
          <p>Biblioteca Inteligente de Recetas Caseras</p>
        </div>
        <div className="header-actions">
          <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
            + Nueva Receta
          </button>
        </div>
      </header>

      {error && (
        <div className="alert alert-error">
          {error} <button onClick={() => setError(null)}>✕</button>
        </div>
      )}
      {successMessage && (
        <div className="alert alert-success">{successMessage}</div>
      )}

      <nav className="app-tabs">
        <button
          className={activeTab === 'recipes' ? 'tab active' : 'tab'}
          onClick={() => handleTabChange('recipes')}
        >
          📚 Biblioteca
        </button>
        <button
          className={activeTab === 'favorites' ? 'tab active' : 'tab'}
          onClick={() => handleTabChange('favorites')}
        >
          ⭐ Favoritos
        </button>
        <button
          className={activeTab === 'review' ? 'tab active' : 'tab'}
          onClick={() => handleTabChange('review')}
        >
          🔍 Cola de Revisión ({reviewQueue.length})
        </button>
        <button
          className={activeTab === 'import' ? 'tab active' : 'tab'}
          onClick={() => handleTabChange('import')}
        >
          📥 Importar Telegram
        </button>
      </nav>

      <main className="app-main">
        {(activeTab === 'recipes' || activeTab === 'favorites') && (
          selectedRecipe ? (
            <RecipeDetail
              recipe={selectedRecipe}
              onBack={() => setSelectedRecipe(null)}
              onToggleFavorite={handleToggleFavorite}
              onDelete={handleDeleteRecipe}
            />
          ) : (
            <>
              <RecipeFilters
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                selectedCategory={selectedCategory}
                onCategoryChange={setSelectedCategory}
                categories={categories}
              />
              <RecipeList
                recipes={recipes}
                categories={categories}
                loading={loading}
                onSelectRecipe={handleSelectRecipe}
                onToggleFavorite={handleToggleFavorite}
                onDeleteRecipe={handleDeleteRecipe}
              />
            </>
          )
        )}

        {activeTab === 'review' && (
          <ReviewQueue
            queue={reviewQueue}
            categories={categories}
            loading={loading}
            onApprove={handleApprove}
            onReject={handleReject}
          />
        )}

        {activeTab === 'import' && (
          <TelegramImport
            loading={loading}
            onRunImport={handleRunImport}
          />
        )}
      </main>

      <NewRecipeModal
        isOpen={isModalOpen}
        categories={categories}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateRecipe}
      />
    </div>
  );
}

export default App;