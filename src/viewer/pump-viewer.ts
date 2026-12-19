import * as THREE from "three";
import type { ComponentId } from "../core/domain";

export class PumpViewer {
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  private readonly renderer: THREE.WebGLRenderer;
  private readonly componentGroups = new Map<ComponentId, THREE.Group>();
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2();
  private readonly clock = new THREE.Clock();
  private readonly keys = new Set<string>();
  private yaw = 0;
  private pitch = -0.04;
  private pointerLocked = false;
  private readonly hands = new THREE.Group();
  private readonly leftHand = new THREE.Group();
  private readonly rightHand = new THREE.Group();
  private walkPhase = 0;
  private actionPulse = 0;
  private readonly hallBounds = { minX: -5.8, maxX: 5.8, minZ: -8.7, maxZ: 8.7 };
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

    this.camera.position.set(-3.9, 1.68, 7.6);
    this.camera.rotation.order = "YXZ";
    this.yaw = 0;
    this.pitch = -0.035;
    this.scene.background = new THREE.Color("#c7d0d3");
    this.scene.add(new THREE.HemisphereLight(0xeaf4ff, 0x59616a, 1.8));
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
    this.buildMentor();
    this.buildFirstPersonArms();
    this.renderer.domElement.addEventListener("pointerdown", this.handlePointer);
    this.renderer.domElement.addEventListener("click", this.requestPointerLock);
    document.addEventListener("pointerlockchange", this.handlePointerLockChange);
    document.addEventListener("mousemove", this.handleMouseMove);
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

  private buildPumpHouse(): void {
    // Reference-led pump house: long rectangular bay, clear left access aisle,
    // three parallel pump plinths, white industrial cladding and overhead steelwork.
    const floor = this.standard("#aeb2b2", 0.08, 0.88);
    const wall = this.standard("#d8dcda", 0.12, 0.82);
    const roof = this.standard("#c6cccb", 0.22, 0.72);
    const steel = this.standard("#66737a", 0.72, 0.42);
    const glass = new THREE.MeshStandardMaterial({ color: "#b9d9e5", metalness: 0.12, roughness: 0.18, transparent: true, opacity: 0.42 });
    const green = this.standard("#145d3c", 0.58, 0.32);
    this.box(this.scene, [14, 0.22, 20], [0, -0.11, 0], floor, false);
    // Side walls with large daylight windows on the left and service panels on the right.
    this.box(this.scene, [0.22, 5.8, 20], [-7, 2.9, 0], wall, false);
    this.box(this.scene, [0.22, 5.8, 20], [7, 2.9, 0], wall, false);
    this.box(this.scene, [14, 5.8, 0.22], [0, 2.9, -10], wall, false);
    this.box(this.scene, [14, 5.8, 0.22], [0, 2.9, 10], wall, false);
    // Continuous translucent clerestory / window bays along the aisle wall.
    for (const z of [-7, -3.5, 0, 3.5, 7]) {
      this.box(this.scene, [0.04, 1.65, 2.35], [-6.86, 3.35, z], glass, false);
      this.box(this.scene, [0.08, 0.08, 2.5], [-6.8, 2.5, z], steel, false);
      this.box(this.scene, [0.08, 0.08, 2.5], [-6.8, 4.2, z], steel, false);
    }
    // Personnel door at the far end, with a glazed vision panel.
    this.box(this.scene, [1.45, 2.8, 0.08], [-4.8, 1.4, -9.84], steel, false);
    this.box(this.scene, [1.3, 2.65, 0.06], [-4.8, 1.35, -9.78], wall, false);
    this.box(this.scene, [0.42, 0.7, 0.04], [-4.8, 2.0, -9.73], glass, false);
    // Roof deck, longitudinal girders and repeated portal frames.
    this.box(this.scene, [14, 0.18, 20], [0, 5.85, 0], roof, false);
    for (const x of [-6.3, -3.2, 0, 3.2, 6.3]) {
      this.box(this.scene, [0.18, 0.22, 20], [x, 5.55, 0], steel);
      this.box(this.scene, [0.18, 5.55, 0.18], [x, 2.78, -9.5], steel);
      this.box(this.scene, [0.18, 5.55, 0.18], [x, 2.78, 9.5], steel);
      this.box(this.scene, [0.18, 0.18, 19], [x, 5.35, 0], steel);
    }
    for (const z of [-8, -4, 0, 4, 8]) {
      this.box(this.scene, [13.2, 0.12, 0.16], [0, 5.58, z], steel);
      this.box(this.scene, [0.12, 0.38, 0.12], [-6.3, 5.35, z], steel);
      this.box(this.scene, [0.12, 0.38, 0.12], [6.3, 5.35, z], steel);
    }
    // Cable ladder over the pump row and lighting fixtures.
    this.box(this.scene, [0.65, 0.12, 18], [4.9, 5.05, 0], steel);
    for (const z of [-7, -3, 1, 5]) {
      this.box(this.scene, [0.55, 0.07, 0.7], [-2.5, 5.35, z], this.standard("#f2efda", 0.05, 0.3), false);
    }
    // Long green suction/discharge headers characteristic of the supplied reference.
    this.pipe(this.scene, [new THREE.Vector3(1.3, 3.65, 9.2), new THREE.Vector3(1.3, 3.65, 5), new THREE.Vector3(1.3, 3.65, 0), new THREE.Vector3(1.3, 3.65, -5), new THREE.Vector3(1.3, 3.65, -9.2)], 0.42, green);
    this.pipe(this.scene, [new THREE.Vector3(3.0, 2.75, 9.2), new THREE.Vector3(3.0, 2.75, 5), new THREE.Vector3(3.0, 2.75, 0), new THREE.Vector3(3.0, 2.75, -5), new THREE.Vector3(3.0, 2.75, -9.2)], 0.32, green);
    // Open cable trench along the left-side access route.
    this.box(this.scene, [0.62, 0.12, 19.4], [-6.15, 0.02, 0], steel, false);
    for (let z = -9.5; z <= 9.5; z += 0.5) this.box(this.scene, [0.58, 0.035, 0.035], [-6.15, 0.1, z], roof, false);
    // Sunlight entering through windows; the directional light is aligned with the window wall.
    const sun = new THREE.DirectionalLight(0xfff1d8, 2.6);
    sun.position.set(-9, 8, 2);
    sun.target.position.set(1.5, 0, -1);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    this.scene.add(sun, sun.target);
  }

