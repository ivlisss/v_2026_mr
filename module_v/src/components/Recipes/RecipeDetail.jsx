import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getRecipe } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import './Recipes.css';

const RecipeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRecipe();
  }, [id]);

  const loadRecipe = async () => {
    try {
      const data = await getRecipe(id);
      setRecipe(data);
    } catch (error) {
      toast.error('Рецепт не найден');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Загрузка...</div>;
  }

  if (!recipe) {
    return null;
  }

  return (
    <div className="recipe-detail">
      <img src={recipe.image} alt={recipe.title} className="recipe-detail-image" />
      
      <div className="recipe-detail-content">
        <h1>{recipe.title}</h1>
        
        <div className="recipe-detail-meta">
          <div className="meta-item">
            <span className="meta-label">Калорийность:</span>
            <span className="meta-value">{recipe.calories} ккал</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Время приготовления:</span>
            <span className="meta-value">{recipe.cookingTime} минут</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Дата создания:</span>
            <span className="meta-value">{new Date(recipe.createdAt).toLocaleDateString('ru-RU')}</span>
          </div>
        </div>
        
        <div className="recipe-detail-description">
          <h2>Описание</h2>
          <p>{recipe.description}</p>
        </div>
        
        <div className="recipe-detail-ingredients">
          <h2>Ингредиенты</h2>
          <ul>
            {recipe.ingredients.map((ingredient, index) => (
              <li key={index}>{ingredient}</li>
            ))}
          </ul>
        </div>
        
        {user && user.id === recipe.authorId && (
          <div className="recipe-detail-actions">
            <button onClick={() => navigate(`/edit-recipe/${recipe.id}`)} className="edit-button">
              Редактировать рецепт
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default RecipeDetail;