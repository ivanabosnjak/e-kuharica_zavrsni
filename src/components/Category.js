import React from 'react';
import styled from 'styled-components';
import { Link } from "react-router-dom";

export default function Category({ image, title }) {
    return(
        <StyledLink to={`/recepti/${title.toLowerCase()}`}>
            <CategoryContainer>
                <Image src={image} alt={title} loading='lazy' />
                <Title>{title}</Title>
            </CategoryContainer>
        </StyledLink>
    );
}

const CategoryContainer = styled.div`
    display: flex;
    align-items: center;
    justify-content: center;
    flex-direction: column;
    padding: 1rem;
    border-radius: 8px;
    text-align: center;
    cursor: pointer;

    &:hover img {
        transform: scale(1.05);
    }

    &:hover h3::after {
        width: 100%;
    }
`;
const Image = styled.img`
    width: 150px;
    height: 150px;
    border-radius: 50%;
    object-fit: cover;
    transition: transform 0.3s ease;
`;
const Title = styled.h3`
    margin-top: 0.5rem;
    font-size: 1.5rem;
    color: #333;
    font-family: 'Oswald', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
    font-weight: normal;
    font-style: normal;
    text-transform: uppercase;
    margin-bottom: 1rem;
    position: relative;
    display: inline-block;

    &::after {
        content: "";
        position: absolute;
        left: 0;
        bottom: -4px;
        height: 2px;
        width: 0;
        background-color: orange;
        transition: width 0.3s ease;
    }
`;
const StyledLink = styled(Link)`
    text-decoration: none;
    color: inherit;
    display: block;
  
`;