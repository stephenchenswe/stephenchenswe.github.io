import * as T from '../vendor/three/build/three.module.js';

export function createWand(scene) {
  // Narrow taper held at the live finger joints. The optical core is projected on the field.
  const wand = new T.Group(),
    axis = new T.Vector3(0, 1, 0),
    aim = new T.Vector3();
  wand.name = 'Starlight wand';

  function part(geo, y, color) {
    const mesh = new T.Mesh(
      geo,
      new T.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.25,
        roughness: 0.33,
      })
    );
    mesh.position.y = y;
    wand.add(mesh);
  }
  part(new T.CylinderGeometry(0.0036, 0.0062, 0.319, 24), 0.131, 0xdddfff);
  part(new T.CylinderGeometry(0.008, 0.008, 0.046, 16), -0.005, 0x776da6);
  for (const y of [-0.025, 0.019, 0.032, 0.271])
    part(new T.CylinderGeometry(0.0086, 0.0086, 0.006, 16), y, 0xf4d295);
  part(new T.OctahedronGeometry(0.013), 0.292, 0xeaffff);

  for (const [radius, y, tint] of [
    [0.016, 0.292, 0xffde99],
    [0.011, 0.27, 0x91eaff],
  ]) {
    part(new T.TorusGeometry(radius, 0.0016, 6, 32), y, tint);
    wand.children.at(-1).rotation.x = Math.PI * 0.18;
  }
  for (let i = 0; i < 5; i++) {
    part(new T.CylinderGeometry(0.008, 0.008, 0.0018, 20), -0.02 + 0.008 * i, 0xf5d8ad);
  }
  const crystal = new T.OctahedronGeometry(0.0075);
  crystal.scale(1, 1.75, 1);
  part(crystal, 0.316, 0xb4eaff);
  scene.add(wand);
  wand.visible = false;
  wand.place = (grip, state, direction) => {
    wand.position.copy(grip);
    aim.set(direction * Math.cos(state.angle), Math.sin(state.angle), 0.075).normalize();
    wand.quaternion.setFromUnitVectors(axis, aim);
    wand.scale.setScalar(state.length);
    wand.visible = state.length > 0.005;
  };
  return wand;
}
