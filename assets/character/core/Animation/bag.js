export function shuffleBag(values, random = Math.random) {
  const unique = [...new Set(values)];
  if (!unique.length) throw Error('Empty selection');
  let bag = [], previous;
  return () => {
    if (!bag.length) {
      bag = unique.slice();
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      const last = bag.length - 1;
      if (last && bag[last] === previous)[bag[0], bag[last]] = [bag[last], bag[0]];
    }
    return previous = bag.pop();
  };
}
