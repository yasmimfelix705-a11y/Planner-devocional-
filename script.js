
const STORAGE_KEY = "godsLovePlannerV2";

const SECTIONS = {
  leituras: "Leituras bíblicas",
  cartas: "Cartas para Deus",
  metas: "Metas do mês",
  jejum: "Jejum",
  compromissos: "Compromissos",
  devocional: "Devocional"
};

const BIBLE = [
  ["Gênesis",50],["Êxodo",40],["Levítico",27],["Números",36],
  ["Deuteronômio",34],["Josué",24],["Juízes",21],["Rute",4],
  ["1 Samuel",31],["2 Samuel",24],["1 Reis",22],["2 Reis",25],
  ["1 Crônicas",29],["2 Crônicas",36],["Esdras",10],["Neemias",13],
  ["Ester",10],["Jó",42],["Salmos",150],["Provérbios",31],
  ["Eclesiastes",12],["Cânticos",8],["Isaías",66],["Jeremias",52],
  ["Lamentações",5],["Ezequiel",48],["Daniel",12],["Oseias",14],
  ["Joel",3],["Amós",9],["Obadias",1],["Jonas",4],
  ["Miqueias",7],["Naum",3],["Habacuque",3],["Sofonias",3],
  ["Ageu",2],["Zacarias",14],["Malaquias",4],
  ["Mateus",28],["Marcos",16],["Lucas",24],["João",21],
  ["Atos",28],["Romanos",16],["1 Coríntios",16],["2 Coríntios",13],
  ["Gálatas",6],["Efésios",6],["Filipenses",4],["Colossenses",4],
  ["1 Tessalonicenses",5],["2 Tessalonicenses",3],
  ["1 Timóteo",6],["2 Timóteo",4],["Tito",3],["Filemom",1],
  ["Hebreus",13],["Tiago",5],["1 Pedro",5],["2 Pedro",3],
  ["1 João",5],["2 João",1],["3 João",1],["Judas",1],
  ["Apocalipse",22]
];

const templates = {
  leituras: {
    title: "Minha leitura bíblica",
    fields: {}
  },
  cartas: {
    title: "Carta para Deus",
    fields: {
      data: ["Data", "date"],
      titulo: ["Assunto da carta", "text"],
      saudacao: ["", "hidden", "Querido Deus,"],
      texto: ["Escreva sua carta", "textarea"],
      assinatura: ["", "hidden", "Com amor,"]
    }
  },
  metas: {
    title: "Metas do mês",
    fields: {
      mes: ["Mês", "text"],
      objetivo: ["Meu principal objetivo espiritual", "textarea"],
      palavra: ["Livros ou passagens que desejo ler", "textarea"],
      habitos: ["Hábitos que desejo desenvolver", "textarea"],
      atitudes: ["Atitudes práticas", "textarea"],
      checklist: ["Pequenas metas", "textarea"]
    }
  },
  jejum: {
    title: "Meu propósito",
    fields: {
      dataInicio: ["Data de início", "date"],
      dataFim: ["Data de término", "date"],
      proposito: ["Propósito de oração", "textarea"],
      motivo: ["O que desejo apresentar a Deus", "textarea"],
      versiculo: ["Versículo relacionado", "text"],
      aprendizado: ["Reflexões e aprendizados", "textarea"]
    }
  },
  compromissos: {
    title: "Meus compromissos",
    fields: {
      data: ["Data", "date"],
      horario: ["Horário", "time"],
      compromisso: ["Compromisso", "text"],
      local: ["Local", "text"],
      anotacoes: ["Anotações", "textarea"]
    }
  },
  devocional: {
    title: "Meu devocional",
    fields: {
      data: ["Data", "date"],
      passagem: ["Passagem de hoje", "text"],
      reflexao: ["Reflexão", "textarea"],
      oracao: ["Oração", "textarea"]
    }
  }
};

let state = loadState();
let currentSection = null;
let currentPage = 0;
let activeCanvas = null;
let drawing = false;
let lastPoint = null;
let toastTimer;

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch (error) {
    console.error("Não foi possível carregar os dados:", error);
  }

  const initial = { sections: {}, reading: {} };

  Object.keys(SECTIONS).forEach(key => {
    initial.sections[key] = [
      createPage(key)
    ];
  });

  return initial;
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    const status = document.getElementById("saveStatus");
    if (status) status.textContent = "Salvo neste dispositivo";
  } catch (error) {
    showToast("Armazenamento cheio. Faça um backup.");
    console.error(error);
  }
}

