import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import NewsCard from './components/NewsCard';
import SourcesList from './components/SourcesList';
import { fetchLatestAINews } from './services/geminiService';
import { AppState, NewsItem, Source } from './types';
import { REFRESH_INTERVAL_MS } from './constants';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(AppState.IDLE);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [sources, setSources] = useState<Source[]>([]);
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadNews = useCallback(async () => {
    setState(AppState.LOADING);
    setErrorMsg(null);
    try {
      const result = await fetchLatestAINews();
      setNews(result.items);
      setSources(result.sources);
      setLastUpdated(Date.now());
      setState(AppState.SUCCESS);
    } catch (err) {
      console.error("Failed to fetch news", err);
      setErrorMsg("Unable to connect to global AI news stream. Please check your API configuration.");
      setState(AppState.ERROR);
    }
  }, []);

  // Initial Load
  useEffect(() => {
    loadNews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-refresh timer
  useEffect(() => {
    const intervalId = setInterval(() => {
      loadNews();
    }, REFRESH_INTERVAL_MS);

    return () => clearInterval(intervalId);
  }, [loadNews]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500/30">
      <Header 
        lastUpdated={lastUpdated} 
        state={state} 
        onRefresh={loadNews} 
      />

      <main className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="mb-12 text-center">
          <h1 className="mb-4 text-4xl font-extrabold tracking-tight text-white sm:text-5xl md:text-6xl">
            Global Intelligence <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">Feed</span>
          </h1>
          <p className="mx-auto max-w-2xl text-slate-400 md:text-lg">
            Automated 24/7 tracking of Large Language Models, research breakthroughs, and API releases. Powered by Gemini 2.5 Flash & Search Grounding.
          </p>
        </div>

        {/* Content Area */}
        {state === AppState.ERROR && (
          <div className="mx-auto max-w-lg rounded-lg border border-red-500/20 bg-red-500/10 p-6 text-center text-red-400">
            <p className="mb-4">{errorMsg}</p>
            <button 
              onClick={loadNews}
              className="rounded bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-700"
            >
              Retry Connection
            </button>
          </div>
        )}

        {state === AppState.LOADING && news.length === 0 && (
           <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
             {[1, 2, 3, 4, 5, 6].map((i) => (
               <div key={i} className="h-64 animate-pulse rounded-xl border border-slate-800 bg-slate-900"></div>
             ))}
           </div>
        )}

        {(state === AppState.SUCCESS || (state === AppState.LOADING && news.length > 0)) && (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {news.map((item, index) => (
                <NewsCard key={item.id} item={item} index={index} />
              ))}
            </div>
            
            <SourcesList sources={sources} />
          </>
        )}
        
        {state === AppState.SUCCESS && news.length === 0 && (
            <div className="py-20 text-center text-slate-500">
                <p className="text-xl">No major AI news found in the last 24 hours.</p>
                <p className="text-sm">This is rare. Try refreshing manually.</p>
            </div>
        )}

      </main>

      <footer className="mt-12 border-t border-slate-900 bg-slate-950 py-8 text-center text-sm text-slate-500">
        <p>AI Pulse 24 &copy; {new Date().getFullYear()} • Powered by Google Gemini API</p>
      </footer>
    </div>
  );
};

export default App;