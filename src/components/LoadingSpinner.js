import React from 'react';
import styled, { keyframes } from 'styled-components';


export default function LoadingSpinner() {
  return (
    <SpinnerWrapper>
      <Spinner />
      <SpinnerText>Učitavanje...</SpinnerText>
    </SpinnerWrapper>
  );
}

const spin = keyframes`
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
`;

const SpinnerWrapper = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 2rem;
`;

const Spinner = styled.div`
  border: 3px solid #F28C42;
  border-top: 3px solid #F28C42;
  border-radius: 50%;
  width: 30px;
  height: 30px;
  animation: ${spin} 1s linear infinite;
`;

const SpinnerText = styled.span`
  margin-left: 10px;
`;

