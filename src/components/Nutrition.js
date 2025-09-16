import React from 'react';
import styled from 'styled-components';

export default function Nutrition({ calories, sugar, fat, protein, carbs }) {
  return (
    <NutritionContainer>
      <Title>Prehrambena vrijednost po porciji</Title>
      <List>
        <ListItem>
          <Label>Kalorije:</Label>
          <Value>{calories} kcal</Value>
        </ListItem>
        <ListItem>
          <Label>Šećer:</Label>
          <Value>{sugar} g</Value>
        </ListItem>
        <ListItem>
          <Label>Masti:</Label>
          <Value>{fat} g</Value>
        </ListItem>
          <ListItem>
          <Label>Bjelančevine:</Label>
          <Value>{protein} g</Value>
        </ListItem>
          <ListItem>
          <Label>Ugljikohidrati:</Label>
          <Value>{carbs} g</Value>
        </ListItem>
      </List>
    </NutritionContainer>
  );
}

const NutritionContainer = styled.div`
  background-color: #F1ECDF;
  padding: 1.5rem 2rem;
  margin: 2rem 0;
  width:90%;
`;

const Title = styled.h3`
  margin-bottom: 1rem;
  color: #E25C1B;
  font-family: 'Oswald', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  font-weight: normal;
  font-style: normal;
  text-transform: uppercase;
  text-decoration: none;

`;

const List = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
`;

const ListItem = styled.li`
  display: flex;
  justify-content: space-between;
  padding: 0.5rem 0;
  border-bottom: 1px solid #ffe8cc;

  &:last-child {
    border-bottom: none;
  }
`;

const Label = styled.span`
  color: #444;
  font-family: 'Lora', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  font-style: normal;
  font-weight: bold;

`;

const Value = styled.span`
  color: #333;
  font-family: 'Lora', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  font-style: normal;
  font-weight: normal;
`;
