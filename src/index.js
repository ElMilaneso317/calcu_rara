const polaca = document.getElementById("polaca");
const normal = document.getElementById("normal");
const resultado = document.getElementById("resultado");
const historial = document.getElementById("historial");
const guardar = document.getElementById("guardar");

let bloqueado = false; // evita recursión entre inputs

// ==========================================================
// TOKENIZAR (sin depender de espacios)
// ==========================================================
function tokenizar(txt) {
  if (!txt) return [];

  // eliminar espacios redundantes
  const raw = txt.replace(/\s+/g, "");

  // caso especial: polaca compacta como +43 → ['+', '4', '3']
  if (/^[+\-*/]\d+$/.test(raw)) {
    const op = raw[0];
    const digits = raw.slice(1).split("").map(d => d);
    return [op, ...digits];
  }

  // caso general: separar operadores y números con o sin espacios
  const tokens = txt.match(/([+\-*/()]|\d+(?:\.\d+)?)/g) || [];
  return tokens;
}

// ==========================================================
// VALIDAR POLACA
// ==========================================================
function validarPolaca(txt) {
  const partes = tokenizar(txt);
  if (partes.length < 3) return false;
  if (!"+-*/".includes(partes[0])) return false;
  return partes.slice(1).every(p => !isNaN(parseFloat(p)));
}

// ==========================================================
// POLACA → NORMAL
// ==========================================================
function polacaANormal(txt) {
  const partes = tokenizar(txt);
  if (partes.length === 0) return "";

  const pila = [];

  for (let i = partes.length - 1; i >= 0; i--) {
    const token = partes[i];

    if (!"+-*/".includes(token)) {
      pila.push(token);
    } else {
      const a = pila.pop() ?? "?";
      const b = pila.pop() ?? "?";
      pila.push(`(${a} ${token} ${b})`);
    }
  }

  return pila.join(" ");
}

// ==========================================================
// NORMAL → POLACA (soporta sin espacios, ej: 3+4)
// ==========================================================
function normalAPolaca(txt) {
  const partes = tokenizar(txt);

  if (
    partes.length === 3 &&
    !isNaN(parseFloat(partes[0])) &&
    "+-*/".includes(partes[1]) &&
    !isNaN(parseFloat(partes[2]))
  ) {
    return `${partes[1]}${partes[0]}${partes[2]}`;
  }
  return "";
}

// ==========================================================
// EVALUAR POLACA (procesar de derecha a izquierda - CORRECTO)
// ==========================================================
function evaluarPolaca(txt) {
  const partes = tokenizar(txt);
  if (partes.length < 3) return "";

  const pila = [];

  // Procesamos de derecha a izquierda (prefija)
  for (let i = partes.length - 1; i >= 0; i--) {
    const token = partes[i];

    if (!"+-*/".includes(token)) {
      const num = parseFloat(token);
      if (isNaN(num)) return "";
      pila.push(num);
    } else {
      if (pila.length < 2) return "";
      const a = pila.pop();
      const b = pila.pop();

      let r;
      if (token === "+") r = a + b;
      else if (token === "-") r = a - b;
      else if (token === "*") r = a * b;
      else if (token === "/") {
        if (b === 0) return "Error: división por 0";
        r = a / b;
      }

      pila.push(r);
    }
  }

  if (pila.length !== 1) return "";

  const res = pila[0];
  return Number.isInteger(res) ? res : res;
}

// ==========================================================
// EVENTOS EN TIEMPO REAL
// ==========================================================
polaca.addEventListener("input", () => {
  if (bloqueado) return;
  bloqueado = true;

  const p = polaca.value.trim();
  const n = polacaANormal(p);
  normal.value = n;

  const res = evaluarPolaca(p);
  resultado.innerText = res !== "" ? `Resultado: ${res}` : "";

  bloqueado = false;
});

normal.addEventListener("input", () => {
  if (bloqueado) return;
  bloqueado = true;

  const n = normal.value.trim();
  const p = normalAPolaca(n);
  polaca.value = p;

  const res = evaluarPolaca(p);
  resultado.innerText = res !== "" ? `Resultado: ${res}` : "";

  bloqueado = false;
});

// ==========================================================
// GUARDAR HISTORIAL
// ==========================================================
guardar.addEventListener("click", () => {
  if (polaca.value === "" || normal.value === "") return;

  const linea =
    "Polaca: " + polaca.value +
    "\nNormal: " + normal.value +
    "\n" + resultado.innerText;

  const arr =
    historial.innerText.trim() === ""
      ? []
      : historial.innerText.split("\n\n");

  arr.push(linea);
  historial.innerText = arr.join("\n\n");
});
