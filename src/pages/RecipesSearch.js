import React, { useEffect, useState, useCallback, useMemo } from 'react';
import styled from 'styled-components';
import MyButton from '../components/MyButton';
import SearchBar from '../components/SearchBar';
import RecipeCard from '../components/RecipeCard';
import Category from '../components/Category';
import { useParams } from 'react-router-dom';
import { useDebounce } from '../hooks/useDebounce';
import PostsService from '../services/postsService';
import LoadingSpinner from '../components/LoadingSpinner';


export default function RecipesSearch() {

  const { category } = useParams();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const recipesPerPage = 12;

  const debouncedQuery = useDebounce(query, 300);

      useEffect(() => {
      const fetchData = async () => {
       try {
        setLoading(true);
        setError(null);
        
        console.log('RecipesSearch: Dohvaćanje svih recepata');
        
        // Koristimo PostsService umjesto direktnih Supabase poziva
        const result = await PostsService.getAllRecipes();
        
        if (result.success) {
          console.log('RecipesSearch: Dohvaćeno', result.data.length, 'recepata');
          setRecipes(result.data);
        } else {
          throw new Error(result.error);
        }
      } catch (err) {
        console.error('RecipesSearch: Greška pri dohvaćanju:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    
      fetchData();
    }, []);

    function normalizeString(str) {
      if (!str) return '';
      return str
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
    }

  const filteredRecipes = useMemo(() => {
    console.log('RecipesSearch: Filtriranje recepata', { query: debouncedQuery, category });
    
    let filtered = recipes;

    // Filtriranje po search query
    if (debouncedQuery.trim()) {
      const normalizedQuery = normalizeString(debouncedQuery);
      filtered = filtered.filter(r =>
        normalizeString(r.title).includes(normalizedQuery) ||
        normalizeString(r.category || '').includes(normalizedQuery) ||
        normalizeString(r.excerpt || '').includes(normalizedQuery)
      );
    }

    // Filtriranje po kategoriji
    if (category) {
      filtered = filtered.filter(r =>
        r.category?.toLowerCase() === category.toLowerCase()
      );
    }

    console.log('RecipesSearch: Filtered rezultat:', filtered.length, 'recepata');
    return filtered;
  }, [recipes, debouncedQuery, category]);

  const paginatedRecipes = useMemo(() => {
    const startIndex = (currentPage - 1) * recipesPerPage;
    const endIndex = startIndex + recipesPerPage;
    return filteredRecipes.slice(startIndex, endIndex);
  }, [filteredRecipes, currentPage, recipesPerPage]);

  const totalPages = Math.ceil(filteredRecipes.length / recipesPerPage);

  // Reset pagination when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedQuery, category]);

   const handleRecipeDelete = useCallback(async (deletedId) => {
    console.log('RecipesSearch: Pozivam PostsService za brisanje recepta');
    
    const result = await PostsService.deleteRecipe(deletedId, {
      showConfirm: true,
      showSuccess: true
    });

    if (result.success) {
      console.log('RecipesSearch: Recept obrisan, ažuriram lokalni state');
      // Optimistic update - odmah ukloni iz lokalnog state-a
      setRecipes(prev => prev.filter(r => r.id !== deletedId));
    } else if (result.cancelled) {
      console.log('RecipesSearch: Brisanje otkazano od korisnika');
    } else {
      console.error('RecipesSearch: Greška pri brisanju:', result.error);
    }
  }, []);

  const handleLoadMore = () => {
    if (currentPage < totalPages) {
      setCurrentPage(prev => prev + 1);
    }
  };

  return (
    <Container>
       <Title>{category ? `${category}` : 'Recepti'}</Title>
      
      <SearchBar placeholder="Pretraži recepte..." onSearch={setQuery} />

      {loading ? (
          <LoadingSpinner />
        ) : error ? (
          <p style={{ textAlign: 'center', color: 'red' }}>
            Greška pri dohvaćanju recepata: {error}
          </p>
        ) : (
          <>
            <CategoriesWrapper>
              <Category image='/images/bruschettaSmall.jpg' title='Predjela' />
              <Category image='/images/fried-meatSmall.jpg' title='Glavna jela' />
              <Category image='/images/soupSmall.jpg' title='Juhe' name='soups'/>
              <Category image='/images/saladSmall.jpg' title='Salate'/>
              <Category image='/images/cheesecakeSmall.jpg' title='Deserti' />
              <Category image='/images/cocktailSmall.jpg' title='Kokteli' />
            </CategoriesWrapper>

            <RecipeGrid>
              {paginatedRecipes.length > 0 ? (
                paginatedRecipes.map(recipe => (
                  <RecipeCard
                    key={recipe.id}
                    id={recipe.id}
                    title={recipe.title}
                    image={recipe.image_url}
                    category={recipe.category}
                    time={recipe.INFO_TABLE?.prep_time || 0}
                    servings={recipe.INFO_TABLE?.servings || 0}
                    difficulty={recipe.INFO_TABLE?.level || 'Nepoznata'}
                    isFeatured={recipe.isFeatured} 
                    isInCarousel={recipe.isInCarousel} 
                    onDelete={handleRecipeDelete}
                  />
                ))
              ) : (
                <p>Nema recepata u ovoj kategoriji.</p>
              )}
            </RecipeGrid>

            {filteredRecipes.length > 0 && (
              <PaginationWrapper>
                <PaginationInfo>
                  Prikazano {paginatedRecipes.length} od {filteredRecipes.length} recepata
                </PaginationInfo>
                
                {currentPage < totalPages && (
                  <ButtonWrapper>
                    <MyButton onClick={handleLoadMore}>
                      Učitaj više ({recipesPerPage * currentPage} / {filteredRecipes.length})
                    </MyButton>
                  </ButtonWrapper>
                )}

                {totalPages > 1 && (
                  <PageNumbers>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(pageNum => (
                      <PageButton
                        key={pageNum}
                        active={pageNum === currentPage}
                        onClick={() => setCurrentPage(pageNum)}
                      >
                        {pageNum}
                      </PageButton>
                    ))}
                  </PageNumbers>
                )}
              </PaginationWrapper>
            )}
          </>
        )}
    </Container>
  );
}

const Container = styled.div`
  padding: 2rem;
  margin: 0 auto;
  align-items: center;
`;

const RecipeGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 0.5rem;
  justify-content: space-between;

`;

const CategoriesWrapper = styled.div`
  display: flex;
  flex-direction: row;
  justify-content: center;
  gap: 1rem;
  margin: 1rem 0;
  flex-wrap: wrap;
  width: 100%;
`;

const ButtonWrapper = styled.div`
  display: flex;
  justify-content: center;
  margin-top: 2rem;
`;

const Title = styled.h1`
  text-align: center;
  font-family: 'Oswald', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  font-weight: normal;
  font-style: normal;
  text-transform: uppercase;
  margin-bottom: 1rem;
  color: #E25C1B;
  font-size: 3rem;
`;

const PaginationWrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  margin-top: 2rem;
`;

const PaginationInfo = styled.p`
  color: #8B7541;
  font-size: 0.9rem;
  text-align: center;
`;

const PageNumbers = styled.div`
  display: flex;
  gap: 0.5rem;
  justify-content: center;
  flex-wrap: wrap;
`;

const PageButton = styled.button`
  padding: 0.5rem 1rem;
  border: 2px solid #e0d5c0;
  border-radius: 6px;
  background: ${props => props.active ? '#F28C42' : '#fff'};
  color: ${props => props.active ? 'white' : '#5d4037'};
  font-weight: ${props => props.active ? 'bold' : 'normal'};
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 0.9rem;

  &:hover {
    background: ${props => props.active ? '#e67300' : '#f1ecdf'};
    border-color: #F28C42;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;