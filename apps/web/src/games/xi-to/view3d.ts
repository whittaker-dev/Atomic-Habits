import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  cardCanvas,
  CHIP_COLORS,
  drawChipSide,
  drawChipTop,
  drawFelt,
  drawGlow,
  drawPlanks,
} from './art';
import { cardLabel, type Card } from './cards';
import { other, ROULETTE_MS, type SeatView } from './engine';

// Cảnh 3D của Xì Tố (three.js): một bàn tròn phủ nỉ dưới ngọn đèn treo trong quán tối. Người cầm máy
// ngồi phía camera, đối thủ là một bóng người đội mũ rộng vành, mắt đỏ lửa, ngồi bên kia bàn. Mỗi
// người có một khẩu súng ổ xoay nằm trên bàn. Cảnh không giữ luật: mỗi lần nhận bản mới (update) thì
// so với bản trước rồi diễn phần thay đổi — chia bài, lật bài, chip bay, và hoạt cảnh bóp cò.
//
// Toạ độ: mặt bàn ở y = 0, tâm bàn ở gốc, camera ở phía +z, đối thủ ở phía -z.
// Hoạt cảnh bóp cò là hàm thuần của thời gian (rouletteAt), nên vào lại giữa chừng vẫn đúng chỗ.

export type Sfx = 'deal' | 'flip' | 'chip' | 'spin' | 'cock' | 'click' | 'bang' | 'thud';

/** Mốc của hoạt cảnh bóp cò (ms từ lúc bắt đầu); tổng cộng ROULETTE_MS. */
export const ROULETTE = { lift: 1100, spinEnd: 2500, cock: 2900, trigger: 4600, lower: 5600 };

const CARD_W = 0.25;
const CARD_H = 0.35;
const CARD_T = 0.005;
const CHIP_R = 0.048;
const CHIP_T = 0.013;
const TABLE_R = 1.45;
const FLOOR_Y = -0.78;
/** Chiều ngang tối thiểu camera phải thấy (độ), và giới hạn góc nhìn dọc. */
const NEED_HFOV = 52;
const MIN_VFOV = 58;
const MAX_VFOV = 76;
const CAM_POS = new THREE.Vector3(0, 1.75, 2.45);
const CAM_LOOK = new THREE.Vector3(0, 0.12, -0.5);
const DECK_POS = new THREE.Vector3(-1.0, 0.03, -0.05);
const OPP_Z = -2.0;
const UP = new THREE.Vector3(0, 1, 0);

type Side = 0 | 1; // 0: người cầm máy, 1: đối thủ
type PileId = 'stack0' | 'stack1' | 'bet0' | 'bet1' | 'pot';
const PILE_POS: Record<PileId, THREE.Vector3> = {
  stack0: new THREE.Vector3(-0.95, 0, 0.62),
  stack1: new THREE.Vector3(0.95, 0, -0.62),
  bet0: new THREE.Vector3(-0.28, 0, 0.42),
  bet1: new THREE.Vector3(0.28, 0, -0.42),
  pot: new THREE.Vector3(0, 0, 0),
};
/** Chỗ đặt các cột chip trong một đống, cột 0 ở giữa. */
const COLUMNS: [number, number][] = [
  [0, 0],
  [0.1, 0],
  [-0.1, 0],
  [0.05, 0.088],
  [-0.05, 0.088],
  [0.05, -0.088],
  [-0.05, -0.088],
];
const PER_COLUMN = 8;

/** Số đĩa chip vẽ cho một số tiền: tăng chậm dần để đống tiền lớn không thành cái cột. */
const discs = (amount: number) =>
  amount <= 0
    ? 0
    : Math.min(COLUMNS.length * PER_COLUMN, Math.max(1, Math.round(Math.sqrt(amount) / 1.4)));

const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const easeOut = (k: number) => 1 - Math.pow(1 - k, 3);
const clamp01 = (k: number) => Math.min(1, Math.max(0, k));
const q = (x: number, y: number, z: number, order: THREE.EulerOrder = 'XYZ') =>
  new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, order));

type Pose = { p: THREE.Vector3; q: THREE.Quaternion };

/** Chỗ của lá thứ i bên mình hoặc bên đối thủ. Lá riêng (tẩy, hoặc lúc đang chọn) dựng nghiêng về phía mình. */
function cardPose(side: Side, i: number, privateCard: boolean, faceUp: boolean): Pose {
  if (side === 0) {
    const x = i === 0 ? -0.62 : -0.3 + (i - 1) * 0.29;
    if (privateCard) {
      const tilt = 0.95;
      return {
        p: new THREE.Vector3(x, (CARD_H / 2) * Math.sin(tilt) + 0.01, 0.98),
        q: q(tilt, 0, 0),
      };
    }
    return { p: new THREE.Vector3(x, CARD_T / 2 + 0.002, 0.92), q: new THREE.Quaternion() };
  }
  const x = i === 0 ? 0.62 : 0.3 - (i - 1) * 0.29;
  return {
    p: new THREE.Vector3(x, CARD_T / 2 + 0.002, -0.92),
    q: faceUp ? new THREE.Quaternion() : q(0, 0, Math.PI),
  };
}

const DECK_POSE: Pose = { p: DECK_POS.clone(), q: q(0, 0.3, Math.PI, 'YXZ') };

// ---------------------------------------------------------------------------
// Súng ổ xoay: nòng hướng +x, báng chúc xuống -y, mặt bên là ±z
// ---------------------------------------------------------------------------

type Revolver = {
  group: THREE.Group;
  drum: THREE.Group;
  hammer: THREE.Group;
  /** Đầu nòng, toạ độ cục bộ. */
  muzzle: THREE.Vector3;
  /** Chỗ tay nắm, toạ độ cục bộ. */
  grip: THREE.Vector3;
};

