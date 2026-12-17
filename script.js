
// ======================================
// GOD'S LOVE — PLANNER DEVOCIONAL
// Navegação e salvamento automático
// ======================================

document.addEventListener("DOMContentLoaded", () => {
  iniciarPlanner();
});

function iniciarPlanner() {
  restaurarDados();
  configurarSalvamento();
  configurarNavegacao();
  configurarData();
  registrarModoOffline();
}

// ======================================
// SALVAMENTO AUTOMÁTICO
// ======================================

function configurarSalvamento() {
  const campos = document.querySelectorAll(
    "input:not([type='checkbox']), textarea"
  );

  campos.forEach((campo, indice) => {
    const identificador =
      campo.id || campo.name || `campo-${indice}`;

    const chave = `godslove-${identificador}`;

    campo.addEventListener("input", () => {
      salvarCampo(chave, campo.value);
    });
  });

  const caixas = document.querySelectorAll(
    "input[type='checkbox']"
  );

  caixas.forEach((caixa, indice) => {
    const identificador =
      caixa.id || caixa.name || `check-${indice}`;

    const chave = `godslove-${identificador}`;

    caixa.addEventListener("change", () => {
      salvarCampo(chave, caixa.checked);
    });
  });
}

function salvarCampo(chave, valor) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
  } catch (erro) {
    console.error("Não foi possível salvar:", erro);
  }
}

function restaurarDados() {
  const campos = document.querySelectorAll(
    "input:not([type='checkbox']), textarea"
  );

  campos.forEach((campo, indice) => {
    const identificador =
      campo.id || campo.name || `campo-${indice}`;

    const chave = `godslove-${identificador}`;
    const valor = localStorage.getItem(chave);

    if (valor !== null) {
      try {
        campo.value = JSON.parse(valor);
      } catch (erro) {
        console.error("Erro ao recuperar campo:", erro);
      }
    }
  });

  const caixas = document.querySelectorAll(
    "input[type='checkbox']"
  );

  caixas.forEach((caixa, indice) => {
    const identificador =
      caixa.id || caixa.name || `check-${indice}`;

    const chave = `godslove-${identificador}`;
    const valor = localStorage.getItem(chave);

    if (valor !== null) {
      try {
        caixa.checked = JSON.parse(valor);
      } catch (erro) {
        console.error("Erro ao recuperar checklist:", erro);
      }
    }
  });
}

// ======================================
// NAVEGAÇÃO ENTRE PÁGINAS
// ======================================

function configurarNavegacao() {
  document.querySelectorAll("[data-page]").forEach(botao => {
    botao.addEventListener("click", () => {
      abrirPagina(botao.dataset.page);
    });
  });

  document.querySelectorAll("[data-back]").forEach(botao => {
    botao.addEventListener("click", () => {
      abrirPagina(botao.dataset.back);
    });
  });
}

function abrirPagina(id) {
  const destino = document.getElementById(id);

  if (!destino) return;

  destino.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

// ======================================
// DATA AUTOMÁTICA
// ======================================

function configurarData() {
  const camposData = document.querySelectorAll(
    "input[type='date'][data-today]"
  );

  const hoje = new Date();
  const dataLocal = new Date(
    hoje.getTime() - hoje.getTimezoneOffset() * 60000
  )
    .toISOString()
    .split("T")[0];

  camposData.forEach(campo => {
    if (!campo.value) {
      campo.value = dataLocal;
    }
  });
}

// ======================================
// MODO OFFLINE
// ======================================

function registrarModoOffline() {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker
        .register("./sw.js")
        .catch(erro => {
          console.error(
            "Não foi possível ativar o modo offline:",
            erro
          );
        });
    });
  }
}

// ======================================
// EXPORTAR BACKUP
// ======================================

function exportarBackup() {
  const dados = {};

  for (let i = 0; i < localStorage.length; i++) {
    const chave = localStorage.key(i);

    if (chave && chave.startsWith("godslove-")) {
      dados[chave] = localStorage.getItem(chave);
    }
  }

  const arquivo = new Blob(
    [JSON.stringify(dados, null, 2)],
    { type: "application/json" }
  );

  const endereco = URL.createObjectURL(arquivo);
  const link = document.createElement("a");

  link.href = endereco;
  link.download = "gods-love-backup.json";
  link.click();

  URL.revokeObjectURL(endereco);
}

// ======================================
// IMPORTAR BACKUP
// ======================================

function importarBackup(arquivo) {
  if (!arquivo) return;

  const leitor = new FileReader();

  leitor.onload = evento => {
    try {
      const dados = JSON.parse(evento.target.result);

      Object.entries(dados).forEach(([chave, valor]) => {
        if (chave.startsWith("godslove-")) {
          localStorage.setItem(chave, valor);
        }
      });

      alert("Backup restaurado com sucesso!");
      location.reload();

    } catch (erro) {
      alert("Não foi possível importar esse backup.");
      console.error(erro);
    }
  };

  leitor.readAsText(arquivo);
}
