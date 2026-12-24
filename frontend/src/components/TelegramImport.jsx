import React from 'react';

export function TelegramImport({ loading, onRunImport }) {
  return (
    <section className="import-panel">
      <h2>📥 Importar recetas desde Telegram</h2>
      <p>
        Sincroniza los mensajes recientes del canal o chat configurado. Las recetas
        detectadas pasarán a la <strong>Cola de Revisión</strong> para que puedas
        validarlas antes de añadirlas a tu biblioteca.
      </p>

      <button
        type="button"
        className="btn-primary"
        onClick={onRunImport}
        disabled={loading}
      >
        {loading ? 'Importando mensajes...' : '🚀 Ejecutar Importación ahora'}
      </button>
    </section>
  );
}