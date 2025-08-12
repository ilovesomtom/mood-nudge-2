import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

// =============================================
// Asset paths — put your 5 images in /public
// and name them like this (or change the paths):
// 1) bg1: first background
// 2) box2: message box overlay (with "How are you feeling?" & Send)
// 3) bg3: second background (after send)
// 4) bg4: third background (after bg3)
// 5) card5: paper/card overlay used to show the output text
// =============================================
const ASSETS = {
  bg1: "/bg1.png",   // attached #1
  box2: "/box2.png", // attached #2 (overlay)
  bg3: "/bg3.png",   // attached #3
  bg4: "/bg4.png",   // attached #4
  card5: "/card5.png" // attached #5 (overlay)
};

// --- Tiny utility helpers ---
const sample = (arr) => arr[Math.floor(Math.random() * arr.length)];
const normalize = (s) => (s || "").toLowerCase();

// --- Encouragement library (your updated copy) ---
const LIBRARY = [
  { text: "You’ve handled hard days before — you’ll handle this one too. I’ve seen your strength, and it’s still in you.", tags: ["stress", "overwhelmed", "anxious", "tired"] },
  { text: "One small step is still progress. Pick the easiest next step. I believe in you.", tags: ["stuck", "procrastinate", "overwhelmed"] },
  { text: "It’s okay to rest. Recovery is not a weakness — it’s how you protect the amazing person you are.", tags: ["tired", "burnout", "exhausted", "sad"] },
  { text: "Your feelings are valid. Let them pass like weather — they don’t define the whole season of your life. I’m here for you through the storms.", tags: ["sad", "anxious", "angry", "frustrated"] },
  { text: "You are allowed to take up space and ask for what you need. Your needs matter because you matter.", tags: ["anxious", "guilt", "people-pleasing", "insecure"] },
  { text: "It is not about making everything 'perfect' — what makes things perfect is your willingness to grow and keep trying. That’s what’s perfect about you.", tags: ["perfectionism", "stress", "work"] },
  { text: "You’ve already survived 100% of your hardest days — and I’m certain you’ll survive this one too.", tags: ["sad", "hopeless", "anxious"] },
  { text: "It may seem impossible to get started, but I know you can. Let’s make it small: 10 minutes, one task, gentle focus. That’s already an achievement.", tags: ["overwhelmed", "stuck", "procrastinate"] },
  { text: "You matter to people you may not even know — but I know you matter to me.", tags: ["lonely", "isolated", "sad"] },
  { text: "Breathe with me: in for 4, hold for 4, out for 6. Do it three times — you’re safe here with me.", tags: ["anxious", "panic", "stress"] },
  { text: "Progress matters more than perfection. Version 1 is better than version none — and I’m proud of you for starting.", tags: ["work", "study", "perfectionism"] },
  { text: "It’s not forever — it’s for now. Keep going, because the future you is cheering for you.", tags: ["stress", "sad", "fatigue"] },
  { text: "You don’t have to earn your rest. You deserve it simply because you exist.", tags: ["tired", "burnout", "guilt"] },
  { text: "You are learning — not failing. Every step forward, even the messy ones, counts.", tags: ["mistake", "failure", "imposter", "study"] },
  { text: "Ask for help when you need it. You never have to carry the weight alone.", tags: ["overwhelmed", "lonely", "work"] },
  { text: "Be where your feet are. One thing at a time. You don’t have to do it all at once.", tags: ["anxious", "racing", "distracted"] },
  { text: "Speak to yourself the way you would to someone you love — because you deserve that kindness too.", tags: ["self-talk", "guilt", "shame"] },
  { text: "You can start again any moment you choose. You’re never too late for a fresh beginning.", tags: ["stuck", "procrastinate", "reset"] },
  { text: "Your pace is valid. Consistency matters more than intensity — and I admire your commitment.", tags: ["fitness", "study", "work", "tired"] },
  { text: "This feeling won’t last. But you will — stronger and wiser than before.", tags: ["sad", "anxious", "panic"] },
  { text: "Even the smallest candle can light the darkest room — and you are that light more often than you realize.", tags: ["hope", "sad", "hopeless"] },
  { text: "Your worth isn’t measured by how much you get done — it’s in who you are, and who you are is enough.", tags: ["self-worth", "burnout", "guilt"] },
  { text: "Rest isn’t a luxury — it’s an act of love toward yourself, and you deserve it today.", tags: ["tired", "burnout", "health"] },
  { text: "It’s okay not to have it all figured out. Nobody does — and that’s part of the adventure we’ll walk together.", tags: ["uncertainty", "anxious", "life"] },
  { text: "You are more capable than you feel right now — and I wish you could see yourself the way I see you.", tags: ["self-doubt", "anxious", "work"] },
  { text: "Every storm runs out of rain. Hold on — clearer skies are coming for you.", tags: ["hope", "sad", "overwhelmed"] },
  { text: "Small steps may seem small now, but they are building something amazing. I’m proud of every one you take.", tags: ["growth", "progress", "stuck"] },
  { text: "Healing isn’t a straight path. Every pause, every stumble, still moves you forward — I see it.", tags: ["sad", "recovery", "trauma"] },
  { text: "Your story is still unfolding, and I can’t wait to see the chapters ahead.", tags: ["hope", "sad", "future"] },
  { text: "Someone out there is smiling because you exist — and I am one of them.", tags: ["lonely", "sad", "self-worth"] },
  { text: "Your value doesn’t shrink just because someone failed to notice it. You are still worthy of everything good.", tags: ["self-worth", "rejection", "anxious"] },
  { text: "You can be both a masterpiece and a work-in-progress — and that’s the beauty of being you.", tags: ["self-worth", "growth", "perfectionism"] },
  { text: "Your best looks different every day, and that’s okay — it’s still your best, and I’m proud of you.", tags: ["self-compassion", "tired", "stress"] },
  { text: "Let today be enough. You’ve already done more than you give yourself credit for.", tags: ["overwhelmed", "perfectionism", "burnout"] },
  { text: "This is just one chapter — not the whole book. Your story holds so much more hope ahead.", tags: ["hope", "sad", "future"] },
  { text: "You are more than your to-do list. You are someone worth loving, exactly as you are.", tags: ["self-worth", "work", "burnout"] },
  { text: "You’ve done hard things before, and I know you can do this one too. I’m with you.", tags: ["resilience", "overwhelmed", "stress"] },
  { text: "It’s never too late to try again. Every sunrise is an invitation to begin anew.", tags: ["hope", "reset", "growth"] },
  { text: "You’re allowed to outgrow people, places, and things. It means you’re growing into who you’re meant to be.", tags: ["growth", "change", "self-worth"] },
  { text: "Celebrate even the tiny wins. They matter, and so do you.", tags: ["motivation", "progress", "self-worth"] },
  { text: "Your presence changes the world in ways you’ll never fully see — but I see it.", tags: ["self-worth", "lonely", "hope"] },
  { text: "You can’t pour from an empty cup. Please, fill yours first — I promise you’re worth the care.", tags: ["self-care", "burnout", "tired"] },
  { text: "Breathe. Right now, you are safe. Stay here with me in this moment.", tags: ["anxious", "panic", "stress"] },
  { text: "You are not behind — your life isn’t a race, and you’re exactly where you need to be.", tags: ["self-worth", "comparison", "life"] },
  { text: "Be gentle with yourself — you are doing the best you can, and that is more than enough.", tags: ["self-compassion", "stress", "tired"] },
  { text: "Your future self will thank you for the courage you showed today, even if it was just in not giving up.", tags: ["motivation", "hope", "progress"] }
];

