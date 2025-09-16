import React, { useState } from 'react';
import styled from 'styled-components';
import MyButton from '../components/MyButton';
import { supabase } from '../lib/supabaseClient';
import { resizeImage } from '../utils/imageUtils';
import LoadingSpinner from '../components/LoadingSpinner';

export default function AddRecipeForm() {

  const [loading, setLoading] = useState(false);

  const [title, setTitle] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [category, setCategory] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [nutrition, setNutrition] = useState({
    calories: '',
    sugar: '',
    fat: '',
    protein:'',
    carbs: ''
  });
  const [time, setTime] = useState('');
  const [servings, setServings] = useState('');
  const [level, setLevel] = useState(''); 
  const [ingredientsText, setIngredientsText] = useState('');
  const [steps, setSteps] = useState([{ text: '', image: null }]);
  const [imagePreview, setImagePreview] = useState(null);


  const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);
  console.log('Form submitted!');

  try{

  let imageUrl = '';
  
      if (imageFile) {
        console.log('Uploading image...', imageFile); 
        const resizedFile = await resizeImage(imageFile, 800, 800);
        const fileName = `${Date.now()}_${resizedFile.name}`; // jedinstveno ime
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('posts/recipes')      // ime bucket-a
          .upload(fileName, resizedFile);
  
        if (uploadError) {
          console.error('Greška pri uploadu slike:', uploadError);
          alert(`Slika nije spremljena: ${uploadError.message}`);
          return;
        }

        console.log('Upload successful:', uploadData);
  
        // Generiranje javnog URL-a
        imageUrl = supabase.storage.from('posts/recipes').getPublicUrl(fileName).data.publicUrl;
        console.log('Image URL:', imageUrl); 
      }

  // 1. Spremi osnovne podatke u POST
  console.log('Saving to POST table...');
  const { data: postData, error: postError } = await supabase
    .from("POST")
    .insert([
      {
        title,
        category,
        excerpt,
        image_url: imageUrl, 
        type: 'recipe',
      },
    ])
    .select()
    .single();

  if (postError) {
    console.error("Greška pri spremanju recepta:", postError);
    alert(`Nešto nije u redu sa spremanjem recepta: ${postError.message}`);
    return;
  }
  console.log('POST saved:', postData);
  const postId = postData.id;

  // 2. Spremi info (vrijeme, porcije, težina)
  const { error: infoError } = await supabase.from("INFO_TABLE").insert([
    {
      post_id: postId,
      prep_time: time,
      servings,
      level,
    },
  ]);
  if (infoError) console.error("Greška u INFO:", infoError);

  // 3. Spremi nutricionističke podatke
  const { error: nutritionError } = await supabase.from("NUTRITION").insert([
    {
      post_id: postId,
      calories: Number(nutrition.calories) || 0,
      sugar: Number(nutrition.sugar) || 0 ,
      fat: Number(nutrition.fat) || 0,
      protein: Number(nutrition.protein) || 0,
      carbs: Number(nutrition.carbs) || 0,
    },
  ]);
  if (nutritionError) console.error("Greška u NUTRITION:", nutritionError);

  // 4. Spremi sastojke (svaki red je novi sastojak)
  const ingredientsArray = ingredientsText
    .split("\n")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);

  const { error: ingredientsError } = await supabase.from("INGREDIENT").insert(
    ingredientsArray.map((ingredient) => ({
      post_id: postId,
      text: ingredient,
    }))
  );
  if (ingredientsError) console.error("Greška u INGREDIENT:", ingredientsError);

  // 5. Spremi korake
    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
    let stepImageUrl = null;

    if (step.image) {
      // ako imaš upload slika za korake
      console.log(`Uploading step ${i + 1} image...`);
      const resizedFile = await resizeImage(step.image.file , 800, 800);
      const fileName = `${Date.now()}_${resizedFile.name}`;
      const { error: uploadError } = await supabase.storage
        .from("posts")
        .upload(`steps/${fileName}`, resizedFile);

      if (uploadError) {
        console.error("Greška pri uploadu slike koraka:", uploadError);
      } else {
        stepImageUrl = supabase.storage.from("posts").getPublicUrl(`steps/${fileName}`).data.publicUrl;
      }
    }

    const { error: stepError } = await supabase.from("STEP").insert([
      {
        post_id: postId,
        text: step.text,
        image_url: stepImageUrl,
        number: i + 1,
      },
    ]);

    if (stepError) console.error("Greška u STEP:", stepError);
  }

  alert("Recept uspješno spremljen!");
  console.log('Recipe saved successfully!');
  // reset form
  setTitle("");
  setImageFile(null);
  setCategory("");
  setExcerpt("");
  setNutrition({ calories: "", sugar: "", fat: "" , protein: "", carbs: ""});
  setTime("");
  setServings("");
  setLevel("");
  setIngredientsText("");
  setImagePreview(null);
  setSteps([{ text: "", image: null }]);
} catch (err) {
    console.error("Greška:", err);
    alert(`Došlo je do greške: ${err.message}`);
} finally {
      setLoading(false); // ← obavezno reset
    }
  };

  const updateStepText = (index, text) => {
    const updated = [...steps];
    updated[index].text = text;
    setSteps(updated);
  };

  const handleStepImageUpload = (index, file) => {
    const updated = [...steps];
    updated[index].image = file ? {
      file,
      preview: URL.createObjectURL(file)
    } : null;
    setSteps(updated);
  };


  const addNewStep = () => {
    setSteps([...steps, { text: '', image: null }]);
  };

  const removeStep = (index) => {
    if (steps.length > 1) { // ← ISPRAVKA: sprječava brisanje zadnjeg koraka
      const updated = [...steps];
      updated.splice(index, 1);
      setSteps(updated);
    }
  };

  if (loading) {
    return <LoadingContainer> <LoadingSpinner/></LoadingContainer>;
  }

  return (
    <FormContainer >
      <Title>Dodaj novi recept</Title>
      <Form onSubmit={handleSubmit}>
        <FormGroup>
          <Label>Naziv recepta</Label>
          <Input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="npr. Čokoladna torta"
            required
          />
        </FormGroup>

        <FormGroup>
          <Label>Slika</Label>
          <FileInput
            type="file"
            accept='image/*'
            onChange={(e) => {
              const file = e.target.files?.[0] || null;
              setImageFile(file);
              if (file) {
                setImagePreview(URL.createObjectURL(file));
              } else {
                setImagePreview(null);
              }
            }}
            required
          />
          {imagePreview && <ImagePreview src={imagePreview} alt="Preview" />}
        </FormGroup>

        <FormGroup>
          <Label>Kategorija</Label>
          <Select
            type="text"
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
            placeholder={`npr.Ovaj kolač je jednostavan za pripremu i savršen za svaku prigodu.`}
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
            onChange={(e) =>
              setNutrition({ ...nutrition, calories: parseFloat(e.target.value) || 0 })
            }
            placeholder="npr. 554"
            required
          />
        </FormGroup>

        <FormGroup>
          <Label>Šećer</Label>
          <Input
            type="number"
            value={nutrition.sugar}
            onChange={(e) =>
              setNutrition({ ...nutrition, sugar: parseFloat(e.target.value) || 0 })
            }
            placeholder="npr. 52"
            required
          />
        </FormGroup>

        <FormGroup>
          <Label>Masti</Label>
          <Input
            type="number"
            value={nutrition.fat}
            onChange={(e) =>
              setNutrition({ ...nutrition, fat: parseFloat(e.target.value) || 0 })
            }
            placeholder="npr. 25"
            required
          />
        </FormGroup>

        <FormGroup>
          <Label>Proteini</Label>
          <Input
            type="number"
            value={nutrition.protein}
            onChange={(e) =>
              setNutrition({ ...nutrition, protein: parseFloat(e.target.value) || 0})
            }
            placeholder="npr. 25"
            required
          />
        </FormGroup>

        <FormGroup>
          <Label>Ugljikohidrati</Label>
          <Input
            type="number"
            value={nutrition.carbs}
            onChange={(e) =>
              setNutrition({ ...nutrition, carbs: parseFloat(e.target.value) || 0 })
            }
            placeholder="npr. 25.5"
            required
          />
        </FormGroup>
      </NutritionGrid>


      <InfoGrid>
        <FormGroup>
          <Label>Priprema (min)</Label>
          <Input
            type="number"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            placeholder="npr. 30"
            required
          />
        </FormGroup>

        <FormGroup>
          <Label>Broj porcija</Label>
          <Input
            type="number"
            value={servings}
            onChange={(e) => setServings(e.target.value)}
            placeholder="npr. 4"
            required
          />
        </FormGroup>

        <FormGroup>
          <Label>Težina</Label>
          <Select
            type="text"
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            required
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
          rows={4}
          placeholder={`npr.\n200g čokolade\n3 jaja\n100g brašna`}
          required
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
              required
              rows={3}
            />
            
            <FileInput
              type="file"
              accept="image/*"
              onChange={(e) => handleStepImageUpload(index, e.target.files[0])}
            />
            
            {step.image?.preview && (
              <StepImagePreview 
                src={step.image.preview} 
                alt={`Preview korak ${index + 1}`}
              />
            )}
          </StepWrapper>
        ))}

        <ButtonContainer>
          <MyButton type="submit">Spremi recept</MyButton>
        </ButtonContainer>
      </Form>
    </FormContainer>
  );
}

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
    border-color: #8B7541;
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
  margin-top: 10px;
  border-radius: 6px;
  border: 2px solid #e0d5c0;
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
  max-width: 200px;
  margin-top: 10px;
  border-radius: 6px;
  border: 2px solid #e0d5c0;
`;

const ButtonContainer = styled.div`
  display: flex;
  justify-content: center;
  margin-top: 2rem;
`;

const LoadingContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 50vh;
  font-size: 1.2rem;
  color: #E25C1B;
`;