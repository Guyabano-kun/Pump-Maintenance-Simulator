import "./style.css";
import { REPRESENTATIVE_WNC, type ComponentId, type MaintenanceAction } from "./core/domain";
import { EquipmentStateEngine } from "./core/state-engine";
import { ISOLATION_TASKS } from "./core/maintenance-engine";
import { DiagnosticEngine } from "./core/diagnostic-engine";
import { ScoringEngine } from "./core/scoring-engine";
import { FIRST_ISOLATION_SCENARIO } from "./scenarios/first-isolation";
import { TECHNICIAN_CASES } from "./scenarios/technician-cases";
import { PumpViewer } from "./viewer/pump-viewer";

const app = document.querySelector<HTMLDivElement>("#app");
if (!app) throw new Error("Application root #app not found");

let engine = new EquipmentStateEngine();
let activeCase = TECHNICIAN_CASES[0];
let diagnosticEngine = new DiagnosticEngine(activeCase);
const scoringEngine = new ScoringEngine();
let selectedComponent: ComponentId | null = null;
let diagnosticFeedback = "Завершите безопасную изоляцию и внешний осмотр, чтобы перейти к диагностике.";
let diagnosticFeedbackClass = "feedback";

app.innerHTML = `
  <header class="topbar">
    <div><div class="eyebrow">ТРЕНАЖЁР ПРОМЫШЛЕННОГО ОБОРУДОВАНИЯ</div><h1>Симулятор обслуживания насосов</h1></div>
    <div class="status-pill"><span class="status-dot"></span><span id="state-label">РАБОТА</span></div>
  </header>
  <main class="layout">
    <section class="viewport-panel">
      <div class="panel-heading"><div><span class="eyebrow">НАСОСНАЯ · УЧЕБНЫЙ ОБЪЕКТ</span><h2>Насосная станция · Управление от первого лица</h2></div><div class="viewport-controls"><button id="back-to-hall-btn" class="secondary" hidden>Вернуться в насосную</button><button id="fullscreen-btn" class="secondary">Полный экран</button><button id="explode-btn" class="secondary">Разобрать агрегат</button></div></div>
      <div id="viewer" class="viewer"><div class="aim-reticle" aria-hidden="true"></div><div class="view-hint">КЛИК — ЗАХВАТ МЫШИ · WASD / ФЦЫВ — ХОДЬБА · Q/E / Й/У — ПОВОРОТ · SHIFT — БЕГ</div></div>
      <div class="viewer-foot"><span>Клик по сцене — захват мыши · WASD / ФЦЫВ — движение · Q/E / Й/У — поворот камеры · Shift — бег · Esc — освободить мышь</span><span class="model-tag">УЧЕБНАЯ МОДЕЛЬ · ВИД ОТ ПЕРВОГО ЛИЦА</span></div>
      <div id="approach-hint" class="approach-hint" hidden>Вы рядом с целевым агрегатом. Подойдите к маркеру и примите задание.</div><div class="component-card" id="component-card"><strong>Выберите компонент</strong><p>Здесь появится информация о компоненте.</p></div>
    </section>
    <aside class="work-panel">
      <div class="scenario-head"><span class="eyebrow">УЧЕБНОЕ ЗАДАНИЕ · ${FIRST_ISOLATION_SCENARIO.id}</span><h2>${FIRST_ISOLATION_SCENARIO.title}</h2><p>${FIRST_ISOLATION_SCENARIO.objective}</p></div>
      <div class="safety-banner"><strong>Границы безопасности</strong><p>Это учебный тренажёр, а не утверждённая рабочая инструкция. На реальном объекте применяются процедуры изоляции, наряд-допуск и требования площадки.</p></div>
      <div class="condition-report">
        <div class="eyebrow">ВЫБОР ДИАГНОСТИЧЕСКОГО СЦЕНАРИЯ</div>
        <select id="case-select" class="case-selector">
          ${TECHNICIAN_CASES.map(item => `<option value="${item.id}">${item.id} · ${item.title}</option>`).join("")}
        </select>
        <div id="condition-report-content"></div>
      </div>
      <div class="section-title"><h3>Последовательность работ</h3><span id="progress">0 / ${ISOLATION_TASKS.length}</span></div>
      <div id="tasks" class="task-list"></div>
      <div id="feedback" class="feedback" aria-live="polite">Начните с останова насоса.</div>
      <div id="diagnostics" class="diagnostics" hidden>
        <div class="section-title"><h3>Диагностика</h3><span id="diagnostic-progress">0 / 3 required checks</span></div>
        <p class="diagnostic-note">All observations in this case are simulator-generated. They are not actual WNC measurements or OEM acceptance criteria. Select a hypothesis and action; feedback then explains the evidence and decision.</p>
        <div class="assumption-box"><strong>Scenario configuration assumption</strong><p id="case-assumptions"></p></div>
        <div id="diagnostic-checks" class="diagnostic-checks"></div>
        <div class="section-title"><h3>Определение первопричины</h3></div>
        <div id="diagnostic-hypotheses" class="diagnostic-options"></div>
        <div id="diagnostic-actions-section" hidden>
          <div class="section-title"><h3>Выбор корректирующего действия</h3></div>
          <div id="diagnostic-actions" class="diagnostic-options"></div>
        </div>
        <div id="diagnostic-feedback" class="feedback" aria-live="polite"></div>
        <div class="section-title"><h3>Журнал диагностики</h3></div>
        <div id="diagnostic-log" class="event-log">No diagnostic actions recorded.</div>
        <section id="assessment-scorecard" class="scorecard" hidden aria-live="polite"></section>
      </div>
      <div class="action-row"><button id="reset-btn" class="secondary">Сбросить сценарий</button></div>
      <div class="section-title"><h3>Журнал действий</h3></div>
      <div id="event-log" class="event-log">Действий пока нет.</div>
    </aside>
  </main>
  <div id="task-dialog" class="task-dialog" hidden><div class="task-dialog-card"><div class="eyebrow">ВЗАИМОДЕЙСТВИЕ С ОБОРУДОВАНИЕМ</div><h2 id="task-dialog-title">Готовы принять задание?</h2><p id="task-dialog-description">Подтвердите начало учебного задания.</p><div id="task-choice-list" class="task-choice-list"></div><div class="task-dialog-actions"><button id="task-accept" class="primary">Да, принять задание</button><button id="task-decline" class="secondary">Позже</button></div><div id="task-dialog-feedback" class="feedback" aria-live="polite"></div></div></div><footer><span>Конфигурация: WNC-REP-001 · Представительная учебная модель</span><span>Точные OEM-параметры не заданы</span></footer>
`;

