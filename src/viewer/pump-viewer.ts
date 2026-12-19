import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import type { ComponentId } from "../core/domain";

type CharacterRig = {
  root: THREE.Group;
  mixer: THREE.AnimationMixer;
  idle?: THREE.AnimationAction;
  walk?: THREE.AnimationAction;
  role: "technician" | "mentor";
};

export class PumpViewer {
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  private readonly renderer: THREE.WebGLRenderer;
  private readonly controls: OrbitControls;
  private readonly componentGroups = new Map<ComponentId, THREE.Group>();
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2();
  private readonly clock = new THREE.Clock();
  private readonly loader = new GLTFLoader();
  private readonly characters: CharacterRig[] = [];
  private player: CharacterRig | null = null;
  private readonly keys = new Set<string>();
  private readonly movement = new THREE.Vector3();
  private readonly hallBounds = { minX: -5.0, maxX: 5.0, minZ: -3.75, maxZ: 3.75 };
  private selected: ComponentId | null = null;
  private exploded = false;
  private readonly onSelect: (id: ComponentId | null) => void;

  constructor(private readonly host: HTMLElement, onSelect: (id: ComponentId | null) => void) {
    this.onSelect = onSelect;
    this.loader.setMeshoptDecoder(MeshoptDecoder);
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    host.appendChild(this.renderer.domElement);

    this.camera.position.set(0, 5.2, 11.2);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.target.set(0, 1.0, 2.6);
    this.controls.maxPolarAngle = Math.PI * 0.49;
    this.controls.enablePan = false;
    this.controls.rotateSpeed = 0.65;
    this.controls.minDistance = 7;
    this.controls.maxDistance = 28;

    this.scene.background = new THREE.Color("#aab8bf");
    this.scene.fog = new THREE.Fog("#aab8bf", 22, 48);
    this.scene.add(new THREE.HemisphereLight(0xeaf4ff, 0x59616a, 1.65));
    const daylight = new THREE.DirectionalLight(0xffedcf, 3.2);
    daylight.position.set(-7, 12, -8);
    daylight.castShadow = true;
    daylight.shadow.mapSize.set(2048, 2048);
    daylight.shadow.camera.left = -14;
    daylight.shadow.camera.right = 14;
    daylight.shadow.camera.top = 14;
    daylight.shadow.camera.bottom = -14;
    this.scene.add(daylight);
    const fill = new THREE.DirectionalLight(0xd6e8f5, 0.8);
    fill.position.set(8, 6, 8);
    this.scene.add(fill);

    this.loadPumpHouse();
    this.buildPumpTrains();
    this.loadCharacters();
    this.renderer.domElement.addEventListener("pointerdown", this.handlePointer);
    window.addEventListener("keydown", this.handleKeyDown);
    window.addEventListener("keyup", this.handleKeyUp);
    window.addEventListener("blur", this.clearKeys);
    window.addEventListener("resize", this.resize);
    this.resize();
    this.animate();
  }

  private standard(color: string, metalness = 0.35, roughness = 0.58): THREE.MeshStandardMaterial {
    return new THREE.MeshStandardMaterial({ color, metalness, roughness });
  }

  private box(parent: THREE.Object3D, size: [number, number, number], position: [number, number, number], material: THREE.Material, cast = true): THREE.Mesh {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
    mesh.position.set(...position);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  private cylinder(parent: THREE.Object3D, radiusTop: number, radiusBottom: number, length: number, position: [number, number, number], material: THREE.Material, axis: "x" | "y" | "z" = "y", radial = 32): THREE.Mesh {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, length, radial), material);
    mesh.position.set(...position);
    if (axis === "x") mesh.rotation.z = Math.PI / 2;
    if (axis === "z") mesh.rotation.x = Math.PI / 2;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  private pipe(parent: THREE.Object3D, points: THREE.Vector3[], radius: number, material: THREE.Material): THREE.Mesh {
    const curve = new THREE.CatmullRomCurve3(points);
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, radius, 12, false), material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  private loadPumpHouse(): void {
    // External CC0 pump-house shell, authored in metres with +Y up.
    // The asset is a real-scale industrial pump-house model, not procedural room geometry.
    this.loader.load(
      "https://cdn.3dassets.dev/assets/13438/v1/model.glb",
      gltf => {
        const hall = gltf.scene;
        hall.name = "External industrial pump-house shell";
        hall.scale.setScalar(1);
        hall.position.set(0, 0, 0);
        hall.traverse(object => {
          if (object instanceof THREE.Mesh) {
            object.castShadow = true;
            object.receiveShadow = true;
          }
        });
        this.scene.add(hall);
      },
      undefined,
      error => console.error("Pump-house GLB failed to load", error)
    );
  }
  private loadCharacters(): void {
    // The same correctly scaled, rigged industrial worker model is used for both roles.
    // The source GLB includes an 80-bone humanoid rig and authored locomotion clips.
    const url = "https://models.codelove.in/models/construction-male-01.glb";
    const loadRole = (role: "technician" | "mentor", position: THREE.Vector3, yaw: number): void => {
      this.loader.load(url, gltf => {
        const root = new THREE.Group();
        const model = gltf.scene;
        const bounds = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        bounds.getSize(size);
        const height = Math.max(size.y, 0.01);
        model.scale.setScalar(1.82 / height);
        const scaledBounds = new THREE.Box3().setFromObject(model);
        model.position.y -= scaledBounds.min.y;
        model.traverse(object => {
          if (object instanceof THREE.Mesh) {
            object.castShadow = true;
            object.receiveShadow = true;
          }
        });
        root.add(model);
        root.position.copy(position);
        root.rotation.y = yaw;
        this.scene.add(root);

        const mixer = new THREE.AnimationMixer(model);
        const idleClip = gltf.animations.find(clip => /idle|bind/i.test(clip.name));
        const walkClip = gltf.animations.find(clip => /walk/i.test(clip.name));
        const idle = idleClip ? mixer.clipAction(idleClip) : undefined;
        const walk = walkClip ? mixer.clipAction(walkClip) : undefined;
        idle?.play();
        const character: CharacterRig = { root, mixer, idle, walk, role };
        this.characters.push(character);
        if (role === "technician") this.player = character;
      }, undefined, error => console.error(`Could not load ${role} character GLB`, error));
    };

    loadRole("technician", new THREE.Vector3(0, 0, 3.0), Math.PI);
    loadRole("mentor", new THREE.Vector3(-4.0, 0, 2.5), Math.PI);
  }

