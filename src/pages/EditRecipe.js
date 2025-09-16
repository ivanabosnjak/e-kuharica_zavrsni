import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import MyButton from '../components/MyButton';
import { supabase } from '../lib/supabaseClient';
import { useParams, useNavigate } from 'react-router-dom';
import { resizeImage } from '../utils/imageUtils';
import LoadingSpinner from '../components/LoadingSpinner';

export default function EditRecipe() {
  const { id } = useParams(); // id recepta
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [currentImageUrl, setCurrentImageUrl] = useState(''); 
  const [imagePreview, setImagePreview] = useState('')
  const [category, setCategory] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [nutrition, setNutrition] = useState({
    calories: '',
    sugar: '',
    fat: '',
    protein: '',
    carbs: ''
  });
  const [time, setTime] = useState('');
  const [servings, setServings] = useState('');
  const [level, setLevel] = useState('');
  const [ingredientsText, setIngredientsText] = useState('');
  const [steps, setSteps] = useState([{ text: '', image: null }]);
  const [stepPreviews, setStepPreviews] = useState({});

  // Dohvat recepta
  useEffect(() => {
    const fetchRecipe = async () => {
      try{
        const { data: post, error: postError } = await supabase
          .from('POST')
          .select('*')
          .eq('id', id)
          .single();
        if (postError) return console.error(postError);

        console.log('Loaded post:', post);

        setTitle(post.title || '');
        setCategory(post.category || '');
        setExcerpt(post.excerpt || '');
        if (post.image_url) {
            setCurrentImageUrl(post.image_url);
            setImagePreview(post.image_url);
          }

        // INFO_TABLE
        const { data: info } = await supabase
          .from('INFO_TABLE')
          .select('*')
          .eq('post_id', id)
          .single();

        if (info) {
          console.log('Loaded info:', info);
          setTime(info.prep_time || 0);
          setServings(info.servings || 0);
          setLevel(info.level || '');
        }

        // NUTRITION
        const { data: nutri } = await supabase
          .from('NUTRITION')
          .select('*')
          .eq('post_id', id)
          .single();
         if (nutri) {
            console.log('Loaded nutrition:', nutri); // Debug log
            setNutrition({
              calories: nutri.calories || 0 ,
              sugar: nutri.sugar || 0,
              fat: nutri.fat || 0,
              protein: nutri.protein || 0,
              carbs: nutri.carbs || 0
            });
          }

        // INGREDIENT
        const { data: ing } = await supabase
          .from('INGREDIENT')
          .select('*')
          .eq('post_id', id);
         if (ing && ing.length > 0) {
            console.log('Loaded ingredients:', ing); // Debug log
            setIngredientsText(ing.map(i => i.text).join('\n'));
          }

        // STEP
        const { data: stepData } = await supabase
          .from('STEP')
          .select('*')
          .eq('post_id', id)
          .order('number', { ascending: true });
          if (stepData && stepData.length > 0) {
            console.log('Loaded steps:', stepData); // Debug log
            setSteps(stepData.map(s => ({ text: s.text || '', image: s.image_url || null })));
          }

      } catch (error) {
          console.error('Error fetching recipe:', error);
        } finally {
          setLoading(false);
        }
      };

      if (id) {
        fetchRecipe();
      }
    }, [id]);

   if (loading) {
    return <LoadingContainer><LoadingSpinner/> </LoadingContainer>;
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      // Kreiranje preview URL-a za novu sliku
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    let finalImageUrl = currentImageUrl;

    if (imageFile instanceof File) {

      const resizedFile = await resizeImage(imageFile, 800, 800);
      const fileName = `${Date.now()}_${resizedFile.name}`;
      const { error: uploadError } = await supabase.storage
        .from('posts/recipes')
        .upload(fileName, resizedFile);
      if (uploadError) return alert(uploadError.message);
      finalImageUrl = supabase.storage.from('posts/recipes').getPublicUrl(fileName).data.publicUrl;
    }

    // Update POST
    const { error: postError } = await supabase
      .from('POST')
      .update({ title, category, excerpt, image_url: finalImageUrl })
      .eq('id', id);
    if (postError) return alert(postError.message);

    // Update INFO_TABLE
    await supabase
      .from('INFO_TABLE')
      .update({ prep_time: time, servings, level })
      .eq('post_id', id);

    // Update NUTRITION
    await supabase
      .from('NUTRITION')
      .update({
        calories: Number(nutrition.calories) || 0,
        sugar: Number(nutrition.sugar) || 0,
        fat: Number(nutrition.fat) || 0,
        protein: Number(nutrition.protein) || 0,
        carbs: Number(nutrition.carbs) || 0,
      })
      .eq('post_id', id);

  // Delete old ingredients & insert new
    await supabase.from('INGREDIENT').delete().eq('post_id', id);
    const ingredientsArray = ingredientsText.split('\n').map(i => i.trim()).filter(Boolean);
    await supabase.from('INGREDIENT').insert(ingredientsArray.map(i => ({ post_id: id, text: i })));

    // STEP
    await supabase.from('STEP').delete().eq('post_id', id); // brišemo stare
    for (let i = 0; i < steps.length; i++) {
      let stepImageUrl = steps[i].image;

      if (stepImageUrl instanceof File) {
        const resizedFile = await resizeImage(stepImageUrl, 800, 800);
        const fileName = `${Date.now()}_${resizedFile.name}`;
        await supabase.storage.from('posts').upload(`steps/${fileName}`, resizedFile);
        stepImageUrl = supabase.storage.from('posts').getPublicUrl(`steps/${fileName}`).data.publicUrl;
      }
      await supabase.from('STEP').insert([{ post_id: id, text: steps[i].text, image_url: stepImageUrl, number: i + 1 }]);
    }

    alert('Recept uspješno ažuriran!');
    navigate(`/recept/${id}`);
  };

  const updateStepText = (index, text) => {
    const updated = [...steps];
    updated[index].text = text;
    setSteps(updated);
  };

  const handleStepImageUpload = (index, file) => {
    const updated = [...steps];
    updated[index].image = file;
    setSteps(updated);

    if (file) {
        const previewUrl = URL.createObjectURL(file);
        setStepPreviews(prev => ({
            ...prev,
            [index]: previewUrl
        }));
        }
  };

  const addNewStep = () => setSteps([...steps, { text: '', image: null }]);
  const removeStep = (index) => {
    if (steps.length > 1) {
      const updated = [...steps];
      updated.splice(index, 1);
      setSteps(updated);
    }
  };

  return (
    <FormContainer>
      <Title>Uredi recept</Title>
      <Form onSubmit={handleSubmit}>
        
        <FormGroup>
          <Label>Naziv recepta</Label>
          <Input 
            value={title} 
            onChange={(e) => setTitle(e.target.value)} 
            required 
          />
        </FormGroup>

        <FormGroup>
          <Label>Slika</Label>
          <FileInput 
            type="file" 
            accept="image/*" 
            onChange={handleImageChange} 
          />
          {imagePreview && (
            <ImagePreview src={imagePreview} alt="Recipe preview" />
          )}
        </FormGroup>

        <FormGroup>
          <Label>Kategorija</Label>
          <Select 
            value={category} 
            onChange={(e) => setCategory(e.target.value)} 
            required
          >
              <option value="">Odaberi kategoriju</option>
              <option value="Predjela">Predjela</option>
              <option value="Glavna jela">Glavna jela</option>
              <option value="Juhe">Juhe</option>
              <option value="Salate">Salate</option>
              <option value="Deserti">Deserti</option>
              <option value="Kokteli">Kokteli</option>
        </Select>
        </FormGroup>

        <FormGroup>
          <Label>Opis recepta</Label>
          <Textarea 
            value={excerpt} 
            onChange={(e) => setExcerpt(e.target.value)} 
            rows={4} 
            required 
          />
        </FormGroup>

        <SectionTitle>Prehrambena vrijednost</SectionTitle>
        <NutritionGrid>
          <FormGroup>
            <Label>Kalorije</Label>
            <Input 
              type="number" 
              value={nutrition.calories} 
              onChange={(e) => setNutrition({ ...nutrition, calories: e.target.value })} 
            />
          </FormGroup>

          <FormGroup>
            <Label>Šećer (g)</Label>
            <Input 
              type="number" 
              value={nutrition.sugar} 
              onChange={(e) => setNutrition({ ...nutrition, sugar: e.target.value })} 
            />
          </FormGroup>

          <FormGroup>
            <Label>Masti (g)</Label>
            <Input
              type="number" 
              value={nutrition.fat} 
              onChange={(e) => setNutrition({ ...nutrition, fat: e.target.value })} 
            />
          </FormGroup>

          <FormGroup>
            <Label>Proteini (g)</Label>
            <Input 
              type="number" 
              value={nutrition.protein} 
              onChange={(e) => setNutrition({ ...nutrition, protein: e.target.value })} 
            />
          </FormGroup>

          <FormGroup>
            <Label>Ugljikohidrati (g)</Label>
            <Input 
              type="number" 
              value={nutrition.carbs} 
              onChange={(e) => setNutrition({ ...nutrition, carbs: e.target.value })} 
            />
          </FormGroup>
        </NutritionGrid>

        <InfoGrid>
          <FormGroup>
            <Label>Vrijeme pripreme (min)</Label>
            <Input 
              type="number" 
              value={time} 
              onChange={(e) => setTime(e.target.value)} 
            />
          </FormGroup>

          <FormGroup>
            <Label>Broj porcija</Label>
            <Input 
              type="number" 
              value={servings} 
              onChange={(e) => setServings(e.target.value)} 
            />
          </FormGroup>

          <FormGroup>
            <Label>Težina</Label>
            <Select 
              value={level} 
              onChange={(e) => setLevel(e.target.value)}
            >
              <option value="">Odaberi težinu</option>
              <option value="Lako">Lako</option>
              <option value="Srednje">Srednje</option>
              <option value="Teško">Teško</option>
            </Select>
          </FormGroup>
        </InfoGrid>

        <FormGroup>
          <Label>Sastojci (svaki u novi red)</Label>
          <LargeTextarea 
            value={ingredientsText} 
            onChange={(e) => setIngredientsText(e.target.value)} 
            rows={6} 
            placeholder={`npr.\n200g čokolade\n3 jaja\n100g brašna`}
          />
        </FormGroup>

        <SectionTitle>Koraci pripreme</SectionTitle>
        {steps.map((step, index) => (
          <StepWrapper key={index}>
            <StepHeader>
              <StepNumber>Korak {index + 1}</StepNumber>
              <ButtonsWrapper>
                {index === steps.length - 1 && (
                  <AddButton type="button" onClick={addNewStep}>
                    Dodaj korak
                  </AddButton>
                )}
                {steps.length > 1 && (
                  <RemoveButton type="button" onClick={() => removeStep(index)}>
                    Ukloni
                  </RemoveButton>
                )}
              </ButtonsWrapper>
            </StepHeader>

            <Textarea 
              value={step.text} 
              onChange={(e) => updateStepText(index, e.target.value)} 
              placeholder={`Opis koraka ${index + 1}`}
              rows={3}
            />
            
            <FileInput 
              type="file" 
              accept="image/*" 
              onChange={(e) => handleStepImageUpload(index, e.target.files[0])} 
            />

            {(stepPreviews[index] || step.image) && (
              <StepImagePreview 
                src={stepPreviews[index] || step.image} 
                alt={`Step ${index + 1}`}
              />
            )}
          </StepWrapper>
        ))}

        <ButtonContainer>
          <MyButton type="submit">Spremi promjene</MyButton>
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
  max-width: 700px;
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

const Select = styled.select`
  width: 100%;
  padding: 0.75rem;
  border: 2px solid #e0d5c0;
  border-radius: 6px;
  font-size: 1rem;
  transition: border-color 0.2s ease;
  box-sizing: border-box;
  background: white;

  &:focus {
    outline: none;
    border-color: #F28C42;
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
  min-height: 150px;
`;

const ImagePreview = styled.img`
  max-width: 200px;
  max-height: 200px;
  margin-top: 10px;
  border-radius: 6px;
  border: 2px solid #ddd;
  object-fit: cover;
`;

const SectionTitle = styled.h3`
  margin-top: 2rem;
  margin-bottom: 1rem;
  color: #E25C1B;
  font-family: 'Oswald', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  font-size: 1.5rem;
  text-transform: uppercase;
`;

const NutritionGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
`;

const InfoGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
`;

const StepWrapper = styled.div`
  background: rgba(255, 255, 255, 0.3);
  padding: 1.5rem;
  border-radius: 8px;
  border: 1px solid #e0d5c0;
`;

const StepHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
`;

const StepNumber = styled.h4`
  color: #E25C1B;
  font-family: 'Oswald', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  font-size: 1.2rem;
  text-transform: uppercase;
  margin: 0;
`;

const ButtonsWrapper = styled.div`
  display: flex;
  gap: 0.5rem;
`;

const AddButton = styled.button`
  background: #F28C42;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.2s ease;
  font-size: 0.9rem;

  &:hover {
    background: #e67300;
  }
`;

const RemoveButton = styled.button`
  background: #dc3545;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.2s ease;
  font-size: 0.9rem;

  &:hover {
    background: #c82333;
  }
`;

const StepImagePreview = styled.img`
  max-width: 150px;
  max-height: 150px;
  margin-top: 10px;
  border-radius: 6px;
  border: 2px solid #e0d5c0;
  object-fit: cover;
`;

const ButtonContainer = styled.div`
  display: flex;
  justify-content: center;
  margin-top: 2rem;
`;