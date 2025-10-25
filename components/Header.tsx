
import React from 'react';
import { ZanvexisLogo } from './Icons';

export const Header: React.FC = () => {
  return (
    <header className="bg-gray-800/50 backdrop-blur-sm p-4 sticky top-0 z-20 border-b border-gray-700">
      <div className="container mx-auto flex items-center">
        <ZanvexisLogo />
        <h1 className="text-xl md:text-2xl font-bold text-white ml-3">
          Zanvexis Agenda Compartilhada
        </h1>
      </div>
    </header>
  );
};
