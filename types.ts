
export enum Difficulty {
  BEGINNER = 'Beginner',
  INTERMEDIATE = 'Intermediate',
  ADVANCED = 'Advanced'
}

export interface Lesson {
  id: string;
  title: string;
  difficulty: Difficulty;
  content: string;
  quiz: Quiz;
}

export interface Quiz {
  questions: Question[];
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface Trade {
  id: string;
  symbol: string;
  type: 'BUY' | 'SELL';
  entryPrice: number;
  exitPrice?: number;
  size: number; // in Lots (1 lot = 100,000 units)
  timestamp: number;
  status: 'OPEN' | 'CLOSED';
  pnl?: number;
}

export interface Portfolio {
  balance: number;
  equity: number;
  trades: Trade[];
}

export interface MarketQuote {
  symbol: string;
  bid: number;
  ask: number;
  change: number;
}

export interface GlossaryItem {
  term: string;
  definition: string;
  category: string;
}
