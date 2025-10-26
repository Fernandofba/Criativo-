
import React, { useState } from 'react';
import { Header } from './components/Header';
import { TabSelector } from './components/TabSelector';
import { ImageGenerator } from './components/ImageGenerator';
import { ImageEditor } from './components/ImageEditor';
import { ImageAnalyzer } from './components/ImageAnalyzer';
import { VideoGenerator } from './components/VideoGenerator';
import { Tab } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.GenerateImage);

  const renderContent = () => {
    switch (activeTab) {
      case Tab.GenerateImage:
        return <ImageGenerator />;
      case Tab.EditImage:
        return <ImageEditor />;
      case Tab.AnalyzeImage:
        return <ImageAnalyzer />;
      case Tab.GenerateVideo:
        return <VideoGenerator />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans">
      <main className="container mx-auto px-4 py-8">
        <Header />
        <TabSelector activeTab={activeTab} setActiveTab={setActiveTab} />
        <div className="mt-8 p-4 md:p-8 bg-gray-800 bg-opacity-50 rounded-xl shadow-2xl border border-gray-700">
          {renderContent()}
        </div>
      </main>
      <footer className="text-center py-4 text-gray-500 text-sm">
        Criado com IA para impulsionar seus infoprodutos.
      </footer>
    </div>
  );
};

export default App;
