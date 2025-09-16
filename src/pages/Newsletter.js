import React, { useState } from 'react';
import styled from 'styled-components';
import MyButton from '../components/MyButton';

export default function Newsletter() {
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!subject || !content) {
      setStatus({ success: false, message: 'Molimo popunite sve podatke.' });
      return;
    }

    setLoading(true);
    setStatus(null);

    try {
      const res = await fetch('https://onhagdifjshuwrzbeopz.functions.supabase.co/send-newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, content }),
      });

      const data = await res.json();

      if (res.ok) {
        setStatus({ success: true, message: 'Newsletter poslan uspješno!' });
        setSubject('');
        setContent('');
      } else {
        setStatus({ success: false, message: data.error || 'Greška prilikom slanja.' });
      }
    } catch (error) {
      console.error(error);
      setStatus({ success: false, message: 'Došlo je do greške prilikom slanja.' });
    } finally {
      setLoading(false);
    }
  };


  return (
    <Container>
      <Title>Slanje Newslettera</Title>
      <Form>
        <FormGroup>
          <Label>Naslov newslettera</Label>
          <Input
            type="text"
            placeholder="Unesite naslov newslettera"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
        </FormGroup>

        <FormGroup>
          <Label>Sadržaj newslettera</Label>
          <TextArea
            placeholder="Unesite sadržaj newslettera..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
        </FormGroup>

        <ButtonContainer>
          <MyButton onClick={handleSend} disabled={loading}>
            {loading ? 'Šaljem...' : 'Pošalji newsletter'}
          </MyButton>
        </ButtonContainer>

        {status && (
          <StatusMessage $success={status.success}>
            {status.message}
          </StatusMessage>
        )}
      </Form>
    </Container>
  );
}

const Container = styled.div`
  max-width: 600px;
  margin: 2rem auto;
  background: #F1ECDF;
  padding: 2.5rem;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
`;

const Title = styled.h2`
  text-align: center;
  color: #E25C1B;
  margin-bottom: 2rem;
  font-size: 3rem;
  font-family: 'Oswald', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  font-weight: normal;
  font-style: normal;
  text-transform: uppercase;
`;

const Form = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
`;

const Label = styled.label`
  font-weight: bold;
  color: #5d4037;
  margin-bottom: 0.5rem;
  font-size: 0.95rem;
  font-family: Karla, Arial, Helvetica, "Nimbus Sans L", sans-serif;
  font-style: normal;
  text-transform: uppercase;
`;

const Input = styled.input`
  width: 100%;
  padding: 0.75rem;
  border: 2px solid #e0d5c0;
  border-radius: 6px;
  font-size: 1rem;
  transition: border-color 0.2s ease;
  box-sizing: border-box;

  &:focus {
    outline: none;
    border-color: #F28C42;
  }

  &::placeholder {
    color: #8B7541;
  }
`;

const TextArea = styled.textarea`
  width: 100%;
  padding: 0.75rem;
  height: 200px;
  border: 2px solid #e0d5c0;
  border-radius: 6px;
  font-size: 1rem;
  font-family: inherit;
  resize: vertical;
  transition: border-color 0.2s ease;
  box-sizing: border-box;

  &:focus {
    outline: none;
    border-color: #F28C42;
  }

  &::placeholder {
    color: #8B7541;
  }
`;

const ButtonContainer = styled.div`
  display: flex;
  justify-content: center;
  margin-top: 1rem;
`;

const StatusMessage = styled.div`
  text-align: center;
  margin-top: 1rem;
  padding: 0.75rem;
  border-radius: 6px;
  font-weight: 500;
  color: ${props => (props.$success ? '#155724' : '#721c24')};
  background-color: ${props => (props.$success ? '#d4edda' : '#f8d7da')};
  border: 1px solid ${props => (props.$success ? '#c3e6cb' : '#f5c6cb')};
`;