import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Layout/Navbar';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import Constructor from './components/recipes/Constuctor';
import RecipeForm from './components/recipes/RecipeForm';
import RecipeList from './components/recipes/ResipeList';
import MyRecipes from './components/recipes/MyRecipes';
import RecipeDetail from './components/Recipes/RecipeDetail';

const PrivateRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" />;
};

function AppContent() {
  return (
    <>
      <Toaster position="top-right" />
      <Navbar />
      <div className="container">
        <Routes>
          <Route path="/" element={<RecipeList />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/constructor" element={<Constructor />} />
          <Route path="/recipes/:id" element={<RecipeDetail />} />
          <Route path="/my-recipes" element={
            <PrivateRoute>
              <MyRecipes />
            </PrivateRoute>
          } />
          <Route path="/create-recipe" element={
            <PrivateRoute>
              <RecipeForm />
            </PrivateRoute>
          } />
          <Route path="/edit-recipe/:id" element={
            <PrivateRoute>
              <RecipeForm />
            </PrivateRoute>
          } />
        </Routes>
      </div>
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;