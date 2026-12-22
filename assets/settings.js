export function makeSettings(panel) {
  const tools = document.createElement('div');
  tools.className = 'scholar-view-tools';
  tools.innerHTML = `
    <section class="preferences">
      <label class="scholar-model-row" hidden>Model<select class="scholar-model"></select></label>
      <div class="scholar-clothing-row">
        <span>Wardrobe Room</span>
        <button type="button" class="scholar-fitting" aria-label="Open 3D Wardrobe Room" aria-haspopup="dialog">
          <svg viewBox="0 0 126 84" aria-hidden="true" width="112" height="75">
            <defs>
              <linearGradient id="walnut"><stop stop-color="#361b19"/><stop offset=".31" stop-color="#8d4e32"/><stop offset=".6" stop-color="#633026"/><stop offset="1" stop-color="#341818"/></linearGradient>
              <linearGradient id="ormolu" x2=".25" y2="1"><stop stop-color="#fff3bd"/><stop offset=".32" stop-color="#b77d3c"/><stop offset=".61" stop-color="#ffdfa0"/><stop offset="1" stop-color="#805125"/></linearGradient>
              <radialGradient id="inner"><stop stop-color="#ffda86"/><stop offset="1" stop-color="#401728"/></radialGradient>
              <g id="panel-door">
                <path fill="url(#walnut)" stroke="#ba8947" d="M38 23Q49 22 61 15V65H38Z"/>
                <path fill="#401a21" stroke="url(#ormolu)" stroke-width="1.3" d="M41 26Q50 25 58 20V61H41Z"/>
                <path d="M43 29Q49 28 56 24V58H43Z" stroke="#ae7239" fill="url(#walnut)"/>
                <path d="M49 32Q43 39 49 43Q55 39 49 32M49 42V53M49 48Q43 45 46 42M49 48Q56 45 52 42" fill="none" stroke="url(#ormolu)"/>
                <circle cx="57" cy="46" r="1.9" fill="url(#ormolu)"/>
              </g>
            </defs>
            <ellipse cx="64" cy="77" rx="40" ry="4" fill="#2f161d" opacity=".23"/>
            <path fill="#42211c" d="M31 17L42 12H97V68L88 74H31Z"/>
            <path d="M89 18L97 13V67L89 73Z" fill="#281819"/>
            <path fill="url(#walnut)" stroke="#49281f" d="M32 19V72Q30 82 39 77L42 72H80L83 77Q91 81 89 72V18Z"/>
            <path fill="url(#inner)" d="M37 21H85V66H37Z"/>
            <g stroke="url(#ormolu)" fill="none"><path d="M34 21V66M87 21V66M31 68H90M32 71H88" stroke-width="2.2"/><path d="M42 30H80M62 30q-6 3 0 6L48 45H75L62 36"/></g>
            <use class="cab-left" href="#panel-door"/>
            <g transform="translate(122 0) scale(-1 1)"><use class="cab-right" href="#panel-door"/></g>
            <path fill="url(#walnut)" stroke="#3b2419" d="M27 16Q45 17 55 7L61 3L69 7Q77 14 95 15L92 23Q74 22 61 14Q44 24 30 22Z"/>
            <path fill="none" stroke="url(#ormolu)" stroke-width="2.1" d="M28 17Q44 20 61 5Q76 18 94 16M30 21Q44 23 61 12Q75 22 92 20"/>
            <path fill="url(#ormolu)" d="M61 2L67 10L61 18L55 10Z"/><circle cx="61" cy="10" r="2.3" fill="#741831"/>
            <path class="cab-gleam" fill="#ba914b" d="M17 22l2 6 6 2-6 2-2 6-2-6-6-2 6-2ZM108 40l1.5 5 5 1.5-5 1.5-1.5 5-1.5-5-5-1.5 5-1.5Z"/>
          </svg>
        </button>
      </div>
    </section>
    <section class="preferences campus-controls">
      <div class="automatic"><label>Weather<input type="checkbox" role="switch" checked class="scholar-weather"></label></div>
      <label>Season<select class="scholar-season">
        <option value="auto">Auto · Four seasons</option>
        <option value="spring">Spring</option><option value="summer">Summer</option>
        <option value="fall">Fall</option><option value="winter">Winter</option>
      </select></label>
      <label>Time of day<select class="scholar-daylight">
        <option value="auto">Auto · Day and night</option>
        <option value="day">Day</option><option value="night">Night</option>
      </select></label>
      <label>Weather type<select class="scholar-climate">
        <option value="season">Auto · Seasonal weather</option><option value="sun">Clear skies</option>
        <option value="breeze">Garden breeze</option><option value="blossom">Spring blossoms</option>
        <option value="rain">Light rain</option><option value="snow">Light snow</option>
      </select></label>
      <label>Holiday<select class="scholar-holiday">
        <option value="auto">Auto · Local date</option>
        <option value="christmas">Christmas</option>
        <option value="eve">New Year’s Eve</option>
        <option value="year">New Year’s Day</option>
        <option value="halloween">Halloween</option>
        <option value="thanks">Thanksgiving</option>
      </select></label>
    </section>
    <section class="preferences">
      <div class="with-button">
        <label>Action<select class="scholar-motion-select"></select></label>
        <button type="button" class="scholar-play-motion" aria-label="Play action">Play</button>
      </div>
    </section>
    <section class="preferences">
      <div class="automatic">${[
        ['auto-action', 'Auto Action'],
        ['auto-move', 'Auto Move'],
        ['mouse-follow', 'Mouse Follow']
      ]
        .map(
          ([id, label]) =>
            `<label>${label}<input type="checkbox" role="switch" class="scholar-${id}" ${id === 'auto-action' ? 'checked' : ''}></label>`
        )
        .join('')}</div>
    </section>
    <section class="preferences">
      <div class="spell-row"><span>Teleportation</span>
        <div class="spell-switch" role="radiogroup" aria-label="Teleportation">
          <label><input type="radio" name="spell" class="scholar-magic-on" checked>On</label>
          <label>Off<input type="radio" name="spell" class="scholar-magic-off"></label>
        </div>
      </div>
      <div class="with-button"><label>Magic type<select class="scholar-magic-type"></select></label>
        <button type="button" class="scholar-cast" disabled>Cast</button></div>
    </section>
    <section class="preferences viewpoint">
      ${[
        ['Rotation', 'rotation', 0, 360, 0, '°'],
        ['Tilt', 'tilt', -30, 30, 0, '°'],
        ['Roll', 'roll', -30, 30, 0, '°'],
        ['Size', 'size', 60, 200, 90, '%'],
        ['Lighting', 'light', 75, 115, 100, '%']
      ]
        .map(
          ([label, id, min, max, v, unit]) =>
            `<label>${label}<input type="range" class="scholar-${id}" min="${min}" max="${max}" value="${v}"><output data-unit="${unit}">${v}${unit}</output></label>`
        )
        .join('')}
      <label>3D quality<select class="scholar-quality"><option value="auto">Auto</option><option value="native">Native / Retina</option><option value="2k">2K</option><option value="4k">4K</option></select></label>
    </section>
    <button type="button" class="scholar-reset-view">Restore defaults</button>`;
  panel.append(tools);
  for (const el of tools.querySelectorAll('input,select')) el.autocomplete = 'off';
  tools.refresh = () => {
    for (const input of tools.querySelectorAll('[type=range]')) {
      const out = input.nextElementSibling;
      out.value = input.value + out.dataset.unit;
    }
  };
  tools.addEventListener('input', tools.refresh);
  return tools;
}
