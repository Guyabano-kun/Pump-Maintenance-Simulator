import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { ComponentId } from "../core/domain";

type CharacterRig = {
  root: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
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
  private readonly characters: CharacterRig[] = [];
  private selected: ComponentId | null = null;
  private exploded = false;
  private readonly onSelect: (id: ComponentId | null) => void;

  constructor(private readonly host: HTMLElement, onSelect: (id: ComponentId | null) => void) {
    this.onSelect = onSelect;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    host.appendChild(this.renderer.domElement);

    this.camera.position.set(11.5, 8.2, 14.5);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.target.set(0, 1.3, 0);
    this.controls.maxPolarAngle = Math.PI * 0.49;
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

    this.buildPumpHouse();
    this.buildPumpTrains();
    this.buildCharacters();
    this.renderer.domElement.addEventListener("pointerdown", this.handlePointer);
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

  private buildPumpHouse(): void {
    const room = new THREE.Group();
    this.scene.add(room);
    const concrete = this.standard("#b8b8b0", 0.05, 0.92);
    const wall = this.standard("#c6c9c5", 0.02, 0.9);
    const trim = this.standard("#6b7478", 0.55, 0.48);
    const glass = new THREE.MeshStandardMaterial({ color: "#9dc7d9", metalness: 0.12, roughness: 0.16, transparent: true, opacity: 0.48 });
    const floor = this.box(room, [15, 0.24, 12], [0, -0.12, 0], concrete, false);
    floor.receiveShadow = true;

    // Back wall is split around three glazed openings; the geometry leaves real window apertures.
    for (const [x, width] of [[-6.725, 1.55], [-2.175, 1.15], [2.175, 1.15], [6.725, 1.55]] as const) {
      this.box(room, [width, 3.6, 0.22], [x, 1.8, -6], wall);
    }
    for (const x of [-4.35, 0, 4.35]) {
      this.box(room, [3.7, 0.72, 0.22], [x, 3.14, -6], wall);
      this.box(room, [3.7, 0.78, 0.22], [x, 0.39, -6], wall);
      this.box(room, [0.28, 2.0, 0.22], [x - 1.71, 1.78, -6], wall);
      this.box(room, [0.28, 2.0, 0.22], [x + 1.71, 1.78, -6], wall);
      this.box(room, [3.12, 1.55, 0.045], [x, 1.78, -5.86], glass, false);
      this.box(room, [3.22, 0.07, 0.12], [x, 2.82, -5.82], trim);
      this.box(room, [3.22, 0.07, 0.12], [x, 0.74, -5.82], trim);
      this.box(room, [0.07, 2.12, 0.12], [x - 1.61, 1.78, -5.82], trim);
      this.box(room, [0.07, 2.12, 0.12], [x + 1.61, 1.78, -5.82], trim);
      this.box(room, [0.055, 1.95, 0.08], [x, 1.78, -5.78], trim);
      this.box(room, [3.05, 0.055, 0.08], [x, 1.78, -5.78], trim);
    }

    // Side walls and a front partition with one personnel door opening.
    this.box(room, [0.22, 3.6, 12], [-7.5, 1.8, 0], wall);
    this.box(room, [0.22, 3.6, 12], [7.5, 1.8, 0], wall);
    this.box(room, [11.05, 3.6, 0.22], [-1.975, 1.8, 6], wall);
    this.box(room, [1.15, 3.6, 0.22], [6.925, 1.8, 6], wall);
    this.box(room, [1.8, 0.45, 0.22], [5.45, 3.375, 6], wall);
    this.box(room, [0.22, 3.6, 12], [-7.5, 1.8, 0], wall);
    this.box(room, [1.8, 0.18, 0.22], [5.45, 3.51, 6], trim);
    this.box(room, [1.8, 0.18, 0.22], [5.45, 0.09, 6], trim);
    this.box(room, [0.12, 3.4, 0.22], [6.35, 1.8, 6], trim);
    this.box(room, [0.12, 3.4, 0.22], [4.55, 1.8, 6], trim);
    const door = this.box(room, [1.65, 3.15, 0.08], [5.45, 1.67, 5.88], this.standard("#53636a", 0.2, 0.7));
    door.position.z = 5.83;
    this.cylinder(room, 0.055, 0.055, 0.08, [6.05, 1.55, 5.72], this.standard("#d5b46c", 0.8), "z", 16);

    // Industrial roof beams remain visible while the central roof area stays open for inspection.
    for (const x of [-7.1, -3.55, 0, 3.55, 7.1]) {
      this.box(room, [0.16, 0.18, 12], [x, 3.58, 0], trim);
    }
    for (const z of [-5.7, -2.85, 0, 2.85, 5.7]) {
      this.box(room, [15, 0.16, 0.16], [0, 3.58, z], trim);
    }
    const floorLines = this.standard("#8d9694", 0.1, 0.85);
    for (const x of [-6.8, 6.8]) this.box(room, [0.035, 0.012, 11.5], [x, 0.008, 0], floorLines, false);
    // Window light is deliberately visible on the floor and equipment.
    const windowLight = new THREE.DirectionalLight(0xfff0d8, 1.35);
    windowLight.position.set(0, 2.2, -5.4);
    windowLight.target.position.set(0, 0, 1.8);
    this.scene.add(windowLight, windowLight.target);
  }

  private buildPumpTrains(): void {
    const casing = this.standard("#718795", 0.72, 0.34);
    const steel = this.standard("#aebbc1", 0.82, 0.28);
    const darkSteel = this.standard("#435762", 0.72, 0.4);
    const motorBlue = this.standard("#315f7a", 0.52, 0.42);
    const brass = this.standard("#b68a4f", 0.72, 0.32);
    const pipeMat = this.standard("#788f99", 0.68, 0.38);
    const concrete = this.standard("#8b8d89", 0.05, 0.9);

    for (let index = 0; index < 3; index++) {
      const x = -4.5 + index * 4.5;
      const train = new THREE.Group();
      train.position.x = x;
      this.scene.add(train);

      this.box(train, [3.35, 0.24, 8.0], [0, 0.25, 0], darkSteel);
      this.box(train, [3.65, 0.55, 8.35], [0, -0.02, 0], concrete);
      for (const bx of [-1.35, 1.35]) {
        for (const bz of [-3.55, 3.55]) {
          this.box(train, [0.22, 0.28, 0.22], [bx, 0.38, bz], darkSteel);
          this.cylinder(train, 0.075, 0.075, 0.18, [bx, 0.49, bz], brass, "y", 12);
        }
      }

      // BB5 barrel and driver are shown as one aligned, representative train.
      const barrel = this.cylinder(train, 0.83, 0.83, 3.55, [0, 1.62, -0.95], casing, "z", 48);
      const suction = this.cylinder(train, 0.28, 0.28, 1.25, [-0.92, 1.5, -2.25], steel, "x");
      const discharge = this.cylinder(train, 0.28, 0.28, 1.25, [0.92, 1.76, 0.35], steel, "x");
      if (index === 0) {
        this.registerComponent("suction-nozzle", suction);
        this.registerComponent("discharge-nozzle", discharge);
      }
      this.cylinder(train, 0.52, 0.52, 0.52, [0, 1.62, 0.95], darkSteel, "z");
      this.cylinder(train, 0.39, 0.39, 0.42, [0, 1.62, 1.38], brass, "z");
      this.cylinder(train, 0.22, 0.22, 0.58, [0, 1.62, 1.87], steel, "z");
      const couplingGuard = this.box(train, [1.05, 0.85, 0.82], [0, 2.05, 2.45], brass);
      this.box(train, [0.13, 0.16, 0.72], [0, 2.48, 2.45], steel);
      const motor = this.cylinder(train, 0.68, 0.68, 1.9, [0, 1.72, 3.55], motorBlue, "z", 40);
      this.cylinder(train, 0.73, 0.73, 0.16, [0, 1.72, 2.7], darkSteel, "z");
      this.cylinder(train, 0.73, 0.73, 0.16, [0, 1.72, 4.48], darkSteel, "z");
      for (let fin = -3; fin <= 3; fin++) {
        this.box(train, [1.25, 0.035, 0.045], [0, 2.34, 3.55 + fin * 0.2], steel, false);
      }
      this.box(train, [0.32, 0.18, 0.32], [0, 2.62, 4.5], darkSteel);
      // Bearing, seal and coupling details remain visible as representative components.
      this.cylinder(train, 0.48, 0.48, 0.48, [0, 1.62, 1.12], casing, "z");
      this.cylinder(train, 0.36, 0.36, 0.22, [0, 1.62, 1.67], brass, "z");
      this.cylinder(train, 0.18, 0.18, 0.2, [0, 1.62, 2.0], steel, "z");
      // Suction/discharge elbows and headers physically meet the train nozzles.
      this.pipe(train, [
        new THREE.Vector3(-0.92, 1.5, -2.25),
        new THREE.Vector3(-1.55, 1.5, -2.25),
        new THREE.Vector3(-1.55, 1.0, -3.0),
        new THREE.Vector3(-1.55, 0.82, -5.0)
      ], 0.23, pipeMat);
      this.pipe(train, [
        new THREE.Vector3(0.92, 1.76, 0.35),
        new THREE.Vector3(1.55, 1.76, 0.35),
        new THREE.Vector3(1.55, 2.5, -0.1),
        new THREE.Vector3(1.55, 2.5, -2.0)
      ], 0.23, pipeMat);
      // Valve bodies, handwheels, flanges and supports.
      this.cylinder(train, 0.34, 0.34, 0.45, [-1.55, 1.0, -3.0], darkSteel, "z");
      this.cylinder(train, 0.12, 0.12, 0.42, [-1.55, 1.42, -3.0], brass, "y", 16);
      this.cylinder(train, 0.28, 0.28, 0.12, [-1.55, 1.65, -3.0], brass, "z", 24);
      for (const z of [-4.1, -2.1]) {
        this.box(train, [0.18, 0.62, 0.18], [-1.55, 0.58, z], darkSteel);
        this.box(train, [0.65, 0.12, 0.55], [-1.55, 0.3, z], darkSteel);
      }
      // Local instrumentation and impulse tubing.
      this.cylinder(train, 0.12, 0.12, 0.1, [0.45, 2.1, -1.7], brass, "y", 20);
      this.cylinder(train, 0.16, 0.16, 0.08, [0.45, 2.24, -1.7], steel, "y", 24);
      this.pipe(train, [
        new THREE.Vector3(0.45, 2.1, -1.7),
        new THREE.Vector3(0.72, 2.25, -1.7),
        new THREE.Vector3(0.72, 2.55, -1.7)
      ], 0.035, brass);
      // Cable tray and motor power cable.
      this.box(train, [0.28, 0.12, 5.3], [1.85, 2.85, 1.2], darkSteel);
      this.pipe(train, [
        new THREE.Vector3(1.85, 2.85, 2.7),
        new THREE.Vector3(1.35, 2.85, 3.0),
        new THREE.Vector3(0.65, 2.55, 3.55)
      ], 0.075, this.standard("#242d31", 0.2, 0.7));
      this.box(train, [0.12, 0.55, 0.12], [1.85, 2.56, -0.7], darkSteel);
      this.box(train, [0.12, 0.55, 0.12], [1.85, 2.56, 2.8], darkSteel);

      // Anchor and support plates; no dimensions or OEM tolerances are implied.
      this.box(train, [1.35, 0.12, 0.5], [0, 0.45, -1.0], steel);
      this.box(train, [1.15, 0.12, 0.5], [0, 0.45, 3.55], steel);
      if (index === 0) {
        this.registerComponent("barrel", barrel);
        this.registerComponent("bearing-housing", this.cylinder(train, 0.48, 0.48, 0.5, [0, 1.62, 1.12], casing, "z"));
        this.registerComponent("mechanical-seal", this.cylinder(train, 0.36, 0.36, 0.22, [0, 1.62, 1.67], brass, "z"));
        this.registerComponent("coupling", couplingGuard);
        this.registerComponent("motor", motor);
        this.registerComponent("cartridge", this.cylinder(train, 0.7, 0.7, 2.8, [0, 1.62, -0.95], steel, "z"));
        this.registerComponent("shaft", this.cylinder(train, 0.075, 0.075, 5.0, [0, 1.62, 1.3], steel, "z"));
        this.registerComponent("impeller-stack", this.cylinder(train, 0.5, 0.5, 1.5, [0, 1.62, -0.95], brass, "z"));
      }
    }

    // Common headers tie the three train branches into a coherent station arrangement.
    this.pipe(this.scene, [
      new THREE.Vector3(-6.05, 0.82, -5.0),
      new THREE.Vector3(-4.5, 0.82, -5.0),
      new THREE.Vector3(0, 0.82, -5.0),
      new THREE.Vector3(4.5, 0.82, -5.0),
      new THREE.Vector3(6.05, 0.82, -5.0)
    ], 0.2, pipeMat);
    this.pipe(this.scene, [
      new THREE.Vector3(-2.95, 2.5, -2.0),
      new THREE.Vector3(0, 2.5, -2.0),
      new THREE.Vector3(2.95, 2.5, -2.0)
    ], 0.2, pipeMat);
  }

  private registerComponent(id: ComponentId, mesh: THREE.Object3D): void {
    const parent = mesh.parent;
    if (!parent) return;
    const group = new THREE.Group();
    group.name = id;
    group.userData.componentId = id;
    group.position.copy(mesh.position);
    group.rotation.copy(mesh.rotation);
    group.scale.copy(mesh.scale);
    group.userData.baseZ = group.position.z;
    parent.remove(mesh);
    mesh.position.set(0, 0, 0);
    mesh.rotation.set(0, 0, 0);
    mesh.scale.set(1, 1, 1);
    group.add(mesh);
    parent.add(group);
    this.componentGroups.set(id, group);
  }

  private buildCharacters(): void {
    this.characters.push(this.createCharacter("technician", -5.6, 0, 2.5, 0.25));
    this.characters.push(this.createCharacter("mentor", 5.5, 0, 1.3, -0.35));
  }

  private createCharacter(role: "technician" | "mentor", x: number, y: number, z: number, rotation: number): CharacterRig {
    const root = new THREE.Group();
    root.position.set(x, y, z);
    root.rotation.y = rotation;
    root.scale.setScalar(0.92);
    this.scene.add(root);

    const orange = this.standard(role === "technician" ? "#d45a20" : "#c94f1e", 0.05, 0.78);
    const orangeDark = this.standard("#9e3f1c", 0.05, 0.82);
    const reflective = new THREE.MeshStandardMaterial({ color: "#e3e3d7", metalness: 0.12, roughness: 0.42 });
    const helmetMat = this.standard("#f1eee2", 0.08, 0.34);
    const bootMat = this.standard("#353a3b", 0.1, 0.86);
    const gloveMat = this.standard("#34383a", 0.05, 0.88);
    const skin = this.standard(role === "technician" ? "#bd8b70" : "#a9765f", 0.02, 0.85);
    const dark = this.standard("#25292c", 0.15, 0.72);

    const torso = new THREE.Group();
    torso.position.y = 1.36;
    root.add(torso);
    this.box(torso, [0.66, 0.82, 0.34], [0, 0, 0], orange);
    this.box(torso, [0.69, 0.12, 0.365], [0, -0.12, 0], reflective);
    this.box(torso, [0.72, 0.1, 0.38], [0, -0.42, 0], reflective);
    this.box(torso, [0.16, 0.64, 0.36], [-0.25, -0.02, 0.015], orangeDark);
    this.box(torso, [0.16, 0.64, 0.36], [0.25, -0.02, 0.015], orangeDark);
    // Jacket pockets and front closure.
    for (const side of [-1, 1]) {
      this.box(torso, [0.19, 0.22, 0.035], [side * 0.2, 0.18, 0.19], orangeDark);
      this.box(torso, [0.2, 0.035, 0.045], [side * 0.2, 0.3, 0.205], orange);
      this.box(torso, [0.17, 0.15, 0.035], [side * 0.2, -0.25, 0.19], orangeDark);
    }
    this.box(torso, [0.025, 0.72, 0.025], [0, -0.02, 0.19], orangeDark);

    this.cylinder(root, 0.105, 0.12, 0.2, [0, 1.86, 0], skin);
    const head = new THREE.Group();
    head.position.set(0, 2.08, 0);
    root.add(head);
    const face = new THREE.Mesh(new THREE.SphereGeometry(0.23, 24, 20), skin);
    face.scale.set(0.82, 1.12, 0.88);
    face.castShadow = true;
    head.add(face);
    this.box(head, [0.12, 0.035, 0.025], [-0.09, 0.045, 0.19], dark, false);
    this.box(head, [0.12, 0.035, 0.025], [0.09, 0.045, 0.19], dark, false);
    this.box(head, [0.3, 0.075, 0.045], [0, 0.02, 0.22], dark, false);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.11, 8), skin);
    nose.rotation.x = -Math.PI / 2;
    nose.position.set(0, -0.015, 0.24);
    head.add(nose);
    // Hard hat shell, brim and side profile.
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.27, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), helmetMat);
    helmet.scale.set(1.04, 0.74, 1.0);
    helmet.position.y = 0.19;
    helmet.castShadow = true;
    head.add(helmet);
    this.box(head, [0.58, 0.035, 0.42], [0, 0.12, 0.015], helmetMat);
    this.box(head, [0.48, 0.07, 0.045], [0, 0.015, 0.225], dark, false);
    // Earmuffs / helmet side clips.
    for (const side of [-1, 1]) this.box(head, [0.06, 0.14, 0.1], [side * 0.26, 0.04, 0], helmetMat);

    const leftArm = new THREE.Group();
    const rightArm = new THREE.Group();
    leftArm.position.set(-0.39, 1.66, 0);
    rightArm.position.set(0.39, 1.66, 0);
    root.add(leftArm, rightArm);
    this.buildArm(leftArm, orange, reflective, gloveMat, skin, -1);
    this.buildArm(rightArm, orange, reflective, gloveMat, skin, 1);

    const leftLeg = new THREE.Group();
    const rightLeg = new THREE.Group();
    leftLeg.position.set(-0.19, 0.98, 0);
    rightLeg.position.set(0.19, 0.98, 0);
    root.add(leftLeg, rightLeg);
    this.buildLeg(leftLeg, orange, reflective, bootMat);
    this.buildLeg(rightLeg, orange, reflective, bootMat);

    // Mentor holds a natural open-hand explanatory pose; technician keeps one hand ready to work.
    if (role === "mentor") {
      leftArm.rotation.z = 0.28;
      leftArm.rotation.x = -0.15;
      rightArm.rotation.z = -0.18;
      rightArm.rotation.x = -0.05;
    } else {
      leftArm.rotation.z = 0.78;
      leftArm.rotation.x = -0.18;
      rightArm.rotation.z = -0.08;
    }

    return { root, leftArm, rightArm, leftLeg, rightLeg, role };
  }

  private buildArm(pivot: THREE.Group, orange: THREE.Material, reflective: THREE.Material, glove: THREE.Material, skin: THREE.Material, side: number): void {
    this.cylinder(pivot, 0.13, 0.16, 0.43, [0, -0.23, 0], orange, "y", 20);
    this.cylinder(pivot, 0.115, 0.13, 0.12, [0, -0.44, 0], reflective, "y", 20);
    this.cylinder(pivot, 0.095, 0.11, 0.38, [0, -0.68, 0], orange, "y", 20);
    this.cylinder(pivot, 0.085, 0.09, 0.13, [0, -0.91, 0], reflective, "y", 20);
    this.cylinder(pivot, 0.085, 0.08, 0.13, [0, -1.03, 0], glove, "y", 16);
    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.18, 0.1), glove);
    hand.position.set(side * 0.015, -1.14, 0.015);
    hand.castShadow = true;
    pivot.add(hand);
    for (let finger = 0; finger < 4; finger++) {
      this.cylinder(pivot, 0.018, 0.022, 0.11, [side * (-0.055 + finger * 0.036), -1.25, 0.035], glove, "y", 8);
    }
    this.cylinder(pivot, 0.02, 0.025, 0.1, [side * 0.105, -1.17, 0.04], glove, "x", 8);
  }

  private buildLeg(pivot: THREE.Group, orange: THREE.Material, reflective: THREE.Material, boot: THREE.Material): void {
    this.cylinder(pivot, 0.16, 0.18, 0.52, [0, -0.27, 0], orange, "y", 20);
    this.cylinder(pivot, 0.15, 0.16, 0.12, [0, -0.56, 0], reflective, "y", 20);
    this.cylinder(pivot, 0.13, 0.15, 0.35, [0, -0.79, 0], orange, "y", 20);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.17, 0.42), boot);
    boot.position.set(0, -1.02, 0.09);
    boot.castShadow = true;
    pivot.add(boot);
  }

  setExploded(value: boolean): void {
    this.exploded = value;
    // Exploded view applies only to the first train's selected reference components.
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
    this.pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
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
          if (material instanceof THREE.MeshStandardMaterial) material.emissive.set(id === this.selected ? "#284d62" : "#000000");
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
    const elapsed = this.clock.getElapsedTime();
    for (const character of this.characters) {
      if (character.role === "technician") {
        character.leftArm.rotation.x = -0.18 + Math.sin(elapsed * 1.15) * 0.025;
        character.rightArm.rotation.x = Math.sin(elapsed * 1.15 + 1) * 0.018;
      } else {
        character.leftArm.rotation.x = -0.15 + Math.sin(elapsed * 0.7) * 0.025;
      }
    }
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  };
}
