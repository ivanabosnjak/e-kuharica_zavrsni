import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import '../App.css';
import styled from 'styled-components';
import { useAuth } from "../context/AuthContext";

export default function NavBar() {
  const { isAdmin, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  return (
    <StyledNav>
      <NavContent>
        <HamburgerButton onClick={toggleMenu} isOpen={isMenuOpen}>
          <span></span>
          <span></span>
          <span></span>
        </HamburgerButton>

        <DesktopMenu>
          <StyledLink to="/">Početna</StyledLink>
          <StyledLink to="/recepti">Recepti</StyledLink>
          <StyledLink to="/clanci">Članci</StyledLink>
          <StyledLink to="/o-nama">O nama</StyledLink>
          
          {isAdmin && (
            <AdminSection>
              <StyledLink to="/admin/dodaj-recept">Dodaj recept</StyledLink>
              <StyledLink to="/admin/dodaj-clanak">Dodaj članak</StyledLink>
              <StyledLink to="/admin/pretplata">Pretplata</StyledLink>
              <LogoutButton onClick={logout}>Odjava</LogoutButton>
            </AdminSection>
          )}
        </DesktopMenu>

        <MobileMenu isOpen={isMenuOpen}>
          <MobileMenuOverlay onClick={closeMenu} />
          <MobileMenuContent>
            <CloseButton onClick={closeMenu}>&times;</CloseButton>
            <MobileLink to="/" onClick={closeMenu}>Početna</MobileLink>
            <MobileLink to="/recepti" onClick={closeMenu}>Recepti</MobileLink>
            <MobileLink to="/clanci" onClick={closeMenu}>Članci</MobileLink>
            <MobileLink to="/o-nama" onClick={closeMenu}>O nama</MobileLink>
            
            {isAdmin && (
              <AdminMobileSection>
                <AdminTitle>Admin panel</AdminTitle>
                <MobileLink to="/admin/dodaj-recept" onClick={closeMenu}>Dodaj recept</MobileLink>
                <MobileLink to="/admin/dodaj-clanak" onClick={closeMenu}>Dodaj članak</MobileLink>
                <MobileLink to="/admin/pretplata" onClick={closeMenu}>Pretplata</MobileLink>
                <MobileLogoutButton onClick={() => { logout(); closeMenu(); }}>
                  Odjava
                </MobileLogoutButton>
              </AdminMobileSection>
            )}
          </MobileMenuContent>
        </MobileMenu>
      </NavContent>
    </StyledNav>
  );
}

const StyledNav = styled.nav`
  position: sticky;
  top: 0;
  z-index: 1000;
  background-color: #FAF9F4;
  height: 80px;
  width: 100%;
  box-sizing: border-box;
  
  /* Dekorativni elementi */
  &::after {
    content: '';
    position: absolute;
    bottom: 1px;
    left: 2rem;
    right: 2rem;
    height: 2px;
    background: #e0d5c0;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.2);
  }
  
  &::before {
    content: '';
    position: absolute;
    bottom: 6px;
    left: 2rem;
    right: 2rem;
    height: 2px;
    background: #e0d5c0;
  }

  @media (max-width: 768px) {
    &::after, &::before {
      left: 1rem;
      right: 1rem;
    }
  }
`;

const NavContent = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 2rem;
  height: 100%;
  padding: 0 2rem;
  position: relative;

  @media (max-width: 768px) {
    justify-content: flex-start;
    padding: 0 1rem;
  }
`;

const HamburgerButton = styled.button`
  display: none;
  flex-direction: column;
  justify-content: space-around;
  width: 30px;
  height: 24px;
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 0;
  z-index: 1001;

  span {
    width: 30px;
    height: 3px;
    background: #E25C1B;
    border-radius: 3px;
  }

  @media (max-width: 768px) {
    display: flex;
  }
`;

const DesktopMenu = styled.div`
  display: flex;
  align-items: center;
  gap: 2rem;

  @media (max-width: 768px) {
    display: none;
  }
`;

const AdminSection = styled.div`
  display: flex;
  align-items: center;
  gap: 2rem;
  margin-left: 1rem;
`;

const MobileMenu = styled.div`
  display: none;
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100vh;
  z-index: 1000;
  
  ${props => props.isOpen && 'display: block;'}

  @media (max-width: 768px) {
    display: ${props => props.isOpen ? 'block' : 'none'};
  }
`;

const MobileMenuOverlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  z-index: 999;
`;

const MobileMenuContent = styled.div`
  position: absolute;
  top: 0;
  right: 0;
  width: 280px;
  height: 100%;
  background: #FAF9F4;
  padding: 2rem 1.5rem;
  box-shadow: -2px 0 10px rgba(0, 0, 0, 0.1);
  z-index: 1001;
  overflow-y: auto;
  
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const CloseButton = styled.button`
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: none;
  border: none;
  font-size: 2rem;
  color: #E25C1B;
  cursor: pointer;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  
  &:hover {
    background: #f0f0f0;
    border-radius: 50%;
  }
`;

const StyledLink = styled(Link)`
  font-family: Karla, Arial, Helvetica, "Nimbus Sans L", sans-serif;
  font-size: 1.2rem;
  line-height: 1.2;
  font-weight: bold;
  font-style: normal;
  text-transform: uppercase;
  color: #E25C1B;
  text-decoration: none;
  white-space: nowrap;
  transition: color 0.2s ease;
  
  &:hover {
    color: #b74412ff;
  }
  
  &:active {
    color: #b83e0d;
  }
`;

const MobileLink = styled(Link)`
  font-family: Karla, Arial, Helvetica, "Nimbus Sans L", sans-serif;
  font-size: 1.1rem;
  font-weight: bold;
  text-transform: uppercase;
  color: #E25C1B;
  text-decoration: none;
  padding: 0.75rem 0;
  border-bottom: 1px solid #e0d5c0;
  transition: all 0.2s ease;
  
  &:hover {
    color: #d14a10;
    background: rgba(226, 92, 27, 0.05);
    margin: 0 -1rem;
    padding-left: 1rem;
    padding-right: 1rem;
  }
  
  &:last-child {
    border-bottom: none;
  }
`;

const AdminMobileSection = styled.div`
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 2px solid #e0d5c0;
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const AdminTitle = styled.h3`
  font-family: Karla, Arial, Helvetica, "Nimbus Sans L", sans-serif;
  font-size: 1rem;
  font-weight: bold;
  text-transform: uppercase;
  color: #8B7541;
  margin: 0 0 0.5rem 0;
  letter-spacing: 1px;
`;

const LogoutButton = styled.button`
  padding: 8px 16px;
  background: #F7F4ED;
  color: #8B7541;
  border: 2px solid #e0d5c0;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.9rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  transition: all 0.2s ease;
  white-space: nowrap;
  height: fit-content;
  
  &:hover {
    background: #EBE3D1;
    transform: translateY(-1px);
  }
  
  &:active {
    transform: translateY(0);
  }
`;

const MobileLogoutButton = styled.button`
  padding: 0.75rem;
  background: #F7F4ED;
  color: #8B7541;
  border: 2px solid #e0d5c0;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  font-size: 1rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  transition: all 0.2s ease;
  margin-top: 0.5rem;
  
  &:hover {
    background: #EBE3D1;
  }
`;