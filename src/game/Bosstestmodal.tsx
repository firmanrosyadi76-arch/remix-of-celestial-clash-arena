import React from "react";
import type { Game } from "./engine";

interface Props {
  game: Game;
  open: boolean;
  onClose: () => void;
}

const BOSS_TESTS = [
  { wave: 20, name: "Amethyst Geode Titan", element: "Kristal / Badai", color: "from-purple-900 to-indigo-950", border: "border-purple-500" },
  { wave: 40, name: "Frostfang Ice Dragon", element: "Es / Salju Pagi", color: "from-cyan-900 to-sky-950", border: "border-cyan-400" },
  { wave: 60, name: "Volcanic Molten Colossus", element: "Magma / Senja", color: "from-red-950 to-orange-950", border: "border-orange-500" },
  { wave: 80, name: "Abyssal Singularity", element: "Void / Aurora", color: "from-violet-950 to-black", border: "border-purple-400" },
  { wave: 100, name: "Chronos Astral God (LAST)", element: "Astral / Ilahi", color: "from-amber-950 to-indigo-950", border: "border-amber-400" },
];

export const BossTestModal: React.FC<Props> = ({ game, open, onClose }) => {
  if (!open) return null;

  const teleportTo = (wave: number) => {
    game.wave = wave;
    game.enemies = [];
    game.proj = [];
    game.hero.hp = game.hero.maxHp;
    game.worldBossDefeated = false;
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-sm rounded-2xl border border-white/20 bg-slate-950/95 p-5 shadow-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <h2 className="text-lg font-black tracking-wide text-white flex items-center gap-2">
            ⚔️ Uji Coba World Boss
          </h2>
          <button onClick={onClose} className="rounded-lg bg-white/10 px-3 py-1 text-sm text-white hover:bg-white/20">
            Tutup
          </button>
        </div>

        <p className="text-xs text-slate-300 mt-2 mb-4">
          Pilih lantai untuk langsung memicu pertempuran boss, perubahan arena alam, dan cuaca domain:
        </p>

        <div className="flex flex-col gap-2.5">
          {BOSS_TESTS.map((b) => (
            <button
              key={b.wave}
              onClick={() => teleportTo(b.wave)}
              className={`flex items-center justify-between p-3 rounded-xl border ${b.border} bg-gradient-to-r ${b.color} text-left active:scale-95 transition`}
            >
              <div>
                <div className="text-xs font-bold text-amber-300 tracking-wider">LANTAI {b.wave}</div>
                <div className="text-sm font-black text-white">{b.name}</div>
                <div className="text-[10px] text-slate-300 mt-0.5">{b.element}</div>
              </div>
              <span className="text-xl">➔</span>
            </button>
          ))}
        </div>

        <div className="mt-4 pt-3 border-t border-white/10 flex justify-between">
          <button
            onClick={() => teleportTo(1)}
            className="text-xs text-slate-400 hover:text-white underline"
          >
            Reset ke Lantai 1
          </button>
          <span className="text-[10px] text-slate-500">Mode Percobaan</span>
        </div>
      </div>
    </div>
  );
};