function createPage(section) {
  const page = {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()),
    title: templates[section].title,
    values: {},
    drawing: ""
  };

  if (section === "leituras") {
    page.book = "Gênesis";
  }

  return page;
}

function showScreen(id) {
  document.querySelectorAll(".screen").forEach(screen => {
    screen.classList.add("hidden");
  });
  document.getElementById(id).classList.remove("hidden");
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function openSection(section) {
  currentSection = section;
  currentPage = 0;

  document.getElementById("currentSection").textContent = SECTIONS[section];
  document.getElementById("sectionTitle").textContent = SECTIONS[section];

  renderPage();
  showScreen("sectionScreen");
}

function currentPages() {
  return state.sections[currentSection];
}

function currentPageData() {
  return currentPages()[currentPage];
}

function renderPage() {
  const pages = currentPages();

  if (currentPage >= pages.length) currentPage = pages.length - 1;
  if (currentPage < 0) currentPage = 0;

  const page = currentPageData();
  const container = document.getElementById("pageContent");

  document.getElementById("pageCount").textContent =
    `${currentPage + 1} / ${pages.length}`;

  document.getElementById("previousPage").disabled = currentPage === 0;
  document.getElementById("nextPage").disabled = currentPage === pages.length - 1;

  if (currentSection === "leituras") {
    renderBible(page, container);
    return;
  }

  const template = templates[currentSection];
  let html = `<div class="form-page">
    <h3 class="page-title">${escapeHTML(page.title || template.title)}</h3>`;

  Object.entries(template.fields).forEach(([key, config]) => {
    const [label, type, defaultValue] = config;
    if (type === "hidden") {
      html += `<p class="letter-greeting">${escapeHTML(defaultValue)}</p>`;
      return;
    }

    const value = page.values[key] || "";
    const input = type === "textarea"
      ? `<textarea data-field="${key}" placeholder="Escreva aqui...">${escapeHTML(value)}</textarea>`
      : `<input data-field="${key}" type="${type}" value="${escapeHTML(value)}">`;

    html += `<div class="field ${type === "textarea" ? "writing-field" : ""}">
      ${label ? `<label class="field-label">${escapeHTML(label)}</label>` : ""}
      ${input}
    </div>`;
  });

  if (currentSection === "cartas") {
    html += `<p class="letter-signature">Com amor,</p>`;
  }

  html += `<div class="drawing-tools">
      <span class="field-label">ESCRITA À MÃO</span>
      <button type="button" data-draw="pen">Caneta</button>
      <button type="button" data-draw="eraser">Borracha</button>
      <input type="color" id="penColor" value="#789bb4" aria-label="Cor da caneta">
      <button type="button" id="clearDrawing">Limpar desenho</button>
    </div>
    <canvas class="drawing-area" id="drawingCanvas"></canvas>
  </div>`;

  container.innerHTML = html;
  setupDrawing(page);
  restoreDrawing(page);
}

function renderBible(page, container) {
  const book = BIBLE.find(item => item[0] === page.book) || BIBLE[0];
  const bookOptions = BIBLE.map(item =>
    `<option value="${escapeHTML(item[0])}" ${item[0] === book[0] ? "selected" : ""}>${escapeHTML(item[0])}</option>`
  ).join("");

  const totalChapters = BIBLE.reduce((sum, item) => sum + item[1], 0);
  const completed = Object.keys(state.reading).filter(key => state.reading[key]).length;
  const bookDone = Array.from({length: book[1]}, (_, i) =>
    state.reading[`${book[0]}-${i + 1}`] ? 1 : 0
  ).reduce((a, b) => a + b, 0);

  let chapters = "";
  for (let i = 1; i <= book[1]; i++) {
    const key = `${book[0]}-${i}`;
    const done = !!state.reading[key];

    chapters += `<button class="chapter-item ${done ? "done" : ""}"
      type="button" data-chapter="${escapeHTML(key)}"
      aria-label="Capítulo ${i}, ${done ? "lido" : "não lido"}">
      <span class="chapter-circle"></span><span>${i}</span>
    </button>`;
  }

  container.innerHTML = `
    <div class="bible-page">
      <h3 class="page-title">Minha jornada pela Palavra</h3>
      <label class="field-label" for="bookSelect">ESCOLHA UM LIVRO</label>
      <select id="bookSelect" class="book-select">${bookOptions}</select>
      <p class="progress-text">${bookDone} de ${book[1]} capítulos lidos neste livro</p>
      <div class="progress-line"><span style="width:${bookDone / book[1] * 100}%"></span></div>
      <div class="chapter-grid">${chapters}</div>
      <p class="progress-text">Bíblia: ${completed} de ${totalChapters} capítulos marcados</p>
      <div class="progress-line"><span style="width:${completed / totalChapters * 100}%"></span></div>
      <p class="small-note">Toque no círculo para marcar ou desmarcar a leitura.</p>
    </div>`;
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;",
    '"': "&quot;", "'": "&#039;"
  })[char]);
}

