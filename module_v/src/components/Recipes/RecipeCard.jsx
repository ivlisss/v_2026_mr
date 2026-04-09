import React from 'react';
import { Link } from 'react-router-dom';

const RecipeCard = ({ recipe }) => {
  return (
    <div className="recipe-card">
      <Link to={`/recipes/${recipe.id}`}>
        <img src={recipe.image} alt={recipe.title} className="recipe-image" />
        <div className="recipe-info">
          <h3>{recipe.title}</h3>
          <p className="recipe-description">{recipe.description.substring(0, 100)}...</p>
          <div className="recipe-meta">
            <span>🔥 {recipe.calories} ккал</span>
            <span>⏱ {recipe.cookingTime} мин</span>
          </div>
        </div>
      </Link>
    </div>
  );
};

export default RecipeCard;