  private handleKeyDown = (event: KeyboardEvent): void => {
    const key = event.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d"].includes(key)) {
      event.preventDefault();
      this.keys.add(key);
    }
  };

  private handleKeyUp = (event: KeyboardEvent): void => {
    this.keys.delete(event.key.toLowerCase());
  };

  private clearKeys = (): void => {
    this.keys.clear();
  };

  private updatePlayer(delta: number): void {
    if (!this.player) return;
    const forwardInput = Number(this.keys.has("arrowup") || this.keys.has("w")) - Number(this.keys.has("arrowdown") || this.keys.has("s"));
    const sideInput = Number(this.keys.has("arrowright") || this.keys.has("d")) - Number(this.keys.has("arrowleft") || this.keys.has("a"));
    this.movement.set(0, 0, 0);

    if (forwardInput !== 0 || sideInput !== 0) {
      const forward = new THREE.Vector3().subVectors(this.controls.target, this.camera.position);
      forward.y = 0;
      forward.normalize();
      const right = new THREE.Vector3(forward.z, 0, -forward.x);
      this.movement.addScaledVector(forward, forwardInput);
      this.movement.addScaledVector(right, sideInput);
      this.movement.normalize();

      const next = this.player.root.position.clone().addScaledVector(this.movement, 2.15 * delta);
      next.x = THREE.MathUtils.clamp(next.x, this.hallBounds.minX, this.hallBounds.maxX);
      next.z = THREE.MathUtils.clamp(next.z, this.hallBounds.minZ, this.hallBounds.maxZ);

      // Conservative keep-out envelopes around the three pump/baseplate footprints.
      const blocked = [-3.375, 0, 3.375].some(cx =>
        Math.abs(next.x - cx) < 1.42 && Math.abs(next.z + 0.1) < 2.7
      );
      if (!blocked) this.player.root.position.copy(next);

      const heading = Math.atan2(this.movement.x, this.movement.z);
      this.player.root.rotation.y = THREE.MathUtils.lerp(
        this.player.root.rotation.y,
        heading,
        Math.min(1, delta * 10)
      );
    }

    const moving = this.movement.lengthSq() > 0;
    if (moving && this.player.walk) {
      this.player.idle?.stop();
      if (!this.player.walk.isRunning()) this.player.walk.reset().play();
    } else {
      this.player.walk?.stop();
      if (this.player.idle && !this.player.idle.isRunning()) this.player.idle.reset().play();
    }

    // Third-person follow: mouse drag orbits the camera, keyboard moves the technician.
    const target = this.player.root.position.clone().add(new THREE.Vector3(0, 1.0, 0));
    const shift = target.sub(this.controls.target);
    this.camera.position.add(shift);
    this.controls.target.add(shift);
  }

  setExploded(value: boolean): void {
    this.exploded = value;
    const offsets: Partial<Record<ComponentId, number>> = {
      cartridge: 0.5, shaft: 0.9, "impeller-stack": 1.35,
      "bearing-housing": 1.5, "mechanical-seal": 1.9, coupling: 2.25, motor: 2.7
    };
    for (const [id, group] of this.componentGroups) {
      const delta = this.exploded ? (offsets[id] ?? 0) : 0;
      group.position.z = Number(group.userData.baseZ ?? group.position.z) + delta;
    }
  }

  private handlePointer = (event: PointerEvent): void => {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1
    );
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const objects = [...this.componentGroups.values()].flatMap(group => group.children);
    const hit = this.raycaster.intersectObjects(objects, true)[0];
    const id = hit?.object.parent?.userData.componentId as ComponentId | undefined;
    this.selected = id ?? null;
    this.onSelect(this.selected);
    this.updateHighlight();
  };

  private updateHighlight(): void {
    for (const [id, group] of this.componentGroups) {
      group.traverse(object => {
        if (!(object instanceof THREE.Mesh)) return;
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        for (const material of materials) {
          if (material instanceof THREE.MeshStandardMaterial) {
            material.emissive.set(id === this.selected ? "#284d62" : "#000000");
          }
        }
      });
    }
  }

  private resize = (): void => {
    const width = Math.max(1, this.host.clientWidth);
    const height = Math.max(1, this.host.clientHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  private animate = (): void => {
    requestAnimationFrame(this.animate);
    const delta = Math.min(this.clock.getDelta(), 0.05);
    this.updatePlayer(delta);
    for (const character of this.characters) character.mixer.update(delta);
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  };
}
