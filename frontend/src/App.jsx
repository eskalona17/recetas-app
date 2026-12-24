import React, { useState } from 'react';
import { useRecipesApp } from './hooks/useRecipesApp';
import { Header, Navbar } from './components/Header';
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
    pagination,
    page,
    setPage,
    categories,
    reviewQueue,
    reviewPagination,
    reviewPage,
    setReviewPage,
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
    updateRecipe,
    setOnlyFavorites,
  } = useRecipesApp();

  return (
    <div className="app-container">
      <Header
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        reviewCount={reviewPagination.total}
        onOpenNewModal={() => setIsModalOpen(true)}
      />

      {error && (
        <div className="alert alert-error">
          <span>⚠️ {error}</span> 
          <button onClick={() => setError(null)}>✕</button>
        </div>
      )}
      {successMessage && (
        <div className="alert alert-success">
          <span>✨ {successMessage}</span>
        </div>
      )}

      <Navbar
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        reviewCount={reviewPagination.total}
        setOnlyFavorites={setOnlyFavorites}
        setSelectedRecipe={setSelectedRecipe}
      />

      <main className="app-main">
        {(activeTab === 'recipes' || activeTab === 'favorites') && (
          selectedRecipe ? (
            <RecipeDetail
              recipe={selectedRecipe}
              categories={categories}
              onBack={() => setSelectedRecipe(null)}
              onToggleFavorite={handleToggleFavorite}
              onUpdate={async (id, data) => {
                await updateRecipe(id, data);
                handleSelectRecipe(id);
              }}
            />
          ) : (
            <div className="recipes-view">
              <div className="hero-section">
                <div className="breadcrumb">
                  <a href="#">🏠</a> <span>/</span> <a href="#">Recipes</a>
                </div>
                <h1 className="hero-title">Recipes and Dinner Ideas for Every Opportunity</h1>
                <p className="hero-subtitle">
                  In this collection of tried and tested HelloFresh recipes, you'll find a mix of old classics, exciting fusion recipes and dishes from around the globe. There's no shortage of delicious recipes everyone will love, all made in just six easy steps.
                </p>
              </div>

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
                pagination={pagination}
                page={page}
                onPageChange={setPage}
                onSelectRecipe={handleSelectRecipe}
                onToggleFavorite={handleToggleFavorite}
                onDeleteRecipe={handleDeleteRecipe}
              />
            </div>
          )
        )}

        {activeTab === 'review' && (
          <ReviewQueue
            queue={reviewQueue}
            categories={categories}
            loading={loading}
            pagination={reviewPagination}
            page={reviewPage}
            onPageChange={setReviewPage}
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