function makeRevolver(
  steel: THREE.Material,
  darkSteel: THREE.Material,
  wood: THREE.Material,
): Revolver {
  const group = new THREE.Group();
  const add = (
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    x: number,
    y: number,
    z = 0,
    parent: THREE.Object3D = group,
  ) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    parent.add(m);
    return m;
  };
  add(new THREE.BoxGeometry(0.17, 0.085, 0.05), steel, -0.005, 0.0);
  const barrel = add(new THREE.CylinderGeometry(0.021, 0.023, 0.27, 20), steel, 0.2, 0.024);
  barrel.rotation.z = Math.PI / 2;
  const bore = add(
    new THREE.CylinderGeometry(0.009, 0.009, 0.01, 12),
    new THREE.MeshBasicMaterial({ color: '#050505' }),
    0.333,
    0.024,
  );
  bore.rotation.z = Math.PI / 2;
  add(new THREE.BoxGeometry(0.27, 0.014, 0.02), steel, 0.2, 0.048);
  add(new THREE.BoxGeometry(0.012, 0.022, 0.008), steel, 0.322, 0.06);

  const drum = new THREE.Group();
  drum.position.set(0.012, 0.004, 0);
  group.add(drum);
  const body = add(new THREE.CylinderGeometry(0.056, 0.056, 0.1, 24), darkSteel, 0, 0, 0, drum);
  body.rotation.z = Math.PI / 2;
  const holeGeo = new THREE.CylinderGeometry(0.013, 0.013, 0.102, 12);
  const holeMat = new THREE.MeshStandardMaterial({
    color: '#0d0d0e',
    metalness: 0.6,
    roughness: 0.5,
  });
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    const h = add(holeGeo, holeMat, 0, Math.cos(a) * 0.034, Math.sin(a) * 0.034, drum);
    h.rotation.z = Math.PI / 2;
  }
  // Rãnh khía trên thân ổ để thấy rõ ổ đang quay.
  const fluteGeo = new THREE.BoxGeometry(0.07, 0.008, 0.016);
  for (let k = 0; k < 6; k++) {
    const a = ((k + 0.5) / 6) * Math.PI * 2;
    const f = add(fluteGeo, holeMat, 0, Math.cos(a) * 0.053, Math.sin(a) * 0.053, drum);
    f.rotation.x = -a;
  }

  const grip = add(new THREE.BoxGeometry(0.062, 0.17, 0.046), wood, -0.105, -0.1);
  grip.rotation.z = -0.38;
  const guard = add(new THREE.TorusGeometry(0.034, 0.006, 8, 18, Math.PI), steel, -0.005, -0.045);
  guard.rotation.z = Math.PI;
  add(new THREE.BoxGeometry(0.008, 0.04, 0.008), steel, -0.012, -0.055);

  const hammer = new THREE.Group();
  hammer.position.set(-0.075, 0.035, 0);
  group.add(hammer);
  add(new THREE.BoxGeometry(0.022, 0.05, 0.018), steel, -0.004, 0.022, 0, hammer);

  return {
    group,
    drum,
    hammer,
    muzzle: new THREE.Vector3(0.335, 0.024, 0),
    grip: new THREE.Vector3(-0.11, -0.1, 0),
  };
}

/** Súng nằm nghiêng trên bàn, nòng quay theo góc `yaw`. */
const restPose = (x: number, z: number, yaw: number): Pose => ({
  p: new THREE.Vector3(x, 0.026, z),
  q: q(0, yaw, 0).multiply(q(-Math.PI / 2, 0, 0)),
});
const GUN_REST: [Pose, Pose] = [restPose(0.86, 0.48, 2.6), restPose(-0.86, -0.5, -0.55)];
/** Đối thủ kề súng vào thái dương phải (bên -x của người ngồi quay mặt về +z). */
const OPP_AIM: Pose = { p: new THREE.Vector3(-0.52, 0.96, OPP_Z), q: q(0, 0, 0.06) };
const OPP_DROP: Pose = {
  p: new THREE.Vector3(-0.42, 0.026, -1.25),
  q: q(0, -1.1, 0).multiply(q(-Math.PI / 2, 0, 0)),
};

type RouletteAnim = {
  side: Side;
  bang: boolean;
  /** performance.now() lúc hoạt cảnh bắt đầu (có thể ở quá khứ nếu vào giữa chừng). */
  t0: number;
  aim: Pose;
  fired: Set<string>;
  drumFrom: number;
};

type CardObj = {
  mesh: THREE.Mesh;
  key: string | null;
  face: THREE.MeshStandardMaterial;
  target: Pose | null;
};

type Pile = { group: THREE.Group; target: number; shown: number; inFlight: number };

export type TableView = {
  update: (v: SeatView) => void;
  resize: (width: number, height: number) => void;
  dispose: () => void;
};

