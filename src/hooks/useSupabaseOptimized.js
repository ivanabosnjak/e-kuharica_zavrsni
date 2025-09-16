import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabaseClient';

// Jednostavan cache objekat
const cache = new Map();
const CACHE_TIME = 5 * 60 * 1000; // 5 minuta

export const useFeaturedPosts = () => {
  const [recipes, setRecipes] = useState([]);
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    const cacheKey = 'featured-posts';
    const cached = cache.get(cacheKey);
    
    // Provjeri cache
    if (cached && Date.now() - cached.timestamp < CACHE_TIME) {
      setRecipes(cached.recipes);
      setArticles(cached.articles);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      
      const { data: recipesData, error: recipesError } = await supabase
        .from('POST')
        .select(`id, title, image_url, category, isFeatured, isInCarousel, INFO_TABLE(prep_time, servings, level)`)
        .eq('isFeatured', true)
        .eq('type', 'recipe')
        .order('date', { ascending: false })
        .limit(10);

      if (recipesError) throw recipesError;

      const { data: articlesData, error: articlesError } = await supabase
        .from('POST')
        .select(`id, title, image_url, date, excerpt, isFeatured`)
        .eq('isFeatured', true)
        .eq('type', 'article')
        .order('date', { ascending: false })
        .limit(10);

      if (articlesError) throw articlesError;

      // Spremi u cache
      cache.set(cacheKey, {
        recipes: recipesData,
        articles: articlesData,
        timestamp: Date.now()
      });

      setRecipes(recipesData);
      setArticles(articlesData);
      setError(null);

    } catch (err) {
      console.error('Greška:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // VAŽNO: Defer za 50ms da ne blokira početni render
    const timer = setTimeout(fetchData, 50);
    return () => clearTimeout(timer);
  }, [fetchData]);

  return { recipes, articles, loading, error, refetch: fetchData };
};