import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { createRecipe, updateRecipe, getRecipe } from '../../services/api';

const RecipeForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = !!id;
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    calories: '',
    cookingTime: '',
    ingredients: [],
    isPublic: true
  });
  
  const [ingredientInput, setIngredientInput] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isEditing) {
      loadRecipe();
    }
  }, [id]);

  const loadRecipe = async () => {
    try {
      const recipe = await getRecipe(id);
      setFormData({
        title: recipe.title,
        description: recipe.description,
        calories: recipe.calories,
        cookingTime: recipe.cookingTime,
        ingredients: recipe.ingredients,
        isPublic: recipe.isPublic
      });
    } catch (error) {
      toast.error('Ошибка загрузки рецепта');
      navigate('/my-recipes');
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const addIngredient = () => {
    if (ingredientInput.trim()) {
      setFormData(prev => ({
        ...prev,
        ingredients: [...prev.ingredients, ingredientInput.trim()]
      }));
      setIngredientInput('');
    }
  };

  const removeIngredient = (index) => {
    setFormData(prev => ({
      ...prev,
      ingredients: prev.ingredients.filter((_, i) => i !== index)
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = 'Название обязательно';
    if (!formData.description.trim()) newErrors.description = 'Описание обязательно';
    if (!formData.calories || formData.calories <= 0) newErrors.calories = 'Калорийность должна быть положительной';
    if (!formData.cookingTime || formData.cookingTime <= 0) newErrors.cookingTime = 'Время приготовления должно быть положительным';
    if (formData.ingredients.length === 0) newErrors.ingredients = 'Добавьте хотя бы один ингредиент';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setLoading(true);
    
    const submitData = new FormData();
    submitData.append('title', formData.title);
    submitData.append('description', formData.description);
    submitData.append('calories', formData.calories);
    submitData.append('cookingTime', formData.cookingTime);
    submitData.append('ingredients', JSON.stringify(formData.ingredients));
    submitData.append('isPublic', formData.isPublic);
    
    if (imageFile) {
      submitData.append('image', imageFile);
    }
    
    try {
      if (isEditing) {
        await updateRecipe(id, submitData);
        toast.success('Рецепт обновлен');
      } else {
        await createRecipe(submitData);
        toast.success('Рецепт создан');
      }
      navigate('/my-recipes');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Ошибка сохранения рецепта');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="recipe-form-container">
      <h1>{isEditing ? 'Редактировать рецепт' : 'Создать рецепт'}</h1>
      
      <form onSubmit={handleSubmit} className="recipe-form">
        <div className="form-group">
          <label>Название *</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            className={errors.title ? 'error' : ''}
          />
          {errors.title && <span className="error-message">{errors.title}</span>}
        </div>
        
        <div className="form-group">
          <label>Описание *</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="4"
            className={errors.description ? 'error' : ''}
          />
          {errors.description && <span className="error-message">{errors.description}</span>}
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label>Калорийность (ккал) *</label>
            <input
              type="number"
              name="calories"
              value={formData.calories}
              onChange={handleChange}
              className={errors.calories ? 'error' : ''}
            />
            {errors.calories && <span className="error-message">{errors.calories}</span>}
          </div>
          
          <div className="form-group">
            <label>Время приготовления (мин) *</label>
            <input
              type="number"
              name="cookingTime"
              value={formData.cookingTime}
              onChange={handleChange}
              className={errors.cookingTime ? 'error' : ''}
            />
            {errors.cookingTime && <span className="error-message">{errors.cookingTime}</span>}
          </div>
        </div>
        
        <div className="form-group">
          <label>Изображение</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImageFile(e.target.files[0])}
          />
        </div>
        
        <div className="form-group">
          <label>Ингредиенты *</label>
          <div className="ingredients-input">
            <input
              type="text"
              value={ingredientInput}
              onChange={(e) => setIngredientInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addIngredient())}
              placeholder="Введите ингредиент"
            />
            <button type="button" onClick={addIngredient}>Добавить</button>
          </div>
          <div className="ingredients-list">
            {formData.ingredients.map((ing, idx) => (
              <span key={idx} className="ingredient-tag">
                {ing}
                <button type="button" onClick={() => removeIngredient(idx)}>×</button>
              </span>
            ))}
          </div>
          {errors.ingredients && <span className="error-message">{errors.ingredients}</span>}
        </div>
        
        <div className="form-group checkbox">
          <label>
            <input
              type="checkbox"
              name="isPublic"
              checked={formData.isPublic}
              onChange={handleChange}
            />
            Опубликовать рецепт (будет виден всем)
          </label>
        </div>
        
        <button type="submit" disabled={loading}>
          {loading ? 'Сохранение...' : (isEditing ? 'Обновить' : 'Создать')}
        </button>
      </form>
    </div>
  );
};

export default RecipeForm;