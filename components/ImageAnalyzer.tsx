
import React, { useState } from 'react';
import { analyzeImageWithFlash } from '../services/geminiService';
import { fileToBase64 } from '../utils/helpers';
import { PrimaryButton } from './common/Button';
import { FileUpload } from './common/FileUpload';

const acceptedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];

export const ImageAnalyzer: React.FC = () => {
  const [prompt, setPrompt] = useState('Sugira 3 headlines e uma breve descrição para esta imagem.');
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    setAnalysis(null);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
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
    setAnalysis(null);
    try {
      const imageBase64 = await fileToBase64(file);
      const result = await analyzeImageWithFlash(prompt, imageBase64, file.type);
      setAnalysis(result);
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
          <FileUpload onFileSelect={handleFileSelect} acceptedMimeTypes={acceptedMimeTypes} label="1. Envie a imagem para análise" />
          <div>
            <label htmlFor="analyze-prompt" className="block text-sm font-medium text-gray-300">
              2. O que você quer saber?
            </label>
            <textarea
              id="analyze-prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="mt-1 block w-full bg-gray-800 border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm h-32 resize-none"
            />
          </div>
          <PrimaryButton type="submit" isLoading={isLoading} className="w-full">
            {isLoading ? 'Analisando...' : 'Analisar Imagem'}
          </PrimaryButton>
        </form>
      </div>
      <div className="md:w-2/3 flex flex-col gap-4">
        <div className="flex items-center justify-center bg-gray-800 rounded-lg p-4 min-h-[250px]">
          {imagePreview ? (
            <img src={imagePreview} alt="Preview" className="max-w-full max-h-64 object-contain rounded-md" />
          ) : <div className="text-gray-500 text-center">Pré-visualização da imagem.</div>}
        </div>
        <div className="bg-gray-800 rounded-lg p-4 min-h-[200px]">
          <h3 className="text-lg font-semibold mb-2 text-gray-400">Análise da IA</h3>
          {isLoading && <div className="text-gray-400">Pensando...</div>}
          {error && <div className="text-red-500">{error}</div>}
          {analysis && <div className="text-gray-300 whitespace-pre-wrap">{analysis}</div>}
        </div>
      </div>
    </div>
  );
};
