import React, { createContext, useContext, useState } from 'react';

interface FilterContextType {
  selectedYear: string;
  setSelectedYear: (year: string) => void;
  selectedState: string;
  setSelectedState: (state: string) => void;
  selectedDestination: string;
  setSelectedDestination: (dest: string) => void;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  resetFilters: () => void;
}

const FilterContext = createContext<FilterContextType | undefined>(undefined);

export const FilterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedYear, setSelectedYear] = useState<string>('2024');
  const [selectedState, setSelectedState] = useState<string>('All States');
  const [selectedDestination, setSelectedDestination] = useState<string>('All Destinations');
  const [selectedCategory, setSelectedCategory] = useState<string>('All Categories');

  const resetFilters = () => {
    setSelectedYear('2024');
    setSelectedState('All States');
    setSelectedDestination('All Destinations');
    setSelectedCategory('All Categories');
  };

  return (
    <FilterContext.Provider
      value={{
        selectedYear,
        setSelectedYear,
        selectedState,
        setSelectedState,
        selectedDestination,
        setSelectedDestination,
        selectedCategory,
        setSelectedCategory,
        resetFilters,
      }}
    >
      {children}
    </FilterContext.Provider>
  );
};

export const useFilters = (): FilterContextType => {
  const context = useContext(FilterContext);
  if (!context) {
    throw new Error('useFilters must be used within a FilterProvider');
  }
  return context;
};
