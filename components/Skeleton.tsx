import React from 'react';

export const FilmCardSkeleton: React.FC = () => {
  return (
    <div className="w-64 flex-shrink-0 animate-pulse">
      <div className="aspect-video bg-cinema-900 rounded-sm mb-4"></div>
      <div className="h-4 bg-cinema-900 rounded w-3/4 mb-2"></div>
      <div className="h-3 bg-cinema-900 rounded w-1/2"></div>
    </div>
  );
};
