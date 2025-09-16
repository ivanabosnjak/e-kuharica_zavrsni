import React, {useState} from 'react';
import styled from 'styled-components';
import { useSubscribe } from '../hooks/useSubscribe';

export default function Subscribe() {

  const [email, setEmail] = useState('');
  const { subscribe, message } = useSubscribe();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const success = await subscribe(email);
    if (success) setEmail('');
  };

  return (
    <SubscribeContainer>
      <SubscribeTitle>Ne propustite nijedan recept!</SubscribeTitle>
      <SubscribeText>
        Prijavite se na naš newsletter i budite prvi koji će saznati 
        o novim receptima, savjetima i ekskluzivnim ponudama.
      </SubscribeText>
      <SubscribeForm onSubmit={handleSubmit}>
        <EmailInput 
          type="email" 
          placeholder="Unesite vašu email adresu" 
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <SubscribeButton type="submit">Prijavi se</SubscribeButton>
      </SubscribeForm>
       {message && <Message>{message}</Message>}
    </SubscribeContainer>
   
  );
}
const SubscribeContainer = styled.div`
  display: flex;
    flex-direction: column;
  background-color: transparent;
    padding: 2rem;
  text-align: center;
  align-items: center;
  margin: 2rem auto;
  max-width: 600px;
  border: 2px dashed #e0d5c0;
`;  
const SubscribeTitle = styled.h2`
  color: #d62828;
  font-size: 2.2rem;
  width: 90%;
  margin-bottom: 1rem;
  margin-top: 0;
  font-family: 'Oswald', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  font-weight: normal;
  font-style: normal;
  text-transform: uppercase;
`;
const SubscribeText = styled.p`
  color: #333;
  width: 90%;
  font-size: 1.2rem;
  margin-bottom: 1.5rem;
  font-family: 'Lora', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  font-style: normal;
  font-weight: normal;
`;
const SubscribeForm = styled.form`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
    width: 100%;
`;

const EmailInput = styled.input`
  width: 90%;
  padding: 0.75rem;
  border: 1px solid #ccc;
  font-size: 1rem;
`;
const SubscribeButton = styled.button`
  width: 90%;
  background-color: #d62828;
  color: white;
  padding: 0.75rem 1.5rem;
  border: none;
  font-size: 1rem;
  cursor: pointer;

  &:hover {
    background-color: #a61b1b;
  }
`;
const Message = styled.p`
  margin-top: 1rem;
  font-size: 1rem;
  color: #155724;       
  background-color: #d4edda; 
  border: 1px solid #c3e6cb;
  padding: 0.75rem 1rem;
  border-radius: 5px;
  width: 90%;
  text-align: center;

  ${({ error }) => error && `
    color: #721c24;
    background-color: #f8d7da;
    border-color: #f5c6cb;
  `}
`;
