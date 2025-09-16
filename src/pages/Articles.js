import React, {useEffect, useState, useCallback, useMemo} from 'react';
import ArticleCard from '../components/ArticleCard';
import styled from 'styled-components';
import SearchBar from '../components/SearchBar';
import MyButton from '../components/MyButton';
import { useDebounce } from '../hooks/useDebounce';
import PostsService from '../services/postsService';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Articles() {

  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const articlesPerPage = 8;

  const debouncedQuery = useDebounce(query, 300);
  
  useEffect(() => {
    const fetchData = async () => {
     try {
        setLoading(true);
        setError(null);
        
        console.log('Articles: Dohvaćanje svih članaka');
        
        // Koristimo PostsService
        const result = await PostsService.getAllArticles();
        
        if (result.success) {
          console.log('Articles: Dohvaćeno', result.data.length, 'članaka');
          setArticles(result.data);
        } else {
          throw new Error(result.error);
        }
      } catch (err) {
        console.error('Articles: Greška pri dohvaćanju:', err);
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
    
 const filteredArticles = useMemo(() => {
    console.log('Articles: Filtriranje članaka', { query: debouncedQuery });
    
    if (!debouncedQuery.trim()) {
      return articles;
    }

    const normalizedQuery = normalizeString(debouncedQuery);
    const filtered = articles.filter(article =>
      normalizeString(article.title).includes(normalizedQuery) ||
      normalizeString(article.excerpt || '').includes(normalizedQuery)
    );

    console.log('Articles: Filtered rezultat:', filtered.length, 'članaka');
    return filtered;
  }, [articles, debouncedQuery]);

  const paginatedArticles = useMemo(() => {
    const startIndex = (currentPage - 1) * articlesPerPage;
    const endIndex = startIndex + articlesPerPage;
    return filteredArticles.slice(startIndex, endIndex);
  }, [filteredArticles, currentPage, articlesPerPage]);

  const totalPages = Math.ceil(filteredArticles.length / articlesPerPage);

  // Reset pagination when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedQuery]);

  // OPTIMIZIRANO BRISANJE s PostsService
  const handleArticleDelete = useCallback(async (deletedId) => {
    console.log('Articles: Pozivam PostsService za brisanje članka');
    
    const result = await PostsService.deleteArticle(deletedId, {
      showConfirm: true,
      showSuccess: true
    });

    if (result.success) {
      console.log('Articles: Članak obrisan, ažuriram lokalni state');
      // Optimistic update - odmah ukloni iz lokalnog state-a
      setArticles(prev => prev.filter(a => a.id !== deletedId));
    } else if (result.cancelled) {
      console.log('Articles: Brisanje otkazano od korisnika');
    } else {
      console.error('Articles: Greška pri brisanju:', result.error);
    }
  }, []);

  const handleLoadMore = () => {
    if (currentPage < totalPages) {
      setCurrentPage(prev => prev + 1);
    }
  };

  return (
    <PageWrapper>
      <Title>Članci</Title>
      <SearchBar placeholder="Pretraži članke..." onSearch={setQuery} />

      {loading ? (
                <LoadingSpinner />
              ) : error ? (
                <p style={{ textAlign: 'center', color: 'red' }}>
                  Greška pri dohvaćanju recepata: {error}
                </p>
              ) : (
          <>
            <ArticlesGrid>
              {paginatedArticles.length > 0 ? (
                paginatedArticles.map(article => (
                  <ArticleCard
                    key={article.id}
                    id={article.id}
                    title={article.title}
                    image={article.image_url}
                    date={article.date}
                    excerpt={article.excerpt}
                    isFeatured={article.isFeatured}
                    onDelete={handleArticleDelete}
                  />
                ))
              ) : (
                <p>Nema članaka za odabranu pretragu.</p>
              )}
            </ArticlesGrid>

            {filteredArticles.length > 0 && (
              <PaginationWrapper>
                <PaginationInfo>
                  Prikazano {paginatedArticles.length} od {filteredArticles.length} članaka
                </PaginationInfo>
                
                {currentPage < totalPages && (
                  <ButtonWrapper>
                    <MyButton onClick={handleLoadMore}>
                      Učitaj više ({articlesPerPage * currentPage} / {filteredArticles.length})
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
    </PageWrapper>
  );
}

const PageWrapper = styled.div`
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
`;

const ArticlesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr); /* Točno 2 članka u redu */
  gap: 2rem;
  
  @media (max-width: 1024px) {
    gap: 1.5rem;
  }

  @media (max-width: 768px) {
    grid-template-columns: 1fr; /* 1 članak u redu na mobitelu */
    gap: 1rem;
  }
`;

const ButtonWrapper = styled.div`
  display: flex;
  justify-content: center;
  margin-top: 2rem;
`;

const Title = styled.h1`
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