function addPage() {
  const page = createPage(currentSection);
  currentPages().push(page);
  currentPage = currentPages().length - 1;
  saveState();
  renderPage();
  showToast("Nova página adicionada.");
}

function duplicatePage() {
  const original = currentPageData();
  const copy = JSON.parse(JSON.stringify(original));
  copy.id = crypto.randomUUID ? crypto.randomUUID() : String(Date.now());
  currentPages().splice(currentPage + 1, 0, copy);
  currentPage++;
  saveState();
  renderPage();
  showToast("Página duplicada.");
}

function deletePage() {
  if (currentPages().length === 1) {
    showToast("Cada seção precisa ter pelo menos uma página.");
    return;
  }

  if (!confirm("Deseja excluir esta página?")) return;

  currentPages().splice(currentPage, 1);
  currentPage = Math.min(currentPage, currentPages().length - 1);
  saveState();
  renderPage();
  showToast("Página excluída.");
}

function changePage(direction) {
  const next = currentPage + direction;
  if (next < 0 || next >= currentPages().length) return;
  currentPage = next;
  renderPage();
}

function setupDrawing(page) {
  const canvas = document.getElementById("drawingCanvas");
  if (!canvas) return;

  const rect = canvas.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;

  canvas.width = Math.max(1, Math.round(rect.width * ratio));
  canvas.height = Math.max(1, Math.round(rect.height * ratio));

  const context = canvas.getContext("2d");
  context.scale(ratio, ratio);
  context.lineCap = "round";
  context.lineJoin = "round";
  context.lineWidth = 2;
  context.strokeStyle = "#789bb4";

  activeCanvas = { canvas, context, page, mode: "pen" };

  canvas.addEventListener("pointerdown", startDrawing);
  canvas.addEventListener("pointermove", draw);
  canvas.addEventListener("pointerup", stopDrawing);
  canvas.addEventListener("pointercancel", stopDrawing);
  canvas.addEventListener("pointerleave", stopDrawing);
}

function getPoint(event) {
  const rect = activeCanvas.canvas.getBoundingClientRect();
  return {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top
  };
}

function startDrawing(event) {
  if (!activeCanvas) return;
  event.preventDefault();
  drawing = true;
  lastPoint = getPoint(event);
  activeCanvas.canvas.setPointerCapture(event.pointerId);
}

function draw(event) {
  if (!drawing || !activeCanvas) return;
  event.preventDefault();

  const point = getPoint(event);
  const ctx = activeCanvas.context;

  ctx.beginPath();
  ctx.moveTo(lastPoint.x, lastPoint.y);
  ctx.lineTo(point.x, point.y);

  if (activeCanvas.mode === "eraser") {
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineWidth = 18;
  } else {
    ctx.globalCompositeOperation = "source-over";
    ctx.lineWidth = event.pointerType === "pen" ? 2.5 : 2;
    ctx.strokeStyle = document.getElementById("penColor")?.value || "#789bb4";
  }

  ctx.stroke();
  lastPoint = point;
}

function stopDrawing() {
  if (!drawing) return;
  drawing = false;
  if (activeCanvas) {
    activeCanvas.context.globalCompositeOperation = "source-over";
    activeCanvas.page.drawing = activeCanvas.canvas.toDataURL("image/png");
    saveState();
  }
}

