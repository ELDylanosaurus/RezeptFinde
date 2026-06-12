import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';

type Suit = '♠' | '♥' | '♦' | '♣';
type Rank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';
type Phase = 'idle' | 'playing' | 'done';

interface Card { suit: Suit; rank: Rank; hidden?: boolean; }

const SUITS: Suit[] = ['♠', '♥', '♦', '♣'];
const RANKS: Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const BET = 10;
const CREDITS_KEY = 'casino-credits';

function createDeck(): Card[] {
  const deck = SUITS.flatMap((suit) => RANKS.map((rank) => ({ suit, rank })));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function handTotal(cards: Card[]): number {
  let total = 0;
  let aces = 0;
  for (const c of cards) {
    if (c.hidden) continue;
    if (c.rank === 'A') { total += 11; aces++; }
    else if (['J', 'Q', 'K'].includes(c.rank)) total += 10;
    else total += parseInt(c.rank);
  }
  while (total > 21 && aces > 0) { total -= 10; aces--; }
  return total;
}

function isRed(suit: Suit) { return suit === '♥' || suit === '♦'; }

function loadCredits() {
  return parseInt(localStorage.getItem(CREDITS_KEY) || '100');
}

function CardView({ card }: { card: Card }) {
  if (card.hidden) {
    return (
      <div className="w-14 h-20 rounded-xl border-2 border-gray-500 bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center shadow-lg">
        <span className="text-3xl opacity-50">🂠</span>
      </div>
    );
  }
  return (
    <div
      className={`w-14 h-20 rounded-xl border-2 border-gray-200 bg-white flex flex-col items-center justify-center shadow-lg gap-0.5 ${
        isRed(card.suit) ? 'text-red-600' : 'text-gray-900'
      }`}
    >
      <span className="text-base font-bold leading-none">{card.rank}</span>
      <span className="text-xl leading-none">{card.suit}</span>
    </div>
  );
}

export default function BlackjackScreen() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [credits, setCredits] = useState(loadCredits);
  const [deck, setDeck] = useState<Card[]>([]);
  const [playerHand, setPlayerHand] = useState<Card[]>([]);
  const [dealerHand, setDealerHand] = useState<Card[]>([]);
  const [phase, setPhase] = useState<Phase>('idle');
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'win' | 'lose' | 'push' | null>(null);

  function applyCredits(n: number) {
    localStorage.setItem(CREDITS_KEY, String(n));
    setCredits(n);
  }

  function deal() {
    if (credits < BET) return;
    const d = createDeck();
    const p: Card[] = [d[0], d[2]];
    const dealer: Card[] = [d[1], { ...d[3], hidden: true }];
    const rest = d.slice(4);
    const postBetCredits = credits - BET;

    applyCredits(postBetCredits);
    setDeck(rest);
    setPlayerHand(p);
    setDealerHand(dealer);
    setMessage('');
    setMessageType(null);

    if (handTotal(p) === 21) {
      const revDealer = [d[1], d[3]];
      setDealerHand(revDealer);
      if (handTotal(revDealer) === 21) {
        applyCredits(postBetCredits + BET);
        setMessage('Push! Beide haben Blackjack.');
        setMessageType('push');
      } else {
        const profit = Math.floor(BET * 1.5);
        applyCredits(postBetCredits + BET + profit);
        setMessage(`🃏 BLACKJACK! +${profit} Credits`);
        setMessageType('win');
      }
      setPhase('done');
    } else {
      setPhase('playing');
    }
  }

  function resolveStand(pHand: Card[], curDeck: Card[], currentCredits: number) {
    let dHand = dealerHand.map((c) => ({ ...c, hidden: false }));
    let d = [...curDeck];

    while (handTotal(dHand) < 17) {
      dHand = [...dHand, d[0]];
      d = d.slice(1);
    }

    setDealerHand(dHand);
    setDeck(d);

    const pTotal = handTotal(pHand);
    const dTotal = handTotal(dHand);

    if (dTotal > 21) {
      applyCredits(currentCredits + BET * 2);
      setMessage(`Dealer Bust (${dTotal})! +${BET} Credits`);
      setMessageType('win');
    } else if (pTotal > dTotal) {
      applyCredits(currentCredits + BET * 2);
      setMessage(`Gewonnen! ${pTotal} vs ${dTotal} — +${BET} Credits`);
      setMessageType('win');
    } else if (dTotal > pTotal) {
      setMessage(`Verloren! ${pTotal} vs ${dTotal}`);
      setMessageType('lose');
    } else {
      applyCredits(currentCredits + BET);
      setMessage(`Push! ${pTotal} — Einsatz zurück`);
      setMessageType('push');
    }

    setPhase('done');
  }

  function hit() {
    if (phase !== 'playing') return;
    const [card, ...rest] = deck;
    const newHand = [...playerHand, card];
    setDeck(rest);
    setPlayerHand(newHand);

    const total = handTotal(newHand);
    if (total > 21) {
      setMessage(`Bust! ${total} Punkte — -${BET} Credits`);
      setMessageType('lose');
      setPhase('done');
    } else if (total === 21) {
      resolveStand(newHand, rest, credits);
    }
  }

  function stand() {
    if (phase !== 'playing') return;
    resolveStand(playerHand, deck, credits);
  }

  const pTotal = handTotal(playerHand);
  const dTotal = handTotal(dealerHand);

  return (
    <div className="min-h-screen bg-green-900">
      <div className="bg-green-950 border-b border-green-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/casino')}
            className="p-2 hover:bg-green-900 rounded-lg transition-colors"
          >
            <span className="text-green-300 text-sm">← Casino</span>
          </button>
          <h2 className="text-xl font-semibold text-yellow-400">🃏 Blackjack</h2>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-yellow-400 font-bold">{credits} Credits</span>
          <button
            onClick={() => { logout(); navigate('/'); }}
            className="text-green-400 text-sm hover:text-green-300 transition-colors"
          >
            Abmelden
          </button>
        </div>
      </div>

      <div className="flex flex-col items-center px-6 py-6 gap-5 max-w-sm mx-auto">

        {/* Dealer */}
        <div className="w-full">
          <div className="text-green-300 text-xs font-semibold uppercase tracking-widest mb-2">
            Dealer {phase === 'done' && dealerHand.length > 0 ? `(${dTotal})` : ''}
          </div>
          <div className="flex gap-2 flex-wrap min-h-[5rem]">
            {dealerHand.map((card, i) => <CardView key={i} card={card} />)}
          </div>
        </div>

        {/* Message */}
        {message && (
          <div
            className={`w-full text-center py-3 px-4 rounded-xl font-bold text-sm ${
              messageType === 'win'
                ? 'bg-green-700 text-green-100'
                : messageType === 'push'
                ? 'bg-yellow-800 text-yellow-200'
                : 'bg-red-900 text-red-300'
            }`}
          >
            {message}
          </div>
        )}

        {/* Player */}
        <div className="w-full">
          <div className="text-green-300 text-xs font-semibold uppercase tracking-widest mb-2">
            Du {playerHand.length > 0 ? `(${pTotal})` : ''}
          </div>
          <div className="flex gap-2 flex-wrap min-h-[5rem]">
            {playerHand.map((card, i) => <CardView key={i} card={card} />)}
          </div>
        </div>

        {/* Actions */}
        <div className="w-full space-y-3">
          {phase === 'idle' || phase === 'done' ? (
            <>
              <button
                onClick={deal}
                disabled={credits < BET}
                className="w-full py-4 rounded-xl font-bold text-lg shadow-lg transition-colors
                  bg-yellow-400 text-gray-900 hover:bg-yellow-300
                  disabled:bg-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed"
              >
                {phase === 'done' ? '↺ Neue Runde (10 Credits)' : '🃏 Karten geben (10 Credits)'}
              </button>
              {credits < BET && (
                <button
                  onClick={() => applyCredits(100)}
                  className="w-full py-3 rounded-xl text-sm font-semibold bg-gray-800 text-gray-300 hover:bg-gray-700 transition-colors"
                >
                  ↺ Neu starten (100 Credits)
                </button>
              )}
            </>
          ) : (
            <div className="flex gap-3">
              <button
                onClick={hit}
                className="flex-1 py-4 rounded-xl font-bold text-lg bg-green-500 text-white hover:bg-green-400 shadow-lg transition-colors"
              >
                Hit
              </button>
              <button
                onClick={stand}
                className="flex-1 py-4 rounded-xl font-bold text-lg bg-red-600 text-white hover:bg-red-500 shadow-lg transition-colors"
              >
                Stand
              </button>
            </div>
          )}
        </div>

        {/* Pay table */}
        <div className="w-full bg-green-950 rounded-xl p-4 text-xs text-green-400 space-y-1.5">
          <div className="text-yellow-400 font-semibold text-center mb-2">Gewinntabelle</div>
          <div className="flex justify-between">
            <span>Blackjack (21 mit 2 Karten)</span>
            <span className="text-yellow-400 font-bold">+15 Credits</span>
          </div>
          <div className="flex justify-between">
            <span>Gewonnen / Dealer Bust</span>
            <span className="text-green-300 font-bold">+10 Credits</span>
          </div>
          <div className="flex justify-between">
            <span>Push (Gleichstand)</span>
            <span>0 Credits</span>
          </div>
          <div className="flex justify-between">
            <span>Verloren / Bust</span>
            <span className="text-red-400">-10 Credits</span>
          </div>
        </div>
      </div>
    </div>
  );
}
