import React from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';

const categories = [
  { name: 'Predjela', image: '/images/stuffed-olive-orange.png', path: '/recepti/predjela' },
  { name: 'Glavna jela', image: '/images/fish-orange.png', path: '/recepti/glavna-jela' },
  { name: 'Juhe', image: '/images/tom-yum-goong-orange.png', path: '/recepti/juhe' },
  { name: 'Salate', image: '/images/salad-orange.png', path: '/recepti/salate' },
  { name: 'Deserti', image: '/images/cupcake-orange.png', path: '/recepti/deserti' },
  { name: 'Kokteli', image: '/images/poinsettia-orange.png', path: '/recepti/kokteli' },
];

export default function OtherCategories() {
  return (
    <Wrapper>
        <Title>Kategorije</Title>
        <Grid>
        {categories.map((cat, index) => (
          <Link key={index} to={cat.path} style={{ all: 'unset', cursor: 'pointer' }}>
            <CategoryCard key={index}>
            <Image src={cat.image} alt={cat.name} />
            <CategoryName>{cat.name}</CategoryName>
            </CategoryCard>
          </Link>
        ))}
        </Grid>
    </Wrapper>
  );
}

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  padding: 20px;
`;

const CategoryName = styled.p`
  margin-top: 10px;
  font-size: 16px;
  font-weight: bold;
  text-align: center;
  font-family: 'Oswald', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  font-weight: normal;
  font-style: normal;
  text-transform: uppercase;
  text-decoration: none;
  font-size: 1.2rem;
  transition: color 0.3s ease;
  color: #333;

`;

const CategoryCard = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  transition: transform 0.3s ease;

  &:hover {
    transform: scale(1.03);
  }

  &:hover ${CategoryName} {
    color: #F28C42;
  }
`;

const Image = styled.img`
  width: 100%;
  max-width: 200px;
  height: auto;
  border-radius: 10px;
  object-fit: cover;
  transition: transform 0.3s ease, filter 0.3s ease;
   filter: grayscale(100%) brightness(0.2);

  ${CategoryCard}:hover & {
    transform: scale(1.1);
  }

  ${CategoryCard}:hover & {
    transform: scale(1.1);
    filter: none;
  }
`;


const Wrapper = styled.div`
  margin: 2rem auto;
  padding: 1rem;
  background-color: transparent;
  border: 2px dashed #e0d5c0;
`;
const Title = styled.h2`
  color: #333;
  margin-bottom: 1rem;
  font-family: 'Oswald', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  font-weight: normal;
  font-style: normal;
  text-transform: uppercase;
  text-decoration: none;
  font-size: 2rem;
`;