const viewerHost = document.querySelector<HTMLElement>("#viewer")!;
const taskDialog = document.querySelector<HTMLElement>("#task-dialog")!;
const approachHint = document.querySelector<HTMLElement>("#approach-hint")!;
const taskDialogTitle = document.querySelector<HTMLElement>("#task-dialog-title")!;
const taskDialogDescription = document.querySelector<HTMLElement>("#task-dialog-description")!;
const taskChoiceList = document.querySelector<HTMLElement>("#task-choice-list")!;
const taskDialogFeedback = document.querySelector<HTMLElement>("#task-dialog-feedback")!;
let taskAccepted = false;
let playerNearTarget = false;
const viewer = new PumpViewer(viewerHost, id => {
  selectedComponent = id;
  renderComponent();
}, (near, label) => {
  playerNearTarget = near;
  approachHint.hidden = !near || taskAccepted;
  if (near && !taskAccepted) {
    taskDialogTitle.textContent = "Готовы принять задание?";
    taskDialogDescription.textContent = `Целевой объект: ${label}. Подтвердите начало работы.`;
    taskDialog.hidden = false;
    taskChoiceList.innerHTML = "";
    taskDialogFeedback.textContent = "";
  } else if (!near && !taskAccepted) taskDialog.hidden = true;
});
const stateLabel = document.querySelector<HTMLElement>("#state-label")!;
const tasksHost = document.querySelector<HTMLElement>("#tasks")!;
const feedback = document.querySelector<HTMLElement>("#feedback")!;
const eventLog = document.querySelector<HTMLElement>("#event-log")!;
const progress = document.querySelector<HTMLElement>("#progress")!;
const diagnosticsPanel = document.querySelector<HTMLElement>("#diagnostics")!;
const diagnosticChecksHost = document.querySelector<HTMLElement>("#diagnostic-checks")!;
const diagnosticHypothesesHost = document.querySelector<HTMLElement>("#diagnostic-hypotheses")!;
const diagnosticActionsHost = document.querySelector<HTMLElement>("#diagnostic-actions")!;
const diagnosticActionsSection = document.querySelector<HTMLElement>("#diagnostic-actions-section")!;
const diagnosticFeedbackHost = document.querySelector<HTMLElement>("#diagnostic-feedback")!;
const diagnosticLogHost = document.querySelector<HTMLElement>("#diagnostic-log")!;
const scorecardHost = document.querySelector<HTMLElement>("#assessment-scorecard")!;
const diagnosticProgress = document.querySelector<HTMLElement>("#diagnostic-progress")!;
const conditionReportHost = document.querySelector<HTMLElement>("#condition-report-content")!;
const caseAssumptionsHost = document.querySelector<HTMLElement>("#case-assumptions")!;
const caseSelector = document.querySelector<HTMLSelectElement>("#case-select")!;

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

