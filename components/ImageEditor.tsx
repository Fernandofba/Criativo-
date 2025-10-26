
import React, { useState } from 'react';
import { editImageWithFlash } from '../services/geminiService';
import { fileToBase64 } from '../utils/helpers';
import { PrimaryButton } from './common/Button';
import { FileUpload } from './common/FileUpload';

const acceptedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];

export const ImageEditor: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [editedImage, setEditedImage] = useState<string | null>(null);

  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    setEditedImage(null);
    const reader = new FileReader();
    reader.onloadend = () => {
      setOriginalImage(reader.result as string);
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt || !file) {
      setError('Por favor, forneça um prompt e uma imagem.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setEditedImage(null);
    try {
      const imageBase64 = await fileToBase64(file);
      const imageUrl = await editImageWithFlash(prompt, imageBase64, file.type);
      setEditedImage(imageUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ocorreu um erro desconhecido.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col md:flex-row gap-8">
      <div className="md:w-1/3 flex flex-col">
        <form onSubmit={handleSubmit} className="space-y-6">
          <FileUpload onFileSelect={handleFileSelect} acceptedMimeTypes={acceptedMimeTypes} label="1. Envie sua imagem" />
          <div>
            <label htmlFor="edit-prompt" className="block text-sm font-medium text-gray-300">
              2. Descreva a edição
            </label>
            <textarea
              id="edit-prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ex: adicione um filtro retro, remova a pessoa no fundo"
              className="mt-1 block w-full bg-gray-800 border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm h-24 resize-none"
            />
          </div>
          <PrimaryButton type="submit" isLoading={isLoading} className="w-full">
            {isLoading ? 'Editando...' : 'Aplicar Edição'}
          </PrimaryButton>
        </form>
        {error && <div className="mt-4 text-red-500 text-center">{error}</div>}
      </div>
      <div className="md:w-2/3 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col items-center justify-center bg-gray-800 rounded-lg p-4 min-h-[250px]">
          <h3 className="text-lg font-semibold mb-2 text-gray-400">Original</h3>
          {originalImage ? (
            <img src={originalImage} alt="Original" className="max-w-full max-h-full object-contain rounded-md" />
          ) : <div className="text-gray-500">Aguardando imagem</div>}
        </div>
        <div className="flex flex-col items-center justify-center bg-gray-800 rounded-lg p-4 min-h-[250px]">
          <h3 className="text-lg font-semibold mb-2 text-gray-400">Editada</h3>
          {isLoading && <div className="text-gray-400">Processando...</div>}
          {editedImage ? (
            <img src={editedImage} alt="Edited" className="max-w-full max-h-full object-contain rounded-md" />
          ) : (!isLoading && <div className="text-gray-500">Sua imagem editada aparecerá aqui</div>)}
        </div>
      </div>
    </div>
  );
};
