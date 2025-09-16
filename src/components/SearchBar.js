import React, {useState} from 'react';
import styled from 'styled-components';

export default function SearchBar({placeholder, onSearch}) {

  const [query, setQuery] = useState('');

  const handleChange = (e) => {
    const value = e.target.value;
    setQuery(value);

    if (onSearch) {
      onSearch(value); // šalje vrijednost roditelju
    }
  };

  return (
    <SearchBarWrapper>
        <SearchInput 
          type="text" 
          placeholder={placeholder} 
          value={query}
          onChange={handleChange}
        />
      </SearchBarWrapper>
  );
}
const SearchBarWrapper = styled.div`
  margin-bottom: 2rem;
  text-align: center;
`;

const SearchInput = styled.input`
  width: 60%;
  max-width: 400px;
  padding: 0.75rem 1rem;
  font-size: 1rem;
  border: 2px solid #e0d5c0;
  border-radius:6px;
  outline: none;
  transition: 0.3s ease;

 &:focus {
    outline: none;
    border-color: #F28C42;
  }

  &::placeholder {
    color: #8B7541;
  }
`;