function renderConditionReport(): void {
  conditionReportHost.innerHTML = `
    <div class="eyebrow case-id">ОТЧЁТ О СОСТОЯНИИ ДО ОСТАНОВА · ${activeCase.id}</div>
    <strong>${activeCase.title}</strong>
    ${activeCase.conditionReport.map(item => `<p>${item}</p>`).join("")}
  `;
  caseAssumptionsHost.textContent = activeCase.configurationAssumptions.join(" ");
}

function renderDiagnostics(): void {
  const performed = new Set(diagnosticEngine.performedCheckIds);
  const requiredCount = activeCase.requiredCheckIds.length;
  const completedRequired = activeCase.requiredCheckIds.filter(id => performed.has(id)).length;
  diagnosticProgress.textContent = `${completedRequired} / ${requiredCount} required checks`;

  diagnosticChecksHost.innerHTML = activeCase.checks.map(check => {
    const done = performed.has(check.id);
    return `
      <div class="diagnostic-check ${done ? "done" : ""}">
        <div class="diagnostic-check-head"><strong>${check.title}</strong><span class="evidence simulator_only">${check.evidenceClass.replaceAll("_", " ")}</span></div>
        <small>Tool: ${check.tool}${check.required ? " · Required" : " · Additional"}</small>
        <p>${check.instruction}</p>
        ${done ? `<p class="observation">Observation: ${check.observation}</p>` : ""}
        <button class="task-action" data-check="${check.id}" ${done ? "disabled" : ""}>${done ? "Recorded" : "Выполнить проверку"}</button>
      </div>`;
  }).join("");

  diagnosticHypothesesHost.innerHTML = activeCase.hypotheses.map(hypothesis => `
    <div class="diagnostic-option">
      <strong>${hypothesis.title}</strong>
      
      <button class="task-action" data-hypothesis="${hypothesis.id}" ${!diagnosticEngine.isDiagnosisReady || diagnosticEngine.isDiagnosisConfirmed ? "disabled" : ""}>Выбрать гипотезу</button>
    </div>`).join("");

  diagnosticActionsSection.hidden = !diagnosticEngine.isDiagnosisConfirmed;
  diagnosticActionsHost.innerHTML = activeCase.actions.map(action => `
    <div class="diagnostic-option">
      <strong>${action.title}</strong>
      
      <button class="task-action" data-action-choice="${action.id}" ${diagnosticEngine.completed ? "disabled" : ""}>Выбрать действие</button>
    </div>`).join("");

  diagnosticFeedbackHost.textContent = diagnosticFeedback;
  diagnosticFeedbackHost.className = diagnosticFeedbackClass;
  diagnosticLogHost.innerHTML = diagnosticEngine.history.length
    ? diagnosticEngine.history.map(item => `<div class="event"><span>${item.id}</span><strong>${item.kind}</strong><small>${item.message}</small></div>`).join("")
    : "No diagnostic actions recorded.";

  scorecardHost.hidden = !diagnosticEngine.completed;
  if (diagnosticEngine.completed) {
    const assessment = scoringEngine.assess(activeCase, engine.history, diagnosticEngine.history, engine.state);
    scorecardHost.innerHTML = `
      <div class="scorecard-heading">
        <div><div class="eyebrow">TECHNICIAN ASSESSMENT</div><h3>Performance score</h3></div>
        <div class="score-total"><strong>${assessment.total}</strong><span>/ 100</span></div>
      </div>
      <div class="score-rating">${assessment.rating.replaceAll("_", " ")}</div>
      <div class="score-criteria">
        ${assessment.criteria.map(item => `
          <div class="score-criterion">
            <div><strong>${item.title}</strong><span>${item.earned} / ${item.available}</span></div>
            <div class="score-track"><span style="width:${item.available ? item.earned / item.available * 100 : 0}%"></span></div>
            <p>${item.rationale}</p>
          </div>`).join("")}
      </div>
      <p class="score-disclaimer">Training assessment only. Sequence points confirm the recorded simulator transitions; they do not verify site LOTO quality, actual zero-energy conditions or real-world procedural compliance.</p>
    `;
  }

  diagnosticChecksHost.querySelectorAll<HTMLButtonElement>("[data-check]").forEach(button => {
    button.addEventListener("click", () => {
      viewer.performActionAnimation();
      const result = diagnosticEngine.performCheck(button.dataset.check!, engine.state);
      diagnosticFeedback = result.message;
      diagnosticFeedbackClass = result.accepted ? "feedback success" : "feedback error";
      renderDiagnostics();
    });
  });
  diagnosticHypothesesHost.querySelectorAll<HTMLButtonElement>("[data-hypothesis]").forEach(button => {
    button.addEventListener("click", () => {
      viewer.performActionAnimation();
      const result = diagnosticEngine.submitDiagnosis(button.dataset.hypothesis!, engine.state);
      diagnosticFeedback = result.message;
      diagnosticFeedbackClass = result.correct ? "feedback success" : "feedback error";
      renderDiagnostics();
    });
  });
  diagnosticActionsHost.querySelectorAll<HTMLButtonElement>("[data-action-choice]").forEach(button => {
    button.addEventListener("click", () => {
      viewer.performActionAnimation();
      const result = diagnosticEngine.submitAction(button.dataset.actionChoice!, engine.state);
      diagnosticFeedback = result.message;
      diagnosticFeedbackClass = result.correct ? "feedback success" : "feedback error";
      renderDiagnostics();
    });
  });
}

