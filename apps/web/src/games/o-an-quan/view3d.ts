import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CELLS, ROW, isQuanCell, type Match, type Seat, type Step } from './rules';
import { basketCanvas, flagstoneCanvas, matCanvas, woodCanvas } from './art';
import { PALETTE } from './theme';

// Cảnh 3D của Ô Ăn Quan (three.js): bàn gỗ khắc ô (ô khoét lõm thật, đáy ô là tấm gỗ sẫm bên dưới)
// đặt trên chiếu cói viền đỏ, giữa sân gạch đá nắng ấm. Sỏi trắng đen là dân, hai viên đá lớn là quan.
// Mỗi người một rổ gỗ ở đầu bàn phía tay phải mình, quân ăn được bay vào rổ.
// Cảnh chỉ vẽ và diễn lại các bước luật đã tính (rules.ts); chạm vào ô nào thì báo ô đó cho giao diện.
//
// Toạ độ: trục x chạy dọc bàn (quan trái ô 0 ở −x, quan phải ô 6 ở +x), hàng A ở +z (gần người A),
// hàng B ở −z. Máy dọc thì camera xoay 90° để bàn chạy theo chiều dài màn hình.

const BOARD_W = 8.4;
const BOARD_D = 3.6;
const FLOOR_Y = 0.05;
const TOP_H = 0.26;
const TOP_Y = FLOOR_Y + TOP_H;
const POCKET_W = 1.0;
const POCKET_D = 1.3;
const QUAN_W = 1.1;
const QUAN_D = 3.0;
const ROW_Z = 0.78;
const PEBBLE_R = 0.14;
const PEBBLE_SQUASH = 0.7;
const QUAN_R = 0.27;
const BASKET_R = 0.55;
/** Hai rổ ở hai đầu bàn, mỗi rổ bên tay phải người chủ (đối xứng qua tâm bàn). */
const BASKET: Record<Seat, THREE.Vector3> = {
  0: new THREE.Vector3(BOARD_W / 2 + 0.8, 0, 0.9),
  1: new THREE.Vector3(-BOARD_W / 2 - 0.8, 0, -0.9),
};

/** Số quân đang thấy: dân từng ô, quan còn trên bàn, dân và quan trong rổ mỗi người. */
export type Counts = {
  dan: number[];
  quan: [boolean, boolean];
  basket: [number, number];
  basketQuan: [number, number];
};

export type Insets = { top: number; right: number; bottom: number; left: number };
export type Pose = 'home' | 'play';
export type Label = { move: (pos: THREE.Vector3 | null) => void; remove: () => void };

/** Tâm ô `cell` trên mặt bàn. */
export function cellCenter(cell: number): THREE.Vector3 {
  if (cell === 0) return new THREE.Vector3(-3.5, TOP_Y, 0);
  if (cell === 6) return new THREE.Vector3(3.5, TOP_Y, 0);
  if (cell <= 5) return new THREE.Vector3(-2.4 + (cell - 1) * 1.2, TOP_Y, ROW_Z);
  return new THREE.Vector3(2.4 - (cell - 7) * 1.2, TOP_Y, -ROW_Z);
}

/** Chỗ đặt số đếm của ô: mép ô phía người chủ hàng (ô quan: đầu ô phía A, như mọi chữ trung lập). */
export function countAnchor(cell: number): THREE.Vector3 {
  const c = cellCenter(cell);
  if (isQuanCell(cell)) return c.setZ(QUAN_D / 2 - 0.2).setY(TOP_Y + 0.1);
  return c.setZ(c.z + Math.sign(c.z) * (POCKET_D / 2 + 0.2)).setY(TOP_Y + 0.05);
}

/**
 * Chỗ hai nút hướng rải: ngay mép trái/phải của ô đang chọn (theo cách người chủ nhìn), đè lên mép ô
 * bên cạnh; lúc đó các ô khác đã mờ đi. Ra ngoài mép bàn thì bị thanh thông tin hai bên che.
 */
export function arrowAnchor(cell: number, side: 'left' | 'right'): THREE.Vector3 {
  const c = cellCenter(cell);
  const a = c.z > 0; // hàng A nhìn từ +z: tay phải là +x; hàng B ngược lại
  const sign = (side === 'right' ? 1 : -1) * (a ? 1 : -1);
  return new THREE.Vector3(c.x + sign * 0.56, TOP_Y + 0.1, c.z);
}