function restoreDrawing(page) {
  if (!page.drawing || !activeCanvas) return;
  const image = new Image();
  image.onload = () => {
    activeCanvas.context.drawImage(
      image, 0, 0,
      activeCanvas.canvas.clientWidth,
      activeCanvas.canvas.clientHeight
    );
  };
  image.src = page.drawing;
}

function exportBackup() {
  const blob = new Blob([JSON.stringify(state, null, 2)], {
    type: "application/json"
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "gods-love-backup.json";
  link.click();
  URL.revokeObjectURL(url);
  showToast("Backup preparado.");
}

function importBackup(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const imported = JSON.parse(reader.result);
      if (!imported.sections || !imported.reading) throw new Error("Arquivo inválido");
      if (!confirm("Importar este backup substituirá os dados atuais. Continuar?")) return;
      state = imported;
      saveState();
      showScreen("indexScreen");
      showToast("Backup importado.");
    } catch (error) {
      showToast("Não foi possível importar este arquivo.");
    }
  };
  reader.readAsText(file);
}

function initialize() {
  document.getElementById("openNotebook").addEventListener("click", () => {
    showScreen("verseScreen");
  });

  document.getElementById("toIndex").addEventListener("click", () => {
    showScreen("indexScreen");
  });

  document.getElementById("homeButton").addEventListener("click", () => {
    showScreen("coverScreen");
  });

  document.getElementById("backToIndex").addEventListener("click", () => {
    showScreen("indexScreen");
  });

  document.querySelectorAll("[data-section]").forEach(button => {
    button.addEventListener("click", () => openSection(button.dataset.section));
  });

  document.getElementById("addPage").addEventListener("click", addPage);
  document.getElementById("duplicatePage").addEventListener("click", duplicatePage);
  document.getElementById("deletePage").addEventListener("click", deletePage);
  document.getElementById("previousPage").addEventListener("click", () => changePage(-1));
  document.getElementById("nextPage").addEventListener("click", () => changePage(1));

  document.getElementById("pageContent").addEventListener("input", event => {
    const key = event.target.dataset.field;
    if (!key) return;
    currentPageData().values[key] = event.target.value;
    saveState();
  });

  document.getElementById("pageContent").addEventListener("change", event => {
    if (event.target.id === "bookSelect") {
      currentPageData().book = event.target.value;
      saveState();
      renderPage();
    }
  });

  document.getElementById("pageContent").addEventListener("click", event => {
    const chapterButton = event.target.closest("[data-chapter]");
    if (chapterButton) {
      const key = chapterButton.dataset.chapter;
      state.reading[key] = !state.reading[key];
      saveState();
      renderPage();
      return;
    }

    const drawButton = event.target.closest("[data-draw]");
    if (drawButton && activeCanvas) {
      activeCanvas.mode = drawButton.dataset.draw;
      showToast(drawButton.dataset.draw === "pen" ? "Caneta selecionada." : "Borracha selecionada.");
    }

    if (event.target.id === "clearDrawing" && activeCanvas) {
      if (!confirm("Apagar o desenho desta página?")) return;
      activeCanvas.context.clearRect(
        0, 0, activeCanvas.canvas.width, activeCanvas.canvas.height
      );
      currentPageData().drawing = "";
      saveState();
    }
  });

  document.getElementById("backupButton").addEventListener("click", () => {
    const choice = confirm("OK para exportar backup. Cancelar para importar um backup.");
    if (choice) exportBackup();
    else document.getElementById("importBackup").click();
  });

  document.getElementById("importBackup").addEventListener("change", event => {
    if (event.target.files[0]) importBackup(event.target.files[0]);
    event.target.value = "";
  });

  let startX = 0;
  const sectionScreen = document.getElementById("sectionScreen");

  sectionScreen.addEventListener("touchstart", event => {
    if (event.target.closest("input, textarea, select, canvas, button")) return;
    startX = event.changedTouches[0].clientX;
  }, { passive: true });

  sectionScreen.addEventListener("touchend", event => {
    if (!startX || event.target.closest("input, textarea, select, canvas, button")) return;
    const distance = event.changedTouches[0].clientX - startX;
    if (Math.abs(distance) > 65) {
      changePage(distance < 0 ? 1 : -1);
    }
    startX = 0;
  }, { passive: true });

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("./sw.js").catch(error => {
      console.error("Falha ao registrar modo offline:", error);
    });
  }
}

document.addEventListener("DOMContentLoaded", initialize);