function render(): void {
  stateLabel.textContent = engine.state.replaceAll("_", " ");
  const completed = engine.history.length;
  progress.textContent = `${completed} / ${ISOLATION_TASKS.length}`;
  tasksHost.innerHTML = ISOLATION_TASKS.map((task, index) => {
    const done = completed > index;
    const active = completed === index;
    return `<div class="task ${done ? "done" : ""} ${active ? "active" : ""}"><div class="task-index">${done ? "✓" : String(index + 1).padStart(2, "0")}</div><div class="task-copy"><strong>${task.title}</strong><p>${task.instruction}</p></div><span class="task-state">${done ? "Выполнено" : active ? "Ожидает выполнения" : "Заблокировано"}</span></div>`;
  }).join("");
  eventLog.innerHTML = engine.history.length
    ? engine.history.map(event => `<div class="event"><span>${event.id}</span><strong>${event.action.replaceAll("_", " ")}</strong><small>${event.from} → ${event.to}</small></div>`).join("")
    : "No actions recorded.";
  tasksHost.querySelectorAll<HTMLButtonElement>("[data-action]").forEach(button => {
    button.addEventListener("click", () => perform(button.dataset.action as MaintenanceAction));
  });
  diagnosticsPanel.hidden = engine.state !== "INSPECTED";
  if (!diagnosticsPanel.hidden) renderDiagnostics();
}

function perform(action: MaintenanceAction): void {
  viewer.performActionAnimation();
  const result = engine.execute(action);
  feedback.textContent = result.message;
  feedback.className = result.accepted ? "feedback success" : "feedback error";
  render();
}

function resetScenario(): void {
  engine.reset();
  taskAccepted = false;
  viewer.returnToPumpHouseView();
  document.querySelector<HTMLButtonElement>("#back-to-hall-btn")!.hidden = true;
  document.querySelector<HTMLElement>(".panel-heading h2")!.textContent = "Насосная станция · Управление от первого лица";
  document.querySelector<HTMLElement>(".model-tag")!.textContent = "УЧЕБНАЯ МОДЕЛЬ · ВИД ОТ ПЕРВОГО ЛИЦА";
  taskDialog.hidden = true;
  approachHint.hidden = !playerNearTarget;
  diagnosticEngine.reset();
  diagnosticFeedback = "Complete the isolation and external-inspection sequence to unlock Technician diagnostics.";
  diagnosticFeedbackClass = "feedback";
  feedback.textContent = "Scenario reset. Start by stopping the pump.";
  feedback.className = "feedback";
  selectedComponent = null;
  renderComponent();
  viewer.setExploded(false);
  const explode = document.querySelector<HTMLButtonElement>("#explode-btn")!;
  explode.dataset.active = "false";
  explode.textContent = "Exploded view";
  render();
}

caseSelector.addEventListener("change", () => {
  const nextCase = TECHNICIAN_CASES.find(item => item.id === caseSelector.value);
  if (!nextCase) return;
  activeCase = nextCase;
  diagnosticEngine = new DiagnosticEngine(activeCase);
  renderConditionReport();
  resetScenario();
});

document.querySelector<HTMLButtonElement>("#explode-btn")!.addEventListener("click", event => {
  const button = event.currentTarget as HTMLButtonElement;
  const active = button.dataset.active !== "true";
  button.dataset.active = String(active);
  button.textContent = active ? "Reset view" : "Exploded view";
  viewer.setExploded(active);
});

