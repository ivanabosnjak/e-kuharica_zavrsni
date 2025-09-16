import React, {useEffect, useState} from 'react';
import { useParams } from 'react-router-dom';
import styled from 'styled-components';
import MorePosts from '../components/MorePosts';
import Subscribe from '../components/Subscribe';
import { FaRegComments } from "@react-icons/all-files/fa/FaRegComments";
import { FaRegEye } from "@react-icons/all-files/fa/FaRegEye";
import { supabase } from '../lib/supabaseClient';
import Instructions from '../components/Instructions';
import CommentSection from '../components/CommentSection';
import useComments from '../hooks/useComments';
import LoadingSpinner from "../components/LoadingSpinner";
import { Helmet } from "react-helmet";


export default function SingleArticle() {

  const { articleId } = useParams();

  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);

  const { comments, setComments, addComment, commentTree } = useComments(article?.COMMENT || []);

   useEffect(() => {
    if (!articleId) return;
    const fetchArticle = async () => {
      const { data, error } = await supabase
        .from('POST') // ime tablice u Supabase
        .select(`*, STEP(*), COMMENT(*)`)
        .eq('id', articleId)
        .single(); 

      if (error) console.log('Greška:', error);
      else {
        setArticle(data);
        setComments(data.COMMENT || []);

      const { error: rpcError } = await supabase.rpc('increment_views', {
        post_id: articleId
      });
      if (rpcError) console.log('Greška kod povećanja pregleda:', rpcError);
      else {
        
        setArticle(prev => prev ? { ...prev, views: (prev.views || 0) + 1 } : prev);
      }
      }
      setLoading(false);
    };

    fetchArticle();
  }, [articleId, setComments]);

  if (!article) return <LoadingContainer><LoadingSpinner /></LoadingContainer>;
  const jsDate = article.date ? new window.Date(article.date) : null;

  const optimizedImage = article.image_url
  ? `${article.image_url}?width=800&format=webp&quality=80`
  : null;

  const imageUrl = article?.image_url;
  if (loading) {
      return <LoadingContainer><LoadingSpinner /></LoadingContainer>;
  }
  
  return (
    <>
      <Helmet>
        {imageUrl && <link rel="preload" as="image" href={imageUrl} />}
      </Helmet>
      <Wrapper>
        <Title>{article.title}</Title>
        <HeadingContainer>
          <DateWrapper>
            <Date> 
              {jsDate ? jsDate.toLocaleDateString('hr-HR', {
                  day: '2-digit',
                  month: 'long',
                  year: 'numeric'
                }) : ''}
            </Date>
          </DateWrapper>
          <SymbolWrapper>
              <FaRegComments size={24} color="#8B7541"/>
              <span>2</span>
              <FaRegEye size={24} color="#8B7541"/>
              <span>{article.views}</span>
          </SymbolWrapper>
        </HeadingContainer>
        <ContentWrapper>
          <LeftContainer>
            <Slika src={optimizedImage} alt="Članak" loading='eager'/>
            <Instructions steps={article.STEP || []}/>
            <Podnaslov>Komentari</Podnaslov>
              <CommentSection
                comments={comments}
                commentTree={commentTree}
                postId={article.id}
                addComment={addComment}
              />
          </LeftContainer>
          <Rightcontainer>
            <MorePostsWrapper>
              <MorePosts
                  title="Više članaka"
                  type="article"
                />
              <Subscribe />
            </MorePostsWrapper>
          </Rightcontainer>
        </ContentWrapper>
      </Wrapper>
    </>
  );
}

const Wrapper = styled.div`
  margin: 2rem auto;
  padding: 1rem;
 
`;
const ContentWrapper = styled.div`
  display: flex;
  flex-direction: row;
  gap: 2rem;
  margin-top: 2rem;

  @media (max-width: 992px) {
    flex-direction: column; 
  }
`;

const LeftContainer = styled.div`
  display: flex;
  flex-direction: column;
  width: 70%;

  @media (max-width: 992px) {
    width: 100%;
  }
`;

const Rightcontainer = styled.div`
  display: flex;
  flex: 1;
  padding: 1rem;

  @media (max-width: 992px) {
    width: 100%;
    padding: 0;
    margin-top: 2rem; /* razmak od lijevog sadržaja */
  }
`;

const Slika = styled.img`
  width: 100%;
  aspect-ratio: 1 / 1;
  object-fit: cover;
  margin-bottom: 1.5rem;

  @media (max-width: 576px) {
    height: auto; /* prilagodi visinu proporcijama slike */
  }
`;

const Title = styled.h1`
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

const MorePostsWrapper = styled.div`
  display: flex;
  flex: 1;
  padding: 1rem;
  flex-direction: column;
`;
const Date = styled.div`
  color: #8B7541;
  font-size: 1.4rem;
  font-weight: 500;
  margin-bottom: 1rem;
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
const DateWrapper = styled.div`
  flex: 1;
  display: flex;
  justify-content: center;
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
const LoadingContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 50vh;
  font-size: 1.2rem;
  color: #E25C1B;
`;