export function basketAnchor(seat: Seat): THREE.Vector3 {
  return BASKET[seat].clone().setY(0.55);
}

/** Ô có chứa điểm (x, z) trên mặt bàn không; trả về ô hoặc null. */
function pocketAt(x: number, z: number): number | null {
  for (let c = 0; c < CELLS; c++) {
    const p = cellCenter(c);
    if (isQuanCell(c)) {
      const dx = (x - p.x) / (QUAN_W / 2 + 0.1);
      const dz = (z - p.z) / (QUAN_D / 2 + 0.1);
      if (dx * dx + dz * dz <= 1) return c;
    } else if (Math.abs(x - p.x) <= POCKET_W / 2 + 0.08 && Math.abs(z - p.z) <= POCKET_D / 2 + 0.1)
      return c;
  }
  return null;
}

/**
 * Chỗ đặt viên sỏi thứ k trong ô dân: mười ba chỗ trải khắp đáy ô theo thứ tự như mặt xúc xắc (bốn góc,
 * giữa, rồi lấp dần), nên năm viên đầu ván nằm rải đều chứ không chụm giữa ô; đầy lớp thì chồng lớp
 * trên, lệch đi một chút. Chỗ của viên thứ k không đổi theo số viên, nên rơi thêm viên không làm xô
 * các viên đã nằm.
 */
const POCKET_SPOTS = [
  [-0.5, -0.55],
  [0.5, 0.55],
  [0.5, -0.55],
  [-0.5, 0.55],
  [0, 0],
  [0, -0.8],
  [0, 0.8],
  [-0.75, 0],
  [0.75, 0],
  [-0.25, 0.32],
  [0.27, -0.3],
  [-0.28, -0.27],
  [0.26, 0.3],
] as const;

function pocketSlot(cell: number, k: number): THREE.Vector3 {
  const c = cellCenter(cell);
  if (isQuanCell(cell)) {
    // Ô quan rộng, viên quan nằm một đầu: rải dân theo xoắn quanh ô.
    const per = 30;
    const layer = Math.floor(k / per);
    const i = (k % per) + 6 + layer * 0.5;
    const rx = QUAN_W / 2 - PEBBLE_R - 0.04;
    const rz = QUAN_D / 2 - PEBBLE_R - 0.06;
    const rr = Math.min(1, Math.sqrt((i + 0.5) / (per + 6)));
    const a = i * 2.39996 + layer * 0.9;
    return new THREE.Vector3(
      c.x + Math.cos(a) * rr * rx,
      FLOOR_Y + PEBBLE_R * PEBBLE_SQUASH + layer * PEBBLE_R * 1.3,
      c.z + Math.sin(a) * rr * rz,
    );
  }
  const layer = Math.floor(k / POCKET_SPOTS.length);
  const [sx, sz] = POCKET_SPOTS[k % POCKET_SPOTS.length]!;
  const flip = layer % 2 ? -1 : 1;
  const jx = (((k * 37) % 7) - 3) * 0.012;
  const jz = (((k * 53) % 7) - 3) * 0.012;
  const rx = POCKET_W / 2 - PEBBLE_R - 0.03;
  const rz = POCKET_D / 2 - PEBBLE_R - 0.04;
  return new THREE.Vector3(
    c.x + (sx * flip * rx + jx) * (layer ? 0.8 : 1),
    FLOOR_Y + PEBBLE_R * PEBBLE_SQUASH + layer * PEBBLE_R * 1.25,
    c.z + (sz * rz + jz) * (layer ? 0.8 : 1),
  );
}

function basketSlot(seat: Seat, k: number): THREE.Vector3 {
  const b = BASKET[seat];
  const per = 16;
  const layer = Math.floor(k / per);
  const i = k % per;
  const rr = Math.sqrt((i + 0.5) / per) * (BASKET_R - 0.18);
  const a = i * 2.39996 + layer * 1.3;
  return new THREE.Vector3(
    b.x + Math.cos(a) * rr,
    0.1 + PEBBLE_R * PEBBLE_SQUASH + layer * PEBBLE_R * 1.2,
    b.z + Math.sin(a) * rr,
  );
}

