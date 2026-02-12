
import { Difficulty, Lesson, GlossaryItem } from './types';

export const INITIAL_BALANCE = 100000;
export const SPREAD_PIPS = 2; // Fixed spread for simulation
export const LEVERAGE = 30;

export const LESSONS: Lesson[] = [
  {
    id: 'intro-1',
    title: 'What is Forex?',
    difficulty: Difficulty.BEGINNER,
    content: `Forex, also known as Foreign Exchange or FX, is the global marketplace for exchanging national currencies. Because of the worldwide reach of trade, commerce, and finance, forex markets tend to be the largest and most liquid asset markets in the world. Currencies trade against each other as exchange rate pairs. For example, EUR/USD is a currency pair for trading the euro against the U.S. dollar.`,
    quiz: {
      questions: [
        {
          id: 'q1',
          text: 'What is the primary function of the Forex market?',
          options: ['Trading Stocks', 'Exchanging National Currencies', 'Buying Gold', 'Real Estate Investment'],
          correctAnswer: 1,
          explanation: 'Forex is specifically the market for exchanging one national currency for another.'
        }
      ]
    }
  },
  {
    id: 'pips-2',
    title: 'Pips and Spreads',
    difficulty: Difficulty.BEGINNER,
    content: `A "pip" (Percentage in Point) is the smallest price move that an exchange rate can make. Most currency pairs are priced to four decimal places, and a single pip is the fourth decimal place (0.0001). The "Spread" is the difference between the Buy (Ask) price and the Sell (Bid) price. It is the cost of the trade.`,
    quiz: {
      questions: [
        {
          id: 'q1',
          text: 'If EUR/USD moves from 1.0500 to 1.0501, how many pips did it move?',
          options: ['10 pips', '0.1 pips', '1 pip', '100 pips'],
          correctAnswer: 2,
          explanation: 'The 4th decimal place is the standard pip for most pairs.'
        }
      ]
    }
  },
  {
    id: 'leverage-3',
    title: 'Leverage and Margin',
    difficulty: Difficulty.INTERMEDIATE,
    content: `Leverage allows traders to control a large position with a relatively small amount of capital. For example, 1:30 leverage means you can control $30,000 with just $1,000. While it increases profit potential, it significantly increases risk. Margin is the security deposit required to maintain your open positions.`,
    quiz: {
      questions: [
        {
          id: 'q1',
          text: 'What is the main danger of high leverage?',
          options: ['Slow profits', 'Higher broker fees', 'Potential for rapid and significant losses', 'Less market liquidity'],
          correctAnswer: 2,
          explanation: 'Leverage amplifies both wins and losses. High leverage can wipe out an account quickly.'
        }
      ]
    }
  }
];

export const GLOSSARY: GlossaryItem[] = [
  { term: 'Bear Market', definition: 'A market condition where prices are falling and pessimistic sentiment prevails.', category: 'Sentiment' },
  { term: 'Bull Market', definition: 'A market condition where prices are rising and optimistic sentiment prevails.', category: 'Sentiment' },
  { term: 'Lot', definition: 'A standardized quantity of a financial instrument. A standard lot in Forex is 100,000 units.', category: 'Trading' },
  { term: 'Margin Call', definition: 'A demand by a broker that an investor deposit more money or securities to bring a margin account up to the minimum maintenance level.', category: 'Risk' },
  { term: 'Scalping', definition: 'A trading strategy that attempts to make many small profits on small price changes throughout the day.', category: 'Strategy' },
];

export const SYMBOLS = ['EUR/USD', 'GBP/USD', 'USD/JPY', 'AUD/USD', 'USD/CAD', 'USD/CHF'];

export const BASE_PRICES: Record<string, number> = {
  'EUR/USD': 1.0850,
  'GBP/USD': 1.2640,
  'USD/JPY': 149.20,
  'AUD/USD': 0.6530,
  'USD/CAD': 1.3480,
  'USD/CHF': 0.8820,
};
