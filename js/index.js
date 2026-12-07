const segmentTabs = document.querySelectorAll(".segment-tab");
const profilePanels = document.querySelectorAll(".profile-panel");
const assistantCard = document.querySelector(".assistant-card");
let activeSegment = "independientes";
let merchantStarted = false;

const segmentNames = {
  independientes: "trabajador independiente",
  emprendedores: "emprendedor",
  empresarios: "pequeño empresario",
  comerciantes: "comerciante",
  ciudadanos: "persona que necesita ayuda paso a paso"
};

const assistantPrompts = {
  independientes: "¿Qué obligación debo atender primero?",
  emprendedores: "¿Qué documentos necesito para mi trámite?",
  empresarios: "¿Cómo organizo mis próximos pagos?",
  comerciantes: "¿Cómo puedo formalizar mi negocio?",
  ciudadanos: "Explícame cómo realizar mi trámite."
};

function showMessage(target, message) {
  if (target) target.textContent = message;
}

document.querySelector("#panel-independientes").append(assistantCard);

segmentTabs.forEach((tab) => {
  tab.tabIndex = tab.dataset.segment === activeSegment ? 0 : -1;
});

segmentTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    activeSegment = tab.dataset.segment;
    segmentTabs.forEach((item) => {
      const selected = item === tab;
      item.classList.toggle("is-active", selected);
      item.setAttribute("aria-selected", String(selected));
      item.tabIndex = selected ? 0 : -1;
    });
    profilePanels.forEach((panel) => {
      panel.hidden = panel.dataset.panel !== activeSegment;
    });
    document.querySelector(`#panel-${activeSegment}`).append(assistantCard);
    document.querySelector("#assistant-question").placeholder = assistantPrompts[activeSegment];
    showMessage(document.querySelector("#assistant-answer"), `Hola. Estoy aquí para orientarte como ${segmentNames[activeSegment]}. ¿Qué te gustaría saber?`);
  });

  tab.addEventListener("keydown", (event) => {
    const tabs = Array.from(segmentTabs);
    const index = tabs.indexOf(tab);
    let nextIndex = index;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
    else if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = tabs.length - 1;
    else return;
    event.preventDefault();
    tabs[nextIndex].focus();
    tabs[nextIndex].click();
  });
});

document.querySelector("#obligations-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const identifier = document.querySelector("#independent-id").value.trim();
  const result = document.querySelector("#obligations-result");
  if (!/^\d{8,11}$/.test(identifier)) {
    showMessage(result, "Ingresa un DNI o RUC válido, de 8 a 11 dígitos.");
    return;
  }
  showMessage(result, "Consulta simulada: revisa la emisión de recibos y verifica si tienes declaraciones o pagos pendientes en SUNAT Operaciones en Línea. No se consultaron datos reales.");
});

document.querySelectorAll(".text-action").forEach((button) => {
  button.addEventListener("click", () => {
    showMessage(document.querySelector("#assistant-answer"), button.dataset.message);
    document.querySelector("#assistant-question").focus();
  });
});

document.querySelector('[data-action="history"]').addEventListener("click", () => {
  showMessage(document.querySelector("#independent-history"), "Actividad reciente: abriste la sección de orientación. El historial es demostrativo y solo dura mientras mantengas esta página abierta.");
});

document.querySelectorAll('#panel-emprendedores .check-list input').forEach((checkbox) => {
  checkbox.addEventListener("change", () => {
    const checked = document.querySelectorAll('#panel-emprendedores .check-list input:checked').length;
    showMessage(document.querySelector("#requirements-count"), `${checked} de 3 requisitos marcados.`);
  });
});

document.querySelector('[data-action="guide"]').addEventListener("click", (event) => {
  event.currentTarget.textContent = "Guía revisada ✓";
  event.currentTarget.disabled = true;
  showMessage(document.querySelector("#guide-feedback"), "Listo. Puedes continuar con el seguimiento de tu trámite.");
});

document.querySelector("#tracking-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const code = document.querySelector("#tracking-code").value.trim();
  if (!code) return;
  showMessage(document.querySelector("#tracking-result"), `El código ${code} no aparece en esta demostración. Para conocer el estado real, consulta el canal oficial donde iniciaste tu trámite.`);
});

document.querySelector('[data-action="deadlines"]').addEventListener("click", () => {
  showMessage(document.querySelector("#deadlines-result"), "Las fechas dependen del régimen tributario y del último dígito del RUC. Consulta el cronograma oficial vigente antes de realizar una declaración o pago.");
});

document.querySelector("#simulator-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const income = Number(document.querySelector("#monthly-income").value);
  const expenses = Number(document.querySelector("#monthly-expenses").value);
  const result = document.querySelector("#simulator-result");
  if (!Number.isFinite(income) || !Number.isFinite(expenses) || income < 0 || expenses < 0) {
    showMessage(result, "Ingresa importes válidos iguales o mayores a cero.");
    return;
  }
  if (expenses > income) {
    showMessage(result, "Los gastos superan los ingresos. Revisa los importes antes de continuar.");
    return;
  }
  const estimated = income * 0.015;
  const money = new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN" }).format(estimated);
  const balance = new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN" }).format(income - expenses);
  showMessage(result, `Ejemplo didáctico: saldo ingresos menos gastos ${balance}; estimación ilustrativa al 1.5% de ingresos: ${money}. La tasa no representa necesariamente tu obligación real.`);
});