export function createTableView(canvas: HTMLCanvasElement, sfx: (s: Sfx) => void): TableView {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const dark = new THREE.Color('#0a0706');
  scene.background = dark;
  scene.fog = new THREE.Fog(dark, 3.5, 9);
  const camera = new THREE.PerspectiveCamera(MIN_VFOV, 1, 0.05, 40);
  /** Chỗ đứng gốc của camera (đã lùi theo khung hình); rung và ngã cộng thêm vào đây. */
  const camBase = CAM_POS.clone();

  const disposables: { dispose: () => void }[] = [];
  const keep = <T extends { dispose: () => void }>(x: T) => {
    disposables.push(x);
    return x;
  };
  const canvasTexture = (size: [number, number], draw: (g: CanvasRenderingContext2D) => void) => {
    const c = document.createElement('canvas');
    c.width = size[0];
    c.height = size[1];
    draw(c.getContext('2d')!);
    const t = keep(new THREE.CanvasTexture(c));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  };

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = keep(pmrem.fromScene(new RoomEnvironment(), 0.04).texture);
  scene.environmentIntensity = 0.25;
  pmrem.dispose();

  // ------------------------------------------------------------------ phòng, bàn, đèn
  const floorTex = canvasTexture([512, 512], (g) => drawPlanks(g, 512));
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
  floorTex.repeat.set(4, 4);
  const floor = new THREE.Mesh(
    keep(new THREE.PlaneGeometry(14, 14)),
    keep(new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.85 })),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = FLOOR_Y;
  floor.receiveShadow = true;
  scene.add(floor);

  const feltTex = canvasTexture([1024, 1024], (g) => drawFelt(g, 1024));
  const wood = keep(
    new THREE.MeshStandardMaterial({ color: '#3b2114', roughness: 0.55, metalness: 0.05 }),
  );
  const table = new THREE.Mesh(keep(new THREE.CylinderGeometry(TABLE_R, TABLE_R, 0.06, 72)), [
    wood,
    keep(new THREE.MeshStandardMaterial({ map: feltTex, roughness: 0.95 })),
    wood,
  ]);
  table.position.y = -0.03;
  table.receiveShadow = true;
  scene.add(table);
  const rail = new THREE.Mesh(
    keep(new THREE.TorusGeometry(TABLE_R + 0.03, 0.075, 16, 96)),
    keep(new THREE.MeshStandardMaterial({ color: '#1c0f0b', roughness: 0.4, metalness: 0.1 })),
  );
  rail.rotation.x = Math.PI / 2;
  rail.position.y = 0.0;
  rail.castShadow = true;
  rail.receiveShadow = true;
  scene.add(rail);
  const skirt = new THREE.Mesh(
    keep(new THREE.CylinderGeometry(TABLE_R - 0.05, TABLE_R - 0.15, 0.22, 48, 1, true)),
    wood,
  );
  skirt.position.y = -0.17;
  scene.add(skirt);
  const leg = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.16, 0.22, -FLOOR_Y, 24)), wood);
  leg.position.y = FLOOR_Y / 2;
  scene.add(leg);
  const foot = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.6, 0.65, 0.06, 32)), wood);
  foot.position.y = FLOOR_Y + 0.03;
  scene.add(foot);

  scene.add(new THREE.HemisphereLight('#3a2a22', '#050304', 0.35));
  // Đèn hắt yếu ngay chỗ người cầm máy: chỉ soi vật ở sát camera (khẩu súng lúc kề đầu mình).
  const fill = new THREE.PointLight('#ffd9a0', 6, 1.6, 1);
  scene.add(fill);
  const rim = new THREE.DirectionalLight('#4a6a9a', 0.6);
  rim.position.set(1.5, 2.2, -5);
  scene.add(rim);

  // Đèn treo đung đưa nhẹ; đèn chiếu là con của chao đèn nên vệt sáng đi theo.
  const lamp = new THREE.Group();
  lamp.position.set(0, 2.2, 0);
  scene.add(lamp);
  const cord = new THREE.Mesh(
    keep(new THREE.CylinderGeometry(0.008, 0.008, 1.2, 6)),
    keep(new THREE.MeshBasicMaterial({ color: '#111' })),
  );
  cord.position.y = 0.6;
  lamp.add(cord);
  const shade = new THREE.Mesh(
    keep(new THREE.ConeGeometry(0.42, 0.32, 40, 1, true)),
    keep(
      new THREE.MeshStandardMaterial({
        color: '#203024',
        roughness: 0.5,
        metalness: 0.4,
        side: THREE.DoubleSide,
      }),
    ),
  );
  lamp.add(shade);
  const bulb = new THREE.Mesh(
    keep(new THREE.SphereGeometry(0.07, 16, 12)),
    keep(new THREE.MeshBasicMaterial({ color: '#ffe2a8' })),
  );
  bulb.position.y = -0.12;
  lamp.add(bulb);
  const spot = new THREE.SpotLight('#ffd49a', 60, 6, 0.78, 0.55, 1.6);
  spot.position.set(0, -0.1, 0);
  spot.castShadow = true;
  spot.shadow.mapSize.set(1024, 1024);
  spot.shadow.bias = -0.0004;
  spot.shadow.camera.near = 0.5;
  spot.shadow.camera.far = 5;
  lamp.add(spot);
  const spotTarget = new THREE.Object3D();
  spotTarget.position.set(0, -2.2, 0);
  lamp.add(spotTarget);
  spot.target = spotTarget;

  // Bụi lơ lửng trong quầng đèn.
  const glowTex = canvasTexture([64, 64], (g) =>
    drawGlow(g, 64, 'rgba(255,230,190,1)', 'rgba(255,200,140,0)'),
  );
  const DUST = 70;
  const dustPos = new Float32Array(DUST * 3);
  const dustSeed = new Float32Array(DUST);
  for (let i = 0; i < DUST; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = Math.sqrt(Math.random()) * 1.1;
    dustPos.set([Math.cos(a) * r, Math.random() * 2, Math.sin(a) * r], i * 3);
    dustSeed[i] = Math.random() * 100;
  }
  const dustGeo = keep(new THREE.BufferGeometry());
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(
    dustGeo,
    keep(
      new THREE.PointsMaterial({
        map: glowTex,
        size: 0.016,
        transparent: true,
        opacity: 0.3,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    ),
  );
  scene.add(dust);

  // ------------------------------------------------------------------ đối thủ
  const coat = keep(new THREE.MeshStandardMaterial({ color: '#1b1a1f', roughness: 0.85 }));
  const skin = keep(new THREE.MeshStandardMaterial({ color: '#0c0b0d', roughness: 0.6 }));
  const scarf = keep(new THREE.MeshStandardMaterial({ color: '#6e1220', roughness: 0.8 }));
  const eyeMat = keep(new THREE.MeshBasicMaterial({ color: '#ff5a2a' }));
  /** Điểm xoay để ngã ngửa ra sau, đặt ở hông. */
  const opp = new THREE.Group();
  opp.position.set(0, -0.3, OPP_Z);
  scene.add(opp);
  const part = (
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    x: number,
    y: number,
    z = 0,
    parent: THREE.Object3D = opp,
  ) => {
    const m = new THREE.Mesh(keep(geo), mat);
    m.position.set(x, y + 0.3, z);
    m.castShadow = true;
    parent.add(m);
    return m;
  };
  part(new THREE.CylinderGeometry(0.27, 0.36, 0.95, 20), coat, 0, 0.17);
  const shoulders = part(new THREE.CapsuleGeometry(0.12, 0.42, 6, 12), coat, 0, 0.6);
  shoulders.rotation.z = Math.PI / 2;
  part(new THREE.TorusGeometry(0.11, 0.045, 10, 24), scarf, 0, 0.73).rotation.x = Math.PI / 2;
  part(new THREE.CylinderGeometry(0.07, 0.08, 0.12, 12), skin, 0, 0.76);
  const head = part(new THREE.SphereGeometry(0.17, 24, 18), skin, 0, 0.94);
  head.scale.set(1, 1.12, 1);
  const eyeGeo = new THREE.SphereGeometry(0.022, 10, 8);
  part(eyeGeo, eyeMat, -0.06, 0.97, 0.15);
  part(eyeGeo, eyeMat, 0.06, 0.97, 0.15);
  const hat = new THREE.Group();
  hat.position.set(0, 1.07 + 0.3, 0);
  opp.add(hat);
  const brim = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.31, 0.31, 0.014, 36)), coat);
  brim.castShadow = true;
  hat.add(brim);
  const crown = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.15, 0.175, 0.17, 24)), coat);
  crown.position.y = 0.09;
  crown.castShadow = true;
  hat.add(crown);
  const band = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.177, 0.177, 0.03, 24)), scarf);
  band.position.y = 0.03;
  hat.add(band);
  const hatHome: Pose = { p: hat.position.clone(), q: hat.quaternion.clone() };
  // Ghế tựa sau lưng.
  const chair = new THREE.Mesh(keep(new THREE.BoxGeometry(0.7, 1.1, 0.06)), wood);
  chair.position.set(0, 0.0, OPP_Z - 0.36);
  scene.add(chair);
  // Đèn rọi yếu từ trên xuống mặt đối thủ: họ ngồi ngoài quầng đèn bàn nên không có đèn này thì chỉ
  // còn một khối đen.
  const faceLight = new THREE.SpotLight('#ffcf9a', 9, 3, 0.45, 0.8, 1.5);
  faceLight.position.set(0, 2.0, OPP_Z + 0.9);
  faceLight.target.position.set(0, 0.7, OPP_Z);
  scene.add(faceLight, faceLight.target);
  // Hai cánh tay: ống trụ nối vai với bàn tay, tính lại mỗi khung hình.
  const armGeo = keep(new THREE.CylinderGeometry(0.055, 0.065, 1, 10));
  const handGeo = keep(new THREE.SphereGeometry(0.055, 12, 10));
  const makeArm = () => {
    const arm = new THREE.Mesh(armGeo, coat);
    const hand = new THREE.Mesh(handGeo, skin);
    arm.castShadow = hand.castShadow = true;
    scene.add(arm, hand);
    return { arm, hand };
  };
  const leftArm = makeArm();
  const rightArm = makeArm();
  const shoulderL = new THREE.Vector3(0.3, 0.9, 0);
  const shoulderR = new THREE.Vector3(-0.3, 0.9, 0);
  const HAND_L_REST = new THREE.Vector3(0.34, 0.04, -1.42);
  const HAND_R_REST = new THREE.Vector3(-0.34, 0.04, -1.42);
  const tmpA = new THREE.Vector3();
  const tmpB = new THREE.Vector3();
  const placeArm = (
    a: { arm: THREE.Mesh; hand: THREE.Mesh },
    shoulderLocal: THREE.Vector3,
    handWorld: THREE.Vector3,
  ) => {
    const from = opp.localToWorld(tmpA.copy(shoulderLocal));
    const dir = tmpB.subVectors(handWorld, from);
    const len = dir.length();
    a.arm.position.copy(from).addScaledVector(dir, 0.5);
    a.arm.scale.set(1, len, 1);
    a.arm.quaternion.setFromUnitVectors(UP, dir.normalize());
    a.hand.position.copy(handWorld);
  };

  // ------------------------------------------------------------------ súng
  const steel = keep(
    new THREE.MeshStandardMaterial({ color: '#34363b', metalness: 0.9, roughness: 0.3 }),
  );
  const darkSteel = keep(
    new THREE.MeshStandardMaterial({ color: '#25272b', metalness: 0.9, roughness: 0.38 }),
  );
  const grip = keep(new THREE.MeshStandardMaterial({ color: '#5b2c15', roughness: 0.55 }));
  const guns: [Revolver, Revolver] = [
    makeRevolver(steel, darkSteel, grip),
    makeRevolver(steel, darkSteel, grip),
  ];
  guns.forEach((g, s) => {
    g.group.position.copy(GUN_REST[s]!.p);
    g.group.quaternion.copy(GUN_REST[s]!.q);
    scene.add(g.group);
  });

  const flashTex = canvasTexture([128, 128], (g) =>
    drawGlow(g, 128, 'rgba(255,250,220,1)', 'rgba(255,120,20,0)'),
  );
  const flash = new THREE.Sprite(
    keep(
      new THREE.SpriteMaterial({
        map: flashTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    ),
  );
  flash.scale.setScalar(0.7);
  scene.add(flash);
  const flashLight = new THREE.PointLight('#ffb060', 0, 4, 2);
  scene.add(flashLight);
  const smokeTex = canvasTexture([64, 64], (g) =>
    drawGlow(g, 64, 'rgba(200,200,200,0.7)', 'rgba(160,160,160,0)'),
  );
  const smoke = Array.from({ length: 6 }, () => {
    const s = new THREE.Sprite(
      keep(
        new THREE.SpriteMaterial({
          map: smokeTex,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        }),
      ),
    );
    scene.add(s);
    return s;
  });
  let smokeAt = -1;
  const smokeFrom = new THREE.Vector3();

  // ------------------------------------------------------------------ bài
  const cardGeo = keep(new THREE.BoxGeometry(CARD_W, CARD_T, CARD_H));
  const edgeMat = keep(new THREE.MeshStandardMaterial({ color: '#e9dfcb', roughness: 0.7 }));
  const faceTextures = new Map<string, THREE.CanvasTexture>();
  const backTex = new THREE.CanvasTexture(cardCanvas(null));
  backTex.colorSpace = THREE.SRGBColorSpace;
  backTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  keep(backTex);
  const backMat = keep(new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.55 }));
  const faceTexture = (c: Card) => {
    const key = cardLabel(c);
    let t = faceTextures.get(key);
    if (!t) {
      t = keep(new THREE.CanvasTexture(cardCanvas(c)));
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = renderer.capabilities.getMaxAnisotropy();
      faceTextures.set(key, t);
    }
    return t;
  };
  // Font tiêu đề có thể nạp xong sau khi đã vẽ vài lá: vẽ lại cho đúng kiểu chữ.
  void document.fonts?.ready.then(() => {
    const redraw = (t: THREE.CanvasTexture, card: Card | null) => {
      const fresh = cardCanvas(card);
      (t.image as HTMLCanvasElement).getContext('2d')!.drawImage(fresh, 0, 0);
      t.needsUpdate = true;
    };
    redraw(backTex, null);
  });

  const cards: [CardObj[], CardObj[]] = [[], []];
  const makeCard = (): CardObj => {
    const face = new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.55 });
    const mesh = new THREE.Mesh(cardGeo, [edgeMat, edgeMat, face, backMat, edgeMat, edgeMat]);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.position.copy(DECK_POSE.p);
    mesh.quaternion.copy(DECK_POSE.q);
    scene.add(mesh);
    return { mesh, key: null, face, target: null };
  };
  const dropCard = (obj: CardObj) => {
    scene.remove(obj.mesh);
    obj.face.dispose();
  };
  const setFace = (obj: CardObj, card: Card | null) => {
    const key = card ? cardLabel(card) : null;
    if (key === obj.key) return;
    obj.key = key;
    if (card) {
      obj.face.map = faceTexture(card);
      obj.face.needsUpdate = true;
    }
  };

  // Chồng bài nằm sẵn bên trái bàn.
  const deck = new THREE.Mesh(keep(new THREE.BoxGeometry(CARD_W, 0.05, CARD_H)), [
    edgeMat,
    edgeMat,
    backMat,
    backMat,
    edgeMat,
    edgeMat,
  ]);
  deck.position.copy(DECK_POS).setY(0.025);
  deck.quaternion.copy(q(0, 0.3, 0));
  deck.castShadow = true;
  scene.add(deck);

  // ------------------------------------------------------------------ chip
  const chipGeo = keep(new THREE.CylinderGeometry(CHIP_R, CHIP_R, CHIP_T, 28));
  const chipMats = CHIP_COLORS.map((color) => {
    const side = canvasTexture([256, 16], (g) => drawChipSide(g, 256, 16, color));
    side.wrapS = THREE.RepeatWrapping;
    const top = canvasTexture([128, 128], (g) => drawChipTop(g, 128, color));
    const sideMat = keep(new THREE.MeshStandardMaterial({ map: side, roughness: 0.45 }));
    const topMat = keep(new THREE.MeshStandardMaterial({ map: top, roughness: 0.45 }));
    return [sideMat, topMat, topMat];
  });
  const chipMesh = (column: number) => {
    const m = new THREE.Mesh(chipGeo, chipMats[column % chipMats.length]);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  };
  const piles = {} as Record<PileId, Pile>;
  for (const id of Object.keys(PILE_POS) as PileId[]) {
    const group = new THREE.Group();
    group.position.copy(PILE_POS[id]);
    scene.add(group);
    piles[id] = { group, target: 0, shown: 0, inFlight: 0 };
  }
  const discPos = (k: number) => {
    const col = Math.floor(k / PER_COLUMN);
    const [x, z] = COLUMNS[col]!;
    return new THREE.Vector3(x, CHIP_T / 2 + (k % PER_COLUMN) * CHIP_T, z);
  };
  const showPile = (id: PileId, amount: number) => {
    const pile = piles[id];
    pile.shown = amount;
    const n = discs(amount);
    const g = pile.group;
    while (g.children.length > n) g.remove(g.children[g.children.length - 1]!);
    while (g.children.length < n) {
      const k = g.children.length;
      const m = chipMesh(Math.floor(k / PER_COLUMN));
      m.position.copy(discPos(k));
      m.rotation.y = Math.random() * Math.PI;
      g.add(m);
    }
  };
  /** Đỉnh hiện tại của một đống (toạ độ thế giới) để chip bay đi / bay tới. */
  const pileTop = (id: PileId) => {
    const g = piles[id].group;
    return g.position.clone().add(discPos(Math.max(0, g.children.length - 1)));
  };

  // ------------------------------------------------------------------ hoạt cảnh dịch chuyển
  type Tween = {
    obj: THREE.Object3D;
    p1: THREE.Vector3;
    q1: THREE.Quaternion;
    p0?: THREE.Vector3;
    q0?: THREE.Quaternion;
    start: number;
    dur: number;
    lift: number;
    onStart?: () => void;
    done?: () => void;
  };
  let tweens: Tween[] = [];
  const tween = (
    obj: THREE.Object3D,
    to: Pose,
    dur: number,
    opt: { delay?: number; lift?: number; onStart?: () => void; done?: () => void } = {},
  ) => {
    tweens = tweens.filter((t) => t.obj !== obj);
    tweens.push({
      obj,
      p1: to.p.clone(),
      q1: to.q.clone(),
      start: performance.now() + (opt.delay ?? 0),
      dur,
      lift: opt.lift ?? 0,
      onStart: opt.onStart,
      done: opt.done,
    });
  };
  const runTweens = (now: number) => {
    for (const t of [...tweens]) {
      if (now < t.start) continue;
      if (!t.p0 || !t.q0) {
        t.p0 = t.obj.position.clone();
        t.q0 = t.obj.quaternion.clone();
        t.onStart?.();
      }
      const k = clamp01((now - t.start) / t.dur);
      const e = ease(k);
      t.obj.position.lerpVectors(t.p0, t.p1, e);
      t.obj.position.y += t.lift * Math.sin(Math.PI * k);
      t.obj.quaternion.slerpQuaternions(t.q0, t.q1, e);
      if (k >= 1) {
        tweens = tweens.filter((x) => x !== t);
        t.done?.();
      }
    }
  };

  /** Chip bay từ đống này sang đống kia; đống nhận chỉ tăng khi chip tới nơi. */
  const flyChips = (from: PileId, to: PileId, amount: number, delay: number) => {
    const n = Math.min(6, Math.max(1, Math.ceil(discs(amount) / 3)));
    const start = pileTop(from);
    const dest = piles[to];
    dest.inFlight++;
    for (let i = 0; i < n; i++) {
      const m = chipMesh(i);
      m.position.copy(start);
      scene.add(m);
      const end = PILE_POS[to]
        .clone()
        .add(
          new THREE.Vector3(
            (Math.random() - 0.5) * 0.08,
            0.05 + i * CHIP_T,
            (Math.random() - 0.5) * 0.08,
          ),
        );
      tween(m, { p: end, q: q(0, Math.random() * 3, 0) }, 420, {
        delay: delay + i * 55,
        lift: 0.18,
        onStart: i === 0 ? () => sfx('chip') : undefined,
        done: () => {
          scene.remove(m);
          if (i === n - 1 && --dest.inFlight === 0) showPile(to, dest.target);
        },
      });
    }
  };

  /** Đặt đích mới cho các đống chip; phần chênh lệch bay từ đống giảm sang đống tăng. */
  const settleChips = (want: Record<PileId, number>, instant: boolean, delay: number) => {
    const ids = Object.keys(want) as PileId[];
    if (instant) {
      for (const id of ids) {
        piles[id].target = want[id];
        if (!piles[id].inFlight) showPile(id, want[id]);
      }
      return;
    }
    const gives = ids.map((id) => ({ id, d: piles[id].target - want[id] })).filter((x) => x.d > 0);
    const takes = ids.map((id) => ({ id, d: want[id] - piles[id].target })).filter((x) => x.d > 0);
    for (const id of ids) piles[id].target = want[id];
    // Đống giảm thì giảm ngay (chip rời đi), đống tăng chờ chip bay tới.
    for (const g of gives) if (!piles[g.id].inFlight) showPile(g.id, want[g.id]);
    let wait = delay;
    for (const t of takes) {
      for (const g of gives) {
        if (t.d <= 0) break;
        if (g.d <= 0) continue;
        const amount = Math.min(g.d, t.d);
        g.d -= amount;
        t.d -= amount;
        flyChips(g.id, t.id, amount, wait);
        wait += 180;
      }
      // Phần không có nguồn (vốn mới cấp lại khi thoát chết) hiện luôn.
      if (t.d > 0 && !piles[t.id].inFlight) showPile(t.id, want[t.id]);
    }
  };

  // ------------------------------------------------------------------ hoạt cảnh bóp cò
  let roulette: RouletteAnim | null = null;
  let rouletteKey = '';
  /** Ai đã gục: giữ tư thế gục tới khi có trận mới. */
  let dead: Side | null = null;
  let shake = 0;

  const camRight = new THREE.Vector3();
  const camUp = new THREE.Vector3();
  const camFwd = new THREE.Vector3();
  /**
   * Súng của mình: kề thái dương phải, nòng chĩa ngang sang trái và hơi lùi về phía mắt. Nhìn
   * nghiêng thấy rõ dáng súng (chĩa thẳng vào màn hình thì chỉ thấy một khối đen).
   */
  const myAim = (): Pose => {
    camFwd.subVectors(CAM_LOOK, camBase).normalize();
    camRight.crossVectors(camFwd, UP).normalize();
    camUp.crossVectors(camRight, camFwd).normalize();
    const p = camBase
      .clone()
      .addScaledVector(camFwd, 0.72)
      .addScaledVector(camRight, 0.3)
      .addScaledVector(camUp, -0.1);
    const x = camRight
      .clone()
      .multiplyScalar(-1)
      .addScaledVector(camFwd, -0.35)
      .addScaledVector(camUp, 0.1)
      .normalize();
    const z = new THREE.Vector3().crossVectors(x, camUp).normalize();
    const y = new THREE.Vector3().crossVectors(z, x);
    const m = new THREE.Matrix4().makeBasis(x, y, z);
    return { p, q: new THREE.Quaternion().setFromRotationMatrix(m) };
  };

  const lerpPose = (a: Pose, b: Pose, k: number, out: THREE.Object3D) => {
    out.position.lerpVectors(a.p, b.p, k);
    out.quaternion.slerpQuaternions(a.q, b.q, k);
  };

  const startRoulette = (side: Side, bang: boolean, elapsed: number) => {
    const now = performance.now();
    const fired = new Set<string>();
    // Vào giữa chừng: các mốc đã qua coi như đã diễn, không phát lại tiếng.
    for (const [name, at] of Object.entries(ROULETTE)) if (at < elapsed) fired.add(name);
    tweens = tweens.filter((t) => t.obj !== guns[side].group);
    roulette = {
      side,
      bang,
      t0: now - elapsed,
      aim: side === 0 ? myAim() : OPP_AIM,
      fired,
      drumFrom: guns[side].drum.rotation.x,
    };
  };

  const once = (r: RouletteAnim, name: string, t: number, at: number, fn: () => void) => {
    if (t >= at && !r.fired.has(name)) {
      r.fired.add(name);
      fn();
    }
  };

  const fireFlash = (gun: Revolver) => {
    gun.group.updateMatrixWorld();
    const tip = gun.group.localToWorld(gun.muzzle.clone());
    flash.position.copy(tip);
    flashLight.position.copy(tip);
    smokeFrom.copy(tip);
    smokeAt = performance.now();
  };

  const runRoulette = (now: number) => {
    const r = roulette;
    if (!r) return;
    const t = now - r.t0;
    const gun = guns[r.side];
    const rest = GUN_REST[r.side];
    // Nâng súng lên, giữ nguyên tới lúc bóp; thoát chết thì đặt xuống, gục thì rơi khỏi tay.
    if (t < ROULETTE.lift) lerpPose(rest, r.aim, ease(t / ROULETTE.lift), gun.group);
    else if (!r.bang && t > ROULETTE.lower)
      lerpPose(r.aim, rest, ease(clamp01((t - ROULETTE.lower) / 900)), gun.group);
    else if (r.bang && t > ROULETTE.trigger + 120 && r.side === 1)
      lerpPose(r.aim, OPP_DROP, easeOut(clamp01((t - ROULETTE.trigger - 120) / 500)), gun.group);
    else {
      lerpPose(r.aim, r.aim, 1, gun.group);
      // Run tay trong lúc chờ bóp.
      if (t > ROULETTE.cock && t < ROULETTE.trigger) {
        const k = (t - ROULETTE.cock) / (ROULETTE.trigger - ROULETTE.cock);
        gun.group.position.x += Math.sin(t * 0.09) * 0.003 * (0.3 + k);
        gun.group.position.y += Math.cos(t * 0.11) * 0.003 * (0.3 + k);
      }
    }
    // Quay ổ: nhanh rồi chậm dần, dừng đúng một ổ.
    const spinK = clamp01((t - ROULETTE.lift) / (ROULETTE.spinEnd - ROULETTE.lift));
    gun.drum.rotation.x = r.drumFrom + easeOut(spinK) * Math.PI * 2 * 4;
    // Lên cò, rồi búa đập xuống khi bóp.
    gun.hammer.rotation.z = t >= ROULETTE.cock && t < ROULETTE.trigger ? 0.65 : 0;

    once(r, 'lift', t, ROULETTE.lift, () => sfx('spin'));
    once(r, 'cock', t, ROULETTE.cock, () => sfx('cock'));
    once(r, 'trigger', t, ROULETTE.trigger, () => {
      if (r.bang) {
        sfx('bang');
        fireFlash(gun);
        shake = r.side === 0 ? 0.08 : 0.045;
        dead = r.side;
      } else {
        sfx('click');
        shake = 0.01;
      }
    });
    if (r.bang && r.side === 1) once(r, 'thud', t, ROULETTE.trigger + 650, () => sfx('thud'));
    if (t > ROULETTE_MS) roulette = null;
  };

  /** Đối thủ gục: ngã ngửa, mũ văng, mắt tắt. Mình gục: camera đổ nghiêng xuống. */
  const deathPose = (now: number) => {
    const r = roulette;
    const since = r && r.bang ? now - r.t0 - ROULETTE.trigger : dead !== null ? 1e9 : -1;
    const k = dead !== null ? easeOut(clamp01(since / 700)) : 0;
    if (dead === 1) {
      opp.rotation.x = -0.75 * k;
      opp.rotation.z = 0.22 * k;
      eyeMat.color.set(k > 0.2 ? '#1a0a08' : '#ff5a2a');
      hat.position.lerpVectors(
        hatHome.p,
        new THREE.Vector3(0.5, -0.15 + Math.sin(k * Math.PI) * 0.4, -0.8),
        k,
      );
      hat.rotation.set(-1.2 * k, 0, 1.4 * k);
    }
    return dead === 0 ? easeOut(clamp01(since / 1400)) : 0;
  };

  const resetFigures = () => {
    dead = null;
    roulette = null;
    opp.rotation.set(0, 0, 0);
    hat.position.copy(hatHome.p);
    hat.quaternion.copy(hatHome.q);
    eyeMat.color.set('#ff5a2a');
    guns.forEach((g, s) => {
      g.group.position.copy(GUN_REST[s]!.p);
      g.group.quaternion.copy(GUN_REST[s]!.q);
      g.hammer.rotation.z = 0;
    });
  };

  // ------------------------------------------------------------------ nhận trạng thái mới
  let prev: SeatView | null = null;
  const sweepCards = () => {
    let delay = 0;
    for (const side of [0, 1] as Side[]) {
      for (const c of cards[side]) {
        tween(c.mesh, DECK_POSE, 380, { delay, lift: 0.12, done: () => dropCard(c) });
        delay += 40;
      }
      cards[side] = [];
    }
    return delay + 300;
  };

  const update = (v: SeatView) => {
    const me = v.you;
    const op = other(me);
    const h = v.hand;
    const first = prev === null;
    const newMatch =
      !first && (v.handNo < prev!.handNo || (prev!.phase === 'over' && v.phase !== 'over'));
    if (newMatch || (dead !== null && v.phase !== 'over' && v.phase !== 'roulette')) resetFigures();

    // Bài: ván mới thì gom bài cũ về chồng rồi chia lại.
    let dealDelay = 0;
    if (!h || !prev?.hand || prev.hand.no !== h.no || newMatch)
      dealDelay = cards[0].length || cards[1].length ? sweepCards() : 0;
    if (h) {
      const sides: [Side, (Card | null)[]][] = [
        [0, h.cards[me]],
        [1, h.cards[op]],
      ];
      // Lá mới chia xen kẽ hai bên theo thứ tự.
      const fresh: { side: Side; obj: CardObj; i: number }[] = [];
      for (const [side, list] of sides) {
        const old = cards[side];
        const next: CardObj[] = [];
        list.forEach((card, i) => {
          // Bên mình: đổi chỗ lá sau khi chọn tẩy nên tìm theo mặt bài; bên đối thủ: theo vị trí.
          let obj = side === 0 && card ? old.find((o) => o.key === cardLabel(card)) : old[i];
          if (side === 0 && card && obj) old.splice(old.indexOf(obj), 1);
          if (!obj) {
            obj = makeCard();
            fresh.push({ side, obj, i });
          }
          next.push(obj);
        });
        for (const o of old)
          if (!next.includes(o)) tween(o.mesh, DECK_POSE, 300, { done: () => dropCard(o) });
        cards[side] = next;
      }
      fresh.sort((a, b) => a.i - b.i || a.side - b.side);
      const pickPhase = v.phase === 'pick';
      for (const [side, list] of sides) {
        list.forEach((card, i) => {
          const obj = cards[side][i]!;
          const privateCard = side === 0 && (pickPhase || i === 0);
          const pose = cardPose(side, i, privateCard, card !== null);
          const order = fresh.findIndex((f) => f.obj === obj);
          const wasKnown = obj.key !== null;
          setFace(obj, card);
          const moved = !obj.target || !obj.target.p.equals(pose.p) || !obj.target.q.equals(pose.q);
          if (!moved) return;
          obj.target = pose;
          if (order >= 0) {
            tween(obj.mesh, pose, 480, {
              delay: dealDelay + (first ? 0 : order * 170),
              lift: 0.22,
              onStart: () => sfx('deal'),
            });
          } else {
            const flipping = card !== null && !wasKnown;
            tween(obj.mesh, pose, flipping ? 520 : 360, {
              lift: flipping ? 0.16 : 0.04,
              delay: flipping && side === 1 && i === 0 ? 500 : 0,
              onStart: flipping ? () => sfx('flip') : undefined,
            });
          }
        });
      }
    }

    // Chip: lúc lật bài thì chờ bài lật xong mới gom tiền về người thắng.
    const showdownPay = v.phase === 'reveal' && prev?.phase !== 'reveal';
    settleChips(
      {
        stack0: v.players[me].chips,
        stack1: v.players[op].chips,
        bet0: h?.bets[me] ?? 0,
        bet1: h?.bets[op] ?? 0,
        pot: h?.pot ?? 0,
      },
      first,
      showdownPay ? (h?.showdown ? 1300 : 300) : dealDelay,
    );

    // Bóp cò.
    if (v.phase === 'roulette' && v.roulette) {
      const r = v.roulette;
      const key = `${v.handNo}-${r.seat}-${r.pull}`;
      if (key !== rouletteKey) {
        rouletteKey = key;
        startRoulette(r.seat === me ? 0 : 1, r.bang, Math.max(0, ROULETTE_MS - v.msLeft));
      }
    }
    prev = v;
  };

  // ------------------------------------------------------------------ khung hình
  let width = 1;
  let height = 1;
  const resize = (w: number, h: number) => {
    width = Math.max(1, w);
    height = Math.max(1, h);
    renderer.setSize(width, height, false);
    const aspect = width / height;
    camera.aspect = aspect;
    const need = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(NEED_HFOV / 2)) / aspect);
    const fov = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(need), MIN_VFOV, MAX_VFOV);
    camera.fov = fov;
    camera.updateProjectionMatrix();
    // Màn dọc hẹp: góc nhìn đã chạm trần thì lùi camera ra sau cho đủ bề ngang bàn.
    const back =
      THREE.MathUtils.radToDeg(need) > MAX_VFOV
        ? (Math.tan(need / 2) / Math.tan(THREE.MathUtils.degToRad(MAX_VFOV / 2)) - 1) * 2.4
        : 0;
    camBase
      .copy(CAM_POS)
      .addScaledVector(new THREE.Vector3().subVectors(CAM_POS, CAM_LOOK).normalize(), back);
  };

  const look = new THREE.Vector3();
  /** 0..1: camera sà về phía đối thủ khi họ cầm súng, nhả ra từ từ sau đó. */
  let focus = 0;
  const frame = () => {
    const now = performance.now();
    const t = now / 1000;
    runTweens(now);
    runRoulette(now);
    const fall = deathPose(now);

    lamp.rotation.z = Math.sin(t * 0.7) * 0.025;
    lamp.rotation.x = Math.cos(t * 0.53) * 0.018;
    const pos = dustGeo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < DUST; i++) {
      const y = (pos.getY(i) + 0.0012) % 2;
      pos.setY(i, y);
      pos.setX(i, pos.getX(i) + Math.sin(t * 0.4 + dustSeed[i]!) * 0.0006);
    }
    pos.needsUpdate = true;

    // Đối thủ thở nhẹ; tay phải theo súng khi đang cầm.
    if (dead !== 1) opp.position.y = -0.3 + Math.sin(t * 1.6) * 0.006;
    const holding =
      roulette?.side === 1 && !(roulette.bang && now - roulette.t0 > ROULETTE.trigger + 120);
    opp.updateMatrixWorld();
    guns[1].group.updateMatrixWorld();
    placeArm(leftArm, shoulderL, HAND_L_REST);
    placeArm(
      rightArm,
      shoulderR,
      holding ? guns[1].group.localToWorld(guns[1].grip.clone()) : HAND_R_REST,
    );

    // Chớp nòng và khói.
    const since = smokeAt < 0 ? 1e9 : now - smokeAt;
    const f = clamp01(1 - since / 140);
    (flash.material as THREE.SpriteMaterial).opacity = f;
    flash.scale.setScalar(0.4 + (1 - f) * 0.5);
    flashLight.intensity = f * 40;
    smoke.forEach((s, i) => {
      const k = (since - i * 60) / 1800;
      const m = s.material as THREE.SpriteMaterial;
      if (k < 0 || k > 1) {
        m.opacity = 0;
        return;
      }
      s.position
        .copy(smokeFrom)
        .add(
          new THREE.Vector3(Math.sin(i * 2.1) * 0.08 * k, k * 0.5, Math.cos(i * 1.7) * 0.05 * k),
        );
      s.scale.setScalar(0.08 + k * 0.35);
      m.opacity = 0.45 * (1 - k);
    });

    // Camera: rung khi súng nổ; mình gục thì đổ nghiêng xuống bàn. Lúc đối thủ cầm súng, nhìn sát về phía họ.
    shake *= 0.9;
    const focusWant = roulette?.side === 1 ? ease(clamp01((now - roulette.t0) / ROULETTE.lift)) : 0;
    focus += (focusWant - focus) * 0.08;
    camera.position.copy(camBase).lerp(new THREE.Vector3(0, 1.1, 0.2), focus * 0.75);
    camera.position.x += (Math.random() - 0.5) * shake;
    camera.position.y += (Math.random() - 0.5) * shake - fall * 0.9;
    look.copy(CAM_LOOK).lerp(new THREE.Vector3(0, 0.8, OPP_Z), focus * 0.85);
    camera.lookAt(look);
    camera.rotateZ(fall * 0.9);
    camera.rotateX(-fall * 0.35);

    fill.position.copy(camera.position);
    renderer.render(scene, camera);
  };
  renderer.setAnimationLoop(frame);

  return {
    update,
    resize,
    dispose: () => {
      renderer.setAnimationLoop(null);
      for (const d of disposables) d.dispose();
      renderer.dispose();
    },
  };
}