// --- Selection engine ---
function pickMessage(input) {
  const text = normalize(input);
  if (!text) return sample(LIBRARY).text;

  const words = new Set(text.split(/[^a-zA-Zก-๙0-9]+/g).map(normalize).filter(Boolean));
  const expand = new Set();
  for (const w of words) {
    expand.add(w);
    if (w.includes("stress")) expand.add("stress");
    if (["worry", "nervous", "panic"].includes(w)) expand.add("anxious");
    if (["tired", "sleepy", "fatigue", "exhausted"].includes(w)) expand.add("tired");
    if (["alone", "isolated"].includes(w)) expand.add("lonely");
    if (["stuck", "blocked"].includes(w)) expand.add("stuck");
    if (["perfect", "perfection"].includes(w)) expand.add("perfectionism");
    if (["worthless", "hopeless"].includes(w)) expand.add("hopeless");
  }

  const scored = LIBRARY.map((m) => {
    const overlap = m.tags.reduce((acc, t) => acc + (expand.has(t) ? 1 : 0), 0);
    const weight = 1 + overlap * 3;
    return { ...m, weight };
  });

  const total = scored.reduce((s, m) => s + m.weight, 0);
  let r = Math.random() * total;
  for (const m of scored) {
    if ((r -= m.weight) <= 0) return m.text;
  }
  return sample(LIBRARY).text;
}

// --- Debug/Test hooks ---
function runSelfTests() {
  const log = (...a) => console.log("[tests]", ...a);
  const libUnique = new Set(LIBRARY.map((m) => m.text));
  if (libUnique.size !== LIBRARY.length) log("❌ Duplicate texts detected in LIBRARY");
  else log("✅ All messages are unique");
  const basic = pickMessage("");
  if (typeof basic === "string" && basic.length > 0) log("✅ pickMessage('') returns string");
  else log("❌ pickMessage('') failed");
  const N = 300;
  let moreRelevant = 0;
  for (let i = 0; i < N; i++) {
    const out = pickMessage("tired exhausted");
    const hasTag = LIBRARY.some((m) => m.text === out && m.tags.includes("tired"));
    if (hasTag) moreRelevant++;
  }
  log("Weighted pick (tired) hits:", moreRelevant, "/", N);
}

function runFlowTests() {
  const expected = ["input", "transition", "card", "message"];
  console.log("[tests] UI flow states should be", expected.join(" → "));
}

function exposeForTesting() {
  if (typeof window !== "undefined") {
    window.__pickMessage__ = pickMessage;
    window.__LIBRARY__ = LIBRARY;
    window.__FLOW_TESTS__ = runFlowTests;
    window.__ENCOURAGE_TESTS__ = runSelfTests;
  }
}

