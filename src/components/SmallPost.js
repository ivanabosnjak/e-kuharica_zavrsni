import React from 'react';
import styled from 'styled-components';
import { Link } from "react-router-dom";


export default function SmallPost({ image, title, type, id }) {
  
    const path = type === "recipe" 
    ? `/recept/${id}` 
    : type === "article" 
      ? `/clanak/${id}` 
      : `/${id}`;

    const optimizedImage = image
    ? `${image}?width=150&format=webp&quality=80`
    : null;

  return (
    <StyledLink to={path}>
      <PostContainer>
        <Image src={optimizedImage} alt={title} loading='lazy' />
        <Title>{title}</Title>
      </PostContainer>
    </StyledLink>
  );
}
const PostContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  border-bottom: 2px solid #e0d5c0;
  height: 150px;
  cursor: pointer;

  &:hover img {
      transform: scale(1.05);
  }

  &:hover h3::after {
      width: 100%;
  }
`;

const Image = styled.img`
  height: 100%;
  aspect-ratio: 1 / 1; 
  border-radius: 50%; 
  object-fit: cover;
  transition: transform 0.3s ease;

  &:hover img {
      transform: scale(1.05);
  }

  &:hover h3::after {
      width: 100%;
  }
`;

const Title = styled.h3`
  margin: 0;
  font-size: 1.3rem;
  color: #333;
  font-family: 'Oswald', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  font-weight: normal;
  font-style: normal;
  text-transform: uppercase;
  transition: color 0.3s ease;

  &:hover {
    color: #F28C42;
    cursor: pointer;
  }

`;

const StyledLink = styled(Link)`
  text-decoration: none;
  color: inherit;
  display: block;
 
`;
