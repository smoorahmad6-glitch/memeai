import React from 'react';
import { GalleryImage } from '../types';

const STOCK_IMAGES: GalleryImage[] = [
  { id: '1', label: 'Disaster Girl', url: 'https://i.imgflip.com/23ls.jpg' },
  { id: '2', label: 'Drake Hotline Bling', url: 'https://i.imgflip.com/30b1gx.jpg' },
  { id: '3', label: 'Distracted Boyfriend', url: 'https://i.imgflip.com/1ur9b0.jpg' },
  { id: '4', label: 'Two Buttons', url: 'https://i.imgflip.com/1g8my4.jpg' },
  { id: '5', label: 'Change My Mind', url: 'https://i.imgflip.com/24y43o.jpg' },
  { id: '6', label: 'Sad Pablo Escobar', url: 'https://i.imgflip.com/1c1uej.jpg' },
];

interface GalleryProps {
  onSelect: (url: string) => void;
}

export const Gallery: React.FC<GalleryProps> = ({ onSelect }) => {
  return (
    <div className="grid grid-cols-3 gap-2 mt-4">
      {STOCK_IMAGES.map((img) => (
        <button
          key={img.id}
          onClick={() => onSelect(img.url)}
          className="relative group aspect-square overflow-hidden rounded-lg border-2 border-transparent hover:border-primary transition-all"
        >
          <img 
            src={img.url} 
            alt={img.label} 
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
            crossOrigin="anonymous" // Important for canvas
          />
        </button>
      ))}
    </div>
  );
};
