import React from "react";
import styled from "styled-components";

export default function AboutUs() {
  return (
    <Wrapper>
      <Title>O nama</Title>
      <Paragraph>
        Ova e-kuharica nastala je kao završni rad i rezultat
        je ljubavi prema kuhanju, tehnologiji i dijeljenju znanja.
      </Paragraph>
      <Paragraph>
        Cilj projekta je omogućiti jednostavan pristup receptima na 
        jednom mjestu, na moderan i pregledan način. Svaki recept 
        prati detaljan opis, sastojci i upute kako bi kuhanje bilo 
        što jednostavnije i ugodnije.
      </Paragraph>
      <Paragraph>
        Iako je projekt nastao kao samostalan rad jedne osobe, iza njega stoji želja da se stvori prostor 
        u kojem će se okupljati svi ljubitelji kuhanja i razmjene ideja.
      </Paragraph>
      <Paragraph>
        Ako želite podijeliti svoje dojmove ili prijedloge slobodno se javite na:
        <ContactLink href="mailto:ekuharica.zavrsni@gmail.com">
          ekuharica.zavrsni@gmail.com
        </ContactLink>
      </Paragraph>
    </Wrapper>
  );
}

const Wrapper = styled.div`
  max-width: 800px;
  margin: 2rem auto;
  padding: 2rem;
  text-align: left;
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  border: 1px solid #f0f0f0;
  
  @media (max-width: 768px) {
    margin: 1rem;
    padding: 1.5rem;
  }
`;

const Title = styled.h1`

  position: relative;
  font-family: 'Oswald', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  font-weight: normal;
  font-style: normal;
  text-transform: uppercase;
  margin-bottom: 1rem;
  color: #E25C1B;
  font-size: 3rem;
  
  &::after {
    content: '';
    position: absolute;
    bottom: -8px;
    left: 0;
    width: 60px;
    height: 3px;
    background: linear-gradient(90deg, #ff7700, #ff9500);
    border-radius: 2px;
  }
  
  @media (max-width: 768px) {
    font-size: 1.8rem;
  }
`;

const Paragraph = styled.p`
  margin-bottom: 1.5rem;
  line-height: 1.7;
  color: #555;
  font-family: 'Lora', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  font-style: normal;
  font-size: 1.05rem;
  transition: color 0.2s ease;
  
  &:hover {
    color: #333;
  }
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const ContactLink = styled.a`
  color: #ff7700;
  text-decoration: none;
  margin-left: 0.5rem;
  padding: 0.2rem 0.4rem;
  margin-bottom: 1.5rem;
  line-height: 1.7;
  font-family: 'Lora', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  font-style: normal;
  font-size: 1.05rem;
  font-weight: bold;
  border-radius: 4px;
  transition: all 0.2s ease;
  
  &:hover {
    color: #ff5500;
    background-color: rgba(255, 119, 0, 0.08);
    text-decoration: none;
  }
  
  &:active {
    transform: translateY(1px);
  }
`;
