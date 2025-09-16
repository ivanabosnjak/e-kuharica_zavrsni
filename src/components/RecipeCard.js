import React, {useState, useEffect, useCallback,  memo} from 'react';
import styled from 'styled-components';
import { Link, useNavigate } from 'react-router-dom';
import ScheduleIcon from '@mui/icons-material/Schedule';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../context/AuthContext';
import LazyImage from './LazyImage';
import PostsService from '../services/postsService';
import ConfirmModal from './ConfirmModal';

const RecipeCard = memo(({ id, title, image, time, category, servings, difficulty, onDelete, isFeatured, isInCarousel })  => {

  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [featured, setFeatured] = useState(isFeatured);
  const [inCarousel, setInCarousel] = useState(isInCarousel);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalResolve, setModalResolve] = useState(null);
  const [modalMessage, setModalMessage] = useState('');

  useEffect(() => {
    setFeatured(isFeatured);
  }, [isFeatured]);

  useEffect(() => {
    setInCarousel(isInCarousel);
  }, [isInCarousel]);

   const handleEdit = useCallback(async (e) => {
      e.stopPropagation();
      e.preventDefault();
      navigate(`/uredi-recept/${id}`);
    }, [navigate, id]);

    const confirmModal = (message) => {
      setModalMessage(message);
      setIsModalOpen(true);
      return new Promise((resolve) => setModalResolve(() => resolve));
    };

  const handleDelete = useCallback (async (e) => {
    e.stopPropagation();
    e.preventDefault();

    if (isDeleting) return; // Sprečava dupli klik

    try {
      setIsDeleting(true);
      
      const confirmed = await confirmModal("Jeste li sigurni da želite obrisati ovaj recept?");
      
      if (!confirmed) return;
      // Koristi PostsService
      const result = await PostsService.deleteRecipe(id, {
        showConfirm: false,
        showSuccess: true 
      });

      if (result.success) {
        // Pozovi callback iz parent komponente (Home)
        if (onDelete) {
          onDelete(id);
        }
      } else if (result.cancelled) {
        console.log('RecipeCard: Brisanje otkazano');
      } else {
        console.error('RecipeCard: Greška pri brisanju:', result.error);
      }
    } catch (err) {
      console.error('RecipeCard: Neočekivana greška:', err);
    } finally {
      setIsDeleting(false);
    }
  }, [id, onDelete, isDeleting]);

  const toggleFeatured = useCallback (async (e) => {
    e.stopPropagation();
    e.preventDefault();

    if (isUpdating) return;

    const newFeaturedValue = !featured;
    
    try {
      setIsUpdating(true);
      
      // Optimistic update
      setFeatured(newFeaturedValue);
      
      // Koristi PostsService
      const result = await PostsService.updateFeaturedStatus(id, newFeaturedValue);
      
      if (!result.success) {
        // Vrati na staro stanje ako je greška
        setFeatured(!newFeaturedValue);
        alert(`Greška pri ažuriranju featured: ${result.error}`);
      }
    } catch (error) {
      console.error('RecipeCard: Greška pri featured update:', error);
      setFeatured(!newFeaturedValue);
      alert('Neočekivana greška pri ažuriranju featured stanja');
    } finally {
      setIsUpdating(false);
    }
    
  }, [id, featured, isUpdating]);

  const toggleCarousel = useCallback( async (e) => {
    e.stopPropagation();
    e.preventDefault();
    
    if (isUpdating) return;

    const newCarouselValue = !inCarousel;
    
    try {
      setIsUpdating(true);
      
      // Optimistic update
      setInCarousel(newCarouselValue);

      // Koristi PostsService
      const result = await PostsService.updateCarouselStatus(id, newCarouselValue);
      
      if (!result.success) {
        // Vrati na staro stanje ako je greška
        setInCarousel(!newCarouselValue);
        alert(`Greška pri ažuriranju carousel: ${result.error}`);
      }
    } catch (error) {
      console.error('RecipeCard: Greška pri carousel update:', error);
      setInCarousel(!newCarouselValue);
      alert('Neočekivana greška pri ažuriranju carousel stanja');
    } finally {
      setIsUpdating(false);
    }
    
  }, [id, inCarousel, isUpdating]);
  
    let baseUrl;

    if (image.startsWith("http")) {
      // već je cijeli URL
      baseUrl = image;
    } else {
      // samo ime fajla, koristi getPublicUrl
      const { data } = supabase.storage
        .from("posts")
        .getPublicUrl(`recipes/${image}`);
      baseUrl = data?.publicUrl;
    }

    const optimizedImage = baseUrl
      ? `${baseUrl}?width=400&height=300&quality=80&format=webp`
      : null;

  return (
    <>
      <CardLink to={`/recept/${id}`}>
        <Card>
          <ImageWrapper>
            <StyledLazyImage src={optimizedImage || baseUrl} alt={title} />
            <Overlay>
              <div>Vrijeme pripreme: {time} min</div>
              <div>Broj porcija: {servings}</div>
              <div>Težina: {difficulty}</div>
            </Overlay>
          </ImageWrapper>
          <CardContent>
            <Title>{title}</Title>
            {isAdmin && (
              <AdminSection>
                <AdminButtons>
                  <EditButton onClick={handleEdit}>
                    Uredi
                  </EditButton>
                  <DeleteButton onClick={(e) => {e.stopPropagation(); handleDelete(e)}}>
                    Obriši
                  </DeleteButton>
                </AdminButtons>

                <AdminCheckboxes>
                  <CheckboxLabel onClick={(e) => e.stopPropagation()}>
                    <StyledCheckbox
                      type="checkbox"
                      checked={featured}
                      onChange={toggleFeatured}
                    />
                    <span>Izdvojeno</span>
                  </CheckboxLabel>

                  <CheckboxLabel onClick={(e) => e.stopPropagation()}>
                    <StyledCheckbox
                      type="checkbox"
                      checked={inCarousel}
                      onChange={toggleCarousel}
                    />
                    <span>Carousel</span>
                  </CheckboxLabel>
                </AdminCheckboxes>
              </AdminSection>
            )}
            <InfoWrapper>
              <TimeWrapper>
                <ScheduleIcon style={{ color: '#8B7541', fontSize: '22px' }} />
                <Description> {time} min</Description>
              </TimeWrapper>
              <Description>{category}</Description>
            </InfoWrapper>
          </CardContent>
        </Card>
      </CardLink>

      {isModalOpen && (
        <ConfirmModal
          message={modalMessage}
          onConfirm={() => { modalResolve(true); setIsModalOpen(false); }}
          onCancel={() => { modalResolve(false); setIsModalOpen(false); }}
          confirmText="Obriši"
          cancelText="Otkaži"
        />
      )}
    </>
  );
});

