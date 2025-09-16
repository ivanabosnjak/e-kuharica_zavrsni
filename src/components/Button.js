import React from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';

export default function Button({ to, children }) {
  return (
    <StyledLink to={to}>
      <StyledButton>{children}</StyledButton>
    </StyledLink>
  );
}

const StyledLink = styled(Link)`
  text-decoration: none;
`;

const StyledButton = styled.button`
  background-color: #f77f00;
  color: white;
  border: none;
  padding: 0.8rem 1.5rem;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  margin-top: 1rem;
  transition: background-color 0.3s ease;

  &:hover {
    background-color: #e76f00;
  }
`;