import React from 'react';
import styled from 'styled-components';

export default function Instructions({ steps }) {
  console.log('=== Instructions Component Debug ===');
  console.log('Received steps:', steps);
  console.log('Steps length:', steps?.length);
  console.log('Steps array:', JSON.stringify(steps, null, 2));

  if (!steps || steps.length === 0) {
    console.log(' No steps provided or empty array');
    return <Container>Nema koraka za prikaz.</Container>;
  }

  return (
    <Container>
      {steps.map((step, index) => {
        console.log(`--- Step ${index + 1} Debug ---`);
        console.log('Step object:', step);
        console.log('Step ID:', step.id);
        console.log('Step number:', step.number);
        console.log('Step text:', step.text);
        console.log('Step image_url:', step.image_url);
        console.log('Image_url type:', typeof step.image_url);
        console.log('Has image:', !!step.image_url);
        console.log('Image_url length:', step.image_url?.length);
        
        return (
          <Step key={step.id}>
            {step.number && <StepNumber>Korak {step.number}</StepNumber>}
            
            <StepText>{step.text}</StepText>
            
            {step.image_url && (
              
                <StepImage 
                  src={step.image_url} 
                  alt={`Korak ${step.number}`}
                />
              
            )}
            
          </Step>
        );
      })}
    </Container>
  );
}

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  gap: 2rem;
  margin-top: 2rem;
  margin-bottom: 2rem;
`;

const Step = styled.div`
  background: #F1ECDF;
  padding: 1rem;
  width: 100%;
`;

const StepNumber = styled.h3`
  color: #E25C1B;
  margin-bottom: 0.5rem;
  font-family: 'Oswald', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  font-weight: bold;
  font-style: normal;
  text-transform: uppercase;
`;

const StepText = styled.p`
  font-size: 1.2rem;
  color: #333;
  font-family: 'Lora', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  font-weight: normal;
  font-style: normal;
  white-space: pre-wrap;
`;

const StepImage = styled.img`
  margin-top: 1rem;
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  border: 2px solid #ddd;
`;