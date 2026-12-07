import { useEffect, useState } from 'react';
import { Swords, Trophy, ArrowRight, RotateCcw, Plus, Share2 } from 'lucide-react';

const INITIAL_QUESTIONS = [
  { id: 'q1', category: 'Yemek & İçecek', left: { title: 'Kola', emoji: '🥤', votes: 642 }, right: { title: 'Fanta', emoji: '🍊', votes: 358 } },
  { id: 'q2', category: 'Yemek & İçecek', left: { title: 'Çay', emoji: '🫖', votes: 710 }, right: { title: 'Kahve', emoji: '☕', votes: 590 } },
  { id: 'q3', category: 'Yemek & İçecek', left: { title: 'Lahmacun', emoji: '🫓', votes: 820 }, right: { title: 'Pizza', emoji: '🍕', votes: 495 } },
  { id: 'q4', category: 'Yemek & İçecek', left: { title: 'Hamburger', emoji: '🍔', votes: 580 }, right: { title: 'Döner', emoji: '🌯', votes: 840 } },
  { id: 'q5', category: 'Yaşam', left: { title: 'Yaz Tatili', emoji: '☀️', votes: 540 }, right: { title: 'Kış & Kar', emoji: '❄️', votes: 410 } },
  { id: 'q6', category: 'Yaşam', left: { title: 'Gece Kuşu', emoji: '🦉', votes: 680 }, right: { title: 'Sabahçı', emoji: '🌅', votes: 290 } },
  { id: 'q7', category: 'Teknoloji', left: { title: 'iPhone', emoji: '📱', votes: 515 }, right: { title: 'Android', emoji: '🤖', votes: 485 } },
  { id: 'q8', category: 'Teknoloji', left: { title: 'Bilgisayar Oyunu', emoji: '🖥️', votes: 760 }, right: { title: 'Konsol', emoji: '🎮', votes: 440 } },
  { id: 'q9', category: 'Süper Güç', left: { title: 'Uçabilmek', emoji: '🦅', votes: 630 }, right: { title: 'Görünmez Olmak', emoji: '👻', votes: 610 } },
  { id: 'q10', category: 'Süper Güç', left: { title: 'Zamanı Durdurmak', emoji: '⏱️', votes: 790 }, right: { title: 'Zihin Okumak', emoji: '🧠', votes: 370 } },
];

const TOURNAMENT_ITEMS = [
  { id: 't1', title: 'Kola', emoji: '🥤' },
  { id: 't2', title: 'Fanta', emoji: '🍊' },
  { id: 't3', title: 'Çay', emoji: '🫖' },
  { id: 't4', title: 'Türk Kahvesi', emoji: '☕' },
  { id: 't5', title: 'Ayran', emoji: '🥛' },
  { id: 't6', title: 'Limonata', emoji: '🍋' },
  { id: 't7', title: 'Ice Tea', emoji: '🧊' },
  { id: 't8', title: 'Gazoz', emoji: '🫧' },
];

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

