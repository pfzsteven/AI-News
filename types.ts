export interface Source {
  title: string;
  uri: string;
}

export interface NewsItem {
  id: string;
  title: string;
  content: string;
  timestamp: number;
  tags: string[];
}

export interface FetchResult {
  items: NewsItem[];
  sources: Source[];
}

export enum AppState {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}