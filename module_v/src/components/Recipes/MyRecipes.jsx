import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyRecipes, deleteRecipe } from '../../services/api';
import toast from 'react-hot-toast';
import Modal from '../Common/Modal';
import './Recipes.css';

const MyRecipes = () => {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => {
    loadRecipes();
  }, []);

  const loadRecipes = async () => {
    try {
      const data = await getMyRecipes();
      setRecipes(data);
    } catch (error) {
      toast.error('Ошибка загрузки рецептов');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteRecipe(deleteId);
      setRecipes(recipes.filter(r => r.id !== deleteId));
      toast.success('Рецепт удален');
      setDeleteId(null);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Ошибка удаления');
    }
  };

  if (loading) {
    return <div className="loading">Загрузка...</div>;
  }

  return (
    <div className="my-recipes-container">
      <div className="page-header">
        <h1>Мои рецепты</h1>
        <Link to="/create-recipe" className="create-button">
          + Создать рецепт
        </Link>
      </div>
      
      {recipes.length === 0 ? (
        <div className="no-recipes">
          <p>У вас пока нет рецептов</p>
          <Link to="/create-recipe" className="create-button">
            Создать первый рецепт
          </Link>
        </div>
      ) : (
        <div className="recipes-grid">
          {recipes.map(recipe => (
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
                </div>
              </Link>
              <div className="recipe-actions">
                <Link to={`/edit-recipe/${recipe.id}`} className="edit-btn">
                  ✏️ Редактировать
                </Link>
                <button onClick={() => setDeleteId(recipe.id)} className="delete-btn">
                  🗑️ Удалить
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      
      {deleteId && (
        <Modal
          title="Удаление рецепта"
          message="Вы уверены, что хотите удалить этот рецепт? Это действие нельзя отменить."
          onConfirm={handleDelete}
          onCancel={() => setDeleteId(null)}
        />
      )}
    </div>
  );
};

export default MyRecipes;