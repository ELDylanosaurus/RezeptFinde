import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';

const WILD = '⭐';
const SCATTER = '💎';
const BONUS = '🎁';
const REGULAR = ['🍕', '🍔', '🍜', '🍣', '🥗', '🍰', '🥑', '🍝'];
const REEL_COUNT = 3;
const VISIBLE = 3;
const SH = 80;
const REEL_SIZE = 32;
const FINAL_OFFSET = (REEL_SIZE - 3) * SH;
const CREDITS_KEY = 'casino-credits';
const BET_MIN = 10;
const BET_MAX = 100;
const BET_STEP = 10;

function loadCredits() { return parseInt(localStorage.getItem(CREDITS_KEY) || '100'); }
function saveCredits(n: number) { localStorage.setItem(CREDITS_KEY, String(n)); }

function randSym(): string {
  const r = Math.random();
  if (r < 0.04) return WILD;
  if (r < 0.10) return SCATTER;
  if (r < 0.14) return BONUS;
  return REGULAR[Math.floor(Math.random() * REGULAR.length)];
}

function makeReel(top: string, center: string, bottom: string): string[] {
  const arr: string[] = Array.from({ length: REEL_SIZE }, () =>
    REGULAR[Math.floor(Math.random() * REGULAR.length)]
  );
  arr[REEL_SIZE - 3] = top;
  arr[REEL_SIZE - 2] = center;
  arr[REEL_SIZE - 1] = bottom;
  return arr;
}

type WinType = 'none' | 'two-match' | 'three-match' | 'wild-boost' | 'mega-jackpot' | 'scatter' | 'bonus';

interface EvalResult {
  creditsWon: number;
  message: string;
  type: WinType;
  freeSpinsAwarded: number;
  bonusTriggered: boolean;
  winPositions: number[];
}

// All payouts are multiples of the bet so they scale automatically
function evaluate(grid: string[][], bet: number, mult: number): EvalResult {
  const payline = grid.map(r => r[1]);
  const scatterCount = grid.flat().filter(s => s === SCATTER).length;
  const [a, b, c] = payline;

  const base: EvalResult = {
    creditsWon: 0, message: '😔 Kein Treffer', type: 'none',
    freeSpinsAwarded: 0, bonusTriggered: false, winPositions: [],
  };

  if (scatterCount >= 3)
    return { ...base, message: `💎 ${scatterCount} SCATTERS — 10 FREE SPINS!`, type: 'scatter', freeSpinsAwarded: 10 };

  if (a === WILD && b === WILD && c === WILD) {
    const w = bet * 50 * mult;
    return { creditsWon: w, message: `⭐⭐⭐ MEGA JACKPOT! +${w} Credits!`, type: 'mega-jackpot', freeSpinsAwarded: 0, bonusTriggered: false, winPositions: [0, 1, 2] };
  }

  if (a === BONUS && b === BONUS && c === BONUS)
    return { ...base, message: '🎁 BONUSRUNDE!', type: 'bonus', bonusTriggered: true, winPositions: [0, 1, 2] };

  const isSpec = (s: string) => s === WILD || s === SCATTER || s === BONUS;
  const wilds = payline.filter(s => s === WILD).length;
  const regs = payline.filter(s => !isSpec(s));

  if (regs.length > 0 && regs.every(s => s === regs[0])) {
    if (wilds > 0) {
      const w = bet * 8 * mult;
      return { creditsWon: w, message: `⭐ Wild Treffer! +${w} Credits`, type: 'wild-boost', freeSpinsAwarded: 0, bonusTriggered: false, winPositions: [0, 1, 2] };
    }
    const w = bet * 5 * mult;
    return { creditsWon: w, message: `🎉 3 Gleiche! +${w} Credits`, type: 'three-match', freeSpinsAwarded: 0, bonusTriggered: false, winPositions: [0, 1, 2] };
  }

  if (wilds === 0 && regs.length === 3) {
    const w = bet * 2 * mult;
    if (a === b) return { ...base, creditsWon: w, message: `✨ Zwei Gleiche! +${w} Credits`, type: 'two-match', winPositions: [0, 1] };
    if (b === c) return { ...base, creditsWon: w, message: `✨ Zwei Gleiche! +${w} Credits`, type: 'two-match', winPositions: [1, 2] };
    if (a === c) return { ...base, creditsWon: w, message: `✨ Zwei Gleiche! +${w} Credits`, type: 'two-match', winPositions: [0, 2] };
  }

  return base;
}