  private buildPumpTrains(): void {
    const casing = this.standard("#718795", 0.72, 0.34);
    const steel = this.standard("#aebbc1", 0.82, 0.28);
    const darkSteel = this.standard("#435762", 0.72, 0.4);
    const motorBlue = this.standard("#315f7a", 0.52, 0.42);
    const brass = this.standard("#b68a4f", 0.72, 0.32);
    const pipeMat = this.standard("#788f99", 0.68, 0.38);
    const concrete = this.standard("#8b8d89", 0.05, 0.9);

    const equipmentRoot = new THREE.Group();
    equipmentRoot.name = "Three pump trains";
    for (let index = 0; index < 3; index++) {
      const x = 2.15;
      const train = new THREE.Group();
      train.position.set(x, 0, 5.0 - index * 5.0);
      train.scale.setScalar(0.55);
      equipmentRoot.add(train);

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
      this.pipe(train, [
        new THREE.Vector3(-1.55, 0.82, -5.0),
        new THREE.Vector3(-1.55, 2.1, -5.0),
        new THREE.Vector3(-1.55, 6.64, -5.0)
      ], 0.18, this.standard("#145d3c", 0.58, 0.32));
      this.pipe(train, [
        new THREE.Vector3(1.55, 2.5, -2.0),
        new THREE.Vector3(1.55, 5.0, -2.0)
      ], 0.18, this.standard("#145d3c", 0.58, 0.32));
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
    this.pipe(equipmentRoot, [
      new THREE.Vector3(-6.05, 0.82, -5.0),
      new THREE.Vector3(-4.5, 0.82, -5.0),
      new THREE.Vector3(0, 0.82, -5.0),
      new THREE.Vector3(4.5, 0.82, -5.0),
      new THREE.Vector3(6.05, 0.82, -5.0)
    ], 0.2, pipeMat);

    this.scene.add(equipmentRoot);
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

  private buildMentor(): void {
    const mentor = new THREE.Group();
    mentor.name = "Mentor technician";
    const orange = this.standard("#d96a20", 0.04, 0.78);
    const dark = this.standard("#33383b", 0.08, 0.86);
    const reflective = this.standard("#e3e5dc", 0.1, 0.5);
    const skin = this.standard("#bd896b", 0.02, 0.88);
    const helmet = this.standard("#e9e9e2", 0.04, 0.42);
    const boot = this.standard("#34383b", 0.04, 0.88);
    const capsule = (parent: THREE.Object3D, radius: number, length: number, material: THREE.Material, position: [number,number,number], rotation: [number,number,number] = [0,0,0]) => {
      const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(radius, length, 6, 12), material);
      mesh.position.set(...position);
      mesh.rotation.set(...rotation);
      mesh.castShadow = true;
      parent.add(mesh);
      return mesh;
    };
    // Adult human proportions: total height approximately 1.80 m.
    capsule(mentor, 0.24, 0.52, orange, [0, 1.17, 0]);
    this.box(mentor, [0.49, 0.07, 0.29], [0, 1.13, 0], reflective);
    capsule(mentor, 0.085, 0.32, orange, [-0.31, 1.2, 0], [0,0,-0.12]);
    capsule(mentor, 0.085, 0.32, orange, [0.31, 1.2, 0], [0,0,0.12]);
    capsule(mentor, 0.075, 0.24, dark, [-0.32, 0.91, 0]);
    capsule(mentor, 0.075, 0.24, dark, [0.32, 0.91, 0]);
    this.box(mentor, [0.17, 0.11, 0.28], [-0.32, 0.76, 0.05], boot);
    this.box(mentor, [0.17, 0.11, 0.28], [0.32, 0.76, 0.05], boot);
    capsule(mentor, 0.075, 0.32, orange, [-0.29, 1.55, 0], [0,0,0.2]);
    capsule(mentor, 0.075, 0.32, orange, [0.29, 1.55, 0], [0,0,-0.2]);
    capsule(mentor, 0.055, 0.11, skin, [-0.34, 1.32, -0.01]);
    capsule(mentor, 0.055, 0.11, skin, [0.34, 1.32, -0.01]);
    capsule(mentor, 0.105, 0.14, skin, [0, 1.78, 0]);
    this.cylinder(mentor, 0.14, 0.14, 0.13, [0, 1.91, 0], helmet, "y", 24);
    this.cylinder(mentor, 0.19, 0.19, 0.045, [0, 1.88, 0], helmet, "y", 24);
    mentor.position.set(-0.8, 0, -2.1);
    mentor.rotation.y = Math.PI * 0.88;
    this.scene.add(mentor);
  }

  private buildFirstPersonArms(): void {
    const sleeve = this.standard("#e87524", 0.05, 0.78);
    const reflective = this.standard("#e5e7df", 0.15, 0.42);
    const glove = this.standard("#34383a", 0.05, 0.9);
    const skin = this.standard("#b9825e", 0.05, 0.8);
    const makeArm = (side: -1 | 1): THREE.Group => {
      const arm = new THREE.Group();
      arm.position.set(side * 0.34, -0.29, -0.48);
      arm.rotation.z = side * -0.12;
      const upper = this.box(arm, [0.19, 0.46, 0.2], [0, -0.22, 0], sleeve);
      upper.rotation.z = side * -0.1;
      this.box(arm, [0.205, 0.075, 0.21], [0, -0.39, 0], reflective);
      this.box(arm, [0.16, 0.23, 0.17], [0, -0.53, -0.015], sleeve);
      this.box(arm, [0.17, 0.16, 0.18], [0, -0.69, -0.045], glove);
      this.box(arm, [0.12, 0.12, 0.06], [side * 0.015, -0.68, -0.14], skin);
      return arm;
    };
    this.leftHand.add(makeArm(-1));
    this.rightHand.add(makeArm(1));
    this.hands.add(this.leftHand, this.rightHand);
    this.hands.position.set(0, -0.04, 0);
    this.camera.add(this.hands);
    this.scene.add(this.camera);
  }

  private requestPointerLock = (): void => {
    if (document.pointerLockElement !== this.renderer.domElement) this.renderer.domElement.requestPointerLock();
  };

  private handlePointerLockChange = (): void => {
    this.pointerLocked = document.pointerLockElement === this.renderer.domElement;
  };

  private handleMouseMove = (event: MouseEvent): void => {
    if (!this.pointerLocked) return;
    this.yaw -= event.movementX * 0.0022;
    this.pitch = THREE.MathUtils.clamp(this.pitch - event.movementY * 0.0018, -1.05, 0.8);
    this.camera.rotation.set(this.pitch, this.yaw, 0, "YXZ");
  };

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
    const forwardInput = Number(this.keys.has("arrowup") || this.keys.has("w")) - Number(this.keys.has("arrowdown") || this.keys.has("s"));
    const sideInput = Number(this.keys.has("arrowright") || this.keys.has("d")) - Number(this.keys.has("arrowleft") || this.keys.has("a"));
    const input = new THREE.Vector3(sideInput, 0, -forwardInput);
    const moving = input.lengthSq() > 0;
    if (moving) {
      input.normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), this.yaw);
      const next = this.camera.position.clone().addScaledVector(input, 2.4 * delta);
      next.x = THREE.MathUtils.clamp(next.x, this.hallBounds.minX, this.hallBounds.maxX);
      next.z = THREE.MathUtils.clamp(next.z, this.hallBounds.minZ, this.hallBounds.maxZ);
      // Maintain the left-side access aisle; do not allow walking through the pump plinths.
      const insideEquipment = next.x > 0.25 && next.x < 4.15 && Math.abs(next.z) < 7.7;
      if (!insideEquipment) this.camera.position.set(next.x, 1.68, next.z);
      this.walkPhase += delta * 8.5;
    }
    const stride = moving ? Math.sin(this.walkPhase) : 0;
    this.leftHand.position.y = -0.04 + stride * 0.035 + this.actionPulse * 0.12;
    this.rightHand.position.y = -0.04 - stride * 0.035 + this.actionPulse * 0.12;
    this.leftHand.rotation.x = (moving ? Math.sin(this.walkPhase) * 0.12 : 0) - this.actionPulse * 0.7;
    this.rightHand.rotation.x = (moving ? -Math.sin(this.walkPhase) * 0.12 : 0) - this.actionPulse * 0.7;
    this.actionPulse = Math.max(0, this.actionPulse - delta * 2.4);
    this.hands.position.y = -0.04 + (moving ? Math.abs(Math.sin(this.walkPhase * 2)) * 0.018 : 0);
  }

  performActionAnimation(): void {
    this.actionPulse = 1;
    this.leftHand.rotation.x = -0.65;
    this.rightHand.rotation.x = -0.65;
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
    if (this.pointerLocked) return;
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
    this.renderer.render(this.scene, this.camera);
  };
}
