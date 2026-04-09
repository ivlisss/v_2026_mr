import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getRecipes } from '../../services/api';
import './Recipes.css';

const DraggableIngredient = ({ ingredient, onDragStart }) => {
  const handleDragStart = (e) => {
    e.dataTransfer.setData('text/plain', ingredient);
    e.dataTransfer.effectAllowed = 'copy';
    if (onDragStart) onDragStart(ingredient);
  };

  return (
    <div
      className="ingredient-item"
      draggable="true"
      onDragStart={handleDragStart}
    >
      🥘 {ingredient}
    </div>
  );
};

const DroppableArea = ({ onDrop, ingredients, onRemove }) => {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const ingredient = e.dataTransfer.getData('text/plain');
    if (ingredient && onDrop) {
      onDrop(ingredient);
    }
  };

  return (
    <div
      className={`drop-zone ${isDragOver ? 'drag-over' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <h3>📦 Перетащите ингредиенты сюда</h3>
      <div className="selected-ingredients">
        {ingredients.length === 0 ? (
          <p className="placeholder">Перетащите ингредиенты для поиска рецептов</p>
        ) : (
          ingredients.map((ing, idx) => (
            <span key={idx} className="ingredient-tag">
              {ing}
              <button onClick={() => onRemove(ing)}>×</button>
            </span>
          ))
        )}
      </div>
    </div>
  );
};

const Constructor = () => {
  const [allIngredients, setAllIngredients] = useState([]);
  const [selectedIngredients, setSelectedIngredients] = useState([]);
  const [matchingRecipes, setMatchingRecipes] = useState([]);
  const [allRecipes, setAllRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    findMatchingRecipes();
  }, [selectedIngredients, allRecipes]);

  const loadData = async () => {
    try {
      setLoading(true);
      const recipes = await getRecipes();
      setAllRecipes(recipes);
      
      // Собираем уникальные ингредиенты
      const ingredientsSet = new Set();
      recipes.forEach(recipe => {
        recipe.ingredients.forEach(ing => {
          ingredientsSet.add(ing.toLowerCase());
        });
      });
      setAllIngredients(Array.from(ingredientsSet).sort());
    } catch (error) {
      console.error('Error loading recipes:', error);
    } finally {
      setLoading(false);
    }
  };

  const findMatchingRecipes = () => {
    if (selectedIngredients.length === 0) {
      setMatchingRecipes([]);
      return;
    }

    const matches = allRecipes.filter(recipe =>
      selectedIngredients.every(selectedIng =>
        recipe.ingredients.some(recipeIng =>
          recipeIng.toLowerCase().includes(selectedIng.toLowerCase())
        )
      )
    );
    setMatchingRecipes(matches);
  };

  const handleDrop = (ingredient) => {
    if (!selectedIngredients.includes(ingredient)) {
      setSelectedIngredients(prev => [...prev, ingredient]);
    }
  };

  const handleRemove = (ingredient) => {
    setSelectedIngredients(prev => prev.filter(i => i !== ingredient));
  };

  const handleClearAll = () => {
    setSelectedIngredients([]);
  };

  if (loading) {
    return <div className="loading">Загрузка ингредиентов...</div>;
  }

  return (
    <div className="constructor-container">
      <div className="constructor-header">
        <h1>🔍 Конструктор рецептов</h1>
        <p>Перетащите ингредиенты в область поиска, чтобы найти подходящие рецепты</p>
      </div>
      
      <div className="constructor-layout">
        <div className="ingredients-panel">
          <h3>📋 Доступные ингредиенты</h3>
          <div className="ingredients-grid">
            {allIngredients.map((ing, idx) => (
              <DraggableIngredient
                key={idx}
                ingredient={ing}
              />
            ))}
          </div>
        </div>
        
        <div className="search-panel">
          <DroppableArea
            onDrop={handleDrop}
            ingredients={selectedIngredients}
            onRemove={handleRemove}
          />
          {selectedIngredients.length > 0 && (
            <button onClick={handleClearAll} className="clear-button">
              🗑️ Очистить все
            </button>
          )}
        </div>
      </div>
      
      {selectedIngredients.length > 0 && (
        <div className="results-section">
          <div className="results-header">
            <h2>🍽️ Найденные рецепты ({matchingRecipes.length})</h2>
            <p>По ингредиентам: {selectedIngredients.join(', ')}</p>
          </div>
          
          {matchingRecipes.length === 0 ? (
            <div className="no-results">
              <p>😕 Рецепты не найдены</p>
              <p>Попробуйте выбрать другие ингредиенты или добавьте больше</p>
            </div>
          ) : (
            <div className="recipes-grid">
              {matchingRecipes.map(recipe => (
                <div key={recipe.id} className="recipe-card">
                  <Link to={`/recipes/${recipe.id}`}>
                    <img src={recipe.image} alt={recipe.title} className="recipe-image" />
                    <div className="recipe-info">
                      <h3>{recipe.title}</h3>
                      <p className="recipe-description">{recipe.description.substring(0, 80)}...</p>
                      <div className="recipe-meta">
                        <span>🔥 {recipe.calories} ккал</span>
                        <span>⏱ {recipe.cookingTime} мин</span>
                      </div>
                      <div className="recipe-ingredients">
                        {recipe.ingredients.slice(0, 3).map((ing, i) => (
                          <span key={i} className="mini-tag">{ing}</span>
                        ))}
                        {recipe.ingredients.length > 3 && <span>+{recipe.ingredients.length - 3}</span>}
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Constructor;