interface Reel { symbols: string[]; offset: number; }

export default function CasinoScreen() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [credits, setCredits] = useState(loadCredits);
  const [bet, setBet] = useState(10);
  const [autoSpin, setAutoSpin] = useState(false);
  const [reels, setReels] = useState<Reel[]>(
    Array.from({ length: REEL_COUNT }, () => ({
      symbols: Array.from({ length: REEL_SIZE }, () => REGULAR[Math.floor(Math.random() * REGULAR.length)]),
      offset: FINAL_OFFSET,
    }))
  );
  const [isSpinning, setIsSpinning] = useState(false);
  const [freeSpins, setFreeSpins] = useState(0);
  const [freeSpinMode, setFreeSpinMode] = useState(false);
  const [lastResult, setLastResult] = useState<EvalResult | null>(null);
  const [bonusActive, setBonusActive] = useState(false);
  const [bonusPrizes, setBonusPrizes] = useState<number[]>([]);
  const [bonusRevealed, setBonusRevealed] = useState<number | null>(null);

  // Refs let animation callbacks always read current values without stale closures
  const creditsRef = useRef(loadCredits());
  const betRef = useRef(10);
  const autoSpinRef = useRef(false);
  const freeSpinsRef = useRef(0);
  const freeSpinModeRef = useRef(false);
  const isSpinningRef = useRef(false);
  const bonusActiveRef = useRef(false);
  const rafIds = useRef<number[]>([]);
  const spinRef = useRef<() => void>(() => {});

  function applyCredits(n: number) {
    saveCredits(n);
    creditsRef.current = n;
    setCredits(n);
  }

  function spin() {
    if (isSpinningRef.current || bonusActiveRef.current) return;
    const isFree = freeSpinsRef.current > 0;
    const currentBet = betRef.current;
    if (!isFree && creditsRef.current < currentBet) {
      autoSpinRef.current = false;
      setAutoSpin(false);
      return;
    }

    const mult = freeSpinModeRef.current ? 3 : 1;
    let postBet = creditsRef.current;

    if (isFree) {
      freeSpinsRef.current -= 1;
      setFreeSpins(freeSpinsRef.current);
      if (freeSpinsRef.current === 0) {
        freeSpinModeRef.current = false;
        setFreeSpinMode(false);
      }
    } else {
      postBet = creditsRef.current - currentBet;
      applyCredits(postBet);
    }

    isSpinningRef.current = true;
    setIsSpinning(true);
    setLastResult(null);

    const finalGrid: string[][] = Array.from({ length: REEL_COUNT }, () =>
      [randSym(), randSym(), randSym()]
    );

    setReels(finalGrid.map(([top, center, bottom]) => ({
      symbols: makeReel(top, center, bottom),
      offset: 0,
    })));

    const durations = [900, 1300, 1700];
    let doneCount = 0;
    rafIds.current.forEach(cancelAnimationFrame);
    rafIds.current = [];

    durations.forEach((dur, i) => {
      const start = performance.now();
      const animate = (now: number) => {
        const t = Math.min((now - start) / dur, 1);
        const ease = 1 - Math.pow(1 - t, 3);
        setReels(prev => prev.map((r, ri) => ri === i ? { ...r, offset: ease * FINAL_OFFSET } : r));
        if (t < 1) {
          rafIds.current[i] = requestAnimationFrame(animate);
        } else {
          doneCount++;
          if (doneCount === REEL_COUNT) {
            const result = evaluate(finalGrid, currentBet, mult);

            if (result.creditsWon > 0) applyCredits(postBet + result.creditsWon);

            if (result.freeSpinsAwarded > 0) {
              freeSpinsRef.current += result.freeSpinsAwarded;
              freeSpinModeRef.current = true;
              setFreeSpins(freeSpinsRef.current);
              setFreeSpinMode(true);
            }

            if (result.bonusTriggered) {
              // Bonus prizes scale with current bet
              const tiers = [4, 8, 12, 16, 20];
              const prizes = tiers
                .map(m => m * currentBet)
                .sort(() => Math.random() - 0.5)
                .slice(0, 3);
              setBonusPrizes(prizes);
              setBonusRevealed(null);
              bonusActiveRef.current = true;
              setBonusActive(true);
            }

            setLastResult(result);
            isSpinningRef.current = false;
            setIsSpinning(false);
          }
        }
      };
      rafIds.current[i] = requestAnimationFrame(animate);
    });
  }

  // Always keep spinRef current so the timeout in the effect calls the latest spin
  spinRef.current = spin;

  // Trigger auto-spin (free spins + manual auto-spin)
  useEffect(() => {
    const wantAuto = (freeSpins > 0 || autoSpin) && !isSpinning && !bonusActive;
    const hasCredits = freeSpins > 0 || credits >= bet;

    if (wantAuto && hasCredits) {
      const delay = freeSpins > 0 ? 1200 : 600;
      const t = setTimeout(() => spinRef.current(), delay);
      return () => clearTimeout(t);
    }

    if (autoSpin && !hasCredits) {
      autoSpinRef.current = false;
      setAutoSpin(false);
    }
    if (freeSpins === 0 && freeSpinMode) {
      freeSpinModeRef.current = false;
      setFreeSpinMode(false);
    }
  }, [freeSpins, isSpinning, bonusActive, autoSpin, credits, bet, freeSpinMode]);

  useEffect(() => { return () => { rafIds.current.forEach(cancelAnimationFrame); }; }, []);

  function claimBonus(idx: number) {
    if (bonusRevealed !== null) return;
    setBonusRevealed(idx);
    const prize = bonusPrizes[idx];
    applyCredits(creditsRef.current + prize);
    setLastResult(prev => prev ? { ...prev, creditsWon: prize, message: `🎁 BONUS: +${prize} Credits gewonnen!` } : null);
  }

  function closeBonus() {
    bonusActiveRef.current = false;
    setBonusActive(false);
  }

  function handleBetChange(val: number) {
    if (isSpinning || freeSpinMode) return;
    betRef.current = val;
    setBet(val);
  }

  function toggleAutoSpin() {
    const next = !autoSpinRef.current;
    autoSpinRef.current = next;
    setAutoSpin(next);
  }

  const canSpin = !isSpinning && !bonusActive && (freeSpins > 0 || credits >= bet);
  const betSteps = Array.from(
    { length: (BET_MAX - BET_MIN) / BET_STEP + 1 },
    (_, i) => BET_MIN + i * BET_STEP
  );

  return (
    <div className={`min-h-screen transition-colors duration-700 ${freeSpinMode ? 'bg-amber-950' : 'bg-gray-900'}`}>

      <div className={`border-b px-6 py-4 flex items-center justify-between transition-colors duration-500 ${freeSpinMode ? 'bg-amber-900 border-amber-700' : 'bg-gray-900 border-gray-700'}`}>
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/search')} className={`px-2 py-1 rounded-lg text-sm transition-colors ${freeSpinMode ? 'text-amber-200 hover:bg-amber-800' : 'text-gray-300 hover:bg-gray-800'}`}>
            ← Zurück
          </button>
          <h2 className="text-xl font-semibold text-yellow-400">🎰 Rezept Casino</h2>
        </div>
        <button onClick={() => { logout(); navigate('/'); }} className="text-gray-500 text-sm hover:text-gray-300 transition-colors">
          Abmelden
        </button>
      </div>

      <div className="flex flex-col items-center px-4 py-5 gap-4 max-w-sm mx-auto">

        {freeSpinMode && (
          <div className="w-full bg-amber-500 text-amber-950 rounded-xl py-2.5 px-4 text-center font-bold text-sm animate-pulse shadow-lg">
            ✨ FREE SPINS — {freeSpins} übrig — 3× Multiplikator ✨
          </div>
        )}

        {/* Credits */}
        <div className={`w-full rounded-xl px-5 py-3 flex items-center justify-between transition-colors ${freeSpinMode ? 'bg-amber-900' : 'bg-gray-800'}`}>
          <span className="text-gray-400 text-xs uppercase tracking-widest">Credits</span>
          <span className="text-3xl font-bold text-white">{credits}</span>
          {freeSpinMode && <span className="text-amber-400 text-xs font-bold border border-amber-600 rounded px-2 py-0.5">3× MULT</span>}
        </div>

        {/* Machine */}
        <div className={`w-full rounded-2xl p-[3px] shadow-2xl transition-colors duration-500 ${freeSpinMode ? 'bg-gradient-to-b from-amber-300 to-amber-600' : 'bg-gradient-to-b from-yellow-400 to-yellow-700'}`}>
          <div className={`rounded-[14px] p-4 transition-colors duration-500 ${freeSpinMode ? 'bg-amber-950' : 'bg-gray-900'}`}>

            {/* Reels */}
            <div className="flex gap-2 justify-center mb-4 relative">
              <div
                className={`absolute left-0 right-0 pointer-events-none z-20 border-2 rounded-lg transition-all duration-300 ${lastResult && lastResult.type !== 'none' ? 'border-yellow-300' : 'border-yellow-500/40'}`}
                style={{ top: SH, height: SH, boxShadow: lastResult && lastResult.type !== 'none' ? '0 0 14px rgba(253,224,71,0.5)' : undefined }}
              />
              {reels.map((reel, ri) => {
                const startIdx = Math.floor(reel.offset / SH);
                const visible = reel.symbols.slice(startIdx, startIdx + VISIBLE);
                const isWinReel = lastResult?.winPositions.includes(ri) ?? false;
                return (
                  <div
                    key={ri}
                    className={`w-[4.5rem] overflow-hidden rounded-xl relative border-2 bg-gray-800 transition-all duration-300 ${isWinReel ? 'border-yellow-300' : 'border-gray-700'}`}
                    style={{ height: VISIBLE * SH, boxShadow: isWinReel ? '0 0 18px rgba(253,224,71,0.45)' : undefined }}
                  >
                    <div className="absolute inset-0 pointer-events-none z-10" style={{ background: 'linear-gradient(to bottom, rgba(17,24,39,0.85) 0%, transparent 28%, transparent 72%, rgba(17,24,39,0.85) 100%)' }} />
                    {visible.map((sym, si) => (
                      <div
                        key={si}
                        className={`flex items-center justify-center relative ${sym === SCATTER ? 'bg-blue-500/25' : sym === WILD ? 'bg-yellow-400/20' : sym === BONUS ? 'bg-purple-500/25' : ''}`}
                        style={{ height: SH, fontSize: 36 }}
                      >
                        {sym}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>

            {/* Result message */}
            {lastResult && (
              <div className={`text-center text-sm font-bold rounded-xl px-4 py-2.5 mb-3 ${
                lastResult.type === 'mega-jackpot' ? 'bg-yellow-400 text-gray-900 text-base' :
                lastResult.type === 'scatter'      ? 'bg-blue-700 text-blue-100' :
                lastResult.type === 'bonus'        ? 'bg-purple-700 text-purple-100' :
                lastResult.type === 'wild-boost'   ? 'bg-orange-800 text-orange-200' :
                lastResult.type !== 'none'         ? 'bg-green-900 text-green-200' :
                'bg-gray-800 text-gray-400'
              }`}>
                {lastResult.message}
              </div>
            )}

            {/* Bet selector */}
            {!freeSpinMode && (
              <div className="mb-3">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-gray-400 text-xs uppercase tracking-widest">Einsatz</span>
                  <span className="text-yellow-400 font-bold text-sm">{bet} Credits</span>
                </div>
                <div className="flex gap-1">
                  {betSteps.map(val => (
                    <button
                      key={val}
                      onClick={() => handleBetChange(val)}
                      disabled={isSpinning}
                      className={`flex-1 rounded-md py-1.5 text-xs font-bold transition-colors disabled:cursor-not-allowed ${
                        bet === val
                          ? 'bg-yellow-400 text-gray-900'
                          : 'bg-gray-700 text-gray-400 hover:bg-gray-600 hover:text-gray-200'
                      }`}
                    >
                      {val}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Spin + Auto buttons */}
            <div className="flex gap-2">
              <button
                onClick={spin}
                disabled={!canSpin || autoSpin}
                className={`flex-1 py-4 rounded-xl font-bold text-lg transition-all shadow-lg ${
                  freeSpins > 0
                    ? 'bg-gradient-to-r from-blue-400 to-purple-500 text-white hover:from-blue-300 hover:to-purple-400'
                    : 'bg-gradient-to-r from-yellow-400 to-yellow-500 text-gray-900 hover:from-yellow-300 hover:to-yellow-400'
                } disabled:from-gray-700 disabled:to-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed`}
              >
                {isSpinning         ? '⏳ Dreht...'
                 : freeSpins > 0   ? `✨ FREE (${freeSpins})`
                 : credits < bet   ? 'Keine Credits'
                 : `🎰 ${bet} Cr`}
              </button>

              <button
                onClick={toggleAutoSpin}
                disabled={!autoSpin && !canSpin}
                className={`w-[4.5rem] py-4 rounded-xl font-bold text-sm transition-all shadow-lg ${
                  autoSpin
                    ? 'bg-red-600 text-white hover:bg-red-500'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600 disabled:opacity-40 disabled:cursor-not-allowed'
                }`}
              >
                {autoSpin ? '⏹ Stop' : '🔁 Auto'}
              </button>
            </div>

            {credits < bet && freeSpins === 0 && !isSpinning && !autoSpin && !bonusActive && (
              <button
                onClick={() => { applyCredits(100); setLastResult(null); }}
                className="w-full mt-2.5 py-3 rounded-xl text-sm font-semibold bg-gray-700 text-gray-300 hover:bg-gray-600 transition-colors"
              >
                ↺ Neu starten (100 Credits)
              </button>
            )}
          </div>
        </div>

        {/* Blackjack */}
        <button onClick={() => navigate('/blackjack')} className="w-full py-4 rounded-xl font-bold text-lg bg-green-800 text-white hover:bg-green-700 transition-colors shadow-lg">
          🃏 Blackjack spielen
        </button>

        {/* Legend */}
        <div className="w-full bg-gray-800 rounded-xl p-4 space-y-3 text-xs">
          <div>
            <p className="text-yellow-400 font-semibold mb-2 text-sm">Sondersymbole</p>
            <div className="space-y-1.5 text-gray-300">
              <div className="flex gap-2"><span>⭐</span><span>Wild — ersetzt jedes Symbol auf der Payline</span></div>
              <div className="flex gap-2"><span>💎</span><span>Scatter — 3 irgendwo = 10 Free Spins (3× Multiplikator)</span></div>
              <div className="flex gap-2"><span>🎁</span><span>Bonus — 3 auf Payline = Bonusrunde (Geheimbox wählen)</span></div>
            </div>
          </div>
          <div className="border-t border-gray-700 pt-3">
            <p className="text-yellow-400 font-semibold mb-2 text-sm">Gewinntabelle (× Einsatz)</p>
            <div className="space-y-1 text-gray-300">
              <div className="flex justify-between"><span>⭐⭐⭐ Mega Jackpot</span><span className="text-yellow-400 font-bold">50× Einsatz</span></div>
              <div className="flex justify-between"><span>⭐ Wild + 2 gleiche</span><span className="text-orange-300">8× Einsatz</span></div>
              <div className="flex justify-between"><span>3 gleiche Symbole</span><span className="text-green-400">5× Einsatz</span></div>
              <div className="flex justify-between"><span>2 gleiche Symbole</span><span className="text-green-300">2× Einsatz</span></div>
              <div className="flex justify-between text-gray-500"><span>Kein Treffer</span><span>−Einsatz</span></div>
              <div className="flex justify-between text-blue-300"><span>Alle Gewinne ×3 während Free Spins</span><span>✓</span></div>
            </div>
          </div>
        </div>
      </div>

      {/* Bonus overlay */}
      {bonusActive && (
        <div className="fixed inset-0 bg-black/85 flex items-center justify-center z-50 p-6">
          <div className="bg-gray-900 rounded-2xl p-6 w-full max-w-xs border-2 border-purple-500 shadow-2xl">
            <h3 className="text-purple-300 text-xl font-bold text-center mb-1">🎁 Bonusrunde!</h3>
            <p className="text-gray-400 text-sm text-center mb-5">
              {bonusRevealed === null ? 'Wähle eine Geheimbox' : `Du hast +${bonusPrizes[bonusRevealed]} Credits gewonnen!`}
            </p>
            <div className="flex gap-3 justify-center mb-5">
              {bonusPrizes.map((prize, i) => (
                <button
                  key={i}
                  onClick={() => claimBonus(i)}
                  disabled={bonusRevealed !== null}
                  className={`flex-1 h-24 rounded-xl flex flex-col items-center justify-center font-bold transition-all border-2 ${
                    bonusRevealed === i     ? 'bg-purple-700 border-purple-400 text-white scale-105' :
                    bonusRevealed !== null  ? 'bg-gray-800 border-gray-600 text-gray-500' :
                    'bg-gray-800 border-purple-500 text-purple-300 hover:bg-purple-900 hover:scale-105'
                  }`}
                >
                  {bonusRevealed !== null ? (
                    <><span className="text-xl mb-1">{bonusRevealed === i ? '🎉' : '🎁'}</span><span className="text-sm">+{prize}</span></>
                  ) : (
                    <span className="text-3xl">🎁</span>
                  )}
                </button>
              ))}
            </div>
            {bonusRevealed !== null && (
              <button onClick={closeBonus} className="w-full py-3 rounded-xl bg-purple-600 text-white font-bold hover:bg-purple-500 transition-colors">
                Weiter spielen
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