document.querySelectorAll("#pending-list input").forEach((checkbox) => {
  checkbox.addEventListener("change", () => {
    const total = document.querySelectorAll("#pending-list input").length;
    const completed = document.querySelectorAll("#pending-list input:checked").length;
    showMessage(document.querySelector("#pending-feedback"), completed === total ? "¡Lista completa! Recuerda confirmar tus obligaciones en los canales oficiales." : `${completed} de ${total} tareas completadas.`);
  });
});

document.querySelector('[data-action="formalization"]').addEventListener("click", () => {
  showMessage(document.querySelector("#formalization-result"), "Ruta inicial sugerida: identifica tu actividad, revisa si necesitas permisos municipales, inscríbete o actualiza tu RUC y elige el régimen que corresponda. Los requisitos varían según el caso.");
});

document.querySelector("#merchant-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const task = document.querySelector("#merchant-task").value;
  const instructions = {
    ruc: "Ten a la mano tu documento de identidad y domicilio fiscal. Revisa los requisitos de inscripción o actualización en SUNAT antes de iniciar.",
    receipts: "Confirma que tu RUC esté activo y habido, luego elige el sistema de emisión que corresponda a tu negocio.",
    regime: "Compara los regímenes según tus ingresos, actividad y obligaciones. Confirma cuál te corresponde en la orientación oficial."
  };
  if (!task) return;
  merchantStarted = true;
  showMessage(document.querySelector("#merchant-result"), instructions[task]);
  showMessage(document.querySelector("#merchant-status-result"), "Estado simulado: orientación iniciada. Próximo paso: revisar los requisitos de tu actividad.");
});

document.querySelector('[data-action="merchant-status"]').addEventListener("click", () => {
  const status = merchantStarted ? "Orientación iniciada · revisa los requisitos y continúa por el canal oficial." : "Aún no se ha iniciado un trámite simulado. Usa primero el asistente de trámites.";
  showMessage(document.querySelector("#merchant-status-result"), status);
});

document.querySelector("#citizen-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const name = document.querySelector("#citizen-name").value.trim();
  const operation = document.querySelector("#citizen-operation").value;
  const confirmation = document.querySelector("#citizen-confirmation");
  if (!name || !operation) return;
  confirmation.textContent = `Gracias, ${name}. Seleccionaste: “${operation}”. Esta es una confirmación de demostración; no se envió información ni se realizó un trámite.`;
  confirmation.hidden = false;
});

document.querySelector("#assistant-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const question = document.querySelector("#assistant-question").value.trim();
  if (!question) return;
  const text = question.toLocaleLowerCase("es");
  let answer;
  if (text.includes("ruc") || text.includes("formal")) {
    answer = "Para formalizarte, identifica tu actividad, revisa los permisos que podrían aplicar y consulta los pasos de inscripción o actualización del RUC. Los requisitos dependen de cada caso.";
  } else if (text.includes("plazo") || text.includes("fecha") || text.includes("venc")) {
    answer = "Los vencimientos dependen del régimen y del último dígito de tu RUC. Verifica siempre el cronograma oficial vigente antes de declarar o pagar.";
  } else if (text.includes("recibo") || text.includes("comprobante")) {
    answer = "Puedes emitir comprobantes desde los sistemas habilitados por SUNAT. Verifica que tus datos y los de tu cliente estén correctos antes de emitir.";
  } else if (text.includes("oblig") || text.includes("declar")) {
    answer = "Tus obligaciones dependen de tu actividad y régimen. Revisa tu ficha y notificaciones en SUNAT Operaciones en Línea para obtener información personalizada.";
  } else if (text.includes("ayuda") || text.includes("paso")) {
    answer = "Con gusto. Elige la sección que necesitas y sigue sus indicaciones. Antes de confirmar, revisa el resumen y no compartas contraseñas.";
  } else {
    answer = `Como ${segmentNames[activeSegment]}, puedes empezar revisando la tarjeta “${activeSegment === "empresarios" ? "Plazos tributarios" : activeSegment === "ciudadanos" ? "Formulario guiado" : "Orientación"}”. Esta respuesta es una simulación; consulta los canales oficiales para confirmar tu caso.`;
  }
  showMessage(document.querySelector("#assistant-answer"), `${answer} (Respuesta simulada)`);
  event.currentTarget.reset();
  document.querySelector("#assistant-question").focus();
});

document.querySelector('[data-bottom="procedures"]').addEventListener("click", () => {
  document.querySelector(`#panel-${activeSegment} .card-grid, #panel-${activeSegment} .citizen-layout`).scrollIntoView({ behavior: "smooth", block: "start" });
});

document.querySelector('[data-bottom="help"]').addEventListener("click", () => {
  document.querySelector("#assistant-question").focus({ preventScroll: true });
  assistantCard.scrollIntoView({ behavior: "smooth", block: "center" });
});
