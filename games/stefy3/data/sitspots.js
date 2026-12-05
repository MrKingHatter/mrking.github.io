/** sitspots.js - the sit spots' small moments: Stefy's and Mikkel's two lines each (the gate wall to the lookout bench) */
import { line } from './line.js';

const MOMENTS = {
  wall: ['gate', ['Cars come. Cars go. I stay. Smart me.', 'Whoever arrives today, I saw them first.'], ['I\'m the lookout. Staff lookout.', 'Nobody drives in. Yet. I\'ll wait.']],
  step: ['reception', ['Tom came a bit closer. Don\'t move.', 'The step is warm. Duckie watches over us.'], ['Tom is close. I\'m a statue.', 'I\'m not breathing. Boss, shh.']],
  emmaChair: ['upper', ['Emma\'s hammock chair. Swing. Sleep. No.', 'A chair that swings. Mikkel, push.'], ['Pushing. Boss, hold on.', 'It\'s a swing. For someone small. Not me.']],
  stool: ['bar', ['A stool. A drink. The radio. Guests talk.', 'Pink drink. Little umbrella. I\'m a queen.'], ['Boss on a stool. I stand. Waiter.', 'The radio plays. Boss, tap your foot.']],
  hedgeBench: ['oleander', ['Under the hedge. Bees. Pink. Quiet.', 'A bench in the shade. I could stay all day.'], ['The bees ignore me. Good.', 'Pink petals in your hair, boss.']],
  cairn: ['lower', ['Sit on the cairn. Sea view. Mikkel\'s work.', 'The stones are warm. Cute.'], ['I made it. You sit on it. Fair.', 'It holds. I tested. Boss, sit.']],
  pierEnd: ['beach', ['The end of the pier. Sunset. Orange. Wow.', 'The sea, the sun, the pier. Ours.'], ['Sunset, boss. Don\'t talk. Just look.', 'It\'s beautiful. I mean the sea. Mostly.']],
  hammock: ['wood', ['The hammock. Swing. Sway. Sleep.', 'Stars through the pines. Nice.'], ['Rocking, boss. Close your eyes.', 'I\'ll hold the rope. Boss, relax.']],
  lookout: ['cliff', ['The best bench. The sea at the end of the world.', 'Quiet. The wind. The moon. Mikkel, shh.'], ['I\'m here, boss. Just here.', 'You\'re still fired. Sit. Please.']],
};

export const SIT_LINES = Object.entries(MOMENTS).flatMap(([spot, [area, s, m]]) => [
  ...s.map((t, i) => line(`sit_${spot}_s${i + 1}`, 'S', t, { kind: 'sit', area, obj: spot })),
  ...m.map((t, i) => line(`sit_${spot}_m${i + 1}`, 'M', t, { kind: 'sit', area, obj: spot })),
]);
