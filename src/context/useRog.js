import { createContext, useContext } from 'react';

export const RogContext = createContext(null);

export function useRog() {
  const context = useContext(RogContext);
  if (!context) {
    throw new Error('useRog must be used within a RogProvider');
  }
  return context;
}
