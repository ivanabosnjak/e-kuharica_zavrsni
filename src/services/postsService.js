// src/services/postsService.js
import { supabase } from '../lib/supabaseClient';
import { toast } from 'react-toastify';

/**
 * Centralizirani servis za sve operacije s postovima (recepti i članci)
 */

// Cache za optimizaciju
const cache = new Map();
const CACHE_DURATIONS = {
  'featured-posts': 5 * 60 * 1000,    // 5 minuta
  'all-recipes': 2 * 60 * 1000,       // 2 minute za sve recepte
  'all-articles': 2 * 60 * 1000,      // 2 minute za sve članke
  'single-post': 10 * 60 * 1000,      // 10 minuta
};

class PostsService {
  /**
   * BRISANJE POSTOVA
   */
  
  // Obriši recept
  static async deleteRecipe(recipeId, options = {}) {
    const { showSuccess = true } = options;
    try {
      console.log('PostsService: Brisanje recepta', recipeId);

      const { error } = await supabase
        .from('POST')
        .delete()
        .eq('id', recipeId)
        .eq('type', 'recipe'); // dodatna sigurnost

      if (error) {
        throw new Error(`Greška pri brisanju recepta: ${error.message}`);
      }

      // Obriši povezane cache unose
      this.clearRelatedCache();

      if (showSuccess) {
        toast.success('Recept je uspješno obrisan!');
      }

      console.log('PostsService: Recept uspješno obrisan');
      
      return { success: true, data: { id: recipeId } };

    } catch (error) {
      console.error('PostsService: Greška pri brisanju recepta:', error);
      
      if (showSuccess) {
        toast.error(`Greška pri brisanju recepta: ${error.message}`);
      }
      
      return { success: false, error: error.message };
    }
  }

  // Obriši članak
  static async deleteArticle(articleId, options = {}) {
    const { showSuccess = true } = options;

    try {
      console.log('PostsService: Brisanje članka', articleId);

      const { error } = await supabase
        .from('POST')
        .delete()
        .eq('id', articleId)
        .eq('type', 'article'); // dodatna sigurnost

      if (error) {
        throw new Error(`Greška pri brisanju članka: ${error.message}`);
      }

      // Obriši povezane cache unose
      this.clearRelatedCache();

      if (showSuccess) {
        toast.success('Članak je uspješno obrisan!');
      }

      console.log('PostsService: Članak uspješno obrisan');
      
      return { success: true, data: { id: articleId } };

    } catch (error) {
      console.error('PostsService: Greška pri brisanju članka:', error);
      
      if (showSuccess) {
        toast.error(`Greška pri brisanju članka: ${error.message}`);
      }
      
      return { success: false, error: error.message };
    }
  }

  /**
   * AŽURIRANJE POSTOVA
   */

  // Ažuriraj featured status
  static async updateFeaturedStatus(postId, isFeatured) {
    try {
      console.log('PostsService: Ažuriranje featured statusa', { postId, isFeatured });

      const { error } = await supabase
        .from('POST')
        .update({ isFeatured })
        .eq('id', postId);

      if (error) {
        throw new Error(`Greška pri ažuriranju featured: ${error.message}`);
      }

      // Obriši cache
      this.clearRelatedCache();

      return { success: true, data: { id: postId, isFeatured } };

    } catch (error) {
      console.error('PostsService: Greška pri ažuriranju featured:', error);
      return { success: false, error: error.message };
    }
  }

