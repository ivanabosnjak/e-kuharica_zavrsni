import React, {useState} from 'react';
import styled from 'styled-components';

export default function Ingredients({ ingredients }) {
  const [checkedItems, setCheckedItems] = useState({});
  
  const toggleChecked = (id) => {
    setCheckedItems((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };
  
  if (!ingredients || ingredients.length === 0) {
    return <Empty>Nema sastojaka za ovaj recept.</Empty>;
  }

  return (
    <IngredientsContainer>
      <Title>Sastojci</Title>
      <IngredientsList>
        {ingredients.map((ingredient) => (
          <IngredientItem key={ingredient.id}>
            <CheckboxWrapper>
              <Checkbox
                type="checkbox"
                checked={checkedItems[ingredient.id] || false}
                onChange={() => toggleChecked(ingredient.id)}
                id={`ingredient-${ingredient.id}`}
              />
              <CheckboxCustom htmlFor={`ingredient-${ingredient.id}`} />
            </CheckboxWrapper>
            <Text $checked={checkedItems[ingredient.id]}>
              {ingredient.text}
            </Text>
          </IngredientItem>
        ))}
      </IngredientsList>
    </IngredientsContainer>
  );
}

const IngredientsContainer = styled.div`
  margin: 2rem 0;
  display: flex;
  flex-direction: column;
  width: 100%;
  box-sizing: border-box;
`;

const Title = styled.h2`
  color:black;
  margin-bottom: 1rem;
  font-size: 1.5rem;
  font-weight: normal;
  text-align: left;
  font-family: 'Oswald', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  font-style: normal;
  text-transform: uppercase;
  text-decoration: none;
`;

const IngredientsList = styled.ul`
  list-style-type: none;
  padding: 0;
  margin: 0;
  border: 1px solid #e0d5c0;
  border-left: none;
`;

const IngredientItem = styled.li`
  display: flex;
  align-items: center;
  padding:0 1rem;
  font-size: 1.2rem;
  font-family: 'Lora', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  font-style: normal;
  font-weight: normal;
  border-bottom: 1px solid #e0d5c0;
  cursor: pointer;

  &:last-child {
    border-bottom: none;
  }
`;

const CheckboxWrapper = styled.div`
  position: relative;
  margin-right: 1rem;
  flex-shrink: 0;
  padding: 1rem;
  border-right: 1px solid #e0d5c0;
`;

const Checkbox = styled.input`
  position: absolute;
  opacity: 0;
  cursor: pointer;
  height: 0;
  width: 0;
`;

const CheckboxCustom = styled.label`
  position: relative;
  display: inline-block;
  width: 25px;
  height: 25px;
  background: white;
  border: 2px solid #e0d5c0;
  cursor: pointer;
  transition: all 0.2s ease;

  &::after {
    content: '';
    position: absolute;
    display: none;
    left: 6px;
    top: 2px;
    width: 6px;
    height: 12px;
    border: solid white;
    border-width: 0 2px 2px 0;
    transform: rotate(45deg);
  }

  ${Checkbox}:checked + & {
    background: #F28C42;
    border-color: #F28C42;
  }

  ${Checkbox}:checked + &::after {
    display: block;
  }

  &:hover {
    border-color: #F28C42;
  }
`;

const Text = styled.span`
  flex: 1;
  transition: all 0.2s ease;
  
  ${({ $checked }) =>
    $checked &&
    `
    text-decoration: line-through;
    color: #5d4037;
    opacity: 0.7;
  `}
`;

const Empty = styled.div`
  font-size: 1.1rem;
  color: #666;
  text-align: center;
  padding: 2rem;
  background: rgba(255, 255, 255, 0.6);
  border-radius: 8px;
  border: 1px solid #ddd;
  font-style: italic;
`;
