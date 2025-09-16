import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import styled from "styled-components";

export default function Unsubscribe() {
  const [searchParams] = useSearchParams();
  const [message, setMessage] = useState("Obrađujem...");
  const [isLoading, setIsLoading] = useState(true);
  const [isSuccess, setIsSuccess] = useState(null);

  useEffect(() => {
    const userId = searchParams.get("id");
    if (!userId) {
      setMessage("Neispravan link.");
      setIsLoading(false);
      setIsSuccess(false);
      return;
    }

    const unsubscribeUser = async () => {
      try {
        const { data, error } = await supabase
          .from("CONTACT")
          .update({ is_subscribed: false })
          .eq("id", userId)
          .select()
          .single();

        if (error || !data) {
          setMessage("Došlo je do greške ili korisnik nije pronađen.");
          setIsSuccess(false);
        } else {
          setMessage("Uspješno ste se odjavili s newslettera.");
          setIsSuccess(true);
        }
      } catch (error) {
        setMessage("Došlo je do greške prilikom odjave.");
        setIsSuccess(false);
      } finally {
        setIsLoading(false);
      }
    };

    unsubscribeUser();
  }, [searchParams]);

  return (
    <Container>
      <Card>
        <Title>Newsletter Odjava</Title>
        
        {isLoading ? (
          <LoadingMessage>
            <LoadingSpinner />
            Obrađujem zahtjev...
          </LoadingMessage>
        ) : (
          <Message $isSuccess={isSuccess}>
            {message}
          </Message>
        )}
        
        {!isLoading && isSuccess && (
          <AdditionalInfo>
            Više nećete primati naše newsletter poruke na svoju email adresu.
          </AdditionalInfo>
        )}
      </Card>
    </Container>
  );
}

const Container = styled.div`
  min-height: 60vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
`;

const Card = styled.div`
  max-width: 500px;
  background: #F1ECDF;
  padding: 2.5rem;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  text-align: center;
`;

const Title = styled.h2`
  color: #E25C1B;
  margin-bottom: 2rem;
  font-size: 2rem;
  font-family: 'Oswald', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  font-weight: normal;
  text-transform: uppercase;
`;

const LoadingMessage = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  color: #5d4037;
  font-size: 1.1rem;
`;

const LoadingSpinner = styled.div`
  width: 40px;
  height: 40px;
  border: 3px solid #ddd;
  border-top: 3px solid #F28C42;
  border-radius: 50%;
  animation: spin 1s linear infinite;

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

const Message = styled.div`
  padding: 1rem;
  border-radius: 6px;
  font-size: 1.1rem;
  font-weight: 500;
  color: ${props => (props.$isSuccess ? '#155724' : '#721c24')};
  background-color: ${props => (props.$isSuccess ? '#d4edda' : '#f8d7da')};
  border: 1px solid ${props => (props.$isSuccess ? '#c3e6cb' : '#f5c6cb')};
`;

const AdditionalInfo = styled.p`
  margin-top: 1.5rem;
  color: #666;
  font-size: 0.95rem;
  line-height: 1.4;
`;