import React, {useState, useEffect, useCallback, memo} from 'react';
import styled from 'styled-components';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../context/AuthContext';
import LazyImage from './LazyImage';
import PostsService from '../services/postsService';
import ConfirmModal from './ConfirmModal';

 const ArticleCard = memo (({ id, title, excerpt, image, date, onDelete, isFeatured}) => {

  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [featured, setFeatured] = useState(isFeatured);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalResolve, setModalResolve] = useState(null);
  const [modalMessage, setModalMessage] = useState('');

  useEffect(() => {
    setFeatured(isFeatured);
  }, [isFeatured]);

  const confirmModal = (message) => {
    setModalMessage(message);
    setIsModalOpen(true);
    return new Promise((resolve) => setModalResolve(() => resolve));
  };

  const formattedDate = date
    ? new Date(date).toLocaleDateString('hr-HR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : '';

    const handleDelete = useCallback (async (e) => {
      e.stopPropagation();  
      e.preventDefault();

      if (isDeleting) return; // Sprečava dupli klik

      try {
        setIsDeleting(true);
        
        const confirmed = await confirmModal("Jeste li sigurni da želite obrisati ovaj članak?");
        if (!confirmed) return;
        // Koristi PostsService
        const result = await PostsService.deleteArticle(id, {
          showConfirm: true,
          showSuccess: false // Ne prikazuj alert, jer će parent komponenta refresh-ati podatke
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

    const handleEdit = useCallback(async (e) => {
      e.stopPropagation();
      e.preventDefault();
      navigate(`/uredi-clanak/${id}`);
    }, [navigate, id]);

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

    let baseUrl;

    if (image.startsWith("http")) {
      // već je cijeli URL
      baseUrl = image;
    } else {
      // samo ime fajla, koristi getPublicUrl
      const { data } = supabase.storage
        .from("posts")
        .getPublicUrl(`articles/${image}`);
      baseUrl = data?.publicUrl;
    }

    const optimizedImage = baseUrl
      ? `${baseUrl}?width=400&height=300&quality=80&format=webp`
      : null;


  return (
    <>
      <CardLink to={`/clanak/${id}`}>
        <Card>
          {image && (
            <ImageContainer>
              <StyledLazyImage src={optimizedImage || baseUrl} alt={title} />
            </ImageContainer>
          )}
          <CardContent>
            <DateText>{formattedDate}</DateText>
            <Title>{title}</Title>
            <Excerpt>{excerpt}</Excerpt>
            {isAdmin && 
            <AdminButtons>
              <EditButton onClick={handleEdit}>Uredi</EditButton>
              <DeleteButton onClick={handleDelete}>Obriši</DeleteButton>
              <CheckboxLabel onClick={(e) => e.stopPropagation()}>
                <StyledCheckbox
                  type="checkbox"
                  checked={featured}
                  onChange={toggleFeatured}
                />
                <span>Izdvojeno</span>
              </CheckboxLabel>
            </AdminButtons>
            }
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
  width: 100%;
  background: transparent;
  overflow: hidden;
  display: flex;
  flex-direction: row;
  min-height: 250px; /* Odgovara visini slike */

  @media (max-width: 768px) {
    flex-direction: column;
    min-height: auto;
  }
`;

const CardLink = styled(Link)`
  text-decoration: none;
  color: inherit;
  display: block;
  width: 100%;
`;

const ImageContainer = styled.div`
  flex: 0 0 250px; /* Fiksna širina 250px */
  width: 250px;
  height: 250px; /* 1:1 aspect ratio */
  min-width: 0;
  
  @media (max-width: 992px) {
    flex: 0 0 200px;
    width: 200px;
    height: 200px;
  }
  
  @media (max-width: 768px) {
    flex: none;
    width: 100%;
    height: 250px;
    max-width: 250px;
    margin: 0 auto; /* Centriraj na mobilnom */
  }
`;

const StyledLazyImage = styled(LazyImage)`
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
`;

const CardContent = styled.div`
  flex: 1; /* Zauzima preostali prostor */
  min-width: 0; /* Važno za text overflow */
  padding: 1rem;
  color: #333;
  display: flex;
  flex-direction: column;
  justify-content: space-between;

  @media (max-width: 768px) {
    padding: 1rem 0.5rem;
  }
`;

const DateText = styled.p`
  margin: 0 0 0.5rem 0; 
  font-size: 1.2rem;
  color: #8B7541;
  font-family: 'Lora', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  font-style: italic;
  
  @media (max-width: 768px) {
    font-size: 1rem;
  }
`;

const Title = styled.h2`
  font-family: 'Oswald', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  font-weight: normal;
  font-style: normal;
  text-transform: uppercase;
  text-decoration: none;
  transition: color 0.3s ease;
  margin: 0 0 0.5rem 0;
  line-height: 1.3;
  
  /* Ograniči broj redaka */
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;

  &:hover {
    color: #F28C42;
    cursor: pointer;
  }
  
  @media (max-width: 768px) {
    font-size: 1.3rem;
    -webkit-line-clamp: 3;
  }
`;

const Excerpt = styled.h3`
  margin: 0 0 1rem 0;
  font-weight: 400;
  font-family: 'Lora', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  font-style: normal;
  line-height: 1.5;
  font-size: 0.9rem;
  flex: 1; 
  
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  
  @media (max-width: 768px) {
    font-size: 0.9rem;
    -webkit-line-clamp: 2;
  }
`;

const AdminButtons = styled.div`
  display: flex;
  gap: 0.4rem;
  flex-wrap: wrap;
  margin-top: auto; /* Gurni na dno */

  @media (max-width: 768px) {
    gap: 0.3rem;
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
  
  @media (max-width: 768px) {
    padding: 0.4rem 0.6rem;
    font-size: 0.8rem;
    min-width: 50px;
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
  
  @media (max-width: 768px) {
    font-size: 0.8rem;
    gap: 0.2rem;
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
  
  @media (max-width: 768px) {
    width: 16px;
    height: 16px;
    
    &:checked::after {
      font-size: 12px;
      top: -2px;
      left: 1px;
    }
  }
`;

export default React.memo(ArticleCard);