const Card = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 320px;
  overflow: hidden;
  background-color: transparent;
  margin: 1rem auto;
`;

const ImageWrapper = styled.div`
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
  overflow: hidden;

  &:hover > div {
    opacity: 1;
  }
`;

const StyledLazyImage = styled(LazyImage)`
  width: 100%;
  aspect-ratio: 4/3;
  object-fit: cover;
`;

const Overlay = styled.div`
  position: absolute;
  top: 0; left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.6);
  color: white;
  opacity: 0;
  transition: opacity 0.3s ease;

  display: flex;
  flex-direction: column;
  font-size: 1.2rem;
  padding: 1.5rem;
  pointer-events: none;
  font-family: 'Lora', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  font-style: italic;
`;

const CardContent = styled.div`
  padding: 0.5rem;
  text-align: center;
`;

const CardLink = styled(Link)`
  text-decoration: none;
  color: inherit;
  display: block;
`;

const InfoWrapper = styled.div`
  display: flex;
  justify-content: space-between;
  margin-top: 0.5rem;
  font-size: 1rem;
  font-weight: 500;
  border-top: 1px solid #8B7541;
  border-bottom: 1px solid #8B7541;
  padding: 0.5rem 0;
`;

const Title = styled.h3`
  font-family: 'Oswald', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  font-size: 23px;
  line-height: 30px;
  font-weight: normal;
  font-style: normal;
  text-transform: uppercase;
  transition: color 0.3s ease;

  &:hover {
    color: #F28C42;
    cursor: pointer;
  }
`;

const Description = styled.p`
  font-family: 'Lora', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  font-size: 18px;
  line-height: 22px;
  font-weight: normal;
  font-style: italic;
  text-transform: none;
  text-decoration: none;
  color: #5d4037;
`;

const TimeWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #555;
`;

const AdminSection = styled.div`
  margin-top: 1rem;
`;

const AdminButtons = styled.div`
  display: flex;
  gap: 0.4rem;
  margin-bottom: 0.75rem;
  justify-content: center;

  @media (max-width: 768px) {
    gap: 0.3rem;
    margin-bottom: 0.5rem;
  }
`;

const AdminCheckboxes = styled.div`
  display: flex;
  gap: 0.75rem;
  justify-content: center;
  flex-wrap: wrap;
  
  @media (max-width: 768px) {
    gap: 0.5rem;
  }
`;

const BaseButton = styled.button`
  border: none;
  padding: 0.5rem 0.75rem;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  min-width: 60px;

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  }

  &:active {
    transform: translateY(0);
  }
`;

const EditButton = styled(BaseButton)`
  background: #F28C42;
  color: white;

  &:hover {
    background: #e67300;
  }
`;

const DeleteButton = styled(BaseButton)`
  background: #dc3545;
  color: white;

  &:hover {
    background: #c82333;
  }
`;

const CheckboxLabel = styled.label`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.85rem;
  cursor: pointer;
  color: #444;
  transition: all 0.2s ease;

  span {
    font-weight: 500;
    user-select: none;
  }
`;

const StyledCheckbox = styled.input`
  appearance: none;
  width: 18px;
  height: 18px;
  border: 2px solid #ddd;
  border-radius: 4px;
  display: inline-block;
  position: relative;
  cursor: pointer;
  transition: all 0.2s ease;
  background: white;

  &:checked {
    background-color: #F28C42;
    border-color: #F28C42;
  }

  &:checked::after {
    content: "✓";
    position: absolute;
    top: -3px;
    left: 2px;
    font-size: 14px;
    color: white;
    font-weight: bold;
  }
`;

export default React.memo(RecipeCard);