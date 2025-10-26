
import React, { useState, useCallback, useRef } from 'react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  acceptedMimeTypes: string[];
  label: string;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, acceptedMimeTypes, label }) => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (selectedFile: File | undefined) => {
    if (selectedFile && acceptedMimeTypes.includes(selectedFile.type)) {
      setFile(selectedFile);
      onFileSelect(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    } else if (selectedFile) {
        alert(`Tipo de arquivo inválido. Por favor, selecione: ${acceptedMimeTypes.join(', ')}`);
    }
  };
  
  const onDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  }, []);

  const onDrop = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    handleFileChange(event.dataTransfer.files[0]);
  }, [acceptedMimeTypes]);

  return (
    <div className="w-full">
      <label className="block text-sm font-medium text-gray-400 mb-2">{label}</label>
      <div 
        onDragOver={onDragOver}
        onDrop={onDrop}
        onClick={() => fileInputRef.current?.click()}
        className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-600 border-dashed rounded-md cursor-pointer hover:border-blue-500 transition-colors"
      >
        <div className="space-y-1 text-center">
            {preview ? (
                <img src={preview} alt="Preview" className="mx-auto h-24 w-auto object-contain rounded-md" />
            ) : (
                <svg className="mx-auto h-12 w-12 text-gray-500" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                    <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            )}
          <div className="flex text-sm text-gray-400">
            <p className="pl-1">{file ? file.name : "Arraste e solte ou clique para enviar"}</p>
          </div>
          <p className="text-xs text-gray-500">{acceptedMimeTypes.map(t => t.split('/')[1].toUpperCase()).join(', ')}</p>
        </div>
        <input 
            ref={fileInputRef}
            type="file" 
            className="hidden" 
            accept={acceptedMimeTypes.join(',')}
            onChange={(e) => handleFileChange(e.target.files?.[0])}
        />
      </div>
    </div>
  );
};
