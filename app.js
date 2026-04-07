function toTimestampFromDateInput(value) {
  if (typeof value !== "string" || !value.trim()) {
    return { ok: false, error: "invalid_date" };
  }
  const normalized = value.trim().replace(" ", "T");
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) {
    return { ok: false, error: "invalid_date" };
  }
  const milliseconds = date.getTime();
  const seconds = Math.floor(milliseconds / 1000);
  return { ok: true, seconds, milliseconds, date };
}

function parseTimestampInput(value) {
  const raw = typeof value === "string" ? value.trim() : "";
  if (!/^-?\d+$/.test(raw)) {
    return { ok: false, error: "invalid_timestamp" };
  }

  const digits = raw.replace("-", "").length;
  if (digits > 13 || (digits > 10 && digits < 13)) {
    return { ok: false, error: "invalid_timestamp_length" };
  }

  const numeric = Number(raw);
  if (!Number.isFinite(numeric)) {
    return { ok: false, error: "invalid_timestamp" };
  }

  const milliseconds = digits <= 10 ? numeric * 1000 : numeric;
  const date = new Date(milliseconds);
  if (Number.isNaN(date.getTime())) {
    return { ok: false, error: "invalid_timestamp" };
  }

  return { ok: true, milliseconds, seconds: Math.floor(milliseconds / 1000), date };
}

function formatLocalDate(date) {
  return new Intl.DateTimeFormat("es-ES", {
    dateStyle: "full",
    timeStyle: "long",
  }).format(date);
}

function dateToDateTimeLocalValue(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

function initTimestampConverter() {
  const dateInput = document.getElementById("date-input");
  const timestampInput = document.getElementById("timestamp-input");
  const tsSecondsOutput = document.getElementById("ts-seconds-output");
  const tsMillisOutput = document.getElementById("ts-millis-output");
  const dateUtcOutput = document.getElementById("date-utc-output");
  const dateLocalOutput = document.getElementById("date-local-output");
  const statusEl = document.getElementById("status-message");

  const toTsBtn = document.getElementById("to-ts-btn");
  const toDateBtn = document.getElementById("to-date-btn");
  const copyTsBtn = document.getElementById("copy-ts-btn");
  const copyDateBtn = document.getElementById("copy-date-btn");
  const nowBtn = document.getElementById("now-btn");
  const clearBtn = document.getElementById("clear-btn");
  let datePicker = null;

  if (typeof window.flatpickr === "function") {
    datePicker = window.flatpickr(dateInput, {
      enableTime: true,
      time_24hr: true,
      dateFormat: "Y-m-d H:i",
      locale: window.flatpickr?.l10ns?.es || "default",
      allowInput: true,
      monthSelectorType: "static",
      minuteIncrement: 1,
    });
  }

  function setStatus(message, isError = false) {
    statusEl.textContent = message;
    statusEl.classList.toggle("error", isError);
  }

  function convertDateToTimestamp() {
    const dateInputValue =
      datePicker && Array.isArray(datePicker.selectedDates) && datePicker.selectedDates[0]
        ? dateToDateTimeLocalValue(datePicker.selectedDates[0])
        : dateInput.value;
    const result = toTimestampFromDateInput(dateInputValue);
    if (!result.ok) {
      setStatus("Fecha inválida. Usa un valor válido.", true);
      return;
    }
    tsSecondsOutput.textContent = String(result.seconds);
    tsMillisOutput.textContent = String(result.milliseconds);
    timestampInput.value = String(result.seconds);
    setStatus("Fecha convertida a timestamp.");
  }

  function convertTimestampToDate() {
    const result = parseTimestampInput(timestampInput.value);
    if (!result.ok) {
      setStatus("Timestamp inválido. Usa 10 o 13 dígitos numéricos.", true);
      return;
    }
    dateUtcOutput.textContent = result.date.toISOString();
    dateLocalOutput.textContent = formatLocalDate(result.date);
    if (datePicker) {
      datePicker.setDate(result.date, true, "Y-m-d H:i");
    } else {
      dateInput.value = dateToDateTimeLocalValue(result.date);
    }
    tsSecondsOutput.textContent = String(result.seconds);
    tsMillisOutput.textContent = String(result.milliseconds);
    setStatus("Timestamp convertido a fecha.");
  }

  async function copyText(text) {
    if (!text || text === "-") {
      setStatus("No hay resultado para copiar.", true);
      return;
    }
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      setStatus("Resultado copiado.");
      return;
    }
    setStatus("No se pudo copiar automáticamente.", true);
  }

  function clearAll() {
    if (datePicker) {
      datePicker.clear();
    } else {
      dateInput.value = "";
    }
    timestampInput.value = "";
    tsSecondsOutput.textContent = "-";
    tsMillisOutput.textContent = "-";
    dateUtcOutput.textContent = "-";
    dateLocalOutput.textContent = "-";
    setStatus("");
  }

  function useNow() {
    const now = new Date();
    if (datePicker) {
      datePicker.setDate(now, true, "Y-m-d H:i");
    } else {
      dateInput.value = dateToDateTimeLocalValue(now);
    }
    convertDateToTimestamp();
  }

  toTsBtn.addEventListener("click", convertDateToTimestamp);
  toDateBtn.addEventListener("click", convertTimestampToDate);
  copyTsBtn.addEventListener("click", () => {
    copyText(`${tsSecondsOutput.textContent}\n${tsMillisOutput.textContent}`).catch((error) => {
      console.error("Error copiando timestamp:", error);
      setStatus("No se pudo copiar.", true);
    });
  });
  copyDateBtn.addEventListener("click", () => {
    copyText(`${dateUtcOutput.textContent}\n${dateLocalOutput.textContent}`).catch((error) => {
      console.error("Error copiando fecha:", error);
      setStatus("No se pudo copiar.", true);
    });
  });
  nowBtn.addEventListener("click", useNow);
  clearBtn.addEventListener("click", clearAll);
}

if (typeof document !== "undefined") {
  initTimestampConverter();
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    toTimestampFromDateInput,
    parseTimestampInput,
    formatLocalDate,
    dateToDateTimeLocalValue,
  };
}
