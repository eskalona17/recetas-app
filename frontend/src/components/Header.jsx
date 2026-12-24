import React from 'react';
import { BookOpen, Star, ClipboardList, Download, Plus } from 'lucide-react';
import { motion } from 'framer-motion';

export function Header({ activeTab, setActiveTab, reviewCount, onOpenNewModal }) {
  return (
    <header className="app-header">
      <div className="logo-area">
        <h1>🍳 Recetas de Telegram</h1>
        <p>Biblioteca Inteligente de Recetas Caseras</p>
      </div>
      <div className="header-actions">
        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="btn-primary" 
          onClick={onOpenNewModal}
        >
          <Plus size={18} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Nueva Receta
        </motion.button>
      </div>
    </header>
  );
}

export function Navbar({ activeTab, setActiveTab, reviewCount, setOnlyFavorites, setSelectedRecipe }) {
  const tabs = [
    { id: 'recipes', label: 'Biblioteca', icon: BookOpen },
    { id: 'favorites', label: 'Favoritos', icon: Star },
    { id: 'review', label: `Cola de Revisión (${reviewCount})`, icon: ClipboardList },
    { id: 'import', label: 'Importar Telegram', icon: Download },
  ];

  return (
    <nav className="app-tabs">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <motion.button
            key={tab.id}
            whileHover={{ y: -2 }}
            whileTap={{ y: 0 }}
            className={`tab ${isActive ? 'active' : ''}`}
            onClick={() => {
              setActiveTab(tab.id);
              if (tab.id === 'recipes') setOnlyFavorites(false);
              else if (tab.id === 'favorites') setOnlyFavorites(true);
              setSelectedRecipe(null);
            }}
          >
            <Icon size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
            {tab.label}
          </motion.button>
        );
      })}
    </nav>
  );
}
