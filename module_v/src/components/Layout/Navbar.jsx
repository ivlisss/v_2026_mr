import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Layout.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <Link to="/">🍳 Recipe Platform</Link>
      </div>
      
      <div className="nav-links">
        <Link to="/">Все рецепты</Link>
        <Link to="/constructor">Конструктор</Link>
        
        {user ? (
          <>
            <Link to="/my-recipes">Мои рецепты</Link>
            <Link to="/create-recipe">Создать рецепт</Link>
            <span className="user-name">👤 {user.name}</span>
            <button onClick={handleLogout} className="logout-btn">Выйти</button>
          </>
        ) : (
          <>
            <Link to="/login">Вход</Link>
            <Link to="/register">Регистрация</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;