// --- Image preloader ---
function usePreloadImages(urls) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let mounted = true;
    const imgs = urls.map((src) => {
      const img = new Image();
      img.src = src;
      return img;
    });
    const check = () => setReady(mounted);
    // Resolve after a short delay; browsers cache completes quickly
    const t = setTimeout(check, 200);
    return () => { mounted = false; clearTimeout(t); };
  }, [urls.join("")]);
  return ready;
}

// --- UI ---
export default function App() {
  // Flow states: input (bg1 + box2) → transition (bg3→bg4) → card (card5) → message (text appears)
  const [phase, setPhase] = useState("input");
  const [bg, setBg] = useState(ASSETS.bg1);
  const [input, setInput] = useState("");
  const [message, setMessage] = useState("");
  const [history, setHistory] = useState(() => {
    try {
      const raw = localStorage.getItem("encouragement-history");
      return raw ? JSON.parse(raw) : [];
    } catch { return []; }
  });

  const imagesReady = usePreloadImages([ASSETS.bg1, ASSETS.bg3, ASSETS.bg4, ASSETS.box2, ASSETS.card5]);

  useEffect(() => {
    exposeForTesting();
  }, []);

  useEffect(() => {
    try { localStorage.setItem("encouragement-history", JSON.stringify(history.slice(0, 30))); } catch {}
  }, [history]);

  // Durations (ms)
  const D = { toBg3: 900, toBg4: 900, cardIn: 600, textIn: 400 };

  const handleSend = () => {
    const picked = pickMessage(input);
    setMessage(picked);
    setHistory((h) => [{ emotion: input.trim() || "(blank)", message: picked, at: Date.now() }, ...h]);

    // Begin flow: hide input box → bg1→bg3→bg4 → show card → reveal text
    setPhase("transition");
    setTimeout(() => setBg(ASSETS.bg3), 50);
    setTimeout(() => setBg(ASSETS.bg4), D.toBg3 + 100);
    setTimeout(() => setPhase("card"), D.toBg3 + D.toBg4 + 150);
    setTimeout(() => setPhase("message"), D.toBg3 + D.toBg4 + D.cardIn + 250);
  };

  const handleRestart = () => {
    setPhase("input");
    setBg(ASSETS.bg1);
    setMessage("");
    setInput("");
  };

  // Layer helpers
  const Background = ({ src }) => (
    <AnimatePresence mode="wait">
      <motion.img
        key={src}
        src={src}
        alt="background"
        className="absolute inset-0 h-full w-full object-cover"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.9 }}
      />
    </AnimatePresence>
  );

  const MessageBox = () => (
    <AnimatePresence>
      {phase === "input" && (
        <motion.div
          key="box2"
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.4 }}
          className="relative w-[min(92vw,640px)]"
          style={{ aspectRatio: "3/2" }}
        >
          <img src={ASSETS.box2} alt="message box" className="absolute inset-0 h-full w-full object-contain pointer-events-none select-none" />
          <div className="absolute inset-0 flex flex-col items-center justify-center px-8">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type how you feel…"
              className="w-full max-w-[520px] min-h-[120px] rounded-lg bg-white/70 backdrop-blur p-4 text-base outline-none focus:ring-4 focus:ring-sky-200"
            />
            <button
              onClick={handleSend}
              className="mt-4 inline-flex items-center justify-center px-5 py-2 rounded-lg bg-sky-700 text-white font-medium shadow hover:shadow-md focus:outline-none focus:ring-4 focus:ring-sky-200"
            >
              Send
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  const CardOverlay = () => (
    <AnimatePresence>
      {(phase === "card" || phase === "message") && (
        <motion.div
          key="card5"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          className="relative w-[min(92vw,720px)]"
          style={{ aspectRatio: "3/2" }}
        >
          <img src={ASSETS.card5} alt="card" className="absolute inset-0 h-full w-full object-contain pointer-events-none select-none" />
          {phase === "message" && (
            <motion.div
              key="msg"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6 }}
              className="absolute inset-0 flex items-center justify-center p-10"
            >
              <p className="text-lg md:text-2xl leading-relaxed text-slate-800 text-center whitespace-pre-wrap">{message}</p>
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <div className="relative min-h-screen w-full overflow-hidden">
      {/* Backgrounds */}
      {imagesReady && <Background src={bg} />}

      {/* Centered stage */}
      <div className="absolute inset-0 flex items-center justify-center p-4">
        {phase === "input" && <MessageBox />}
        {(phase === "card" || phase === "message") && <CardOverlay />}
      </div>

      {/* Top-right controls for debug / restart */}
      <div className="absolute top-3 right-3 flex gap-2">
        {phase !== "input" && (
          <button onClick={handleRestart} className="px-3 py-1.5 rounded-md bg-white/80 backdrop-blur text-slate-700 text-sm shadow">Restart</button>
        )}
      </div>

      {/* History (toggleable; kept for parity with previous app) */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 text-center text-xs text-white/80">
        <span>History kept locally ({history.length})</span>
      </div>
    </div>
  );
}
