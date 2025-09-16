import React from 'react';
import styled from 'styled-components';
import RestaurantIcon from '@mui/icons-material/Restaurant';
import ScheduleIcon from '@mui/icons-material/Schedule';
import ThumbUpIcon from '@mui/icons-material/ThumbUp';

export default function InfoTable({ prepTime, servings, level }) {
  return (
    <InfoContainer>
      <InfoItem>
        <ScheduleIcon style={{ color: '#8B7541', fontSize: '30px' }} />
        <LabelWrapper>
          <Label>Vrijeme Pripreme</Label>
          <Value>{prepTime}</Value>
        </LabelWrapper>
      </InfoItem>
      <InfoItem>
        <RestaurantIcon style={{ color: '#8B7541', fontSize: '30px' }} />
        <LabelWrapper>
          <Label>Broj porcija</Label>
          <Value>{servings}</Value>
        </LabelWrapper>
      </InfoItem>
      <InfoItem>
        <ThumbUpIcon style={{ color: '#8B7541', fontSize: '30px' }} />
        <LabelWrapper>
          <Label>Težina</Label>
          <Value>{level}</Value>
        </LabelWrapper>
      </InfoItem>
    </InfoContainer>
  );
}

const InfoContainer = styled.div`
  display: flex;
  justify-content: space-between;
  background-color: #F1ECDF;
  padding: 1rem 2rem;
  margin: 2rem 0;
  flex-wrap: wrap;
  gap: 1rem;
  width:100%;
`;

const InfoItem = styled.div`
  text-align: center;
  min-width: 100px;
  display: flex;
  flex-direction: row;
  gap: 0.7rem;
  align-items: center;
`;

const Value = styled.div`
  font-size: 1rem;
  color: #5d4037;
   font-family: 'Lora', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  font-style: italic;
  font-weight: normal;
`;
const Label = styled.div`
  font-weight: bold;
  color: #5d4037;
  margin-bottom: 0.5rem;
  font-family: 'Oswald', Arial, Helvetica, 'Nimbus Sans L', sans-serif;
  font-style: normal;
  text-transform: uppercase;
  text-decoration: none;
`;
const LabelWrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  font-size: 0.9rem;
`;