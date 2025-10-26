
import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="text-center py-8 md:py-12">
      <h1 className="text-4xl md:text-5xl font-extrabold">
        <span className="bg-gradient-to-r from-purple-500 to-blue-400 text-transparent bg-clip-text">
          Infoproduto Criativo AI
        </span>
      </h1>
      <p className="mt-4 text-lg md:text-xl text-gray-400 max-w-2xl mx-auto">
        Sua suíte de IA para criar imagens e vídeos de marketing irresistíveis para produtos digitais.
      </p>
    </header>
  );
};
