import React from 'react';
import styled from 'styled-components';
import Ingredients from '../components/Ingredients';
import Instructions from '../components/Instructions';
import InfoTable from '../components/InfoTable';
import MorePosts from '../components/MorePosts';
import Subscribe from '../components/Subscribe';
import OtherCategories from '../components/OtherCategories';
import CommentSection from '../components/CommentSection';



export default function RecipeDetails({ recipe, comments, setComments, commentTree, addComment }) {

return (
<LowerContainer>
        <RecipeWrapper>
          <InfoTable
            prepTime={`${recipe.INFO_TABLE?.prep_time || 0} min`}
            servings={recipe.INFO_TABLE?.servings || 0}
            level={recipe.INFO_TABLE?.level || 'Nepoznata'}
          />
        <Ingredients ingredients={recipe.INGREDIENT || []} />
        
        <Podnaslov>Priprema</Podnaslov>
        <Instructions steps={(recipe.STEP || []).sort((a, b) => a.number - b.number)} />
        <Podnaslov>Komentari</Podnaslov>
        <CommentSection
          comments={comments}
          commentTree={commentTree}
          postId={recipe.id}
          addComment={addComment}
        />
        </RecipeWrapper>
        <MorePostsWrapper>
          <MorePosts 
            title="Više recepata"
            type="recipe"
          />

          <Subscribe />
          <OtherCategories />
        </MorePostsWrapper>
      </LowerContainer>
);
}

const LowerContainer = styled.div`
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  gap: 2rem;
  margin-bottom: 2rem;
  box-sizing: border-box;

  @media (max-width: 992px) {
    flex-direction: column; /* recept ide gore, više postova dolje */
  }
`;
const RecipeWrapper = styled.div`
  display: flex;
  flex-direction: column;
  margin-bottom: 2rem;
  padding: 1rem;
  width: 70%;

  @media (max-width: 992px) {
    width: 100%;
  }
`;
const MorePostsWrapper = styled.div`
  display: flex;
  flex: 1;
  padding: 1rem;
  flex-direction: column;

  @media (max-width: 992px) {
    width: 100%;
  }
`;

const Podnaslov = styled.h2`
  margin-top: 2rem;
  color: #333;
  font-family: 'Oswald', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  font-weight: normal;
  font-style: normal;
  text-transform: uppercase;
  text-decoration: none;

`;