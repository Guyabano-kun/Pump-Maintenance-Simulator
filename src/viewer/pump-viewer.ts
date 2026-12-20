import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { KTX2Loader } from "three/addons/loaders/KTX2Loader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import type { ComponentId } from "../core/domain";

export class PumpViewer {
  private readonly scene = new THREE.Scene();
  private readonly detailScene = new THREE.Scene();
  private activeScene: THREE.Scene;
  private firstTrainModel: THREE.Group | null = null;
  private detailTrainModel: THREE.Group | null = null;
  private detailViewActive = false;
  private savedPlayerPose: { position: THREE.Vector3; yaw: number; pitch: number } | null = null;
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
  private lastFrameTime = 0;
  private taskMarker: THREE.Group | null = null;
  private taskTarget = new THREE.Vector3(1.5, 0, 14.25);
  private taskTargetLabel = "Насосный агрегат";
  private inTaskZone = false;
  private readonly onTaskApproach: (near: boolean, label: string) => void;
  private readonly hallBounds = { minX: -10.65, maxX: 10.65, minZ: -20.65, maxZ: 20.65 };
  private fallbackHall: THREE.Group | null = null;
  private fallbackMentor: THREE.Group | null = null;
  private mentorActor: THREE.Group | null = null;
  private referenceAssetsLoading = false;
  private readonly motorAnchors: THREE.Group[] = [];
  private selected: ComponentId | null = null;
  private exploded = false;
  private readonly onSelect: (id: ComponentId | null) => void;

