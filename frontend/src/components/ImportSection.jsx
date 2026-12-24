import React from 'react';
import { Download, RefreshCw } from 'lucide-react';

export function ImportSection({ onRunImport, loading }) {
  return (
    <div className="import-container">
      <div className="import-card">
        <Download size={48} color="#3b82f6" style={{ marginBottom: '16px' }} />
        <h2>Sincronización con Telegram</h2>
        <p>Importa automáticamente nuevas recetas desde los canales y chats de Telegram configurados.</p>
        <button className="btn-primary btn-large" onClick={onRunImport} disabled={loading}>
          {loading ? (
            <>
              <RefreshCw size={18} className="spin" style={{ marginRight: '8px' }} /> Importando recetas...
            </>
          ) : (
            <>
              <Download size={18} style={{ marginRight: '8px' }} /> Ejecutar Importación Ahora
            </>
          )}
        </button>
      </div>
    </div>
  );
}
