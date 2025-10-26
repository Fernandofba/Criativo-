import React, { useState, useEffect, useCallback } from 'react';
import { generateVideoWithVeo } from '../services/geminiService';
import type { VideoAspectRatio } from '../types';
import { fileToBase64 } from '../utils/helpers';
import { PrimaryButton } from './common/Button';
import { FileUpload } from './common/FileUpload';

const videoAspectRatios: VideoAspectRatio[] = ["16:9", "9:16"];
const loadingMessages = [
    "Aquecendo os motores de renderização...",
    "Consultando a musa da criatividade...",
    "Polindo os pixels para o brilho perfeito...",
    "Compondo a sinfonia visual...",
    "Aguarde, a magia está acontecendo...",
    "Quase pronto para o show!"
];

export const VideoGenerator: React.FC = () => {
    const [hasApiKey, setHasApiKey] = useState(false);
    const [prompt, setPrompt] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const [aspectRatio, setAspectRatio] = useState<VideoAspectRatio>('16:9');
    const [isLoading, setIsLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState(loadingMessages[0]);
    const [error, setError] = useState<string | null>(null);
    const [generatedVideo, setGeneratedVideo] = useState<string | null>(null);
    
    const checkApiKey = useCallback(async () => {
        const keySelected = await window.aistudio.hasSelectedApiKey();
        setHasApiKey(keySelected);
    }, []);
    
    useEffect(() => {
        checkApiKey();
    }, [checkApiKey]);

    useEffect(() => {
        // Fix: Use `number` for setInterval return type in browser environments instead of `NodeJS.Timeout`.
        let interval: number;
        if (isLoading) {
            interval = setInterval(() => {
                setLoadingMessage(prev => {
                    const currentIndex = loadingMessages.indexOf(prev);
                    const nextIndex = (currentIndex + 1) % loadingMessages.length;
                    return loadingMessages[nextIndex];
                });
            }, 3000);
        }
        return () => clearInterval(interval);
    }, [isLoading]);

    const handleSelectKey = async () => {
        await window.aistudio.openSelectKey();
        // Optimistically assume key selection is successful to improve UX
        setHasApiKey(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!prompt) {
            setError('Por favor, insira um prompt.');
            return;
        }
        setIsLoading(true);
        setError(null);
        setGeneratedVideo(null);
        setLoadingMessage(loadingMessages[0]);
        
        try {
            let imagePayload;
            if (file) {
                const base64 = await fileToBase64(file);
                imagePayload = { base64, mimeType: file.type };
            }
            const videoUrl = await generateVideoWithVeo(prompt, aspectRatio, imagePayload);
            setGeneratedVideo(videoUrl);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Ocorreu um erro desconhecido.';
            setError(errorMessage);
            console.error(err);
            if (errorMessage.includes("Requested entity was not found.")) {
                setError("A chave da API não foi encontrada. Por favor, selecione uma chave válida.");
                setHasApiKey(false);
            }
        } finally {
            setIsLoading(false);
        }
    };
    
    if (!hasApiKey) {
        return (
            <div className="text-center p-8 bg-gray-800 rounded-lg max-w-md mx-auto">
                <h2 className="text-2xl font-bold mb-4">API Key Necessária</h2>
                <p className="mb-6 text-gray-400">
                    Para gerar vídeos com Veo, você precisa selecionar uma API Key.
                    Isso pode incorrer em custos.
                </p>
                <PrimaryButton onClick={handleSelectKey}>Selecionar API Key</PrimaryButton>
                 <p className="mt-4 text-xs text-gray-500">
                    Para mais informações sobre cobrança, visite <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">ai.google.dev</a>.
                </p>
            </div>
        );
    }

    return (
        <div className="w-full max-w-4xl mx-auto flex flex-col md:flex-row gap-8">
            <div className="md:w-1/2 flex flex-col">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label htmlFor="video-prompt" className="block text-sm font-medium text-gray-300">
                            Descreva o vídeo que você deseja criar
                        </label>
                        <textarea
                            id="video-prompt"
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder="Ex: uma animação 3D de um foguete decolando de um livro"
                            className="mt-1 block w-full bg-gray-800 border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm h-32 resize-none"
                        />
                    </div>

                    <FileUpload onFileSelect={setFile} acceptedMimeTypes={['image/jpeg', 'image/png']} label="Imagem inicial (Opcional)" />

                    <div>
                        <label className="block text-sm font-medium text-gray-300">Proporção do Vídeo</label>
                        <div className="mt-2 grid grid-cols-2 gap-2">
                            {videoAspectRatios.map((ar) => (
                                <button
                                    key={ar}
                                    type="button"
                                    onClick={() => setAspectRatio(ar)}
                                    className={`px-3 py-2 text-sm rounded-md transition-colors ${aspectRatio === ar ? 'bg-blue-600 text-white' : 'bg-gray-700 hover:bg-gray-600'}`}>
                                    {ar === '16:9' ? 'Paisagem (16:9)' : 'Retrato (9:16)'}
                                </button>
                            ))}
                        </div>
                    </div>
                    <PrimaryButton type="submit" isLoading={isLoading} className="w-full">
                        {isLoading ? 'Gerando...' : 'Gerar Vídeo'}
                    </PrimaryButton>
                </form>
            </div>
            <div className="md:w-1/2 flex items-center justify-center bg-gray-800 rounded-lg p-4 min-h-[300px] md:min-h-0">
                {isLoading && <div className="text-center text-gray-400">{loadingMessage}</div>}
                {error && <div className="text-red-500 text-center">{error}</div>}
                {generatedVideo && (
                    <video src={generatedVideo} controls autoPlay loop className="max-w-full max-h-full rounded-md" />
                )}
                {!isLoading && !error && !generatedVideo && (
                    <div className="text-gray-500 text-center">Seu vídeo aparecerá aqui.</div>
                )}
            </div>
        </div>
    );
};