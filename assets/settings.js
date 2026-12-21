export function makeSettings(panel) {
  const tools = document.createElement('div');
  tools.className = 'scholar-view-tools';
  tools.innerHTML = `
    <section class="preferences">
      <label class="scholar-model-row" hidden>Model<select class="scholar-model"></select></label>
      <label class="scholar-clothing-row">Clothing<select class="scholar-clothing"></select></label>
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
        <option value="off">Off</option>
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
