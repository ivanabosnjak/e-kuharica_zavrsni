import React, { useCallback, Suspense, lazy} from 'react';
import '../App.css';
import styled from 'styled-components';
import { Helmet } from "react-helmet";
import { useFeaturedPosts } from '../hooks/useSupabaseOptimized';
import PostsService from '../services/postsService';
import LoadingSpinner from '../components/LoadingSpinner';

const RecipeCarousel = lazy(() => import("../components/RecipeCarousel"));
const ArticleCard = lazy(() => import("../components/ArticleCard"));
const RecipeCard = lazy(() => import("../components/RecipeCard"));

export default function Home() {
  const { recipes, articles, loading, error, refetch} = useFeaturedPosts();

  // Funkcija za brisanje recepta iz lokalnog state-a
  const handleRecipeDelete = useCallback(async (deletedId) => {
   console.log('Home: Pozivam PostsService za brisanje recepta');
    
    const result = await PostsService.deleteRecipe(deletedId, {
      showConfirm: true,  // Prikaži confirmation dialog
      showSuccess: true   // Prikaži success poruku
    });

    if (result.success) {
      console.log('Home: Recept uspješno obrisan, osvježavam podatke');
      refetch(); // Osvježi podatke u UI
    } else if (result.cancelled) {
      console.log('Home: Brisanje otkazano od korisnika');
    } else {
      console.error('Home: Greška pri brisanju:', result.error);
    }
  }, [refetch]);

 const handleArticleDelete = useCallback(async (deletedId) => {
    console.log('Home: Pozivam PostsService za brisanje članka');
    
    const result = await PostsService.deleteArticle(deletedId, {
      showConfirm: true,
      showSuccess: true
    });

    if (result.success) {
      console.log('Home: Članak uspješno obrisan, osvježavam podatke');
      refetch();
    } else if (result.cancelled) {
      console.log('Home: Brisanje otkazano od korisnika');
    } else {
      console.error('Home: Greška pri brisanju:', result.error);
    }
  }, [refetch]);

    const featuredRecipes = recipes;
    const featuredArticles = articles;
    const firstImageUrl = recipes[0]?.image_url;
 
  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <p style={{ color: 'red', textAlign: 'center' }}>
        Greška pri učitavanju podataka: {error}
      </p>
    );
  }

  return (
    <>
      <Helmet>
          {firstImageUrl && (
            <link rel="preload" as="image" href={firstImageUrl} />
          )}
        </Helmet>
    <MainContainer>
        <HeroSection>
        <Title>Dobrodošli u e-Kuharicu!</Title>
        <WelcomeText>
            Otkrijte nove okuse, podijelite svoje recepte i pridružite se kulinarskoj zajednici
        </WelcomeText>
        </HeroSection>

        <CarouselSection>
          <Suspense fallback={<LoadingSpinner />}>
            <RecipeCarousel />
          </Suspense>
        </CarouselSection>

        <ContentSection>
          <SectionTitle>Izdvojeni recepti</SectionTitle>
          <Line />
          <RecipeGrid>
              <Suspense fallback={<LoadingSpinner />}>
                {featuredRecipes.length > 0 ? (
                  featuredRecipes.map(recipe => (
                    <RecipeCard
                      key={recipe.id}
                      id={recipe.id}
                      title={recipe.title}
                      image={recipe.image_url || "/placeholder.png"}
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
                  <p>Nema izdvojenih recepata.</p>
                )}
              </Suspense>
          </RecipeGrid>
        </ContentSection>

        <ContentSection>
          <SectionTitle>Izdvojeni članci</SectionTitle>
          <Line />
          <ArticlesGrid>
            <Suspense fallback={<LoadingSpinner />}>
              {featuredArticles.length > 0 ? (
                featuredArticles.map(article => (
                  <ArticleCard 
                    key={article.id}
                    id={article.id}
                    title={article.title}
                    image={article.image_url || "/placeholder.png"}
                    date={article.date}
                    excerpt={article.excerpt}
                    isFeatured={article.isFeatured}
                    onDelete={handleArticleDelete}
                  />
                ))
              ) : (
                <p>Nema izdvojenih članaka.</p>
              )}
            </Suspense>
          </ArticlesGrid>
        </ContentSection>
    </MainContainer>
  </>
);
}

// Glavni container za CLS optimizaciju
const MainContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
  
  @media (max-width: 768px) {
    padding: 0 0.75rem;
  }
`;

// Sekcije za bolju strukturu
const CarouselSection = styled.section`
  margin: 2rem 0;
`;

const ContentSection = styled.section`
  margin: 3rem 0;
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

const RecipeGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1rem;
  justify-content: space-between;
  
  @media (max-width: 768px) {
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 0.75rem;
  }
  
  @media (max-width: 576px) {
    grid-template-columns: 1fr;
  }
`;

const Title = styled.h1`
  font-family: 'Lora', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  font-size: clamp(2rem, 5vw, 3rem);
  line-height: 1.2;
  font-weight: normal;
  font-style: normal;
  text-decoration: none;
  text-transform: uppercase;
  color: #E25C1B;
  margin: 0;
`;

const SectionTitle = styled.h2`
  font-family: 'Lora', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  font-size: clamp(1.5rem, 4vw, 2.5rem);
  line-height: 1.2;
  font-weight: normal;
  font-style: normal;
  text-decoration: none;
  text-transform: uppercase;
  color: #E25C1B;
  margin: 0;
`;

const Line = styled.div`
  width: 100%;
  height: 3px;
  background: linear-gradient(to right, transparent, #F28C42, transparent);
  margin: 2rem 0;
  border-radius: 2px;
  
  @media (max-width: 768px) {
    margin: 1.5rem 0;
  }
`;

const WelcomeText = styled.p`
  font-size: clamp(1rem, 2.5vw, 1.7rem);
  font-family: 'Lora', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  font-style: italic;
  color: #8B7541;
  margin: 1rem auto 0;
  line-height: 1.6;
  max-width: 600px;
`;

const HeroSection = styled.section`
  text-align: center;
  padding: 3rem 0 2rem;
  
  @media (max-width: 768px) {
    padding: 2rem 0 1.5rem;
  }
`;