export default function App() {
  const [mode, setMode] = useState('duel');
  const [questions, setQuestions] = useState(() => {
    try {
      const saved = localStorage.getItem('hangisini_secersin_q');
      return saved ? JSON.parse(saved) : INITIAL_QUESTIONS;
    } catch {
      return INITIAL_QUESTIONS;
    }
  });

  // İkili Kapışma state
  const [category, setCategory] = useState('Hepsi');
  const [index, setIndex] = useState(0);
  const [pickedSide, setPickedSide] = useState(null);
  const [majorityMatches, setMajorityMatches] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [showAdd, setShowAdd] = useState(false);
  const [leftTitle, setLeftTitle] = useState('');
  const [rightTitle, setRightTitle] = useState('');
  const [newCat, setNewCat] = useState('Yemek & İçecek');
  const [copied, setCopied] = useState(false);

  // Turnuva state
  const [roundItems, setRoundItems] = useState(() => shuffle(TOURNAMENT_ITEMS));
  const [nextRound, setNextRound] = useState([]);
  const [pairIndex, setPairIndex] = useState(0);
  const [champion, setChampion] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem('hangisini_secersin_q', JSON.stringify(questions));
    } catch {}
  }, [questions]);

  const categories = ['Hepsi', ...Array.from(new Set(questions.map((q) => q.category)))];
  const filtered = category === 'Hepsi' ? questions : questions.filter((q) => q.category === category);
  const current = filtered[index % Math.max(filtered.length, 1)];
  const isFinished = index >= filtered.length && filtered.length > 0;

  const handlePick = (side) => {
    if (pickedSide || !current) return;
    setPickedSide(side);
    setQuestions((prev) =>
      prev.map((q) => (q.id === current.id ? { ...q, [side]: { ...q[side], votes: q[side].votes + 1 } } : q))
    );
    const leftVotes = current.left.votes + (side === 'left' ? 1 : 0);
    const rightVotes = current.right.votes + (side === 'right' ? 1 : 0);
    if (side === (leftVotes >= rightVotes ? 'left' : 'right')) setMajorityMatches((m) => m + 1);
    setAnsweredCount((c) => c + 1);
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!leftTitle.trim() || !rightTitle.trim()) return;
    setQuestions((prev) => [
      {
        id: 'custom-' + Date.now(),
        category: newCat,
        left: { title: leftTitle.trim(), emoji: '🔥', votes: 1 },
        right: { title: rightTitle.trim(), emoji: '⚡', votes: 1 },
      },
      ...prev,
    ]);
    setLeftTitle('');
    setRightTitle('');
    setShowAdd(false);
    setIndex(0);
    setPickedSide(null);
  };

  const shareResult = async () => {
    const pct = answeredCount > 0 ? Math.round((majorityMatches / answeredCount) * 100) : 0;
    await navigator.clipboard.writeText(`Hangisini Seçersin? testinde ${answeredCount} soruda %${pct} çoğunlukla uyuşma yakaladım!`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const pickWinner = (winner) => {
    const updatedNext = [...nextRound, winner];
    const totalPairs = Math.floor(roundItems.length / 2);
    if (pairIndex + 1 < totalPairs) {
      setNextRound(updatedNext);
      setPairIndex(pairIndex + 1);
    } else if (updatedNext.length === 1) {
      setChampion(updatedNext[0]);
    } else {
      setRoundItems(updatedNext);
      setNextRound([]);
      setPairIndex(0);
    }
  };

  const resetTournament = () => {
    setRoundItems(shuffle(TOURNAMENT_ITEMS));
    setNextRound([]);
    setPairIndex(0);
    setChampion(null);
  };

  const totalVotes = current ? current.left.votes + current.right.votes : 0;
  const leftPct = totalVotes > 0 ? Math.round((current.left.votes / totalVotes) * 100) : 50;
  const rightPct = 100 - leftPct;
  const roundName = roundItems.length === 8 ? 'Çeyrek Final' : roundItems.length === 4 ? 'Yarı Final' : 'Büyük Final';

  return (
    <div className="min-h-screen max-w-4xl mx-auto px-4 py-8 sm:py-12 space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight">
            Hangisini <span className="text-emerald-400">Seçersin?</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">Kola mı Fanta mı? Tarafını seç veya 8'li turnuvada şampiyonu belirle.</p>
        </div>

        <div className="flex gap-2 bg-slate-900 p-1 rounded-xl border border-slate-800 self-start">
          <button
            onClick={() => setMode('duel')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 ${
              mode === 'duel' ? 'bg-emerald-500 text-slate-950' : 'text-slate-300 hover:text-white'
            }`}
          >
            <Swords className="w-4 h-4" /> İkili Kapışma
          </button>
          <button
            onClick={() => setMode('tournament')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 ${
              mode === 'tournament' ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:text-white'
            }`}
          >
            <Trophy className="w-4 h-4" /> İçecek Turnuvası
          </button>
        </div>
      </header>

      {mode === 'duel' ? (
        isFinished ? (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center space-y-5">
            <div className="text-4xl">🏆</div>
            <h2 className="text-2xl font-extrabold">Tur Tamamlandı!</h2>
            <p className="text-slate-300 text-sm">
              <strong>{answeredCount}</strong> sorudan <strong>{majorityMatches}</strong> tanesinde çoğunlukla aynı tarafı seçtin.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                onClick={() => { setIndex(0); setPickedSide(null); setMajorityMatches(0); setAnsweredCount(0); }}
                className="px-5 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-sm inline-flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" /> Tekrar Oyna
              </button>
              <button onClick={shareResult} className="px-5 py-2.5 rounded-xl bg-slate-800 text-white font-semibold text-sm inline-flex items-center gap-2">
                <Share2 className="w-4 h-4" /> {copied ? 'Kopyalandı!' : 'Skoru Kopyala'}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => { setCategory(cat); setIndex(0); setPickedSide(null); }}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                      category === cat ? 'bg-emerald-500 text-slate-950' : 'bg-slate-900 text-slate-300 border border-slate-800'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <button onClick={() => setShowAdd((s) => !s)} className="px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-800 text-slate-200 inline-flex items-center gap-1">
                <Plus className="w-3.5 h-3.5" /> Soru Ekle
              </button>
            </div>

            {showAdd && (
              <form onSubmit={handleAddSubmit} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 grid sm:grid-cols-4 gap-3">
                <input type="text" value={leftTitle} onChange={(e) => setLeftTitle(e.target.value)} placeholder="1. Seçenek" className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm" />
                <input type="text" value={rightTitle} onChange={(e) => setRightTitle(e.target.value)} placeholder="2. Seçenek" className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm" />
                <select value={newCat} onChange={(e) => setNewCat(e.target.value)} className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm">
                  <option>Yemek & İçecek</option>
                  <option>Yaşam</option>
                  <option>Teknoloji</option>
                  <option>Süper Güç</option>
                </select>
                <button type="submit" className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-sm">Ekle</button>
              </form>
            )}

            {current && (
              <div className="space-y-4">
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Kategori: <strong className="text-slate-200">{current.category}</strong></span>
                  <span>Soru {index + 1} / {filtered.length}</span>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <button
                    onClick={() => handlePick('left')}
                    disabled={Boolean(pickedSide)}
                    className={`rounded-3xl p-8 text-center border-2 transition-all ${
                      pickedSide === 'left' ? 'border-emerald-400 bg-emerald-500/15' : pickedSide === 'right' ? 'border-slate-800 bg-slate-900/60 opacity-65' : 'border-slate-800 bg-slate-900 hover:border-rose-400'
                    }`}
                  >
                    <div className="text-5xl mb-3">{current.left.emoji}</div>
                    <div className="text-2xl font-extrabold">{current.left.title}</div>
                    {pickedSide && <div className="mt-4 text-3xl font-black text-emerald-400">%{leftPct}</div>}
                  </button>

                  <button
                    onClick={() => handlePick('right')}
                    disabled={Boolean(pickedSide)}
                    className={`rounded-3xl p-8 text-center border-2 transition-all ${
                      pickedSide === 'right' ? 'border-emerald-400 bg-emerald-500/15' : pickedSide === 'left' ? 'border-slate-800 bg-slate-900/60 opacity-65' : 'border-slate-800 bg-slate-900 hover:border-sky-400'
                    }`}
                  >
                    <div className="text-5xl mb-3">{current.right.emoji}</div>
                    <div className="text-2xl font-extrabold">{current.right.title}</div>
                    {pickedSide && <div className="mt-4 text-3xl font-black text-sky-400">%{rightPct}</div>}
                  </button>
                </div>

                {pickedSide && (
                  <div className="flex justify-end">
                    <button onClick={() => { setPickedSide(null); setIndex((i) => i + 1); }} className="px-6 py-3 rounded-xl bg-emerald-500 text-slate-950 font-bold text-sm inline-flex items-center gap-2">
                      <span>Sonraki Soru</span> <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )
      ) : champion ? (
        <div className="bg-slate-900 border border-amber-500/40 rounded-3xl p-8 text-center space-y-4">
          <div className="text-xs uppercase tracking-widest text-amber-400 font-bold">Senin Şampiyonun</div>
          <div className="text-6xl">{champion.emoji}</div>
          <h2 className="text-3xl font-black">{champion.title}</h2>
          <button onClick={resetTournament} className="px-5 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-sm inline-flex items-center gap-2">
            <RotateCcw className="w-4 h-4" /> Yeni Turnuva
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex justify-between text-xs text-slate-400">
            <span className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 font-bold">{roundName}</span>
            <span>Eşleşme {pairIndex + 1} / {Math.floor(roundItems.length / 2)}</span>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {[roundItems[pairIndex * 2], roundItems[pairIndex * 2 + 1]].map((item) => (
              <button key={item.id} onClick={() => pickWinner(item)} className="rounded-3xl p-8 text-center border-2 border-slate-800 bg-slate-900 hover:border-amber-400 transition-all">
                <div className="text-5xl mb-3">{item.emoji}</div>
                <div className="text-2xl font-extrabold">{item.title}</div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
