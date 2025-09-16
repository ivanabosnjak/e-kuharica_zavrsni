import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import NavBar from './components/NavBar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import { ToastContainer } from 'react-toastify';
import './App.css';

// Lazy load stranica
const Home = React.lazy(() => import('./pages/Home'));
const RecipesSearch = React.lazy(() => import('./pages/RecipesSearch'));
const AboutUs = React.lazy(() => import('./pages/AboutUs'));
const Recipe = React.lazy(() => import('./pages/Recipe'));
const Articles = React.lazy(() => import('./pages/Articles'));
const SingleArticle = React.lazy(() => import('./pages/SingleArticle'));
const AdminLogin = React.lazy(() => import('./pages/AdminLogin'));
const AddRecipe = React.lazy(() => import('./pages/AddRecipe'));
const AddArticle = React.lazy(() => import('./pages/AddArticle'));
const Newsletter = React.lazy(() => import('./pages/Newsletter'));
const EditRecipe = React.lazy(() => import('./pages/EditRecipe'));
const EditArticle = React.lazy(() => import('./pages/EditArticle'));
const Unsubscribe = React.lazy(() => import('./pages/Unsubscribe'));


function AppLayout() {
  const location = useLocation();

  return (
    <>
      <div className="page-container">
        <NavBar />
        <div className="content">
          <Suspense fallback={<div>Učitavanje...</div>}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/recepti" element={<RecipesSearch />} />
              <Route path="/recepti/:category" element={<RecipesSearch />} />
              <Route path="/o-nama" element={<AboutUs />} />
              <Route path="/recept/:recipeId" element={<Recipe />} />
              <Route path="/clanci" element={<Articles />} />
              <Route path="/clanak/:articleId" element={<SingleArticle />} />
              <Route path="/admin-login" element={<AdminLogin />} />
              <Route path="/otkazi-pretplatu" element={<Unsubscribe />} />
              <Route path="/admin/dodaj-recept" element={<ProtectedRoute> <AddRecipe /> </ProtectedRoute>} />
              <Route path="/admin/dodaj-clanak" element={<ProtectedRoute> <AddArticle /> </ProtectedRoute>} />
              <Route path="/admin/pretplata" element={<ProtectedRoute> <Newsletter /> </ProtectedRoute>} />
              <Route path="/uredi-recept/:id" element={<ProtectedRoute> <EditRecipe /> </ProtectedRoute>} />
              <Route path="/uredi-clanak/:id" element={<ProtectedRoute> <EditArticle /> </ProtectedRoute>} />
            </Routes>
          </Suspense>
        </div>
        {!location.pathname.startsWith('/admin') && <Footer />}
      </div>
      <ToastContainer position="top-right" autoClose={3000} />
    </>
  );
}

export default function App() {
  return (
    <Router>
      <AppLayout />
    </Router>
  );
}
