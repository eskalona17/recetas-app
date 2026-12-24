const API_BASE = 'http://localhost:3001/api';

async function handleResponse(res, defaultError) {
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || defaultError);
  }
  return res.json();
}

export async function fetchRecipes(params = {}) {
  const query = new URLSearchParams(params).toString();
  const res = await fetch(`${API_BASE}/recipes${query ? `?${query}` : ''}`);
  return handleResponse(res, 'Error al cargar recetas');
}

export async function fetchRecipe(id) {
  const res = await fetch(`${API_BASE}/recipes/${id}`);
  return handleResponse(res, 'Error al cargar la receta');
}

export async function createRecipe(data) {
  const res = await fetch(`${API_BASE}/recipes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return handleResponse(res, 'Error al crear receta');
}

export async function updateRecipe(id, data) {
  const res = await fetch(`${API_BASE}/recipes/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return handleResponse(res, 'Error al actualizar receta');
}

export async function deleteRecipe(id) {
  const res = await fetch(`${API_BASE}/recipes/${id}`, {
    method: 'DELETE'
  });
  return handleResponse(res, 'Error al eliminar receta');
}

export async function fetchCategories() {
  const res = await fetch(`${API_BASE}/categories`);
  return handleResponse(res, 'Error al cargar categorías');
}

export async function createCategory(name) {
  const res = await fetch(`${API_BASE}/categories`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name })
  });
  return handleResponse(res, 'Error al crear categoría');
}

export async function fetchReviewQueue(params = {}) {
  const query = new URLSearchParams(params).toString();
  const res = await fetch(`${API_BASE}/review${query ? `?${query}` : ''}`);
  return handleResponse(res, 'Error al cargar la cola de revisión');
}

export async function approveRecipe(id, category_id) {
  const res = await fetch(`${API_BASE}/review/${id}/approve`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ category_id })
  });
  return handleResponse(res, 'Error al aprobar receta');
}

export async function rejectRecipe(id) {
  const res = await fetch(`${API_BASE}/review/${id}/reject`, {
    method: 'PUT'
  });
  return handleResponse(res, 'Error al rechazar receta');
}

export async function executeTelegramImport() {
  const res = await fetch(`${API_BASE}/import/telegram/execute`, {
    method: 'POST'
  });
  return handleResponse(res, 'Error al ejecutar importación');
}
