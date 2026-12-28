import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { Finish, Model } from '@/lib/figures/models';

// Khung xem mô hình (three.js): tải file GLB, đặt lên đế, đèn, camera, tô màu. Nền trong suốt để tên
// món đồ khổ lớn của trang nằm phía sau mô hình.

export type FigureState = { model: Model; color: string; finish: Finish };

export type LoadStatus = 'loading' | 'ready' | 'error';

export type FigureView = {
  update: (s: FigureState) => void;
  zoom: (step: number) => void;
  recenter: () => void;
  dispose: () => void;
};

/** Mô hình được co về vừa khoảng này (mét), đặt trên đế dày `BASE`. */
const HEIGHT = 1.8;
const WIDTH = 1.7;
const BASE = 0.05;
/** Vùng cần nằm gọn trong khung. */
const CENTER = new THREE.Vector3(0, 0.9, 0);
const HALF_HEIGHT = 1.14;
const HALF_WIDTH = 0.96;

const FINISH: Record<Finish, THREE.MeshPhysicalMaterialParameters> = {
  metal: { roughness: 0.32, metalness: 0.92 },
  gloss: { roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05 },
  matte: { roughness: 0.82, sheen: 0.4, sheenRoughness: 0.6 },
};

export function createFigureView(
  container: HTMLElement,
  onLoad: (status: LoadStatus) => void,
): FigureView {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  const canvas = renderer.domElement;
  canvas.style.display = 'block';
  canvas.style.touchAction = 'none';
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.03);
  pmrem.dispose();
  scene.environment = env.texture;
  scene.environmentIntensity = 0.55;

  // Ba đèn kiểu chụp sản phẩm: đèn chính đổ bóng, đèn phụ mát, đèn viền từ phía sau.
  const key = new THREE.DirectionalLight('#fff1dc', 2.6);
  key.position.set(2.4, 4.2, 3.4);
  key.target.position.copy(CENTER);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.012;
  key.shadow.radius = 4;
  Object.assign(key.shadow.camera, {
    left: -2,
    right: 2,
    top: 2.2,
    bottom: -2.2,
    near: 1,
    far: 12,
  });
  const fill = new THREE.DirectionalLight('#a9c4ff', 0.7);
  fill.position.set(-3.5, 1.6, 2.4);
  const rim = new THREE.DirectionalLight('#d6f4ff', 2.4);
  rim.position.set(-2.2, 3.2, -3.6);
  scene.add(key, key.target, fill, rim);

  const disc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.8, 0.81, BASE, 128),
    new THREE.MeshStandardMaterial({ color: '#0f1012', roughness: 0.9, envMapIntensity: 0.3 }),
  );
  disc.position.y = BASE / 2;
  disc.receiveShadow = true;
  scene.add(disc);

  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  // Zoom về phía con trỏ để soi được chi tiết mà không cần kéo ngang.
  controls.zoomToCursor = true;
  controls.rotateSpeed = 0.7;
  controls.maxPolarAngle = 1.75;
  controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_ROTATE };
  // Tự xoay như bàn trưng bày cho tới khi người xem chạm vào.
  controls.autoRotateSpeed = 1.1;
  controls.addEventListener('start', () => (controls.autoRotate = false));

  // ------------------------------------------------------------------ mô hình

  const holder = new THREE.Group();
  scene.add(holder);
  let state: FigureState | null = null;
  let figure: THREE.Object3D | null = null;
  /** Vật liệu của mô hình đang xem, kèm màu gốc trong file để nhuộm mà không mất màu từng vùng. */
  let coats: { material: THREE.MeshStandardMaterial; base: THREE.Color }[] = [];
  /** 0 → 1: mô hình vừa đổi thì xoay vào chỗ. */
  let enter = 1;

  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  /** File đã tải, giữ lại để đổi qua đổi lại không phải tải lần nữa. */
  const files = new Map<string, Promise<THREE.Object3D>>();
  const load = (url: string) => {
    let job = files.get(url);
    if (!job) {
      job = loader.loadAsync(url).then((file) => file.scene);
      files.set(url, job);
      // Lỗi mạng thì lần chọn sau tải lại.
      job.catch(() => files.delete(url));
    }
    return job;
  };

  const clear = () => {
    // Hình khối và ảnh màu thuộc về file trong `files`, chỉ vật liệu là của riêng lần đặt này.
    for (const { material } of coats) material.dispose();
    coats = [];
    figure?.removeFromParent();
    figure = null;
  };

  const paint = ({ model, color, finish }: FigureState) => {
    for (const { material, base } of coats) {
      if (!model.accent) material.setValues(FINISH[finish]);
      material.color.set(color).multiply(base);
    }
  };

  const place = async (model: Model) => {
    clear();
    onLoad('loading');
    let source: THREE.Object3D;
    try {
      source = await load(model.url);
    } catch {
      if (state?.model === model) onLoad('error');
      return;
    }
    // Người xem có thể đã đổi sang món khác trong lúc chờ tải.
    if (state?.model !== model) return;
    clear();
    figure = source.clone();
    figure.traverse((part) => {
      if (!(part instanceof THREE.Mesh)) return;
      const material: THREE.MeshStandardMaterial = model.accent
        ? part.material.clone()
        : new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide });
      part.material = material;
      part.castShadow = part.receiveShadow = true;
      coats.push({ material, base: material.color.clone() });
    });

    const m = new THREE.Matrix4();
    figure.applyMatrix4(m.makeRotationY(model.turn ?? 0));
    const box = new THREE.Box3().setFromObject(figure);
    const size = box.getSize(new THREE.Vector3());
    const mid = box.getCenter(new THREE.Vector3());
    const scale = Math.min(HEIGHT / size.y, WIDTH / Math.max(size.x, size.z));
    figure.applyMatrix4(m.makeTranslation(-mid.x, -mid.y, -mid.z));
    figure.applyMatrix4(m.makeScale(scale, scale, scale));
    const y = model.stands ? BASE + (size.y * scale) / 2 : CENTER.y + 0.12;
    figure.applyMatrix4(m.makeTranslation(0, y, 0));
    holder.add(figure);
    enter = still ? 1 : 0;
    paint(state);
    onLoad('ready');
  };

  // ------------------------------------------------------------------ camera

  let fitDistance = 5;
  const recenter = () => {
    controls.target.copy(CENTER);
    camera.position.setFromSpherical(new THREE.Spherical(fitDistance, 1.4, 0.3)).add(CENTER);
    controls.autoRotate = !still;
    controls.update();
  };
  const dolly = (ratio: number) => {
    const off = camera.position.clone().sub(controls.target);
    const len = THREE.MathUtils.clamp(
      off.length() * ratio,
      controls.minDistance,
      controls.maxDistance,
    );
    camera.position.copy(controls.target).add(off.setLength(len));
  };
  const resize = () => {
    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;
    renderer.setSize(w, h, false);
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const next = Math.max(HALF_HEIGHT / tan, HALF_WIDTH / (tan * camera.aspect)) + 0.4;
    // Đổi cỡ khung thì giữ nguyên góc và mức zoom người xem đang chọn.
    const ratio = next / fitDistance;
    fitDistance = next;
    controls.minDistance = fitDistance * 0.22;
    controls.maxDistance = fitDistance * 2;
    dolly(ratio);
  };

  const timer = new THREE.Timer();
  renderer.setAnimationLoop(() => {
    timer.update();
    const dt = Math.min(timer.getDelta(), 0.05);
    enter = Math.min(1, enter + dt * 1.6);
    const rest = (1 - enter) ** 3;
    holder.rotation.y = -1.4 * rest;
    holder.scale.setScalar(1 - 0.12 * rest);
    controls.update(dt);
    renderer.render(scene, camera);
  });

  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();
  recenter();

  return {
    update: (next) => {
      const swap = state?.model !== next.model;
      state = next;
      if (swap) {
        recenter();
        void place(next.model);
      } else paint(next);
    },
    zoom: (step) => {
      controls.autoRotate = false;
      dolly(step > 0 ? 0.82 : 1.22);
    },
    recenter,
    dispose: () => {
      state = null;
      renderer.setAnimationLoop(null);
      ro.disconnect();
      controls.dispose();
      clear();
      for (const job of files.values())
        job.then(
          (tree) =>
            tree.traverse((part) => {
              if (!(part instanceof THREE.Mesh)) return;
              part.geometry.dispose();
              for (const v of Object.values(part.material))
                if (v instanceof THREE.Texture) v.dispose();
            }),
          () => undefined,
        );
      disc.geometry.dispose();
      disc.material.dispose();
      env.dispose();
      key.shadow.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
