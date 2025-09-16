import React, {useState, useEffect} from 'react';
import styled from 'styled-components';
import SmallPost from './SmallPost';
import { supabase } from '../lib/supabaseClient';

export default function MorePosts({ title, type = null }) {

  const [featuredPosts, setFeaturedPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeaturedPosts = async () => {
      try {
        let query = supabase
          .from('POST')
          .select(`*, INFO_TABLE(*)`)
          .eq('isFeatured', true)
          .limit(4);

        // Ako je specificiran tip, filtriraj po tipu
        if (type) {
          query = query.eq('type', type);
        }

        const { data, error } = await query;

        if (error) {
          console.error('Greška pri fetchanju featured postova:', error);
          return;
        }

        console.log('Featured postovi:', data); // Za debugiranje
        setFeaturedPosts(data || []);
      } catch (error) {
        console.error('Greška:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedPosts();
  }, [type]);

  if (loading) {
    return (
      <SectionContainer>
        <SectionTitle>{title}</SectionTitle>
        <div>Učitavanje...</div>
      </SectionContainer>
    );
  }

  if (featuredPosts.length === 0) {
    return (
      <SectionContainer>
        <SectionTitle>{title}</SectionTitle>
        <div>Nema izdvojenih objava.</div>
      </SectionContainer>
    );
  }
  return (
    <SectionContainer>
      <SectionTitle>{title}</SectionTitle>
      <CardsContainer>
        {featuredPosts.map((post) => (
          <SmallPost 
            key={post.id} 
            image={post.image_url || post.image} 
            title={post.title} 
            type={post.type} 
            id={post.id}
          />
        ))}
      </CardsContainer>
    </SectionContainer>
  );
}
const SectionContainer = styled.div`
  margin: 2rem 0;
  width: 100%;
  font-family: 'Lora', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  font-size: 40px;
  line-height: 42px;
  font-weight: bold;
  font-style: normal;
  text-decoration: none;
  text-transform: uppercase;
  
`;

const SectionTitle = styled.h2`
  color: #d62828;
  margin-bottom: 1.5rem;
  font-size: 1.8rem;
  text-align: center;
`;

const CardsContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

