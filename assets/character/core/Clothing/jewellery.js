import { movement } from './jewel-motion.js?v=777';
import { setEarring } from './earrings.js?v=777';
import { setNecklace } from './necklaces.js?v=777';
import { chestAnchor } from './jewel-fit.js?v=777';

export function gemstones(kit, cast, turn) {
  const motion = movement();
  let follow;

  function earrings(ears, id, side) {
    setEarring(kit, motion, ears, cast.face, id, side);
  }

  function necklace(root, id) {
    const fit = cast.fit;
    if (!fit?.skin?.length) return;
    setNecklace(kit, motion, root, id, fit);
    follow = chestAnchor(root, fit.skin[0], turn);
  }

  function animate(dt, fall, camera, key) {
    follow?.();
    motion.animate(dt, fall, camera, key);
  }
  return { earrings, necklace, animate };
}
