import React from 'react';
import { BookOpen, Star, ClipboardList, Download, Plus } from 'lucide-react';

export function Header({ activeTab, setActiveTab, reviewCount, onOpenNewModal }) {
  return (
    <header className="app-header">
      <div className="logo-area">
        <h1>🍳 Recetas de Telegram</h1>
        <p>Biblioteca Inteligente de Recetas Caseras</p>
      </div>
      <div className="header-actions">
        <button className="btn-primary" onClick={onOpenNewModal}>
          <Plus size={18} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Nueva Receta
        </button>
      </div>
    </header>
  );
}

export function Navbar({ activeTab, setActiveTab, reviewCount, setOnlyFavorites, setSelectedRecipe }) {
  return (
    <nav className="app-tabs">
      <button 
        className={activeTab === 'recipes' ? 'tab active' : 'tab'} 
        onClick={() => { setActiveTab('recipes'); setOnlyFavorites(false); setSelectedRecipe(null); }}
      >
        <BookOpen size={18} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Biblioteca
      </button>
      <button 
        className={activeTab === 'favorites' ? 'tab active' : 'tab'} 
        onClick={() => { setActiveTab('favorites'); setOnlyFavorites(true); setSelectedRecipe(null); }}
      >
        <Star size={18} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Favoritos
      </button>
      <button 
        className={activeTab === 'review' ? 'tab active' : 'tab'} 
        onClick={() => { setActiveTab('review'); setSelectedRecipe(null); }}
      >
        <ClipboardList size={18} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Cola de Revisión ({reviewCount})
      </button>
      <button 
        className={activeTab === 'import' ? 'tab active' : 'tab'} 
        onClick={() => { setActiveTab('import'); setSelectedRecipe(null); }}
      >
        <Download size={18} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Importar Telegram
      </button>
    </nav>
  );
}
