import React, { useState } from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import { useSubscribe } from '../hooks/useSubscribe';
import { useAuth } from '../context/AuthContext';

export default function Footer() {
  const [email, setEmail] = useState('');
  const { isAdmin } = useAuth();
  const { subscribe, message } = useSubscribe();

  const handleSubscribe = async (e) => {
    e.preventDefault();
    const success = await subscribe(email);
    if (success) setEmail('');
  };

  return (
    <FooterContainer>
      <Newsletter>
        <h4>Pretplati se na naš newsletter</h4>
        <form onSubmit={handleSubscribe}>
          <Input
            type="email"
            placeholder="Unesite svoj email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <SubscribeButton type="submit">Pretplati se</SubscribeButton>
        </form>
        {message && <Message>{message}</Message>}
      </Newsletter>

        <FooterBottom>
          {!isAdmin && <AdminLink to="/admin-login">Admin prijava</AdminLink>}
          <Copyright>© 2025 e-Kuharica. Sva prava pridržana.</Copyright>
        </FooterBottom>
    </FooterContainer>
  );
}

const FooterContainer = styled.footer`
  background-color: #F28C42;
  color: white;
  padding: 2rem;
  text-align: center;
  margin-top: 4rem;
`;

const Newsletter = styled.div`
display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 1rem;

  h4 {
    margin-bottom: 0.7rem;
  }

  form {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
`;

const Input = styled.input`
  padding: 0.5rem 1rem;
  border: none;
  min-width: 220px;
  font-size: 1rem;
  border-radius: 8px;
  border: 2px solid #F28C42;
  outline: none;
  transition: 0.3s ease;

 &:focus {
    outline: none;
    border-color: white;
  }

  &::placeholder {
    color: #8B7541;
  }
`;

const SubscribeButton = styled.button`
  color: #f77f00;
  text-decoration: none;
  font-weight: 500;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  transition: all 0.2s ease;
  font-size: 0.9rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  background: white;
  
  &:hover {
    background: #ffe0b2;
    border-color: rgba(255, 255, 255, 0.5);
    transform: translateY(-1px);
  }
`;

const Message = styled.p`
  margin-top: 1rem;
  font-size: 1rem;
  color: white;        /* zelena boja za uspjeh */
  padding: 0.75rem 1rem;
  width: 20%;
  text-align: center;

  /* Ako želiš crvenu boju za greške, možeš dodati props */
  ${({ error }) => error && `
    color: #721c24;;
   
  `}
`;
const Copyright = styled.p`
  margin: 0;
  opacity: 0.8;
  font-size: 0.9rem;
`;
const FooterBottom = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
  margin-top: 1.5rem;
  
  @media (max-width: 768px) {
    flex-direction: column;
    gap: 1rem;
    padding-top: 1.5rem;
  }
`;

const AdminLink = styled(Link)`
  color: rgba(255, 255, 255, 0.8);
  text-decoration: none;
  font-weight: 500;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  transition: all 0.2s ease;
  font-size: 0.9rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  
  &:hover {
    color: white;
    background: rgba(255, 255, 255, 0.1);
    border-color: rgba(255, 255, 255, 0.5);
    transform: translateY(-1px);
  }
`;