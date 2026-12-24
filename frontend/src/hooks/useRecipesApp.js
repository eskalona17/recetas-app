import { useState, useEffect, useCallback } from 'react';
import {
  fetchRecipes,
  fetchRecipe,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  fetchCategories,
  fetchReviewQueue,
  approveRecipe,
  rejectRecipe,
  executeTelegramImport,
} from '../api';

export function useRecipesApp() {
  const [recipes, setRecipes] = useState([]);
  const [activeTab, setActiveTab] = useState('recipes');
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 9, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [categories, setCategories] = useState([]);
  const [reviewQueue, setReviewQueue] = useState([]);
  const [reviewPagination, setReviewPagination] = useState({ total: 0, page: 1, limit: 9, totalPages: 1 });
  const [reviewPage, setReviewPage] = useState(1);
  const [selectedRecipe, setSelectedRecipe] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('todas');
  const [reviewSearchQuery, setReviewSearchQuery] = useState('');
  const [debouncedReviewSearch, setDebouncedReviewSearch] = useState('');

  // Debounce para la cola de revisión
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedReviewSearch(reviewSearchQuery);
      setReviewPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [reviewSearchQuery]);


  // Debounce de 300ms para no saturar el backend al escribir
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Resetear a página 1 al cambiar de categoría o pestaña
  useEffect(() => {
    setPage(1);
    setReviewPage(1);
  }, [selectedCategory, activeTab]);

  // Autocierre limpio del mensaje de éxito
  useEffect(() => {
    if (!successMessage) return;
    const timer = setTimeout(() => setSuccessMessage(null), 4000);
    return () => clearTimeout(timer);
  }, [successMessage]);

  const loadCategories = useCallback(async () => {
    try {
      const data = await fetchCategories();
      setCategories(data);
    } catch (err) {
      console.error(err);
      setError('Error al cargar categorías');
    }
  }, []);

  const loadReviewQueue = useCallback(async (showLoader = true) => {
    if (showLoader) setLoading(true);
    try {
      const params = { page: reviewPage, limit: 9 };
      if (debouncedReviewSearch) params.search = debouncedReviewSearch;
      const res = await fetchReviewQueue(params);
      setReviewQueue(res.data || []);
      setReviewPagination(res.pagination || { total: 0, page: 1, limit: 9, totalPages: 1 });
    } catch (err) {
      console.error(err);
      setError('Error al cargar la cola de revisión');
    } finally {
      if (showLoader) setLoading(false);
    }
  }, [reviewPage, debouncedReviewSearch]);

  const loadRecipes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { status: 'approved', page, limit: 9 };
      if (debouncedSearch) params.search = debouncedSearch;
      if (selectedCategory && selectedCategory !== 'todas') {
        params.categoria = selectedCategory;
      }
      if (activeTab === 'favorites') {
        params.favorite = 'true';
      }

      const res = await fetchRecipes(params);
      setRecipes(res.data || []);
      setPagination(res.pagination || { total: 0, page: 1, limit: 9, totalPages: 1 });
    } catch (err) {
      console.error(err);
      setError('Error al conectar con la API del backend');
    } finally {
      setLoading(false);
    }
  }, [activeTab, debouncedSearch, selectedCategory, page]);

  // Carga inicial de categorías y contador de cola de revisión
  useEffect(() => {
    loadCategories();
    loadReviewQueue(false);
  }, [loadCategories, loadReviewQueue]);

  // Recarga según pestaña, filtros activos y paginación
  useEffect(() => {
    if (activeTab === 'recipes' || activeTab === 'favorites') {
      loadRecipes();
    } else if (activeTab === 'review') {
      loadReviewQueue(true);
    }
  }, [activeTab, loadRecipes, loadReviewQueue]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSelectedRecipe(null);
    setError(null);
  };

  const handleSelectRecipe = async (id) => {
    setLoading(true);
    try {
      const recipe = await fetchRecipe(id);
      setSelectedRecipe(recipe);
    } catch (err) {
      console.error(err);
      setError('Error al cargar detalle de receta');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleFavorite = async (recipe, e) => {
    if (e) e.stopPropagation();
    const newFavStatus = !recipe.is_favorite;

    try {
      await updateRecipe(recipe.id, { is_favorite: newFavStatus });

      if (activeTab === 'favorites' && !newFavStatus) {
        setRecipes((prev) => prev.filter((r) => r.id !== recipe.id));
        setPagination((prev) => ({ ...prev, total: Math.max(0, prev.total - 1) }));
      } else {
        setRecipes((prev) =>
          prev.map((r) => (r.id === recipe.id ? { ...r, is_favorite: newFavStatus } : r))
        );
      }

      setSelectedRecipe((prev) =>
        prev && prev.id === recipe.id ? { ...prev, is_favorite: newFavStatus } : prev
      );
    } catch (err) {
      console.error(err);
      setError('Error al actualizar favorito');
    }
  };

  const handleDeleteRecipe = async (id, e) => {
    if (e) e.stopPropagation();
    if (!window.confirm('¿Estás seguro de eliminar esta receta?')) return;

    try {
      await deleteRecipe(id);
      setRecipes((prev) => prev.filter((r) => r.id !== id));
      setSelectedRecipe((prev) => (prev && prev.id === id ? null : prev));
      setSuccessMessage('Receta eliminada correctamente');
      loadCategories();
      loadRecipes();
    } catch (err) {
      console.error(err);
      setError('Error al eliminar receta');
    }
  };

  const handleApprove = async (id, categoryId) => {
    try {
      await approveRecipe(id, categoryId ? Number(categoryId) : null);
      setReviewQueue((prev) => prev.filter((r) => r.id !== id));
      setReviewPagination((prev) => ({ ...prev, total: Math.max(0, prev.total - 1) }));
      setSuccessMessage('Receta aprobada y añadida a la biblioteca');
      loadCategories();
    } catch (err) {
      console.error(err);
      setError('Error al aprobar receta');
    }
  };

  const handleReject = async (id) => {
    try {
      await rejectRecipe(id);
      setReviewQueue((prev) => prev.filter((r) => r.id !== id));
      setReviewPagination((prev) => ({ ...prev, total: Math.max(0, prev.total - 1) }));
      setSuccessMessage('Receta descartada');
    } catch (err) {
      console.error(err);
      setError('Error al rechazar receta');
    }
  };

  const handleRunImport = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await executeTelegramImport();
      setSuccessMessage(
        `¡Importación completada! Nuevas: ${res.stats?.imported || 0}, Duplicadas: ${res.stats?.skipped || 0}`
      );
      await loadReviewQueue(false);
    } catch (err) {
      console.error(err);
      setError('Error al ejecutar la importación desde Telegram');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRecipe = async (formData) => {
    try {
      const payload = {
        ...formData,
        ingredients: formData.ingredients.split('\n').map((s) => s.trim()).filter(Boolean),
        steps: formData.steps.split('\n').map((s) => s.trim()).filter(Boolean),
        category_id: formData.category_id ? Number(formData.category_id) : null,
      };
      await createRecipe(payload);
      setSuccessMessage('Receta creada con éxito');
      if (activeTab === 'recipes') loadRecipes();
      loadCategories();
      return true;
    } catch (err) {
      console.error(err);
      setError('Error al crear la receta');
      return false;
    }
  };

  return {
    activeTab,
    recipes,
    pagination,
    reviewSearchQuery,
    setReviewSearchQuery,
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
  };
}