// Kebun Senja — main: wire the canvas, the world, input and sound together,
// and run the animation loop. A ?shot= name stages a screenshot scene.
import { CANVAS } from './config.js';
import { newWorld } from './world.js';
import { drawWorld } from './render.js';
import { handleClick, handleKey, canvasPos } from './input.js';
import { playSound } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 7);

const world = shot ? stageShot(shot, seed) : newWorld(seed);
if (!shot) world.mouse = { x: 640, y: 360, inside: false };

function sound(name) { playSound(world, name); }

canvas.addEventListener('mousemove', (event) => {
  const pos = canvasPos(canvas, event.clientX, event.clientY);
  world.mouse = { x: pos.x, y: pos.y, inside: true };
});
canvas.addEventListener('mouseleave', () => { world.mouse.inside = false; });
canvas.addEventListener('click', (event) => {
  const pos = canvasPos(canvas, event.clientX, event.clientY);
  world.mouse = { x: pos.x, y: pos.y, inside: true };
  handleClick(world, pos.x, pos.y, sound);
});
window.addEventListener('keydown', (event) => {
  if (event.key === ' ') event.preventDefault();
  handleKey(world, event.key, sound);
});

let last = 0;
function frame(now) {
  if (world.flash) {
    world.flash.t += now - last;
    if (world.flash.t > 600) world.flash = null;
  }
  last = now;
  if (!world.paused) drawWorld(ctx, world, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
