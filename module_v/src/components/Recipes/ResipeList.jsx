import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getRecipes } from '../../services/api';
import webSocketService from '../../services/websocket';
import RecipeCard from './RecipeCard';
import './Recipes.css';

const RecipeList = () => {
  const [recipes, setRecipes] = useState([]);
  const [filteredRecipes, setFilteredRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [sortOrder, setSortOrder] = useState('desc');

  useEffect(() => {
    loadRecipes();
    
    webSocketService.addListener(handleWebSocketMessage);
    
    return () => {
      webSocketService.removeListener(handleWebSocketMessage);
    };
  }, []);

  useEffect(() => {
    filterAndSortRecipes();
  }, [recipes, searchTerm, sortBy, sortOrder]);

  const loadRecipes = async () => {
    try {
      const data = await getRecipes();
      setRecipes(data);
      setFilteredRecipes(data);
    } catch (error) {
      toast.error('Ошибка загрузки рецептов');
    } finally {
      setLoading(false);
    }
  };

  const handleWebSocketMessage = (data) => {
    if (data.type === 'NEW_RECIPE') {
      setRecipes(prev => [data.recipe, ...prev]);
      toast.success(`Новый рецепт: ${data.recipe.title}`);
    }
  };

  const filterAndSortRecipes = () => {
    let filtered = [...recipes];
    
    if (searchTerm) {
      filtered = filtered.filter(recipe =>
        recipe.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        recipe.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        recipe.ingredients.some(i => i.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }
    
    switch (sortBy) {
      case 'newest':
        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case 'oldest':
        filtered.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        break;
      case 'cookingTime':
        filtered.sort((a, b) => sortOrder === 'asc' ? a.cookingTime - b.cookingTime : b.cookingTime - a.cookingTime);
        break;
      case 'calories':
        filtered.sort((a, b) => sortOrder === 'asc' ? a.calories - b.calories : b.calories - a.calories);
        break;
      default:
        break;
    }
    
    setFilteredRecipes(filtered);
  };

  if (loading) {
    return <div className="loading">Загрузка...</div>;
  }

  return (
    <div className="recipes-container">
      <div className="filters-section">
        <div className="search-box">
          <input
            type="text"
            placeholder="Поиск рецептов..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="sort-controls">
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="newest">Сначала новые</option>
            <option value="oldest">Сначала старые</option>
            <option value="cookingTime">Время приготовления</option>
            <option value="calories">Калорийность</option>
          </select>
          
          {(sortBy === 'cookingTime' || sortBy === 'calories') && (
            <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
              <option value="asc">По возрастанию</option>
              <option value="desc">По убыванию</option>
            </select>
          )}
        </div>
      </div>
      
      {filteredRecipes.length === 0 ? (
        <div className="no-recipes">Рецепты не найдены</div>
      ) : (
        <div className="recipes-grid">
          {filteredRecipes.map(recipe => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      )}
    </div>
  );
};

export default RecipeList;