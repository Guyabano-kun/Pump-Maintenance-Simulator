import "./style.css";
import { REPRESENTATIVE_WNC, type ComponentId, type MaintenanceAction } from "./core/domain";
import { EquipmentStateEngine } from "./core/state-engine";
import { ISOLATION_TASKS } from "./core/maintenance-engine";
import { FIRST_ISOLATION_SCENARIO } from "./scenarios/first-isolation";
import { PumpViewer } from "./viewer/pump-viewer";

const app = document.querySelector<HTMLDivElement>("#app");
if (!app) throw new Error("Application root #app not found");

const engine = new EquipmentStateEngine();
let selectedComponent: ComponentId | null = null;

app.innerHTML = `
  <header class="topbar">
    <div><div class="eyebrow">INDUSTRIAL MAINTENANCE TRAINING</div><h1>WNC Pump Simulator</h1></div>
    <div class="status-pill"><span class="status-dot"></span><span id="state-label">OPERATING</span></div>
  </header>
  <main class="layout">
    <section class="viewport-panel">
      <div class="panel-heading"><div><span class="eyebrow">3D EQUIPMENT VIEW</span><h2>Representative WNC / BB5</h2></div><button id="explode-btn" class="secondary">Exploded view</button></div>
      <div id="viewer" class="viewer"></div>
      <div class="viewer-foot"><span>Drag to orbit · Scroll to zoom · Select a component</span><span class="model-tag">SIMULATOR ASSUMPTION MODEL</span></div>
      <div class="component-card" id="component-card"><strong>Select a component</strong><p>Component information will appear here.</p></div>
    </section>
    <aside class="work-panel">
      <div class="scenario-head"><span class="eyebrow">ACTIVE SCENARIO · ${FIRST_ISOLATION_SCENARIO.id}</span><h2>${FIRST_ISOLATION_SCENARIO.title}</h2><p>${FIRST_ISOLATION_SCENARIO.objective}</p></div>
      <div class="safety-banner"><strong>Safety boundary</strong><p>This is a learning simulator, not an approved site procedure. Always follow the applicable site isolation and work-control procedures.</p></div>
      <div class="section-title"><h3>Maintenance sequence</h3><span id="progress">0 / ${ISOLATION_TASKS.length}</span></div>
      <div id="tasks" class="task-list"></div>
      <div id="feedback" class="feedback" aria-live="polite">Start by stopping the pump.</div>
      <div class="action-row"><button id="reset-btn" class="secondary">Reset scenario</button></div>
      <div class="section-title"><h3>Event log</h3></div>
      <div id="event-log" class="event-log">No actions recorded.</div>
    </aside>
  </main>
  <footer><span>Configuration: WNC-REP-001 · Family-level representative model</span><span>Expert mode: blocked pending unit-specific OEM data</span></footer>
`;

const viewerHost = document.querySelector<HTMLElement>("#viewer")!;
const viewer = new PumpViewer(viewerHost, id => {
  selectedComponent = id;
  renderComponent();
});
const stateLabel = document.querySelector<HTMLElement>("#state-label")!;
const tasksHost = document.querySelector<HTMLElement>("#tasks")!;
const feedback = document.querySelector<HTMLElement>("#feedback")!;
const eventLog = document.querySelector<HTMLElement>("#event-log")!;
const progress = document.querySelector<HTMLElement>("#progress")!;

function renderComponent(): void {
  const host = document.querySelector<HTMLElement>("#component-card")!;
  if (!selectedComponent) {
    host.innerHTML = "<strong>Select a component</strong><p>Component information will appear here.</p>";
    return;
  }
  const item = REPRESENTATIVE_WNC.components.find(component => component.id === selectedComponent);
  if (!item) return;
  host.innerHTML = `<div class="component-title"><strong>${item.name}</strong><span class="evidence ${item.evidence.toLowerCase()}">${item.evidence.replaceAll("_", " ")}</span></div><p>${item.description}</p>`;
}

function render(): void {
  stateLabel.textContent = engine.state.replaceAll("_", " ");
  const completed = engine.history.length;
  progress.textContent = `${completed} / ${ISOLATION_TASKS.length}`;
  tasksHost.innerHTML = ISOLATION_TASKS.map((task, index) => {
    const done = completed > index;
    const active = completed === index;
    return `<div class="task ${done ? "done" : ""} ${active ? "active" : ""}"><div class="task-index">${done ? "✓" : String(index + 1).padStart(2, "0")}</div><div class="task-copy"><strong>${task.title}</strong><p>${task.instruction}</p></div><button class="task-action" data-action="${task.action}" ${active ? "" : "disabled"}>${done ? "Done" : "Perform"}</button></div>`;
  }).join("");
  eventLog.innerHTML = engine.history.length
    ? engine.history.map(event => `<div class="event"><span>${event.id}</span><strong>${event.action.replaceAll("_", " ")}</strong><small>${event.from} → ${event.to}</small></div>`).join("")
    : "No actions recorded.";
  tasksHost.querySelectorAll<HTMLButtonElement>("[data-action]").forEach(button => {
    button.addEventListener("click", () => perform(button.dataset.action as MaintenanceAction));
  });
}

function perform(action: MaintenanceAction): void {
  const result = engine.execute(action);
  feedback.textContent = result.message;
  feedback.className = result.accepted ? "feedback success" : "feedback error";
  render();
}

document.querySelector<HTMLButtonElement>("#explode-btn")!.addEventListener("click", event => {
  const button = event.currentTarget as HTMLButtonElement;
  const active = button.dataset.active !== "true";
  button.dataset.active = String(active);
  button.textContent = active ? "Reset view" : "Exploded view";
  viewer.setExploded(active);
});

document.querySelector<HTMLButtonElement>("#reset-btn")!.addEventListener("click", () => {
  engine.reset();
  feedback.textContent = "Scenario reset. Start by stopping the pump.";
  feedback.className = "feedback";
  selectedComponent = null;
  renderComponent();
  viewer.setExploded(false);
  const explode = document.querySelector<HTMLButtonElement>("#explode-btn")!;
  explode.dataset.active = "false";
  explode.textContent = "Exploded view";
  render();
});

render();