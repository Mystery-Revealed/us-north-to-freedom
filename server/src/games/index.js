// games/index.js — registry of playable games. GameManager looks games up here.
// This repo ships one U.S. History Unit 6 game: North to Freedom.

import usNorthToFreedom from './usNorthToFreedom.js';

export const GAMES = {
  [usNorthToFreedom.id]: usNorthToFreedom,
};

export function getGame(id) {
  return GAMES[id] || null;
}