document.querySelector<HTMLButtonElement>("#reset-btn")!.addEventListener("click", resetScenario);
document.querySelector<HTMLButtonElement>("#back-to-hall-btn")!.addEventListener("click", () => {
  viewer.returnToPumpHouseView();
  document.querySelector<HTMLButtonElement>("#back-to-hall-btn")!.hidden = true;
  document.querySelector<HTMLElement>(".panel-heading h2")!.textContent = "Насосная станция · Управление от первого лица";
  document.querySelector<HTMLElement>(".model-tag")!.textContent = "УЧЕБНАЯ МОДЕЛЬ · ВИД ОТ ПЕРВОГО ЛИЦА";
});\ndocument.querySelector<HTMLButtonElement>("#back-to-hall-btn")!.addEventListener("click", () => {\n  viewer.returnToPumpHouseView();\n  document.querySelector<HTMLButtonElement>("#back-to-hall-btn")!.hidden = true;\n  document.querySelector<HTMLElement>(".panel-heading h2")!.textContent = "Насосная станция · Управление от первого лица";\n  document.querySelector<HTMLElement>(".model-tag")!.textContent = "УЧЕБНАЯ МОДЕЛЬ · ВИД ОТ ПЕРВОГО ЛИЦА";\n});

document.querySelector<HTMLButtonElement>("#fullscreen-btn")!.addEventListener("click", async () => {
  if (!document.fullscreenElement) await viewerHost.requestFullscreen();
  else await document.exitFullscreen();
});
document.addEventListener("fullscreenchange", () => {
  const button = document.querySelector<HTMLButtonElement>("#fullscreen-btn")!;
  button.textContent = document.fullscreenElement ? "Выйти из полного экрана" : "Полный экран";
});
document.querySelector<HTMLButtonElement>("#task-accept")!.addEventListener("click", () => {
  taskAccepted = true;
  approachHint.hidden = true;
  viewer.enterDetailedEquipmentView();
  document.querySelector<HTMLButtonElement>("#back-to-hall-btn")!.hidden = false;
  document.querySelector<HTMLElement>(".panel-heading h2")!.textContent = "Детальная модель насосного агрегата · BB5";
  document.querySelector<HTMLElement>(".model-tag")!.textContent = "ДЕТАЛЬНЫЙ ВИД · НАСОС, ЭД, ФУНДАМЕНТ, КОЛЛЕКТОРЫ И КАБЕЛЬНАЯ ТРАССА";
  taskDialogTitle.textContent = "Выберите следующее действие";
  taskDialogDescription.textContent = "Работы выполняются строго последовательно. Для каждого выбора показано инженерное обоснование.";
  renderTaskChoices();
});
document.querySelector<HTMLButtonElement>("#task-decline")!.addEventListener("click", () => { taskDialog.hidden = true; });
function renderTaskChoices(): void {
  const index = engine.history.length;
  const expected = ISOLATION_TASKS[index];
  if (!expected) {
    taskChoiceList.innerHTML = "<div class='feedback success'>Последовательность подготовки и внешнего осмотра завершена.</div>";
    taskDialogFeedback.textContent = "Задание выполнено.";
    return;
  }
  const distractors = ISOLATION_TASKS.filter((item, i) => i !== index && Math.abs(i-index) > 1).slice(0, 2);
  const choices = [expected, ...distractors].sort((a,b) => a.id.localeCompare(b.id));
  taskChoiceList.innerHTML = choices.map(item => `
    <button class="task-choice" data-choice="${item.action}">
      <strong>${item.title}</strong>
      <small>${item.instruction}</small>
    </button>`).join("");
  taskChoiceList.querySelectorAll<HTMLButtonElement>("[data-choice]").forEach(button => {
    button.addEventListener("click", () => {
      const chosen = ISOLATION_TASKS.find(item => item.action === button.dataset.choice)!;
      const correct = chosen.action === expected.action;
      if (correct) {
        perform(chosen.action);
        taskDialogFeedback.className = "feedback success";
        taskDialogFeedback.textContent = `Верно. ${chosen.title}: ${chosen.instruction} Это действие открывает следующий этап последовательности.`;
        renderTaskChoices();
      } else {
        taskDialogFeedback.className = "feedback error";
        const position = ISOLATION_TASKS.findIndex(item => item.action === chosen.action);
        const reason = position > index
          ? "Это действие преждевременно: обязательные предыдущие барьеры безопасности ещё не закрыты."
          : "Этот этап уже пройден. Повторное выполнение нарушает логику последовательности.";
        taskDialogFeedback.textContent = `Неверный выбор. ${reason} Сначала выполните: «${expected.title}». ${expected.instruction}`;
      }
    });
  });
}


renderConditionReport();
render();