  constructor(private readonly host: HTMLElement, onSelect: (id: ComponentId | null) => void, onTaskApproach: (near: boolean, label: string) => void = () => undefined) {
    this.onSelect = onSelect;
    this.onTaskApproach = onTaskApproach;
    this.activeScene = this.scene;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    host.appendChild(this.renderer.domElement);

    this.camera.position.set(-8.5, 1.68, 18.5);
    this.camera.rotation.order = "YXZ";
    this.yaw = 0;
    this.pitch = -0.035;
    this.scene.background = new THREE.Color("#c7d0d3");
    this.scene.add(new THREE.HemisphereLight(0xeaf4ff, 0x59616a, 1.8));
    const daylight = new THREE.DirectionalLight(0xffedcf, 3.2);
    daylight.position.set(-7, 12, -8);
    daylight.castShadow = true;
    daylight.shadow.mapSize.set(1024, 1024);
    daylight.shadow.camera.left = -14;
    daylight.shadow.camera.right = 14;
    daylight.shadow.camera.top = 14;
    daylight.shadow.camera.bottom = -14;
    this.scene.add(daylight);
    const fill = new THREE.DirectionalLight(0xd6e8f5, 0.8);
    fill.position.set(8, 6, 8);
    this.scene.add(fill);

    this.fallbackHall = this.buildPumpHouse();
    this.buildInteriorWalls();
    this.buildPumpTrains();
    this.buildTaskMarker();
    this.fallbackMentor = this.buildMentor();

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

  private buildPumpHouse(): THREE.Group {
    const environment = new THREE.Group();
    // Local fallback remains available if the external CC0 hall asset cannot load.
    // Reference-led pump house: long rectangular bay, clear left access aisle,
    // three parallel pump plinths, white industrial cladding and overhead steelwork.
    const floor = this.standard("#aeb2b2", 0.08, 0.88);
    const wall = this.standard("#d8dcda", 0.12, 0.82);
    const roof = this.standard("#c6cccb", 0.22, 0.72);
    const steel = this.standard("#66737a", 0.72, 0.42);
    const glass = new THREE.MeshStandardMaterial({ color: "#b9d9e5", metalness: 0.12, roughness: 0.18, transparent: true, opacity: 0.42 });
    this.box(environment, [14, 0.22, 20], [0, -0.11, 0], floor, false);
    // Side walls with large daylight windows on the left and service panels on the right.
    this.box(environment, [0.22, 5.8, 20], [-7, 2.9, 0], wall, false);
    this.box(environment, [0.22, 5.8, 20], [7, 2.9, 0], wall, false);
    this.box(environment, [14, 5.8, 0.22], [0, 2.9, -10], wall, false);
    this.box(environment, [14, 5.8, 0.22], [0, 2.9, 10], wall, false);
    // Continuous translucent clerestory / window bays along the aisle wall.
    for (const z of [-7, -3.5, 0, 3.5, 7]) {
      this.box(environment, [0.04, 1.65, 2.35], [-6.86, 3.35, z], glass, false);
      this.box(environment, [0.08, 0.08, 2.5], [-6.8, 2.5, z], steel, false);
      this.box(environment, [0.08, 0.08, 2.5], [-6.8, 4.2, z], steel, false);
    }
    // Personnel door at the far end, with a glazed vision panel.
    this.box(environment, [1.45, 2.8, 0.08], [-4.8, 1.4, -9.84], steel, false);
    this.box(environment, [1.3, 2.65, 0.06], [-4.8, 1.35, -9.78], wall, false);
    this.box(environment, [0.42, 0.7, 0.04], [-4.8, 2.0, -9.73], glass, false);
    // Roof deck, longitudinal girders and repeated portal frames.
    this.box(environment, [14, 0.18, 20], [0, 5.85, 0], roof, false);
    for (const x of [-6.3, -3.2, 0, 3.2, 6.3]) {
      this.box(environment, [0.18, 0.22, 20], [x, 5.55, 0], steel);
      this.box(environment, [0.18, 5.55, 0.18], [x, 2.78, -9.5], steel);
      this.box(environment, [0.18, 5.55, 0.18], [x, 2.78, 9.5], steel);
      this.box(environment, [0.18, 0.18, 19], [x, 5.35, 0], steel);
    }
    for (const z of [-8, -4, 0, 4, 8]) {
      this.box(environment, [13.2, 0.12, 0.16], [0, 5.58, z], steel);
      this.box(environment, [0.12, 0.38, 0.12], [-6.3, 5.35, z], steel);
      this.box(environment, [0.12, 0.38, 0.12], [6.3, 5.35, z], steel);
    }
    // Cable ladder over the pump row and lighting fixtures.
    this.box(environment, [0.65, 0.12, 18], [4.9, 5.05, 0], steel);
    for (const z of [-7, -3, 1, 5]) {
      this.box(environment, [0.55, 0.07, 0.7], [-2.5, 5.35, z], this.standard("#f2efda", 0.05, 0.3), false);
    }
    // Long green suction/discharge headers characteristic of the supplied reference.
    // Headers are built with the equipment root so they remain visible with external hall assets.
    // Open cable trench along the left-side access route.
    this.box(environment, [0.62, 0.12, 19.4], [-6.15, 0.02, 0], steel, false);
    for (let z = -9.5; z <= 9.5; z += 0.5) this.box(environment, [0.58, 0.035, 0.035], [-6.15, 0.1, z], roof, false);
    // Sunlight entering through windows; the directional light is aligned with the window wall.
    const sun = new THREE.DirectionalLight(0xfff1d8, 2.6);
    sun.position.set(-9, 8, 2);
    sun.target.position.set(1.5, 0, -1);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    environment.add(sun, sun.target);
    this.scene.add(environment);
    return environment;
  }

  private buildInteriorWalls(): void {
    // Permanent interior enclosure remains visible even when the external hall GLB loads.
    // Dimensions follow the imported hall envelope; this is an enclosing shell, not CAD reconstruction.
    const walls = new THREE.Group();
    walls.name = "Pump house interior wall enclosure";
    const cladding = this.standard("#d5d9d7", 0.12, 0.82);
    const frame = this.standard("#68757b", 0.72, 0.42);
    const glazing = new THREE.MeshStandardMaterial({
      color: "#b9d9e5", metalness: 0.08, roughness: 0.18,
      transparent: true, opacity: 0.48
    });
    const halfX = 11.45;
    const halfZ = 21.5;
    const height = 6.2;
    // Right longitudinal wall is continuous.
    this.box(walls, [0.22, height, halfZ * 2], [halfX, height / 2, 0], cladding, false);
    // Left wall: lower/upper cladding and five glazed daylight bays.
    this.box(walls, [0.22, 2.15, halfZ * 2], [-halfX, 1.075, 0], cladding, false);
    this.box(walls, [0.22, 1.55, halfZ * 2], [-halfX, 5.425, 0], cladding, false);
    for (const z of [-16, -8, 0, 8, 16]) {
      this.box(walls, [0.12, 2.65, 0.16], [-halfX, 3.95, z - 1.75], frame, false);
      this.box(walls, [0.12, 2.65, 0.16], [-halfX, 3.95, z + 1.75], frame, false);
      this.box(walls, [0.12, 0.12, 3.5], [-halfX, 2.62, z], frame, false);
      this.box(walls, [0.12, 0.12, 3.5], [-halfX, 5.28, z], frame, false);
      this.box(walls, [0.045, 2.5, 3.35], [-halfX + 0.02, 3.95, z], glazing, false);
    }
    // Far end wall with a 1.2 m personnel-door opening.
    this.box(walls, [10.8, height, 0.22], [5.05, height / 2, -halfZ], cladding, false);
    this.box(walls, [10.8, height, 0.22], [-5.05, height / 2, -halfZ], cladding, false);
    this.box(walls, [1.0, height, 0.22], [0, height / 2, -halfZ], cladding, false);
    this.box(walls, [1.2, 0.16, 0.22], [-3.0, 2.82, -halfZ], frame, false);
    this.box(walls, [1.2, 0.16, 0.22], [-3.0, 0.08, -halfZ], frame, false);
    // Near end wall is continuous; the initial player position remains inside the room.
    this.box(walls, [halfX * 2, height, 0.22], [0, height / 2, halfZ], cladding, false);
    // Structural wall columns and roof-level perimeter beam.
    for (const z of [-20, -12, -4, 4, 12, 20]) {
      this.box(walls, [0.18, height, 0.18], [-halfX + 0.1, height / 2, z], frame);
      this.box(walls, [0.18, height, 0.18], [halfX - 0.1, height / 2, z], frame);
    }
    this.box(walls, [0.18, 0.18, halfZ * 2], [-halfX, 6.12, 0], frame);
    this.box(walls, [0.18, 0.18, halfZ * 2], [halfX, 6.12, 0], frame);
    this.scene.add(walls);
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
    equipmentRoot.name = "Four identical BB5 pump trains";
    for (let index = 0; index < 4; index++) {
      const x = 1.5;
      const train = new THREE.Group();
      train.position.set(x, 0, 14.25 - index * 9.5);
      train.scale.setScalar(0.78);
      equipmentRoot.add(train);
      if (index === 0) this.firstTrainModel = train;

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
      const suction = this.cylinder(train, 0.20, 0.20, 1.05, [-0.92, 1.62, -2.25], steel, "x");
      const discharge = this.cylinder(train, 0.20, 0.20, 1.05, [0.92, 1.62, 0.35], steel, "x");
      if (index === 0) {
        this.registerComponent("suction-nozzle", suction);
        this.registerComponent("discharge-nozzle", discharge);
      }
      this.cylinder(train, 0.52, 0.52, 0.52, [0, 1.62, 0.95], darkSteel, "z");
      this.cylinder(train, 0.39, 0.39, 0.42, [0, 1.62, 1.38], brass, "z");
      this.cylinder(train, 0.22, 0.22, 0.58, [0, 1.62, 1.87], steel, "z");
      const couplingGuard = this.box(train, [0.82, 0.62, 0.72], [0, 1.62, 2.48], brass);
      this.box(train, [0.10, 0.12, 0.62], [0, 1.94, 2.48], steel);
      const motor = new THREE.Group();
      motor.position.set(0, 1.10, 3.55);
      train.add(motor);
      this.motorAnchors.push(motor);
      const fallbackMotor = this.cylinder(motor, 0.68, 0.68, 1.9, [0, 0.52, 0], motorBlue, "z", 40);
      fallbackMotor.name = "fallback-motor-body";
      this.cylinder(motor, 0.73, 0.73, 0.16, [0, 0.52, -0.85], darkSteel, "z");
      this.cylinder(motor, 0.73, 0.73, 0.16, [0, 0.52, 0.85], darkSteel, "z");
      for (let fin = -3; fin <= 3; fin++) {
        this.box(motor, [1.25, 0.035, 0.045], [0, 1.14, fin * 0.2], steel, false);
      }
      this.box(motor, [0.32, 0.18, 0.32], [0, 1.42, 0.95], darkSteel);
      // Bearing, seal and coupling details remain visible as representative components.
      this.cylinder(train, 0.48, 0.48, 0.48, [0, 1.62, 1.12], casing, "z");
      this.cylinder(train, 0.36, 0.36, 0.22, [0, 1.62, 1.67], brass, "z");
      this.cylinder(train, 0.18, 0.18, 0.2, [0, 1.62, 2.0], steel, "z");
      // Suction/discharge elbows and headers physically meet the train nozzles.
      this.pipe(train, [
        new THREE.Vector3(-0.92, 1.62, -2.25),
        new THREE.Vector3(-1.55, 1.62, -2.25),
        new THREE.Vector3(-1.55, 1.0, -3.0),
        new THREE.Vector3(-1.55, 0.82, -5.0)
      ], 0.23, pipeMat);
      this.pipe(train, [
        new THREE.Vector3(0.92, 1.62, 0.35),
        new THREE.Vector3(1.55, 1.76, 0.35),
        new THREE.Vector3(1.55, 2.5, -0.1),
        new THREE.Vector3(1.55, 2.5, -2.0)
      ], 0.23, pipeMat);
      this.pipe(train, [
        new THREE.Vector3(-1.55, 0.82, -5.0),
        new THREE.Vector3(-1.55, 2.1, -5.0),
        new THREE.Vector3(-1.55, 3.65, -5.0)
      ], 0.18, this.standard("#145d3c", 0.58, 0.32));
      this.pipe(train, [
        new THREE.Vector3(1.55, 2.5, -2.0),
        new THREE.Vector3(1.55, 2.75, -2.0)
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
      this.box(train, [1.25, 0.72, 2.15], [0, 0.78, -0.95], darkSteel);
      this.box(train, [1.15, 0.12, 0.5], [0, 0.45, 3.55], steel);
      this.box(train, [1.0, 0.80, 1.65], [0, 0.75, 3.55], darkSteel);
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

    // Two continuous station headers; each train branch physically intersects its header.
    const greenHeader = this.standard("#145d3c", 0.62, 0.34);
    this.pipe(equipmentRoot, [
      new THREE.Vector3(-0.05, 3.65, 21.8),
      new THREE.Vector3(-0.05, 3.65, 10),
      new THREE.Vector3(-0.05, 3.65, 0),
      new THREE.Vector3(-0.05, 3.65, -10),
      new THREE.Vector3(-0.05, 3.65, -21.8)
    ], 0.42, greenHeader);
    this.pipe(equipmentRoot, [
      new THREE.Vector3(3.05, 2.75, 21.8),
      new THREE.Vector3(3.05, 2.75, 10),
      new THREE.Vector3(3.05, 2.75, 0),
      new THREE.Vector3(3.05, 2.75, -10),
      new THREE.Vector3(3.05, 2.75, -21.8)
    ], 0.32, greenHeader);
    for (const z of [-18, -9, 0, 9, 18]) {
      this.box(equipmentRoot, [0.16, 3.0, 0.16], [-0.05, 1.9, z], darkSteel);
      this.box(equipmentRoot, [0.16, 2.1, 0.16], [3.05, 1.7, z], darkSteel);
      this.box(equipmentRoot, [0.65, 0.12, 0.65], [-0.05, 0.4, z], darkSteel);
      this.box(equipmentRoot, [0.65, 0.12, 0.65], [3.05, 0.4, z], darkSteel);
    }

    this.scene.add(equipmentRoot);
    this.buildDetailedEquipmentScene();
  }


  /**
   * Close-up scene assembled from the canonical representative train.
   * The overview train and this view use the same source hierarchy; the close-up
   * is a scene instance, not a second independently authored pump geometry.
   * All dimensions are visual SIMULATOR-ASSUMPTIONS, not OEM dimensions.
   */
  private buildDetailedEquipmentScene(): void {
    this.detailScene.background = new THREE.Color("#c7d0d3");
    this.detailScene.add(new THREE.HemisphereLight(0xeaf4ff, 0x59616a, 1.9));

    const key = new THREE.DirectionalLight(0xffedcf, 3.1);
    key.position.set(-7, 12, 8);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    this.detailScene.add(key);

    const fill = new THREE.DirectionalLight(0xd6e8f5, 0.9);
    fill.position.set(8, 6, 8);
    this.detailScene.add(fill);

    const concrete = this.standard("#aeb2b2", 0.08, 0.9);
    const wall = this.standard("#d8dcda", 0.12, 0.82);
    const steel = this.standard("#66737a", 0.72, 0.42);
    const suctionGreen = this.standard("#176b43", 0.62, 0.34);
    const dischargeGreen = this.standard("#287b50", 0.62, 0.34);
    const cableMaterial = this.standard("#252d32", 0.18, 0.72);
    const marking = this.standard("#d6b64d", 0.08, 0.72);

    // Concrete floor and local equipment bay.
    this.box(this.detailScene, [18, 0.24, 25], [0, -0.12, 0], concrete, false);
    this.box(this.detailScene, [0.035, 0.012, 21], [-7.7, 0.012, 0], marking, false);
    this.box(this.detailScene, [0.035, 0.012, 21], [7.7, 0.012, 0], marking, false);

    // Reuse the same representative pump-train source used in the overview.
    this.refreshDetailedTrainClone();
    if (this.detailTrainModel) {
      // The overview layout applies a 0.78 presentation scale. The close-up
      // uses the source train's unscaled local geometry and lifts the plinth
      // clear of the floor. No geometry is dimensioned as OEM-accurate.
      this.detailTrainModel.position.set(0, 0.30, 0);
      this.detailTrainModel.scale.setScalar(1);
      this.detailTrainModel.updateMatrixWorld(true);
    }

    // Continuous suction and discharge headers. Their elevations are derived
    // from the representative branch-riser endpoints in the train hierarchy.
    const suctionY = 3.95;
    const dischargeY = 3.05;
    const headerStart = -12.0;
    const headerEnd = 12.0;
    this.pipe(this.detailScene, [
      new THREE.Vector3(-1.55, suctionY, headerStart),
      new THREE.Vector3(-1.55, suctionY, -6),
      new THREE.Vector3(-1.55, suctionY, 0),
      new THREE.Vector3(-1.55, suctionY, 6),
      new THREE.Vector3(-1.55, suctionY, headerEnd)
    ], 0.34, suctionGreen);
    this.pipe(this.detailScene, [
      new THREE.Vector3(1.55, dischargeY, headerStart),
      new THREE.Vector3(1.55, dischargeY, -6),
      new THREE.Vector3(1.55, dischargeY, 0),
      new THREE.Vector3(1.55, dischargeY, 6),
      new THREE.Vector3(1.55, dischargeY, headerEnd)
    ], 0.28, dischargeGreen);

    // Representative flanged wall penetrations. The wall is split around the
    // two sleeves so that the pipes visibly pass through it rather than stop
    // against a solid wall or float in front of it.
    const wallZ = -10.75;
    this.box(this.detailScene, [5.0, 6.2, 0.24], [-4.5, 3.1, wallZ], wall, false);
    this.box(this.detailScene, [2.0, 6.2, 0.24], [6.0, 3.1, wallZ], wall, false);
    // Central process-pipe penetration zone.
    this.box(this.detailScene, [5.0, 1.0, 0.24], [0, 5.7, wallZ], wall, false);
    this.box(this.detailScene, [5.0, 1.0, 0.24], [0, 0.5, wallZ], wall, false);
    // Separate cable-tray penetration zone on the motor side.
    this.box(this.detailScene, [2.5, 1.0, 0.24], [3.75, 5.7, wallZ], wall, false);
    this.box(this.detailScene, [2.5, 1.0, 0.24], [3.75, 0.5, wallZ], wall, false);

    for (const [x, y, radius] of [
      [-1.55, suctionY, 0.42],
      [1.55, dischargeY, 0.36]
    ] as const) {
      this.cylinder(this.detailScene, radius, radius, 0.5, [x, y, wallZ], steel, "z", 40);
      this.cylinder(this.detailScene, radius * 0.76, radius * 0.76, 0.54, [x, y, wallZ], concrete, "z", 40);
      // Visible flange ring at the process-side face.
      this.cylinder(this.detailScene, radius * 1.18, radius * 1.18, 0.12, [x, y, wallZ + 0.33], steel, "z", 40);
      for (let bolt = 0; bolt < 8; bolt++) {
        const angle = (Math.PI * 2 * bolt) / 8;
        this.cylinder(
          this.detailScene, 0.035, 0.035, 0.14,
          [x + Math.cos(angle) * radius * 0.98, y + Math.sin(angle) * radius * 0.98, wallZ + 0.34],
          marking, "z", 10
        );
      }
    }

    // Pipe shoes and support frames. These are visual support concepts only;
    // actual support loads, spans and thermal flexibility are not modelled.
    for (const z of [-8.2, 8.2]) {
      for (const [x, y, width] of [
        [-1.55, suctionY, 0.72],
        [1.55, dischargeY, 0.62]
      ] as const) {
        this.box(this.detailScene, [0.16, y - 0.78, 0.16], [x, (y + 0.78) / 2, z], steel);
        this.box(this.detailScene, [width, 0.12, 0.62], [x, y - 0.18, z], steel);
        this.box(this.detailScene, [0.72, 0.12, 0.72], [x, 0.36, z], steel);
      }
    }

    // Cable ladder on the motor side, supported independently of the process
    // piping. A continuous cable route connects the motor terminal area to
    // the tray and continues through a separate wall penetration.
    const trayX = 3.65;
    const trayY = 4.65;
    this.box(this.detailScene, [0.82, 0.10, 22], [trayX, trayY, 0], steel, false);
    this.box(this.detailScene, [0.10, 0.16, 22], [trayX - 0.36, trayY + 0.10, 0], steel, false);
    this.box(this.detailScene, [0.10, 0.16, 22], [trayX + 0.36, trayY + 0.10, 0], steel, false);
    for (let z = -10.5; z <= 10.5; z += 0.65) {
      this.box(this.detailScene, [0.72, 0.035, 0.045], [trayX, trayY + 0.08, z], concrete, false);
    }
    for (const z of [-8.5, -2.8, 2.8, 8.5]) {
      this.box(this.detailScene, [0.12, trayY - 0.48, 0.12], [trayX, (trayY + 0.48) / 2, z], steel);
      this.box(this.detailScene, [0.58, 0.12, 0.58], [trayX, 0.36, z], steel);
    }

    // Motor cable termination / local junction box, then a routed cable up to
    // the ladder. This is a visual training representation, not a wiring design.
    this.box(this.detailScene, [0.48, 0.34, 0.38], [0.72, 2.85, 3.55], steel);
    this.pipe(this.detailScene, [
      new THREE.Vector3(0.72, 2.85, 3.55),
      new THREE.Vector3(1.15, 3.0, 3.55),
      new THREE.Vector3(1.55, 3.55, 3.55),
      new THREE.Vector3(2.15, 4.15, 3.55),
      new THREE.Vector3(trayX, trayY, 3.55)
    ], 0.075, cableMaterial);
    this.pipe(this.detailScene, [
      new THREE.Vector3(trayX, trayY, 3.55),
      new THREE.Vector3(trayX, trayY, 0),
      new THREE.Vector3(trayX, trayY, -6),
      new THREE.Vector3(trayX, trayY, wallZ)
    ], 0.065, cableMaterial);

    // Separate cable-wall sleeve, positioned above and clear of process sleeves.
    this.cylinder(this.detailScene, 0.16, 0.16, 0.5, [trayX, trayY, wallZ], steel, "z", 24);
    this.cylinder(this.detailScene, 0.10, 0.10, 0.54, [trayX, trayY, wallZ], cableMaterial, "z", 24);

    // Camera-facing orientation markers and modest local lighting context.
    this.box(this.detailScene, [0.8, 0.025, 0.08], [0, 0.02, 10.8], marking, false);
  }

  private refreshDetailedTrainClone(): void {
    if (!this.firstTrainModel) return;
    if (this.detailTrainModel) this.detailScene.remove(this.detailTrainModel);
    this.detailTrainModel = this.firstTrainModel.clone(true);
    this.detailTrainModel.name = "WNC-REP-001 canonical train instance — detail view";
    this.detailTrainModel.position.set(0, 0.30, 0);
    this.detailTrainModel.scale.setScalar(1);
    this.detailScene.add(this.detailTrainModel);
  }

  enterDetailedEquipmentView(): void {
    if (this.detailViewActive) return;
    this.savedPlayerPose = {
      position: this.camera.position.clone(),
      yaw: this.yaw,
      pitch: this.pitch
    };
    this.detailViewActive = true;
    this.activeScene = this.detailScene;
    this.keys.clear();
    this.camera.position.set(10.5, 7.0, 11.5);
    this.camera.lookAt(0, 2.0, 0);
    this.camera.rotation.order = "YXZ";
    this.yaw = this.camera.rotation.y;
    this.pitch = this.camera.rotation.x;
    this.resize();
  }

  returnToPumpHouseView(): void {
    if (!this.detailViewActive) return;
    this.detailViewActive = false;
    this.activeScene = this.scene;
    if (this.savedPlayerPose) {
      this.camera.position.copy(this.savedPlayerPose.position);
      this.yaw = this.savedPlayerPose.yaw;
      this.pitch = this.savedPlayerPose.pitch;
      this.camera.rotation.set(this.pitch, this.yaw, 0, "YXZ");
    }
    this.savedPlayerPose = null;
    this.resize();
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

  private buildTaskMarker(): void {
    const marker = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.055, 8, 48), new THREE.MeshBasicMaterial({ color: 0xffc857 }));
    ring.rotation.x = Math.PI / 2;
    marker.add(ring);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.8, 8), new THREE.MeshBasicMaterial({ color: 0xffc857, transparent: true, opacity: 0.65 }));
    beam.position.y = 1.0; marker.add(beam);
    marker.position.set(this.taskTarget.x, 0.06, this.taskTarget.z);
    this.taskMarker = marker; this.scene.add(marker);
  }

  setTaskTarget(label: string): void { this.taskTargetLabel = label; if (this.taskMarker) this.taskMarker.visible = true; }

  private buildMentor(): THREE.Group {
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
    return mentor;
  }

  private async loadReferenceAssets(): Promise<void> {
    const ktx2 = new KTX2Loader()
      .setTranscoderPath("https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/libs/basis/")
      .detectSupport(this.renderer);
    const loader = new GLTFLoader();
    loader.setKTX2Loader(ktx2);
    loader.setMeshoptDecoder(MeshoptDecoder);

    // CC0 industrial hall by tevy. Pinned version; dimensions 25.3 × 12.4 × 46.35 m.
    try {
      const hall = await loader.loadAsync("https://tevy.dev/models/factory-hall/v1/lod0.glb");
      const model = hall.scene;
      const bounds = new THREE.Box3().setFromObject(model);
      const center = bounds.getCenter(new THREE.Vector3());
      model.position.x -= center.x;
      model.position.z -= center.z;
      model.position.y -= bounds.min.y;
      model.traverse(object => {
        if (object instanceof THREE.Mesh) {
          object.castShadow = false;
          object.receiveShadow = true;
        }
      });
      this.scene.add(model);
      if (this.fallbackHall) this.fallbackHall.visible = false;
    } catch (error) {
      console.warn("External factory hall unavailable; using built-in fallback.", error);
    }

    // CC0 industrial worker by Mint. Static mentor figure, normalized to 1.80 m.
    try {
      const worker = await loader.loadAsync("https://cdn.mint.gg/owned-artifacts/85fceb78f30f3ec86fb6c2596d733cc5a840ecd98771872600dc1bb584a263e9");
      const model = worker.scene;
      const bounds = new THREE.Box3().setFromObject(model);
      const height = bounds.getSize(new THREE.Vector3()).y;
      model.scale.setScalar(1.8 / height);
      const scaledBounds = new THREE.Box3().setFromObject(model);
      model.position.y -= scaledBounds.min.y;
      model.position.set(-4.8, model.position.y, 11.5);
      model.rotation.y = -0.5;
      model.traverse(object => {
        if (object instanceof THREE.Mesh) object.castShadow = true;
      });
      this.scene.add(model);
      if (this.fallbackMentor) this.fallbackMentor.visible = false;
    } catch (error) {
      console.warn("External mentor model unavailable; using built-in fallback.", error);
    }

    // CC0 motor asset by Mint. The pump remains the simulator's representative BB5 geometry;
    // this imported motor replaces only the simplified driver mesh.
    try {
      const motorAsset = await loader.loadAsync("https://cdn.mint.gg/owned-artifacts/3ce45967c01bfeb56b8a2ba29edc9f17bbe6df62f0026a142a6bfe3cb500f574");
      this.motorAnchors.forEach(anchor => {
        const model = motorAsset.scene.clone(true);
        const bounds = new THREE.Box3().setFromObject(model);
        const center = bounds.getCenter(new THREE.Vector3());
        model.position.set(-center.x, -bounds.min.y, -center.z);
        model.traverse(object => {
          if (object instanceof THREE.Mesh) {
            object.castShadow = false;
            object.receiveShadow = true;
          }
        });
        anchor.children.forEach(child => { if (child.name === "fallback-motor-body" || child.name === "") child.visible = false; });
        anchor.add(model);
      });
      this.refreshDetailedTrainClone();
    } catch (error) {
      console.warn("External motor model unavailable; keeping representative driver geometry.", error);
    }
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
    if (!this.referenceAssetsLoading) {
      this.referenceAssetsLoading = true;
      void this.loadReferenceAssets();
    }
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
    const code = event.code;
    if (["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","KeyW","KeyA","KeyS","KeyD","KeyQ","KeyE","ShiftLeft","ShiftRight"].includes(code)) {
      event.preventDefault();
      this.keys.add(code);
    }
  };

  private handleKeyUp = (event: KeyboardEvent): void => { this.keys.delete(event.code); };

  private clearKeys = (): void => {
    this.keys.clear();
  };

  private updatePlayer(delta: number): void {
    const forwardInput = Number(this.keys.has("ArrowUp") || this.keys.has("KeyW")) - Number(this.keys.has("ArrowDown") || this.keys.has("KeyS"));
    const sideInput = Number(this.keys.has("ArrowRight") || this.keys.has("KeyD")) - Number(this.keys.has("ArrowLeft") || this.keys.has("KeyA"));
    const turnInput = Number(this.keys.has("KeyE")) - Number(this.keys.has("KeyQ"));
    if (turnInput !== 0) {
      this.yaw -= turnInput * 1.8 * delta;
      this.camera.rotation.set(this.pitch, this.yaw, 0, "YXZ");
    }
    const input = new THREE.Vector3(sideInput, 0, -forwardInput);
    const moving = input.lengthSq() > 0;
    if (moving) {
      input.normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), this.yaw);
      const running = this.keys.has("ShiftLeft") || this.keys.has("ShiftRight");
      const moveSpeed = running ? 5.2 : 2.4;
      const next = this.camera.position.clone().addScaledVector(input, moveSpeed * delta);
      next.x = THREE.MathUtils.clamp(next.x, this.hallBounds.minX, this.hallBounds.maxX);
      next.z = THREE.MathUtils.clamp(next.z, this.hallBounds.minZ, this.hallBounds.maxZ);
      // Maintain the left-side access aisle; do not allow walking through the pump plinths.
      const insideEquipment = next.x > -0.4 && next.x < 4.5 && [14.25, 4.75, -4.75, -14.25].some(z => Math.abs(next.z - z) < 4.35);
      if (!insideEquipment) this.camera.position.set(next.x, 1.68, next.z);
      this.walkPhase += delta * (running ? 14 : 8.5);
    }
    const running = this.keys.has("ShiftLeft") || this.keys.has("ShiftRight");
    const stride = moving ? Math.sin(this.walkPhase) : 0;
    this.leftHand.position.y = -0.04 + stride * 0.035 + this.actionPulse * 0.12;
    this.rightHand.position.y = -0.04 - stride * 0.035 + this.actionPulse * 0.12;
    this.leftHand.rotation.x = (moving ? Math.sin(this.walkPhase) * 0.12 : 0) - this.actionPulse * 0.7;
    this.rightHand.rotation.x = (moving ? -Math.sin(this.walkPhase) * 0.12 : 0) - this.actionPulse * 0.7;
    this.actionPulse = Math.max(0, this.actionPulse - delta * 2.4);
    this.hands.position.y = -0.04 + (moving ? Math.abs(Math.sin(this.walkPhase * 2)) * (running ? 0.035 : 0.018) : 0);
    this.updateMentorFollow(delta, moving);
    this.host.dataset.playerX = this.camera.position.x.toFixed(2);
    this.host.dataset.playerZ = this.camera.position.z.toFixed(2);
    this.host.dataset.playerKeys = [...this.keys].join(",");
    const distanceToTask = Math.hypot(this.camera.position.x - this.taskTarget.x, this.camera.position.z - this.taskTarget.z);
    const near = distanceToTask <= 3.6;
    if (near !== this.inTaskZone) { this.inTaskZone = near; this.onTaskApproach(near, this.taskTargetLabel); }
    if (this.taskMarker) { this.taskMarker.position.y = 0.06 + Math.sin(performance.now() * 0.003) * 0.06; }
  }

  private updateMentorFollow(delta: number, playerMoving: boolean): void {
    if (!this.mentorActor) return;
    const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const desired = this.camera.position.clone().addScaledVector(forward, -2.2);
    desired.x = THREE.MathUtils.clamp(desired.x, this.hallBounds.minX + 1.0, this.hallBounds.maxX - 1.0);
    desired.z = THREE.MathUtils.clamp(desired.z, this.hallBounds.minZ + 1.0, this.hallBounds.maxZ - 1.0);
    const dx = desired.x - this.mentorActor.position.x;
    const dz = desired.z - this.mentorActor.position.z;
    const distance = Math.hypot(dx, dz);
    if (distance > 0.85) {
      const followSpeed = Math.min(4.8, distance * 2.0);
      const step = Math.min(distance, followSpeed * delta);
      this.mentorActor.position.x += dx / distance * step;
      this.mentorActor.position.z += dz / distance * step;
      this.mentorActor.rotation.y = Math.atan2(dx, dz);
    } else if (!playerMoving) {
      const faceX = this.camera.position.x - this.mentorActor.position.x;
      const faceZ = this.camera.position.z - this.mentorActor.position.z;
      this.mentorActor.rotation.y = Math.atan2(faceX, faceZ);
    }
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

  dispose(): void {
    window.removeEventListener("keydown", this.handleKeyDown);
    window.removeEventListener("keyup", this.handleKeyUp);
    window.removeEventListener("blur", this.clearKeys);
    window.removeEventListener("resize", this.resize);
    document.removeEventListener("mousemove", this.handleMouseMove);
    document.removeEventListener("pointerlockchange", this.handlePointerLockChange);
    this.renderer.dispose();
  }

  private resize = (): void => {
    const width = Math.max(1, this.host.clientWidth);
    const height = Math.max(1, this.host.clientHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  private animate = (time = 0): void => {
    requestAnimationFrame(this.animate);
    if (time - this.lastFrameTime < 33) return;
    this.lastFrameTime = time;
    const delta = Math.min(this.clock.getDelta(), 0.05);
    if (!this.detailViewActive) this.updatePlayer(delta);
    this.renderer.render(this.activeScene, this.camera);
  };
}
