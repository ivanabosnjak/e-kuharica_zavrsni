import React, {useEffect, useState, Suspense } from 'react';
import { useParams, Link} from 'react-router-dom';
import styled from 'styled-components';
import Nutrition from '../components/Nutrition';
import { FaRegComments } from "@react-icons/all-files/fa/FaRegComments";
import { FaRegEye } from "@react-icons/all-files/fa/FaRegEye";
import { supabase } from '../lib/supabaseClient';
import useComments from '../hooks/useComments';
import LoadingSpinner from "../components/LoadingSpinner";
import { Helmet } from "react-helmet";


export default function Recipe() {

  const { recipeId } = useParams();
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const { comments, setComments, addComment, commentTree } = useComments(recipe?.COMMENT || []);

  useEffect(() => {
    if (!recipeId) return;

    const fetchRecipe = async () => {
      const { data, error } = await supabase
        .from('POST')
        .select(`*, INFO_TABLE(*), INGREDIENT(*), NUTRITION(*), STEP(*), COMMENT(*)`)
        .eq('id', recipeId)
        .single();

      if (error) console.log('Greška:', error);
      else {
        console.log('Fetched recipe data:', data); // Debug log
        console.log('Steps data:', data.STEP);
        setRecipe(data);
        setComments(data.COMMENT || []);

        // Poziv RPC funkcije za povećanje pregleda
        const { error: rpcError } = await supabase.rpc('increment_views', {
          post_id: recipeId
        });
        if (rpcError) console.log('Greška kod povećanja pregleda:', rpcError);
        else {
          // Opcionalno: odmah lokalno ažuriramo broj pregleda da se prikazuje bez refresh-a
          setRecipe(prev => prev ? { ...prev, views: (prev.views || 0) + 1 } : prev);
        }
      }
      setLoading(false);
    };

    fetchRecipe();
  }, [recipeId, setComments]);

  if (!recipe) return <LoadingContainer><LoadingSpinner /></LoadingContainer>;
  const jsDate = recipe.date ? new window.Date(recipe.date) : null;

  const optimizedImage = recipe.image_url
  ? `${recipe.image_url}?width=800&format=webp&quality=80`
  : null;

  const LowerContainerLazy = React.lazy(() => import('../components/RecipeDetails'));

  const imageUrl = recipe?.image_url;
   if (loading) {
        return <LoadingContainer><LoadingSpinner /></LoadingContainer>;
    }
  
  return (
    <>
      <Helmet>
        {imageUrl && <link rel="preload" as="image" href={imageUrl} />}
      </Helmet>
      <Wrapper>
        <Title>{recipe.title}</Title>
        <HeadingContainer>
            <Date> 
              {jsDate ? jsDate.toLocaleDateString('hr-HR', {
                  day: '2-digit',
                  month: 'long',
                  year: 'numeric'
                }) : ''}
            </Date>
            <Category> <Link to={`/recepti/${recipe.category}`}>{recipe.category} </Link>
            </Category>
          <SymbolWrapper>
              <FaRegComments size={24} color="#8B7541"/>
              <span>{comments.length}</span>
              <FaRegEye size={24} color="#8B7541"/>
              <span>{recipe.views || 0}</span>
          </SymbolWrapper>
        </HeadingContainer>
    
        <UpperContainer>
          <Slika src={optimizedImage} alt="Recept" loading='eager' />
          <DescriptionWrapper>
            <Description>
              {recipe.excerpt}
            </Description>
            <Nutrition  
              calories={recipe.NUTRITION?.calories || 0}
              sugar={recipe.NUTRITION?.sugar || 0}
              fat={recipe.NUTRITION?.fat || 0}
              protein={recipe.NUTRITION?.protein || 0}  
              carbs={recipe.NUTRITION?.carbs || 0}
            />
          </DescriptionWrapper>
        </UpperContainer>

        <Suspense fallback={<div>Učitavanje...</div>}>
          <LowerContainerLazy 
            recipe={recipe} 
            comments={comments} 
            setComments={setComments} 
            commentTree={commentTree} 
            addComment={addComment} 
          />
        </Suspense>
      </Wrapper>
    </>
  );
}

const Wrapper = styled.div`
  margin: 2rem auto;
  padding: 1rem;

`;

const Slika = styled.img`
  width: 60%;
  aspect-ratio: 1 / 1;
  object-fit: cover;
  margin-bottom: 1.5rem;
  flex:2;

  @media (max-width: 992px) {
    width: 80%;
  }

  @media (max-width: 576px) {
    width: 100%;
  }
`;

const Title = styled.div`
  color: #E25C1B;
  margin-bottom: 3rem;
  font-size: 3.5rem;
  text-align: center;
  font-family: 'Oswald', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  line-height: 58px;
  font-weight: normal;
  font-style: normal;
  text-transform: uppercase;
  text-decoration: none;

`;

const Description= styled.p`
  margin-top: 0.5rem;
  line-height: 1.6;
  font-size: 2rem;
  font-family: 'Lora', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  font-style: italic;
  font-weight: normal;
`;
const UpperContainer = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  margin-bottom: 2rem;
  gap: 2rem;

  @media (max-width: 768px) {
    flex-direction: column; /* slika gore, opis dolje */
    align-items: center;
  }
`;
const DescriptionWrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 2rem;
  padding: 1rem;
  flex: 1;
`;

const Date = styled.div`
  color: #8B7541;
  font-size: 1.4rem;
  font-weight: 500;
  margin-bottom: 1rem;
  font-family: 'Lora', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  font-style: italic;
`;
const Category = styled.div`
  color: #cb2626ff;
  font-size: 1.4rem;
  font-weight: 500;
  margin-bottom: 1rem;
  font-family: Karla, Arial, Helvetica, "Nimbus Sans L", sans-serif;
  line-height: 26px;
  font-style: normal;
  text-transform: uppercase;
  a {
    color: inherit;
    text-decoration: none;

  &:hover {
    color: #F28C42;
    transform: translateY(-1px);
    transition: all 0.2s ease;
  }
`;

const SymbolWrapper = styled.div`
  display: flex;
  flex-direction: row;
  align-items: flex-end;
  gap: 0.5rem;
  color: #8B7541;
  font-size: 1.4rem;
  font-weight: 500;
  font-family: 'Lora', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  font-style: italic;
  
`;
const HeadingContainer = styled.div`
  display: flex;
  width: 100%;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
`;
const LoadingContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 50vh;
  font-size: 1.2rem;
  color: #E25C1B;
`;