import React from 'react';
import { NewsItem } from '../types';

interface NewsCardProps {
  item: NewsItem;
  index: number;
}

const NewsCard: React.FC<NewsCardProps> = ({ item, index }) => {
  return (
    <div 
      className="group relative overflow-hidden rounded-xl border border-slate-800 bg-slate-900/50 p-6 transition-all hover:border-emerald-500/50 hover:shadow-[0_0_30px_rgba(16,185,129,0.1)]"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      {/* Decoration Line */}
      <div className="absolute left-0 top-0 h-1 w-0 bg-gradient-to-r from-emerald-500 to-cyan-500 transition-all duration-300 group-hover:w-full" />
      
      <div className="mb-4 flex flex-wrap gap-2">
        {item.tags.map((tag, i) => (
          <span 
            key={i} 
            className="inline-flex items-center rounded-full border border-slate-700 bg-slate-800/50 px-2.5 py-0.5 text-xs font-semibold text-slate-300 transition-colors group-hover:border-emerald-500/30 group-hover:text-emerald-400"
          >
            {tag}
          </span>
        ))}
      </div>

      <h3 className="mb-3 text-xl font-bold leading-tight text-slate-100 group-hover:text-emerald-300">
        {item.title}
      </h3>
      
      <p className="text-sm leading-relaxed text-slate-400">
        {item.content}
      </p>

      <div className="mt-6 flex items-center justify-between border-t border-slate-800/50 pt-4">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
          Live Update
        </div>
        <span className="text-xs font-mono text-slate-600">
          {new Date(item.timestamp).toLocaleDateString()}
        </span>
      </div>
    </div>
  );
};

export default NewsCard;