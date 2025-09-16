import React, {useState, useEffect} from "react";
import styled from "styled-components";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { Link } from "react-router-dom";
import { FaCircleChevronLeft, FaCircleChevronRight } from "react-icons/fa6";
import { supabase } from '../lib/supabaseClient';
import LoadingSpinner from "./LoadingSpinner";

const RecipeCarousel = () => {

  const [carouselRecipes, setCarouselRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCarouselRecipes = async () => {
      try {
        const { data, error } = await supabase
          .from('POST')
          .select(`*, INFO_TABLE(*)`)
          .eq('type', 'recipe')
          .eq('isInCarousel', true)
          .order('date', { ascending: false });

        if (error) {
          console.error('Greška pri fetchanju carousel recepata:', error);
          return;
        }

        console.log('Carousel recepti:', data); // Za debugiranje
        setCarouselRecipes(data || []);
      } catch (error) {
        console.error('Greška:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCarouselRecipes();
  }, []);

   const fallbackImages = [
    { src: "/images/pasta.jpg", alt: "Pasta", id: 1, title: "Pasta", category: "Rucak" },
    { src: "/images/burger.jpg", alt: "Burger", id: 2, title: "Burger", category: "Dorucak" },
    { src: "/images/cake.jpg", alt: "Kolac", id: 3, title: "Kolac", category: "Desert" },
    { src: "/images/chicken.jpg", alt: "Piletina", id: 4, title: "Piletina", category: "Ručak" },
  ];

  const displayData = carouselRecipes.length > 0 ? carouselRecipes : fallbackImages;

  const PrevArrow = ({ onClick }) => (
  <ArrowLeft onClick={onClick}>
    <FaCircleChevronLeft />
  </ArrowLeft>
);
const NextArrow = ({ onClick }) => (
  <ArrowRight onClick={onClick}>
    <FaCircleChevronRight />
  </ArrowRight>
);

  const settings = {
    centerMode: true,
    centerPadding: "300px",
    slidesToShow: 1,
    infinite: true,
    autoplay: true,
    autoplaySpeed: 7000,
    arrows: true,
    prevArrow: <PrevArrow/>,
    nextArrow: <NextArrow />,
    responsive: [
      {
        breakpoint: 1200, // laptopi
        settings: {
          centerPadding: "200px",
        },
      },
      {
        breakpoint: 992, // tableti landscape
        settings: {
          centerPadding: "100px",
        },
      },
      {
        breakpoint: 768, // tableti portret
        settings: {
          centerPadding: "50px",
        },
      },
      {
        breakpoint: 576, // mobiteli
        settings: {
          centerMode: false, // da bude full width
          centerPadding: "0px",
        },
      },
    ],
  };

   if (loading) {
    return (
      <CarouselContainer>
        <div><LoadingSpinner/></div>
      </CarouselContainer>
    );
  }

   return (
    <CarouselContainer>
      <Slider {...settings}>
        {displayData.map((item, index) => {
           // Optimizirani URL iz Supabase-a
          let imgUrl = item.image_url || item.src;
          if (imgUrl && imgUrl.includes("supabase.co")) {
            imgUrl = `${imgUrl}?width=800&format=webp&quality=80`;
          }
          return (
            <CarouselItem key={item.id}>
              <StyledLink to={`/recept/${item.id}`}>
                <ImageWrapper>
                  <RecipeImage src={imgUrl}
                  alt={item.title || item.alt} 
                  loading={index === 0 ? "eager" : "lazy"} />
                  <GradientOverlay>
                    <TextWrapper>
                      <SmallText>{item.category}</SmallText>
                      <Text> {item.title}</Text>
                    </TextWrapper>
                  </GradientOverlay>
                </ImageWrapper>
              </StyledLink>
            </CarouselItem>
          );
        })}
      </Slider>
    </CarouselContainer>
  );
};

const CarouselContainer = styled.div`
  width: 100%;
  margin: 2rem auto;
`;

const CarouselItem = styled.div`
  padding: 0 10px;
`;

const RecipeImage = styled.img`
  width: 100%;
  height: 500px;
  object-fit: cover;

  @media (max-width: 992px) {
  height: 400px;
  }

  @media (max-width: 768px) {
    height: 300px;
  }

  @media (max-width: 576px) {
    height: 250px;
  }
`;

const StyledLink = styled(Link)`
  display: block;
  width: 100%;
  height: 100%;
  text-decoration: none;
`;

const GradientOverlay = styled.div`
  position: absolute;
  bottom: 0;
  left: 0;
  height: 70%;
  width: 100%;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.99), rgba(0, 0, 0, 0));
  pointer-events: none; // da ne ometa klikove na sliku
  z-index: 5;
`;
const ImageWrapper = styled.div`
  position: relative;
  width: 100%;
  height: 500px;
  overflow: hidden;

  @media (max-width: 992px) {
  height: 400px;
  }

  @media (max-width: 768px) {
    height: 300px;
  }

  @media (max-width: 576px) {
    height: 250px;
  }
`;
const TextWrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  height: 100%;
  padding: 50px;
  z-index: 6; // da bude iznad gradienta
`;
const Text = styled.p`
  
  color: white;
  font-size: 35px;
  font-family: 'Lora', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  text-transform: uppercase;
  line-height: 28px;
  font-weight: normal;
  font-style: normal;
  `;
const SmallText = styled.p`
  color: white;
  font-size: 25px;
  font-family: 'Lora', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  line-height: 22px;
  font-weight: normal;
  font-style: italic;
  text-transform: none;
  text-decoration: none
`;

const ArrowLeft = styled.div`
  position: absolute;
  top: 50%;
  left: 15px;
  transform: translateY(-50%);
  font-size: 2.5rem;
  color: #FAF9F4;
  cursor: pointer;
  z-index: 10;

  @media (max-width: 768px) {
    font-size: 2rem;
  }
  @media (max-width: 576px) {
    font-size: 1.5rem;
  }
`;

const ArrowRight = styled(ArrowLeft)`
  left: auto;
  right: 15px;
`;

export default RecipeCarousel;