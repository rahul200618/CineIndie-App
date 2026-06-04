import React from 'react';

export const Skeleton = ({ className }: { className?: string }) => {
  return (
    <div className={`animate-pulse bg-cinema-800 rounded ${className}`} />
  );
};

export const FilmCardSkeleton = () => {
  return (
    <div className="flex flex-col gap-3">
      <Skeleton className="aspect-video w-full rounded-md" />
      <div className="space-y-2 mt-1">
        <Skeleton className="h-5 w-3/4 rounded-sm" />
        <Skeleton className="h-3 w-1/2 rounded-sm" />
      </div>
    </div>
  );
};

export default Skeleton;
