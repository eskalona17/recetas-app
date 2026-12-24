export function classifyMessage(text, url) {
  if (!text && !url) return { classification: 'not_recipe', confidence: 0 };
  
  const textLower = (text || '').toLowerCase();
  
  // Palabras clave culinarias en español
  const culinaryKeywords = [
    'receta', 'ingredientes', 'preparar', 'cocinar', 'hornear', 'grados',
    'minutos', 'pasos', 'taza', 'cucharada', 'harina', 'azúcar', 'chocolate',
    'recetas', 'postre', 'tarta', 'bizcocho', 'galletas', 'pollo', 'salsa',
    'aceite', 'sal', 'pimienta', 'comida', 'cenas', 'almuerzo', 'desayuno'
  ];

  // Palabras clave de programación/tutoriales (para descartar falsos positivos de YouTube/Facebook)
  const techKeywords = [
    'curso', 'tutorial', 'programación', 'javascript', 'python', 'laravel',
    'react', 'node', 'php', 'java', 'html', 'css', 'sql', 'mongodb', 'git',
    'docker', 'api', 'framework', 'desarrollo', 'app', 'web', 'clase'
  ];

  let culinaryMatches = 0;
  let techMatches = 0;

  for (const kw of culinaryKeywords) {
    if (textLower.includes(kw)) culinaryMatches++;
  }

  for (const kw of techKeywords) {
    if (textLower.includes(kw)) techMatches++;
  }

  if (techMatches > culinaryMatches && techMatches >= 2) {
    return { classification: 'not_recipe', confidence: 0.9 };
  }

  if (culinaryMatches >= 2) {
    return { classification: 'recipe', confidence: 0.8 };
  } else if (culinaryMatches === 1) {
    return { classification: 'needs_review', confidence: 0.5 };
  }

  // Si hay URL de video pero sin texto culinario claro
  if (url && (url.includes('youtube') || url.includes('youtu.be') || url.includes('facebook'))) {
    return { classification: 'needs_review', confidence: 0.3 };
  }

  return { classification: 'not_recipe', confidence: 0.7 };
}
