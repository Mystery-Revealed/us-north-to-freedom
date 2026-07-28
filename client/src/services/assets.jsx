// assets.js — the Higgsfield art seam. Every image the game shows resolves
// through here; if a file hasn't been generated yet the <Art> component
// degrades to a styled placeholder, so the game is playable art-or-no-art.

import { useState } from 'react';

export const imageUrl = (name) => `/assets/images/${name}`;

// Alt text for the scene art (Common Standards §6: descriptive alt on every
// image). The leg TITLE is not alt text — it repeats the <h2> directly above
// the image and tells a screen-reader user nothing about the picture. These
// describe what is actually depicted, and are held to the same tone rules as
// the prose: no chains, no wounds, no pursuers, dignity throughout.
export const ART_ALT = {
  'title_hero.webp':
    'A star-filled night sky over dark marsh country, the North Star brightest, a faint footpath leading north.',
  'leg1_marsh.webp':
    'Dusk over Maryland marshland. A cabin window glows with lantern light while a woman, seen from behind, looks north with a steady, resolute posture.',
  'leg2_stream.webp':
    'A moonlit stream winding through bare winter woods, flat stepping stones crossing the water, mist rising from the surface.',
  'leg3_wilmington.webp':
    "A Quaker merchant's brick storefront on a cobblestone street at night, a lantern lit beside the door, a covered work wagon waiting with its horse harnessed.",
  'leg4_philadelphia.webp':
    'A warm committee room at night. A Black clerk writes carefully in a large ledger by lamplight while travelers rest quietly on benches behind him.',
  'leg5_rochester.webp':
    'A snow-covered street at night. A printing-office window glows warmly, and a sturdy wooden door stands closed in the foreground.',
  'leg6_bridge.webp':
    'A railway suspension bridge high above the Niagara gorge at dawn, fast white water far below, golden light breaking over the far shore.',
  'ending_stcatharines.webp':
    'A small Canadian town on a bright morning. Townspeople greet a newly arrived traveler with handshakes and warm smiles beside a white church with a bell tower.',
};

export const altFor = (name, fallback = '') => ART_ALT[name] || fallback;

export function Art({ name, alt, className }) {
  const [missing, setMissing] = useState(false);
  if (!name || missing) {
    return <div className={`art art-missing ${className || ''}`} role="img" aria-label={alt} />;
  }
  return (
    <img
      className={`art ${className || ''}`}
      src={imageUrl(name)}
      alt={alt}
      onError={() => setMissing(true)}
    />
  );
}
