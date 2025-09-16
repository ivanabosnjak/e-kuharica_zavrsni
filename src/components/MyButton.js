import React from 'react';
import styled from 'styled-components';
export default function MyButton({ onClick, children }) {
  return <StyledButton onClick={onClick}>{children}</StyledButton>;
}
const StyledButton = styled.button`
  display: inline-block;
  width: auto;
  background-color: #F28C42;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  cursor: pointer;
  font-size: 0.9rem;
  margin-top: 0.5rem;
  font-family: 'Karla', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  line-height: 26px;
  font-weight: bold;
  font-style: normal;
  text-transform: uppercase;
  text-decoration: none;
  letter-spacing: 0.5px;
  transition: all 0.2s ease;
  border-radius: 6px;

  &:hover {
    background-color: #e67300;
    transform: translateY(-1px);
  }

  &:active {
    transform: translateY(0);
  }
`;