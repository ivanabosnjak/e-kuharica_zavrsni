import React, { useState } from 'react';
import styled from 'styled-components';
import MyButton from '../components/MyButton';
import { supabase } from '../lib/supabaseClient';
import { resizeImage } from '../utils/imageUtils';
import LoadingSpinner from '../components/LoadingSpinner';

export default function AddArticle() {

  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [content, setContent] = useState('');
  const [excerpt, setExcerpt] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try{
    let imageUrl = '';

    if (imageFile) {
      const resizedFile = await resizeImage(imageFile, 800, 800);
      const fileName = `${Date.now()}_${resizedFile.name}`; // jedinstveno ime
      const { error } = await supabase.storage
        .from('posts/articles')      // ime bucket-a
        .upload(fileName, resizedFile);

      if (error) {
        console.error('Greška pri uploadu slike:', error);
        alert('Slika nije spremljena.');
        return;
      }

      // Generiranje javnog URL-a
      imageUrl = supabase.storage.from('posts/articles').getPublicUrl(fileName).data.publicUrl;
    }

    const { data: postData, error: postError } = await supabase
      .from('POST')
      .insert([
        {
          title,
          type: 'article',
          image_url: imageUrl,
          excerpt,
        },
      ])
      .select();

    if (!postError && postData?.length) {
      const { error: stepError } = await supabase
        .from('STEP')
        .insert([
          {
            post_id: postData[0].id,
            text: content,
          },
        ]);

      if (stepError) {
        console.error("Greška pri spremanju sadržaja:", stepError);
        alert("Članak spremljen, ali sadržaj nije.");
      } else {
        alert("Članak i sadržaj uspješno spremljeni!");
        setTitle('');
        setImageFile('');
        setExcerpt('');
        setContent('');
      }
    } else {
      console.error("Greška pri spremanju članka:", postError);
      alert("Članak nije spremljen.");
    }
  } catch (err) {
      console.error('Neočekivana greška:', err);
      alert('Došlo je do greške.');
    } finally {
      setLoading(false); 
    }
  };

  if (loading) {
    return (
      <LoadingContainer>
        <LoadingSpinner />
      </LoadingContainer>
    );
  }

  return (
    <FormContainer>
      <Title>Dodaj novi članak</Title>
      <Form onSubmit={handleSubmit}>
        <FormGroup>
          <Label>Naziv članka</Label>
            <Input
              type="text"
              placeholder="Naslov članka"
              value={title}
              onChange={e => setTitle(e.target.value)}
              required
            />
        </FormGroup>
        <FormGroup>
          <Label>Slika članka</Label>
            <FileInput
              type="file"
              accept='image/*'
              onChange={(e) => setImageFile(e.target.files[0])}
              required
            />
        </FormGroup>
        <FormGroup>
          <Label>Izdvojeni isječak članka</Label>
            <Textarea
              placeholder="Izdvojeni isječak"
              value={excerpt}
              onChange={e => setExcerpt(e.target.value)}
              required
              rows={6}
            />
        </FormGroup>
        <FormGroup>
          <Label>Sadržaj članka</Label>
        <LargeTextarea
          placeholder="Sadržaj članka"
          value={content}
          onChange={e => setContent(e.target.value)}
          required
          rows={6}
        />
        </FormGroup>
        <ButtonContainer>
          <MyButton type="submit">Spremi članak</MyButton>
        </ButtonContainer>
      </Form>
    </FormContainer>
  );
}

const FormContainer = styled.div`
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

const FileInput = styled(Input)`
  padding: 0.5rem 0.75rem;
  cursor: pointer;

  &::file-selector-button {
    background: #F28C42;
    color: white;
    border: none;
    padding: 0.5rem 1rem;
    border-radius: 6px;
    margin-right: 0.75rem;
    cursor: pointer;
    transition: background-color 0.2s ease;
  }

  &::file-selector-button:hover {
    background: #e67300;
  }
`;

const Textarea = styled.textarea`
  width: 100%;
  padding: 0.75rem;
  border: 2px solid #e0d5c0;
  border-radius: 6px;
  font-size: 1rem;
  font-family: inherit;
  resize: vertical;
  min-height: 100px;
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

const LargeTextarea = styled(Textarea)`
  min-height: 200px;
`;

const ButtonContainer = styled.div`
  display: flex;
  justify-content: center;
  margin-top: 1rem;
`;
const LoadingContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 50vh;
  font-size: 1.2rem;
  color: #E25C1B;
`;