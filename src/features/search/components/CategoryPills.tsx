import React from 'react';
import { Category } from '@/types';
import { cn } from '@/utils/cn';

export interface CategoryPillsProps {
  categories: Category[];
  selectedCategoryId: string | null;
  onSelectCategory: (categoryId: string | null) => void;
  className?: string;
}

export const CategoryPills: React.FC<CategoryPillsProps> = ({
  categories,
  selectedCategoryId,
  onSelectCategory,
  className,
}) => {
  return (
    <div
      className={cn(
        'flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none no-scrollbar select-none',
        className
      )}
    >
      <button
        type="button"
        onClick={() => onSelectCategory(null)}
        className={cn(
          'px-4 py-2 rounded-xl text-xs font-semibold shrink-0 transition-all cursor-pointer border',
          selectedCategoryId === null
            ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/25 font-bold'
            : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white'
        )}
      >
        All Media
      </button>

      {categories.map((cat) => (
        <button
          key={cat.id}
          type="button"
          onClick={() => onSelectCategory(cat.id)}
          className={cn(
            'px-4 py-2 rounded-xl text-xs font-semibold shrink-0 transition-all cursor-pointer border',
            selectedCategoryId === cat.id
              ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/25 font-bold'
              : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white'
          )}
        >
          {cat.name}
        </button>
      ))}
    </div>
  );
};
