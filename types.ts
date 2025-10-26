export enum Tab {
  GenerateImage = 'Gerar Imagem',
  EditImage = 'Editar Imagem',
  AnalyzeImage = 'Analisar Imagem',
  GenerateVideo = 'Gerar Vídeo',
}

export type AspectRatio = "1:1" | "16:9" | "9:16" | "4:3" | "3:4";
export type VideoAspectRatio = "16:9" | "9:16";

// Fix: Centralize window.aistudio global type declaration to avoid conflicts.
declare global {
  interface Window {
    aistudio: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}