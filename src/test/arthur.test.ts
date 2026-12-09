import { describe, expect, it } from "vitest";
import { createGame, startGame, step, type Game, type Input } from "../game/engine";
import { ART_E, ART_Q, HEROES, inLine } from "../game/rules";

const idle = (): Input => ({ mx: 0, my: 0, camYaw: 0, attack: false, skill: false, burst: false, dash: false, switchTo: -1 });
const run = (g: Game, i: Input, s: number) => { for (let k = 0; k < Math.ceil(s * 60); k++) step(g, i, 1 / 60); };
function arena() {
  const g = createGame();
  startGame(g);
  const input = idle();
  run(g, input, 2.5);
  g.active = 5;
  g.waveT = 999;
  g.p.iframe = 999;
  g.p.x = 0; g.p.z = 0; g.p.yaw = 0;
  g.enemies.forEach((e, i) => { e.hp = e.maxHp = 1e8; e.speed = 0; e.freezeT = 999; e.kind = 2; e.x = 0; e.z = 5 + i * 3; });
  return { g, input };
}

describe("Arthur Pendragon (Wind)", () => {
  it("is the sixth hero with Wind element", () => {
    expect(HEROES[5]?.name).toBe("Arthur Pendragon");
    expect(HEROES[5]?.element).toBe("Wind");
  });
  it("line hit covers targets ahead only", () => {
    expect(inLine(0, 0, 0, 10, 1, 0, 8, 0.5)).toBe(true);
    expect(inLine(0, 0, 0, 10, 1, 0, -4, 0.5)).toBe(false);
    expect(inLine(0, 0, 0, 10, 1, 4, 5, 0.5)).toBe(false);
  });
  it("Strike Air releases the seal and hits in green (wind)", () => {
    const { g, input } = arena();
    input.skill = true;
    run(g, input, 0.1);
    expect(g.heroes[5]?.eT ?? 0).toBeGreaterThan(ART_E.unseal - 1);
    expect(g.nums.length).toBeGreaterThan(0);
    expect(g.nums.every((n) => n.c === 5)).toBe(true);
  });
  it("Excalibur Proto deals its beam damage after the charge", () => {
    const { g, input } = arena();
    const e = g.enemies[0]!;
    input.burst = true;
    run(g, input, 0.1);
    input.burst = false;
    expect(e.hp).toBe(e.maxHp);
    run(g, input, ART_Q.charge + 0.2);
    expect(e.maxHp - e.hp).toBeGreaterThanOrEqual(ART_Q.dmg * 0.9);
  });
});