  // Ažuriraj carousel status
  static async updateCarouselStatus(postId, isInCarousel) {
    try {
      console.log('PostsService: Ažuriranje carousel statusa', { postId, isInCarousel });

      const { error } = await supabase
        .from('POST')
        .update({ isInCarousel })
        .eq('id', postId);

      if (error) {
        throw new Error(`Greška pri ažuriranju carousel: ${error.message}`);
      }

      // Obriši cache
      this.clearRelatedCache();

      return { success: true, data: { id: postId, isInCarousel } };

    } catch (error) {
      console.error('PostsService: Greška pri ažuriranju carousel:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * DOHVAĆANJE PODATAKA
   */

  // Dohvati sve recepte
  static async getAllRecipes(useCache = true) {
    const cacheKey = 'all-recipes';
    
    // Provjeri cache
    if (useCache) {
      const cached = cache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp < CACHE_DURATIONS['all-recipes']) {
        console.log('PostsService: Koristi cache za sve recepte');
        return { success: true, data: cached.data };
      }
    }

    try {
      console.log('PostsService: Dohvaćanje svih recepata iz baze');

      const { data, error } = await supabase
        .from('POST')
        .select(`
          id,
          title,
          image_url,
          type,
          category,
          date,
          excerpt,
          isFeatured,
          isInCarousel,
          INFO_TABLE(prep_time, servings, level)
        `)
        .eq('type', 'recipe')
        .order('date', { ascending: false });

      if (error) {
        throw new Error(`Greška pri dohvaćanju recepata: ${error.message}`);
      }

      // Cache rezultate
      cache.set(cacheKey, {
        data: data || [],
        timestamp: Date.now()
      });

      console.log('PostsService: Dohvaćeno', data?.length || 0, 'recepata');

      return { success: true, data: data || [] };

    } catch (error) {
      console.error('PostsService: Greška pri dohvaćanju recepata:', error);
      return { success: false, error: error.message };
    }
  }

  // Dohvati sve članke
  static async getAllArticles(useCache = true) {
    const cacheKey = 'all-articles';
    
    // Provjeri cache
    if (useCache) {
      const cached = cache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp < CACHE_DURATIONS['all-articles']) {
        console.log('PostsService: Koristi cache za sve članke');
        return { success: true, data: cached.data };
      }
    }

    try {
      console.log('PostsService: Dohvaćanje svih članaka iz baze');

      const { data, error } = await supabase
        .from('POST')
        .select(`
          id,
          title,
          image_url,
          type,
          category,
          date,
          excerpt,
          isFeatured,
          isInCarousel
        `)
        .eq('type', 'article')
        .order('date', { ascending: false });

      if (error) {
        throw new Error(`Greška pri dohvaćanju članaka: ${error.message}`);
      }

      // Cache rezultate
      cache.set(cacheKey, {
        data: data || [],
        timestamp: Date.now()
      });

      console.log('PostsService: Dohvaćeno', data?.length || 0, 'članaka');

      return { success: true, data: data || [] };

    } catch (error) {
      console.error('PostsService: Greška pri dohvaćanju članaka:', error);
      return { success: false, error: error.message };
    }
  }

  // Dohvati featured postove
  static async getFeaturedPosts(useCache = true) {
    const cacheKey = 'featured-posts';
    
    // Provjeri cache
    if (useCache) {
      const cached = cache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp < CACHE_DURATIONS['featured-posts']) {
        console.log('PostsService: Koristi cache za featured posts');
        return { success: true, data: cached.data };
      }
    }

    try {
      console.log('PostsService: Dohvaćanje featured postova iz baze');

      const { data, error } = await supabase
        .from('POST')
        .select(`
          id,
          title,
          image_url,
          type,
          category,
          date,
          excerpt,
          isFeatured,
          isInCarousel,
          INFO_TABLE(prep_time, servings, level)
        `)
        .eq('isFeatured', true)
        .order('date', { ascending: false })
        .limit(20);

      if (error) {
        throw new Error(`Greška pri dohvaćanju: ${error.message}`);
      }

      // Procesiranje podataka
      const recipes = data?.filter(item => item.type === 'recipe') || [];
      const articles = data?.filter(item => item.type === 'article') || [];
      const result = { recipes, articles, total: data?.length || 0 };

      // Cache rezultate
      cache.set(cacheKey, {
        data: result,
        timestamp: Date.now()
      });

      console.log('PostsService: Dohvaćeno', result.total, 'featured postova');

      return { success: true, data: result };

    } catch (error) {
      console.error('PostsService: Greška pri dohvaćanju featured postova:', error);
      return { success: false, error: error.message };
    }
  }

  // Dohvati pojedinačni post
  static async getPost(postId, useCache = true) {
    const cacheKey = `post-${postId}`;
    
    // Provjeri cache
    if (useCache) {
      const cached = cache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp < CACHE_DURATIONS['single-post']) {
        console.log('PostsService: Koristi cache za post', postId);
        return { success: true, data: cached.data };
      }
    }

    try {
      console.log('PostsService: Dohvaćanje posta iz baze', postId);

      const { data, error } = await supabase
        .from('POST')
        .select(`
          *,
          INFO_TABLE(*)
        `)
        .eq('id', postId)
        .single();

      if (error) {
        throw new Error(`Greška pri dohvaćanju posta: ${error.message}`);
      }

      // Cache rezultat
      cache.set(cacheKey, {
        data,
        timestamp: Date.now()
      });

      return { success: true, data };

    } catch (error) {
      console.error('PostsService: Greška pri dohvaćanju posta:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * SEARCH
   */
  static async searchPosts(query, options = {}) {
    const { limit = 20, type = null } = options;
    
    try {
      console.log('PostsService: Pretraživanje', { query, type, limit });

      let queryBuilder = supabase
        .from('POST')
        .select(`
          id,
          title,
          image_url,
          type,
          category,
          excerpt,
          date
        `)
        .or(`title.ilike.%${query}%,excerpt.ilike.%${query}%`)
        .limit(limit)
        .order('date', { ascending: false });

      // Filtriraj po tipu ako je specificiran
      if (type) {
        queryBuilder = queryBuilder.eq('type', type);
      }

      const { data, error } = await queryBuilder;

      if (error) {
        throw new Error(`Greška pri pretraživanju: ${error.message}`);
      }

      console.log('PostsService: Pronađeno', data?.length || 0, 'rezultata');

      return { success: true, data: data || [] };

    } catch (error) {
      console.error('PostsService: Greška pri pretraživanju:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * CACHE MANAGEMENT
   */
  
  // Obriši sav cache
  static clearCache() {
    console.log('PostsService: Brisanje cache-a');
    cache.clear();
  }

  // Obriši povezane cache unose
  static clearRelatedCache() {
    const keysToDelete = [];
    
    for (const [key] of cache) {
      if (key.includes('featured-posts') || 
          key.includes('all-recipes') || 
          key.includes('all-articles') || 
          key.includes('search-')) {
        keysToDelete.push(key);
      }
    }
    
    keysToDelete.forEach(key => cache.delete(key));
    console.log('PostsService: Obrisano', keysToDelete.length, 'cache unosa');
  }

  // Provjeri cache statistike
  static getCacheStats() {
    const stats = {
      totalEntries: cache.size,
      entries: []
    };

    for (const [key, value] of cache) {
      stats.entries.push({
        key,
        timestamp: value.timestamp,
        age: Date.now() - value.timestamp,
        expired: Date.now() - value.timestamp > (CACHE_DURATIONS[key] || 300000)
      });
    }

    return stats;
  }
}

export default PostsService;