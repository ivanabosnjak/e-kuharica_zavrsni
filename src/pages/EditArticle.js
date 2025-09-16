import React, { useState, useEffect } from "react";
import styled from "styled-components";
import MyButton from "../components/MyButton";
import { supabase } from "../lib/supabaseClient";
import { useParams, useNavigate } from "react-router-dom";
import { resizeImage } from "../utils/imageUtils";
import LoadingSpinner from "../components/LoadingSpinner";

export default function EditArticle() {
  const { id } = useParams(); // ID članka iz URL-a
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imageUrl, setImageUrl] = useState(""); // postojeća slika
  const [imagePreview, setImagePreview] = useState(""); // preview nove slike
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);

  // 1. Dohvati postojeći članak
  useEffect(() => {
    const fetchArticle = async () => {
      const { data: postData, error: postError } = await supabase
        .from("POST")
        .select("*")
        .eq("id", id)
        .single();

      if (postError) {
        console.error("Greška pri dohvaćanju članka:", postError);
        return;
      }

      setTitle(postData.title);
      setExcerpt(postData.excerpt);
      setImageUrl(postData.image_url || "");
      setImagePreview(postData.image_url || "");

      // dohvat sadržaja (STEP)
      const { data: stepData, error: stepError } = await supabase
        .from("STEP")
        .select("text")
        .eq("post_id", id)
        .single();

      if (stepError) {
        console.error("Greška pri dohvaćanju sadržaja:", stepError);
      } else {
        setContent(stepData?.text || "");
      }

      setLoading(false);
    };

    fetchArticle();
  }, [id]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      // Kreiranje preview URL-a za novu sliku
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
    }
  };

  // 2. Ažuriranje članka
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    let finalImageUrl = imageUrl;

    // ako korisnik odabere novu sliku
    if (imageFile) {
      const resizedFile = await resizeImage(imageFile, 800, 800);
      const fileName = `${Date.now()}_${resizedFile.name}`;
      const { error: uploadError } = await supabase.storage
        .from("posts")
        .upload(`articles/${fileName}`, resizedFile);

      if (uploadError) {
        console.error("Greška pri uploadu slike:", uploadError);
        alert("Slika nije spremljena.");
        setLoading(false);
        return;
      }

      finalImageUrl = supabase.storage
        .from("posts")
        .getPublicUrl(`articles/${fileName}`).data.publicUrl;
    }

    // update članka
    const { error: postError } = await supabase
      .from("POST")
      .update({
        title,
        excerpt,
        image_url: finalImageUrl,
      })
      .eq("id", id);

    if (postError) {
      console.error("Greška pri spremanju članka:", postError);
      alert("Članak nije spremljen.");
      setLoading(false);
      return;
    }

    // update sadržaja
    const { error: stepError } = await supabase
      .from("STEP")
      .update({ text: content })
      .eq("post_id", id);

    if (stepError) {
      console.error("Greška pri spremanju sadržaja:", stepError);
      alert("Članak spremljen, ali sadržaj nije.");
    } else {
      alert("Članak uspješno ažuriran!");
      navigate(`/clanak/${id}`); // redirect na članak
    }

    setLoading(false);
  };

  if (loading) {
    return <LoadingContainer><LoadingSpinner /></LoadingContainer>;
  }

  return (
    <FormContainer>
      <Title>Uredi članak</Title>
      <Form onSubmit={handleSubmit}>
        <FormGroup>
          <Label>Naziv članka</Label>
          <Input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Naslov članka"
            required
          />
        </FormGroup>

        <FormGroup>
          <Label>Slika članka</Label>
          <FileInput
            type="file"
            accept="image/*"
            onChange={handleImageChange}
          />
          {imagePreview && (
            <ImagePreview src={imagePreview} alt="Slika članka" />
          )}
        </FormGroup>

        <FormGroup>
          <Label>Izdvojeni isječak članka</Label>
          <Textarea
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            placeholder="Kratki opis koji će se prikazati u listi članaka..."
            required
            rows={4}
          />
        </FormGroup>

        <FormGroup>
          <Label>Sadržaj članka</Label>
          <LargeTextarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Unesite kompletan sadržaj članka..."
            required
            rows={8}
          />
        </FormGroup>

        <ButtonContainer>
          <MyButton type="submit">Spremi izmjene</MyButton>
        </ButtonContainer>
      </Form>
    </FormContainer>
  );
}

const LoadingContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 50vh;
  font-size: 1.2rem;
  color: #E25C1B;
`;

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

const ImagePreview = styled.img`
  max-width: 200px;
  margin-top: 10px;
  border-radius: 6px;
  border: 2px solid #ddd;
  object-fit: cover;
`;

const ButtonContainer = styled.div`
  display: flex;
  justify-content: center;
  margin-top: 1rem;
`;