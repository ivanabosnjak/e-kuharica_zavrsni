import React, { useState } from 'react';
import styled from 'styled-components';
import MyButton from './MyButton';
import { supabase } from "../lib/supabaseClient";

export default function CommentForm({ parentId = null, postId, replyTo = null, onAddComment, onReplyComplete }) {

  console.log("postId:", postId, "parentId:", parentId);


  const [author, setAuthor] = useState("");
  const [email, setEmail] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);
    setErrorMsg("");

    const {data, error } = await supabase
      .from('COMMENT')
      .insert([{
        post_id: postId,        // <-- sada nije null
        parent_id: parentId,    // ako je odgovor na komentar
        author: author,
        email: email,
        content: content,
        is_reply: !!parentId
      }])
      .select()
      .single();


    if (error) {
      console.error("Greška pri spremanju komentara:", error);
      setErrorMsg("Došlo je do pogreške. Pokušajte ponovno.");
    } else {
      console.log("Komentar spremljen!");
      if (onAddComment) onAddComment(data);
      setSuccess(true);
      setAuthor(""); 
      setEmail("");
      setContent("");
      
      if (parentId && onReplyComplete) {
        setTimeout(() => {
          onReplyComplete();
        }, 1500);
    }
  }
        setLoading(false);
  };

 return (
  <FormContainer>
    <Title>
      {replyTo ? `Odgovor na komentar korisnika ${replyTo}` : 'Ostavite Komentar'}
    </Title>

    <Form onSubmit={handleSubmit}>
      <FormGroup>
        <Label htmlFor="author">Ime:</Label>
        <Input 
          type="text"
          id="author"
          placeholder="Unesite vaše ime"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          required
        />
      </FormGroup>

      <FormGroup>
        <Label htmlFor="email">Email:</Label>
        <Input 
          type="email"
          id="email"
          placeholder="Unesite vaš email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </FormGroup>

      <FormGroup>
        <Label htmlFor="comment">Komentar:</Label>
        <Textarea
          id="comment"
          placeholder="Napišite vaš komentar..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
        />
      </FormGroup>

      <ButtonWrapper>
        <MyButton type="submit" disabled={loading}>
          {loading ? "Slanje..." : "Pošalji"}
        </MyButton>
      </ButtonWrapper>

      {success && (
        <SuccessMessage>
          Komentar je uspješno poslan!
        </SuccessMessage>
      )}
      
      {errorMsg && (
        <ErrorMessage>
          {errorMsg}
        </ErrorMessage>
      )}
    </Form>
  </FormContainer>
);

}

const FormContainer = styled.div`
  margin-top: 3rem;
  padding: 2rem;
  background: #F1ECDF;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
`;

const Title = styled.h3`
  color: #E25C1B;
  margin-bottom: 2rem;
  font-size: 1.8rem;
  font-family: 'Oswald', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  text-transform: uppercase;
`;

const Form = styled.form`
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
  text-transform: uppercase;
`;

const Input = styled.input`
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

const Textarea = styled.textarea`
  padding: 0.75rem;
  border: 2px solid #e0d5c0;
  border-radius: 6px;
  font-size: 1rem;
  font-family: inherit;
  min-height: 120px;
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

const ButtonWrapper = styled.div`
  display: flex;
  justify-content: flex-end;
  margin-top: 1rem;
`;

const SuccessMessage = styled.div`
  padding: 0.75rem;
  border-radius: 6px;
  font-weight: 500;
  color: #155724;
  background-color: #d4edda;
  border: 1px solid #c3e6cb;
  text-align: center;
`;

const ErrorMessage = styled.div`
  padding: 0.75rem;
  border-radius: 6px;
  font-weight: 500;
  color: #721c24;
  background-color: #f8d7da;
  border: 1px solid #f5c6cb;
  text-align: center;
`;
