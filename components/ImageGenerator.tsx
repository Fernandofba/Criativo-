
import React, { useState } from 'react';
import { generateImageWithImagen } from '../services/geminiService';
import type { AspectRatio } from '../types';
import { PrimaryButton } from './common/Button';

const aspectRatios: AspectRatio[] = ["1:1", "16:9", "9:16", "4:3", "3:4"];

export const ImageGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt) {
      setError('Por favor, insira um prompt.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);
    try {
      const imageUrl = await generateImageWithImagen(prompt, aspectRatio);
      setGeneratedImage(imageUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ocorreu um erro desconhecido.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col md:flex-row gap-8">
      <div className="md:w-1/2 flex flex-col">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="prompt" className="block text-sm font-medium text-gray-300">
              Descreva a imagem que você deseja criar
            </label>
            <textarea
              id="prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ex: um astronauta meditando em um jardim de bonsais cósmicos"
              className="mt-1 block w-full bg-gray-800 border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm h-32 resize-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300">Proporção</label>
            <div className="mt-2 grid grid-cols-3 sm:grid-cols-5 gap-2">
              {aspectRatios.map((ar) => (
                <button
                  key={ar}
                  type="button"
                  onClick={() => setAspectRatio(ar)}
                  className={`px-3 py-2 text-sm rounded-md transition-colors ${
                    aspectRatio === ar ? 'bg-blue-600 text-white' : 'bg-gray-700 hover:bg-gray-600'
                  }`}
                >
                  {ar}
                </button>
              ))}
            </div>
          </div>
          <PrimaryButton type="submit" isLoading={isLoading} className="w-full">
            {isLoading ? 'Gerando...' : 'Gerar Imagem'}
          </PrimaryButton>
        </form>
      </div>
      <div className="md:w-1/2 flex items-center justify-center bg-gray-800 rounded-lg p-4 min-h-[300px] md:min-h-0">
        {isLoading && <div className="text-gray-400">Gerando sua obra de arte...</div>}
        {error && <div className="text-red-500 text-center">{error}</div>}
        {generatedImage && (
          <img src={generatedImage} alt="Generated" className="max-w-full max-h-full object-contain rounded-md" />
        )}
        {!isLoading && !error && !generatedImage && (
            <div className="text-gray-500 text-center">Sua imagem aparecerá aqui.</div>
        )}
      </div>
    </div>
  );
};