/** Bọc một canvas (art.ts) thành texture lặp được. */
function tex(cv: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function roundedRect(shape: THREE.Path, cx: number, cy: number, w: number, h: number, r: number) {
  const x = cx - w / 2;
  const y = cy - h / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
}

/** Đường viền một ô (hình vành mảnh), nằm trên mặt bàn, để tô ô được chọn. */
function pocketOutline(cell: number, grow: number, width: number): THREE.Shape {
  const c = cellCenter(cell);
  const s = new THREE.Shape();
  const hole = new THREE.Path();
  // Hình vẽ trong mặt phẳng (x, −z): xoay −90° quanh x để nằm ngang.
  if (isQuanCell(cell)) {
    s.absellipse(c.x, -c.z, QUAN_W / 2 + grow + width, QUAN_D / 2 + grow + width, 0, Math.PI * 2);
    hole.absellipse(c.x, -c.z, QUAN_W / 2 + grow, QUAN_D / 2 + grow, 0, Math.PI * 2, true);
  } else {
    roundedRect(s, c.x, -c.z, POCKET_W + 2 * (grow + width), POCKET_D + 2 * (grow + width), 0.3);
    roundedRect(hole, c.x, -c.z, POCKET_W + 2 * grow, POCKET_D + 2 * grow, 0.24);
  }
  s.holes.push(hole);
  return s;
}

export type BoardView = {
  /** Xếp sỏi đúng theo ván (không diễn), dùng khi mở ván hoặc F5. */
  reset: (m: Match) => void;
  /** Diễn lại các bước của một nước; `onStep` chạy sau mỗi bước để giao diện cập nhật số đếm. */
  play: (steps: Step[], onStep: (s: Step) => void) => Promise<void>;
  /** Nhân tốc độ diễn (chạm màn để tua nhanh). */
  setSpeed: (x: number) => void;
  setPose: (pose: Pose, portrait: boolean, insets: Insets) => void;
  /** Viền màu người chơi quanh các ô bốc được; ô đang chọn đậm hơn. */
  setHighlight: (cells: number[], seat: Seat | null, selected: number | null) => void;
  /** Số quân đang thấy trên bàn và trong rổ (trong lúc diễn khác với ván đã tính xong). */
  counts: () => Counts;
  label: (el: HTMLElement) => Label;
  zoom: (step: number) => void;
  recenter: () => void;
  dispose: () => void;
};

type Tween = {
  mesh: THREE.Object3D;
  from: THREE.Vector3;
  to: THREE.Vector3;
  t0: number;
  dur: number;
  lift: number;
  done: () => void;
};

export function createBoardView(
  container: HTMLElement,
  opts: { onTap?: (cell: number | null) => void } = {},
): BoardView {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  // Neutral giữ đúng màu gỗ mật ong và viền chiếu đỏ (ACES làm bạc màu vùng sáng).
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.style.touchAction = 'none';
  renderer.domElement.style.display = 'block';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#ead2b4');
  const fog = new THREE.Fog('#ead2b4', 18, 42);
  scene.fog = fog;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.3, 120);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.rotateSpeed = 0.55;
  controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_ROTATE };

  // Nắng sân nhà buổi chiều: trời ấm từ trên, mặt trời chếch tạo bóng sỏi trong ô.
  scene.add(new THREE.HemisphereLight('#fff3e0', '#8a6040', 1.15));
  const sun = new THREE.DirectionalLight('#ffe3b8', 3.0);
  sun.position.set(-5, 11, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 3;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 6, bottom: -6, near: 1, far: 30 });
  scene.add(sun);

  const disposables: { dispose: () => void }[] = [];
  const keep = <T extends { dispose: () => void }>(x: T) => (disposables.push(x), x);

  // Sân và chiếu.
  const groundTex = keep(tex(flagstoneCanvas()));
  groundTex.repeat.set(10, 10);
  const ground = new THREE.Mesh(
    keep(new THREE.PlaneGeometry(70, 70)),
    keep(new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.95 })),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.02;
  ground.receiveShadow = true;
  scene.add(ground);
  const mat = new THREE.Mesh(
    keep(new THREE.PlaneGeometry(14.2, 9.4)),
    keep(new THREE.MeshStandardMaterial({ map: keep(tex(matCanvas())), roughness: 0.9 })),
  );
  mat.rotation.x = -Math.PI / 2;
  mat.receiveShadow = true;
  scene.add(mat);

  // Bàn gỗ: tấm đáy sẫm, tấm mặt khoét 12 ô (ExtrudeGeometry có lỗ) đặt lên trên.
  const woodTex = keep(tex(woodCanvas(PALETTE.wood, '#6b3e18')));
  woodTex.repeat.set(0.16, 0.6);
  const woodMat = keep(new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.55 }));
  const floorTex = keep(tex(woodCanvas(PALETTE.woodDeep, '#4a2a10')));
  floorTex.repeat.set(0.16, 0.6);
  const floorMat = keep(new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.75 }));
  const top = new THREE.Shape();
  roundedRect(top, 0, 0, BOARD_W, BOARD_D, 0.55);
  for (let c = 0; c < CELLS; c++) {
    const p = cellCenter(c);
    const hole = new THREE.Path();
    if (isQuanCell(c)) hole.absellipse(p.x, -p.z, QUAN_W / 2, QUAN_D / 2, 0, Math.PI * 2, true);
    else roundedRect(hole, p.x, -p.z, POCKET_W, POCKET_D, 0.24);
    top.holes.push(hole);
  }
  const topGeo = keep(
    new THREE.ExtrudeGeometry(top, {
      depth: TOP_H - 0.04,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 3,
      curveSegments: 24,
    }),
  );
  topGeo.rotateX(-Math.PI / 2);
  const board = new THREE.Mesh(topGeo, woodMat);
  board.position.y = FLOOR_Y;
  board.castShadow = board.receiveShadow = true;
  scene.add(board);
  // Tấm đáy là hình bàn đặc (không lỗ) để thành đáy ô.
  const solid = new THREE.Shape();
  roundedRect(solid, 0, 0, BOARD_W - 0.02, BOARD_D - 0.02, 0.55);
  const baseGeo = keep(
    new THREE.ExtrudeGeometry(solid, { depth: FLOOR_Y + 0.01, bevelEnabled: false }),
  );
  baseGeo.rotateX(-Math.PI / 2);
  const base = new THREE.Mesh(baseGeo, floorMat);
  base.receiveShadow = true;
  scene.add(base);

  // Rổ tre đựng quân ăn được.
  const basketGeo = keep(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0, 0.02),
        new THREE.Vector2(BASKET_R - 0.12, 0.03),
        new THREE.Vector2(BASKET_R - 0.02, 0.14),
        new THREE.Vector2(BASKET_R + 0.06, 0.34),
        new THREE.Vector2(BASKET_R + 0.02, 0.36),
        new THREE.Vector2(BASKET_R - 0.05, 0.16),
        new THREE.Vector2(BASKET_R - 0.14, 0.06),
        new THREE.Vector2(0, 0.06),
      ],
      40,
    ),
  );
  const basketTex = keep(tex(basketCanvas()));
  basketTex.repeat.set(4, 1);
  const basketMat = keep(
    new THREE.MeshStandardMaterial({ map: basketTex, roughness: 0.85, side: THREE.DoubleSide }),
  );
  // Vành rổ: nan tre to buộc quanh miệng rổ.
  const rimGeo = keep(new THREE.TorusGeometry(BASKET_R + 0.04, 0.05, 8, 40));
  const rimMat = keep(new THREE.MeshStandardMaterial({ color: '#8a5d2a', roughness: 0.8 }));
  for (const seat of [0, 1] as const) {
    const b = new THREE.Mesh(basketGeo, basketMat);
    b.position.copy(BASKET[seat]);
    b.castShadow = b.receiveShadow = true;
    scene.add(b);
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.rotation.x = -Math.PI / 2;
    rim.position.copy(BASKET[seat]).setY(0.35);
    rim.castShadow = true;
    scene.add(rim);
  }

  // Sân nhà ngoài mép chiếu: chum sành và mấy khóm lá, chỉ thấy ở góc nhìn chếch của màn đầu.
  const jarGeo = keep(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.45, 0.02),
        new THREE.Vector2(0.75, 0.45),
        new THREE.Vector2(0.8, 0.9),
        new THREE.Vector2(0.55, 1.35),
        new THREE.Vector2(0.42, 1.45),
        new THREE.Vector2(0.48, 1.55),
        new THREE.Vector2(0.4, 1.56),
      ],
      32,
    ),
  );
  const jarMat = keep(new THREE.MeshStandardMaterial({ color: '#8a4b2c', roughness: 0.55 }));
  const leafGeo = keep(new THREE.IcosahedronGeometry(0.45, 0));
  const leafMat = keep(
    new THREE.MeshStandardMaterial({ color: '#5f8a3a', roughness: 0.85, flatShading: true }),
  );
  for (const [x, z, s] of [
    [-8.9, -4.3, 1],
    [9.1, -3.4, 0.8],
  ] as const) {
    const jar = new THREE.Mesh(jarGeo, jarMat);
    jar.position.set(x, 0, z);
    jar.scale.setScalar(s);
    jar.castShadow = jar.receiveShadow = true;
    scene.add(jar);
  }
  for (const [x, z] of [
    [-9.4, -1.6],
    [9.4, 4.2],
    [-8.6, 5.2],
    [7.8, -5.9],
  ] as const)
    for (let i = 0; i < 4; i++) {
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      leaf.position.set(
        x + Math.cos(i * 1.7) * 0.4,
        0.3 + (i % 2) * 0.25,
        z + Math.sin(i * 1.7) * 0.4,
      );
      leaf.scale.set(1, 0.7, 1);
      leaf.rotation.y = i;
      leaf.castShadow = true;
      scene.add(leaf);
    }

  // Sỏi: 50 viên dân (trắng và đen xen nhau) và 2 viên quan.
  const pebbleGeo = keep(new THREE.SphereGeometry(PEBBLE_R, 18, 12));
  const whiteMat = keep(new THREE.MeshStandardMaterial({ color: PALETTE.pebble, roughness: 0.32 }));
  const darkMat = keep(
    new THREE.MeshStandardMaterial({ color: PALETTE.pebbleDark, roughness: 0.28 }),
  );
  const pebbles: THREE.Mesh[] = [];
  for (let i = 0; i < 50; i++) {
    const m = new THREE.Mesh(pebbleGeo, (i * 7) % 3 === 0 ? darkMat : whiteMat);
    const s = 0.88 + ((i * 37) % 11) / 40;
    m.scale.set(s, s * PEBBLE_SQUASH, s * (0.9 + ((i * 13) % 5) / 25));
    m.rotation.y = i * 1.7;
    m.castShadow = m.receiveShadow = true;
    scene.add(m);
    pebbles.push(m);
  }
  const quanGeo = keep(new THREE.SphereGeometry(QUAN_R, 28, 18));
  const quanMat = keep(new THREE.MeshStandardMaterial({ color: PALETTE.quan, roughness: 0.22 }));
  const quanStones = [0, 1].map(() => {
    const m = new THREE.Mesh(quanGeo, quanMat);
    m.scale.set(1.15, 0.72, 1);
    m.userData.quan = true;
    m.castShadow = m.receiveShadow = true;
    scene.add(m);
    return m;
  });
  const quanRest = (cell: number) =>
    cellCenter(cell)
      .setY(FLOOR_Y + QUAN_R * 0.72)
      .setZ(cell === 0 ? -0.55 : 0.55);

  // Viền tô ô bốc được (theo màu người chơi) và ô đang chọn.
  const outlineMats = [PALETTE.red, PALETTE.green].map((color) =>
    keep(new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9 })),
  );
  const outlines = Array.from({ length: CELLS }, (_, c) => {
    const thin = new THREE.Mesh(keep(new THREE.ShapeGeometry(pocketOutline(c, 0.03, 0.06), 24)));
    const bold = new THREE.Mesh(keep(new THREE.ShapeGeometry(pocketOutline(c, 0.02, 0.13), 24)));
    for (const o of [thin, bold]) {
      o.rotation.x = -Math.PI / 2;
      o.position.y = TOP_Y + 0.045;
      o.visible = false;
      scene.add(o);
    }
    return { thin, bold };
  });

  // ------------------------------------------------------------------ vị trí quân (bàn, tay, rổ)

  let cells: THREE.Object3D[][] = Array.from({ length: CELLS }, () => []);
  let quanOn: [boolean, boolean] = [true, true];
  let baskets: [THREE.Object3D[], THREE.Object3D[]] = [[], []];
  let hand: THREE.Object3D[] = [];
  const tweens = new Set<Tween>();
  let speed = 1;

  const reset = (m: Match) => {
    for (const t of tweens) t.done();
    tweens.clear();
    cells = Array.from({ length: CELLS }, () => []);
    baskets = [[], []];
    hand = [];
    let next = 0;
    for (let c = 0; c < CELLS; c++)
      for (let k = 0; k < m.dan[c]!; k++) {
        const p = pebbles[next++]!;
        p.position.copy(pocketSlot(c, k));
        cells[c]!.push(p);
      }
    for (const seat of [0, 1] as const)
      for (let k = 0; k < m.eaten[seat].dan; k++) {
        const p = pebbles[next++];
        if (!p) break;
        p.position.copy(basketSlot(seat, baskets[seat].length));
        baskets[seat].push(p);
      }
    // Viên dân thừa (không có trong ván cũ hỏng) cất xuống dưới sân cho khỏi thấy.
    for (; next < pebbles.length; next++) pebbles[next]!.position.set(0, -5, 0);
    quanOn = [m.quan[0], m.quan[1]];
    const eatenQuan: Seat[] = [];
    for (const seat of [0, 1] as const)
      for (let k = 0; k < m.eaten[seat].quan; k++) eatenQuan.push(seat);
    quanStones.forEach((q, i) => {
      if (quanOn[i]) q.position.copy(quanRest(i === 0 ? 0 : 6));
      else {
        const seat = eatenQuan.shift() ?? 0;
        q.position.copy(basketSlot(seat, baskets[seat].length).setY(0.3));
        baskets[seat].push(q);
      }
    });
  };

  const fly = (mesh: THREE.Object3D, to: THREE.Vector3, dur: number, lift: number) =>
    new Promise<void>((resolve) => {
      const t: Tween = {
        mesh,
        from: mesh.position.clone(),
        to: to.clone(),
        t0: performance.now(),
        dur: dur / speed,
        lift,
        done: () => {
          mesh.position.copy(t.to);
          tweens.delete(t);
          resolve();
        },
      };
      tweens.add(t);
    });
  const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms / speed));

  const handSlot = (cell: number, k: number) =>
    cellCenter(cell).add(
      new THREE.Vector3(Math.cos(k * 2.4) * 0.12, 0.75 + k * 0.05, Math.sin(k * 2.4) * 0.12),
    );

  const toBasket = async (stones: THREE.Object3D[], seat: Seat) => {
    const all: Promise<void>[] = [];
    stones.forEach((s, i) => {
      const slot = basketSlot(seat, baskets[seat].length);
      if (s.userData.quan === true) slot.y += 0.12;
      baskets[seat].push(s);
      all.push(wait(i * 35).then(() => fly(s, slot, 480, 1.1)));
    });
    await Promise.all(all);
  };

  const step = async (s: Step) => {
    switch (s.k) {
      case 'pick': {
        hand = cells[s.cell]!;
        cells[s.cell] = [];
        await Promise.all(hand.map((p, k) => fly(p, handSlot(s.cell, k), 260, 0.2)));
        break;
      }
      case 'drop': {
        const p = hand.shift();
        if (!p) break;
        const slot = pocketSlot(s.cell, cells[s.cell]!.length);
        cells[s.cell]!.push(p);
        hand.forEach((h, k) => void fly(h, handSlot(s.cell, k), 200, 0.05));
        await fly(p, slot, 230, 0.35);
        break;
      }
      case 'capture': {
        const stones = cells[s.cell]!;
        cells[s.cell] = [];
        if (s.quan) {
          const qi = s.cell === 0 ? 0 : 1;
          quanOn[qi] = false;
          stones.unshift(quanStones[qi]!);
        }
        await toBasket(stones, s.by);
        break;
      }
      case 'stop':
        await wait(380);
        break;
      case 'seed': {
        const other = (1 - s.seat) as Seat;
        const own = 5 - s.borrowed;
        const takeDan = (seat: Seat, n: number) => {
          const out: THREE.Object3D[] = [];
          for (let i = baskets[seat].length - 1; i >= 0 && out.length < n; i--) {
            const p = baskets[seat][i]!;
            if (p.userData.quan === true) continue;
            baskets[seat].splice(i, 1);
            out.push(p);
          }
          return out;
        };
        const stones = [...takeDan(s.seat, own), ...takeDan(other, s.borrowed)];
        await Promise.all(
          ROW[s.seat].map((c, i) => {
            const p = stones[i];
            if (!p) return Promise.resolve();
            const slot = pocketSlot(c, cells[c]!.length);
            cells[c]!.push(p);
            return wait(i * 90).then(() => fly(p, slot, 520, 1));
          }),
        );
        break;
      }
      case 'sweep': {
        const stones = cells[s.cell]!;
        cells[s.cell] = [];
        await toBasket(stones, s.seat);
        break;
      }
      case 'turn':
        break;
    }
  };

  const play = async (steps: Step[], onStep: (s: Step) => void) => {
    for (const s of steps) {
      await step(s);
      onStep(s);
    }
  };

  const setHighlight = (list: number[], seat: Seat | null, selected: number | null) => {
    outlines.forEach((o, c) => {
      const on = seat !== null && list.includes(c);
      o.thin.visible = on && c !== selected;
      o.bold.visible = on && c === selected;
      if (seat !== null) o.thin.material = o.bold.material = outlineMats[seat]!;
    });
  };

  // ------------------------------------------------------------------ camera

  const pose = {
    kind: 'home' as Pose,
    portrait: false,
    insets: { top: 0, right: 0, bottom: 0, left: 0 } as Insets,
    radius: 14,
    polar: 0.9,
    azimuth: 0,
    target: new THREE.Vector3(),
  };
  /** Các góc của vùng cần thấy: bàn, hai rổ. */
  const BOUNDS = [-BOARD_W / 2 - 1.4, BOARD_W / 2 + 1.4].flatMap((x) =>
    [-BOARD_D / 2 - 0.05, BOARD_D / 2 + 0.05].flatMap((z) =>
      [0, 0.4].map((y) => new THREE.Vector3(x, y, z)),
    ),
  );
  const size = { w: 1, h: 1 };

  // Khoảng cách gần nhất để cả vùng nằm trong khung trừ phần giao diện che (insets), rồi dời tâm
  // nhìn cho vùng nằm giữa phần còn trống.
  const fit = () => {
    const probe = camera.clone();
    const v = new THREE.Vector3();
    const { insets } = pose;
    const lim = {
      l: -1 + (2 * insets.left) / size.w + 0.04,
      r: 1 - (2 * insets.right) / size.w - 0.04,
      b: -1 + (2 * insets.bottom) / size.h + 0.04,
      t: 1 - (2 * insets.top) / size.h - 0.04,
    };
    const target = new THREE.Vector3();
    const place = (d: number) => {
      probe.position.setFromSpherical(new THREE.Spherical(d, pose.polar, pose.azimuth)).add(target);
      probe.lookAt(target);
      probe.updateMatrixWorld();
    };
    const box = () => {
      let l = Infinity,
        r = -Infinity,
        b = Infinity,
        t = -Infinity;
      for (const c of BOUNDS) {
        v.copy(c).project(probe);
        l = Math.min(l, v.x);
        r = Math.max(r, v.x);
        b = Math.min(b, v.y);
        t = Math.max(t, v.y);
      }
      return { l, r, b, t };
    };
    let d = 60;
    for (let pass = 0; pass < 4; pass++) {
      let lo = 3;
      let hi = 80;
      for (let i = 0; i < 24; i++) {
        const mid = (lo + hi) / 2;
        place(mid);
        const bx = box();
        if (bx.l >= lim.l && bx.r <= lim.r && bx.b >= lim.b && bx.t <= lim.t) hi = mid;
        else lo = mid;
      }
      d = hi;
      if (pass === 3) break;
      place(d);
      const bx = box();
      // Dời tâm nhìn theo hướng ngang/dọc màn hình cho hộp nằm giữa khung còn trống.
      const offX = (bx.l + bx.r) / 2 - (lim.l + lim.r) / 2;
      const offY = (bx.b + bx.t) / 2 - (lim.b + lim.t) / 2;
      const halfH = d * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
      const right = new THREE.Vector3().setFromMatrixColumn(probe.matrixWorld, 0).setY(0);
      const up = new THREE.Vector3().setFromMatrixColumn(probe.matrixWorld, 1).setY(0);
      if (right.lengthSq() > 1e-6)
        target.addScaledVector(right.normalize(), offX * halfH * camera.aspect);
      if (up.lengthSq() > 1e-6) target.addScaledVector(up.normalize(), offY * halfH);
    }
    pose.radius = d;
    pose.target.copy(target);
    // Sương mù xa dần theo camera: chỉ làm mờ mép sân, không bao giờ phủ lên bàn.
    fog.near = d * 1.3;
    fog.far = d * 3;
  };

  const recenter = () => {
    camera.position
      .setFromSpherical(new THREE.Spherical(pose.radius, pose.polar, pose.azimuth))
      .add(pose.target);
    controls.target.copy(pose.target);
    controls.update();
  };

  const setPose = (kind: Pose, portrait: boolean, insets: Insets) => {
    pose.kind = kind;
    pose.portrait = portrait;
    pose.insets = insets;
    // Ván chơi: nhìn gần thẳng từ trên xuống để hai người hai bên cùng đọc được. Máy dọc thì camera
    // đứng ở đầu +x để bàn chạy theo chiều dọc màn hình, hàng A nằm bên trái.
    pose.polar = kind === 'play' ? 0.12 : portrait ? 0.95 : 0.88;
    pose.azimuth = kind === 'play' ? (portrait ? Math.PI / 2 : 0) : portrait ? 0.55 : 0;
    controls.minPolarAngle = 0;
    controls.maxPolarAngle = kind === 'play' ? 1.1 : 1.2;
    fit();
    controls.minDistance = pose.radius * 0.45;
    controls.maxDistance = pose.radius * 1.4;
    recenter();
  };

  const resize = () => {
    size.w = container.clientWidth || 1;
    size.h = container.clientHeight || 1;
    renderer.setSize(size.w, size.h, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    camera.aspect = size.w / size.h;
    camera.updateProjectionMatrix();
    fit();
    controls.minDistance = pose.radius * 0.45;
    controls.maxDistance = pose.radius * 1.4;
    recenter();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(container);

  // ------------------------------------------------------------------ chạm

  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -TOP_Y);
  const hit = new THREE.Vector3();
  let down: { x: number; y: number; id: number } | null = null;
  const onDown = (e: PointerEvent) => (down = { x: e.clientX, y: e.clientY, id: e.pointerId });
  const onUp = (e: PointerEvent) => {
    const d = down;
    down = null;
    if (!d || d.id !== e.pointerId || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8) return;
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    opts.onTap?.(ray.ray.intersectPlane(plane, hit) ? pocketAt(hit.x, hit.z) : null);
  };
  renderer.domElement.addEventListener('pointerdown', onDown);
  renderer.domElement.addEventListener('pointerup', onUp);

  // ------------------------------------------------------------------ nhãn DOM bám theo cảnh

  const labels = new Set<{ el: HTMLElement; pos: THREE.Vector3 | null }>();
  const pv = new THREE.Vector3();
  const updateLabels = () => {
    for (const l of labels) {
      if (!l.pos) {
        l.el.style.visibility = 'hidden';
        continue;
      }
      pv.copy(l.pos).project(camera);
      l.el.style.transform = `translate(${((pv.x + 1) / 2) * size.w}px, ${((1 - pv.y) / 2) * size.h}px) translate(-50%, -50%)`;
      l.el.style.visibility = pv.z > 1 ? 'hidden' : 'visible';
    }
  };

  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  renderer.setAnimationLoop(() => {
    const now = performance.now();
    for (const t of [...tweens]) {
      const k = Math.min(1, (now - t.t0) / t.dur);
      const e = ease(k);
      t.mesh.position.lerpVectors(t.from, t.to, e);
      t.mesh.position.y += Math.sin(Math.PI * k) * t.lift;
      if (k >= 1) t.done();
    }
    controls.update();
    renderer.render(scene, camera);
    updateLabels();
  });

  resize();

  return {
    reset,
    play,
    setSpeed: (x) => (speed = x),
    setPose,
    setHighlight,
    counts: () => {
      const dan = (seat: Seat) => baskets[seat].filter((p) => p.userData.quan !== true).length;
      const quan = (seat: Seat) => baskets[seat].length - dan(seat);
      return {
        dan: cells.map((c) => c.length),
        quan: [quanOn[0], quanOn[1]],
        basket: [dan(0), dan(1)],
        basketQuan: [quan(0), quan(1)],
      };
    },
    label: (el) => {
      const entry = { el, pos: null as THREE.Vector3 | null };
      labels.add(entry);
      return {
        move: (pos) => (entry.pos = pos ? pos.clone() : null),
        remove: () => void labels.delete(entry),
      };
    },
    zoom: (s) => {
      const off = camera.position.clone().sub(controls.target);
      const len = THREE.MathUtils.clamp(
        off.length() * (s > 0 ? 0.82 : 1.22),
        controls.minDistance,
        controls.maxDistance,
      );
      camera.position.copy(controls.target).add(off.setLength(len));
    },
    recenter,
    dispose: () => {
      renderer.setAnimationLoop(null);
      ro.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointerup', onUp);
      for (const d of disposables) d.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
