import React, { createContext, useContext, useState, useRef } from 'react';
import { Animated } from 'react-native';

type MenuState = 'collapsed' | 'territory-expanded' | 'calories-expanded' | 'money-expanded' | 'habits-expanded' | 'home-expanded';

interface MenuAnimationContextType {
  menuState: MenuState;
  toggleTerritoryExpansion: () => void;
  toggleCaloriesExpansion: () => void;
  toggleMoneyExpansion: () => void;
  toggleHabitsExpansion: () => void;
  toggleHomeExpansion: () => void;
  collapseMenu: () => void;
}

const MenuAnimationContext = createContext<MenuAnimationContextType | undefined>(undefined);

export function TerritoryAnimationProvider({ children }: { children: React.ReactNode }) {
  const [menuState, setMenuState] = useState<MenuState>('collapsed');

  const toggleTerritoryExpansion = () => {
    setMenuState(current => 
      current === 'territory-expanded' ? 'collapsed' : 'territory-expanded'
    );
  };

  const toggleCaloriesExpansion = () => {
    setMenuState(current => 
      current === 'calories-expanded' ? 'collapsed' : 'calories-expanded'
    );
  };

  const toggleMoneyExpansion = () => {
    setMenuState(current => 
      current === 'money-expanded' ? 'collapsed' : 'money-expanded'
    );
  };

  const toggleHabitsExpansion = () => {
    setMenuState(current => 
      current === 'habits-expanded' ? 'collapsed' : 'habits-expanded'
    );
  };

  const toggleHomeExpansion = () => {
    setMenuState(current => 
      current === 'home-expanded' ? 'collapsed' : 'home-expanded'
    );
  };

  const collapseMenu = () => {
    setMenuState('collapsed');
  };

  return (
    <MenuAnimationContext.Provider
      value={{
        menuState,
        toggleTerritoryExpansion,
        toggleCaloriesExpansion,
        toggleMoneyExpansion,
        toggleHabitsExpansion,
        toggleHomeExpansion,
        collapseMenu,
      }}
    >
      {children}
    </MenuAnimationContext.Provider>
  );
}

export function useTerritoryAnimation() {
  const context = useContext(MenuAnimationContext);
  if (!context) {
    throw new Error('useTerritoryAnimation must be used within TerritoryAnimationProvider');
  }
  return context;
}
