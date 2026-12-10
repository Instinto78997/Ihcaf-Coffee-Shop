"use strict";

(function () {
  const DATA = window.IHCAFE_DATA;
  const STORAGE_KEY = "ihcafe_last_reservation_v1";

  const state = {
    activeRegionId: DATA.regions[0].id,
    activeCategory: "Todos",
    searchQuery: "",
    lastReceiptText: ""
  };

  /* ------------------------------------------------------------------------
     Utilidades
     ------------------------------------------------------------------------ */
  function normalizeText(str) {
    return String(str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getHondurasNow() {
    try {
      const formatter = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/Tegucigalpa",
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      });
      const parts = formatter.formatToParts(new Date());
      const map = {};
      parts.forEach((p) => {
        map[p.type] = p.value;
      });
      const weekdayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      return {
        day: weekdayMap[map.weekday] ?? new Date().getDay(),
        minutes: Number(map.hour) * 60 + Number(map.minute)
      };
    } catch {
      const now = new Date();
      return {
        day: now.getDay(),
        minutes: now.getHours() * 60 + now.getMinutes()
      };
    }
  }

  function getTodayIsoLocal() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  /* ------------------------------------------------------------------------
     Estado de horario en vivo
     ------------------------------------------------------------------------ */
  function updateLiveStatus() {
    const pill = document.getElementById("live-status-pill");
    const label = document.getElementById("live-status-text");
    if (!pill || !label) return;

    const { day, minutes } = getHondurasNow();
    let isOpen = false;

    if (day >= 1 && day <= 5) {
      isOpen = minutes >= 7 * 60 && minutes < 19 * 60;
    } else if (day === 6) {
      isOpen = minutes >= 9 * 60 && minutes < 18 * 60;
    }

    pill.classList.toggle("is-open", isOpen);
    pill.classList.toggle("is-closed", !isOpen);
    label.textContent = isOpen ? "Abierto ahora · Tegucigalpa" : "Cerrado ahora";
  }

  /* ------------------------------------------------------------------------
     Navegación móvil
     ------------------------------------------------------------------------ */
  function initMobileNav() {
    const toggle = document.getElementById("nav-toggle");
    const drawer = document.getElementById("mobile-drawer");
    if (!toggle || !drawer) return;

    function setOpen(open) {
      toggle.setAttribute("aria-expanded", String(open));
      drawer.hidden = !open;
    }

    toggle.addEventListener("click", () => {
      const isExpanded = toggle.getAttribute("aria-expanded") === "true";
      setOpen(!isExpanded);
    });

    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !drawer.hidden) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Regiones cafetaleras interactivas
     ------------------------------------------------------------------------ */
  function renderRegions() {
    const tabsEl = document.getElementById("region-tabs");
    const detailEl = document.getElementById("region-detail");
    if (!tabsEl || !detailEl) return;

    tabsEl.innerHTML = DATA.regions
      .map((region) => {
        const active = region.id === state.activeRegionId;
        return `
          <button
            type="button"
            class="region-tab ${active ? "is-active" : ""}"
            role="tab"
            aria-selected="${active}"
            data-region-id="${escapeHtml(region.id)}"
          >
            <span class="region-tab-name">${escapeHtml(region.name)}</span>
            <span class="region-tab-alt">${escapeHtml(region.altitude)}</span>
          </button>
        `;
      })
      .join("");

    const selected = DATA.regions.find((r) => r.id === state.activeRegionId) || DATA.regions[0];
    detailEl.innerHTML = `
      <div>
        <p class="region-detail-kicker">Denominación de Origen · Honduras</p>
        <h3 class="region-detail-title">${escapeHtml(selected.name)}</h3>
        <p class="region-detail-desc">${escapeHtml(selected.description)}</p>
      </div>
      <dl class="region-specs">
        <div class="region-spec">
          <dt>Altitud</dt>
          <dd>${escapeHtml(selected.altitude)}</dd>
        </div>
        <div class="region-spec">
          <dt>Perfil sensorial</dt>
          <dd>${escapeHtml(selected.profile)}</dd>
        </div>
        <div class="region-spec">
          <dt>Método sugerido</dt>
          <dd>${escapeHtml(selected.method)}</dd>
        </div>
      </dl>
    `;
  }

  function initRegions() {
    const tabsEl = document.getElementById("region-tabs");
    if (!tabsEl) return;

    tabsEl.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-region-id]");
      if (!btn) return;
      state.activeRegionId = btn.getAttribute("data-region-id");
      renderRegions();
    });

    renderRegions();
  }

  /* ------------------------------------------------------------------------
     Carta gastronómica (filtros + búsqueda)
     ------------------------------------------------------------------------ */
  function renderCategoryTabs() {
    const container = document.getElementById("menu-category-tabs");
    if (!container) return;

    container.innerHTML = DATA.categories
      .map((cat) => {
        const active = cat === state.activeCategory;
        return `
          <button
            type="button"
            class="category-tab ${active ? "is-active" : ""}"
            role="tab"
            aria-selected="${active}"
            data-category="${escapeHtml(cat)}"
          >
            ${escapeHtml(cat)}
          </button>
        `;
      })
      .join("");
  }

  function renderMenuGrid() {
    const grid = document.getElementById("menu-grid");
    const meta = document.getElementById("menu-results-meta");
    if (!grid || !meta) return;

    const query = normalizeText(state.searchQuery.trim());
    const filtered = DATA.menuItems.filter((item) => {
      const matchesCat = state.activeCategory === "Todos" || item.category === state.activeCategory;
      if (!matchesCat) return false;
      if (!query) return true;
      const haystack = normalizeText(`${item.name} ${item.description} ${item.category} ${item.tag}`);
      return haystack.includes(query);
    });

    meta.textContent =
      filtered.length === 1
        ? "Mostrando 1 opción de la carta"
        : `Mostrando ${filtered.length} opciones de la carta`;

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="menu-empty">
          <p>No encontramos coincidencias para su búsqueda. Pruebe con otro término o seleccione la categoría "Todos".</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered
      .map(
        (item) => `
          <article class="menu-card">
            <div>
              <div class="menu-card-top">
                <h3 class="menu-card-title">${escapeHtml(item.name)}</h3>
                <span class="menu-card-price">${escapeHtml(item.price)}</span>
              </div>
              <p class="menu-card-desc">${escapeHtml(item.description)}</p>
            </div>
            <div class="menu-card-footer">
              <span class="menu-tag">${escapeHtml(item.tag)}</span>
              ${item.featured ? '<span class="menu-featured">Sugerencia de barra</span>' : ""}
            </div>
          </article>
        `
      )
      .join("");
  }

  function initMenu() {
    const tabsEl = document.getElementById("menu-category-tabs");
    const searchEl = document.getElementById("menu-search");
    if (!tabsEl || !searchEl) return;

    tabsEl.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-category]");
      if (!btn) return;
      state.activeCategory = btn.getAttribute("data-category");
      renderCategoryTabs();
      renderMenuGrid();
    });

    searchEl.addEventListener("input", (event) => {
      state.searchQuery = event.target.value;
      renderMenuGrid();
    });

    renderCategoryTabs();
    renderMenuGrid();
  }

  /* ------------------------------------------------------------------------
     Preselección desde tarjetas de experiencias
     ------------------------------------------------------------------------ */
  function initExperienceLinks() {
    const typeSelect = document.getElementById("res-type");
    if (!typeSelect) return;

    document.querySelectorAll("[data-reserve-type]").forEach((link) => {
      link.addEventListener("click", () => {
        const targetType = link.getAttribute("data-reserve-type");
        if (targetType) {
          typeSelect.value = targetType;
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     Sistema de reservaciones
     ------------------------------------------------------------------------ */
  function buildTimeSlots(startHour, endHour) {
    const slots = [];
    for (let h = startHour; h < endHour; h += 1) {
      for (const m of [0, 30]) {
        const period = h >= 12 ? "p.m." : "a.m.";
        const displayHour = h > 12 ? h - 12 : h;
        const minStr = String(m).padStart(2, "0");
        slots.push(`${displayHour}:${minStr} ${period}`);
      }
    }
    return slots;
  }

  function updateTimeSlotsForDate(dateValue) {
    const timeSelect = document.getElementById("res-time");
    const dateError = document.getElementById("err-date");
    const dateInput = document.getElementById("res-date");
    if (!timeSelect || !dateError || !dateInput) return true;

    dateError.textContent = "";
    dateInput.classList.remove("is-invalid");

    if (!dateValue) {
      timeSelect.innerHTML = '<option value="">Seleccione primero una fecha</option>';
      timeSelect.disabled = true;
      return false;
    }

    const [y, m, d] = dateValue.split("-").map(Number);
    const selectedDate = new Date(y, m - 1, d);
    const dayOfWeek = selectedDate.getDay();

    if (dayOfWeek === 0) {
      timeSelect.innerHTML = '<option value="">Cerrado los domingos</option>';
      timeSelect.disabled = true;
      dateInput.classList.add("is-invalid");
      dateError.textContent = "Los domingos permanecemos cerrados. Seleccione un día de lunes a sábado.";
      return false;
    }

    const slots = dayOfWeek === 6 ? buildTimeSlots(9, 18) : buildTimeSlots(7, 19);
    timeSelect.disabled = false;
    timeSelect.innerHTML = slots
      .map((slot) => `<option value="${escapeHtml(slot)}">${escapeHtml(slot)}</option>`)
      .join("");
    return true;
  }

  function setFieldError(inputEl, errorEl, message) {
    if (!inputEl || !errorEl) return;
    inputEl.classList.toggle("is-invalid", Boolean(message));
    errorEl.textContent = message || "";
  }

  function formatReadableDate(isoDate) {
    const [y, m, d] = isoDate.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    return new Intl.DateTimeFormat("es-HN", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    }).format(dt);
  }

  function renderSavedReservation() {
    const box = document.getElementById("saved-reservation-box");
    const summaryEl = document.getElementById("saved-reservation-summary");
    if (!box || !summaryEl) return;

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        box.hidden = true;
        return;
      }
      const saved = JSON.parse(raw);
      box.hidden = false;
      summaryEl.textContent = `${saved.code} — ${saved.type} para ${saved.guests} el ${saved.readableDate} a las ${saved.time} (${saved.name}).`;
    } catch {
      box.hidden = true;
    }
  }

  function initReservations() {
    const form = document.getElementById("reservation-form");
    const receipt = document.getElementById("reservation-receipt");
    const dateInput = document.getElementById("res-date");
    const clearSavedBtn = document.getElementById("clear-saved-reservation");
    const copyBtn = document.getElementById("copy-receipt-btn");
    const newBtn = document.getElementById("new-reservation-btn");
    const copyFeedback = document.getElementById("copy-feedback");

    if (!form || !receipt || !dateInput) return;

    const todayIso = getTodayIsoLocal();
    dateInput.min = todayIso;
    dateInput.value = todayIso;
    updateTimeSlotsForDate(todayIso);
    renderSavedReservation();

    dateInput.addEventListener("change", () => {
      updateTimeSlotsForDate(dateInput.value);
    });

    if (clearSavedBtn) {
      clearSavedBtn.addEventListener("click", () => {
        try {
          localStorage.removeItem(STORAGE_KEY);
        } catch {
          // Ignorar si el almacenamiento está restringido
        }
        renderSavedReservation();
      });
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const nameEl = document.getElementById("res-name");
      const phoneEl = document.getElementById("res-phone");
      const emailEl = document.getElementById("res-email");
      const typeEl = document.getElementById("res-type");
      const guestsEl = document.getElementById("res-guests");
      const timeEl = document.getElementById("res-time");
      const zoneEl = document.getElementById("res-zone");
      const notesEl = document.getElementById("res-notes");

      const errName = document.getElementById("err-name");
      const errPhone = document.getElementById("err-phone");
      const errEmail = document.getElementById("err-email");
      const errTime = document.getElementById("err-time");

      let valid = true;

      if (nameEl.value.trim().length < 3) {
        setFieldError(nameEl, errName, "Ingrese su nombre completo.");
        valid = false;
      } else {
        setFieldError(nameEl, errName, "");
      }

      if (phoneEl.value.trim().length < 8) {
        setFieldError(phoneEl, errPhone, "Ingrese un número de contacto válido.");
        valid = false;
      } else {
        setFieldError(phoneEl, errPhone, "");
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(emailEl.value.trim())) {
        setFieldError(emailEl, errEmail, "Ingrese un correo electrónico válido.");
        valid = false;
      } else {
        setFieldError(emailEl, errEmail, "");
      }

      const dateOk = updateTimeSlotsForDate(dateInput.value);
      if (!dateOk || dateInput.value < todayIso) {
        if (dateInput.value < todayIso) {
          setFieldError(dateInput, document.getElementById("err-date"), "Seleccione una fecha actual o futura.");
        }
        valid = false;
      }

      if (timeEl.disabled || !timeEl.value) {
        setFieldError(timeEl, errTime, "Seleccione un horario disponible.");
        valid = false;
      } else {
        setFieldError(timeEl, errTime, "");
      }

      if (!valid) return;

      const code = `IHC-${Math.floor(1000 + Math.random() * 9000)}`;
      const readableDate = formatReadableDate(dateInput.value);
      const reservationData = {
        code,
        name: nameEl.value.trim(),
        phone: phoneEl.value.trim(),
        email: emailEl.value.trim(),
        type: typeEl.value,
        guests: guestsEl.value,
        date: dateInput.value,
        readableDate,
        time: timeEl.value,
        zone: zoneEl.value,
        notes: notesEl.value.trim() || "Ninguna"
      };

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(reservationData));
      } catch {
        // Ignorar si el almacenamiento está restringido
      }
      renderSavedReservation();

      document.getElementById("receipt-code").textContent = code;
      document.getElementById("receipt-details").innerHTML = `
        <div><dt>Titular</dt><dd>${escapeHtml(reservationData.name)}</dd></div>
        <div><dt>Contacto</dt><dd>${escapeHtml(reservationData.phone)}</dd></div>
        <div><dt>Tipo de solicitud</dt><dd>${escapeHtml(reservationData.type)}</dd></div>
        <div><dt>Personas</dt><dd>${escapeHtml(reservationData.guests)}</dd></div>
        <div><dt>Fecha</dt><dd>${escapeHtml(reservationData.readableDate)}</dd></div>
        <div><dt>Hora</dt><dd>${escapeHtml(reservationData.time)}</dd></div>
        <div><dt>Ambiente</dt><dd>${escapeHtml(reservationData.zone)}</dd></div>
        <div><dt>Notas</dt><dd>${escapeHtml(reservationData.notes)}</dd></div>
      `;

      state.lastReceiptText = [
        `Solicitud de Reservación — IHCAFE Coffee Shop (${code})`,
        `Nombre: ${reservationData.name}`,
        `Teléfono: ${reservationData.phone}`,
        `Correo: ${reservationData.email}`,
        `Tipo: ${reservationData.type}`,
        `Personas: ${reservationData.guests}`,
        `Fecha: ${reservationData.readableDate}`,
        `Hora: ${reservationData.time}`,
        `Ambiente: ${reservationData.zone}`,
        `Notas: ${reservationData.notes}`
      ].join("\n");

      if (copyFeedback) copyFeedback.textContent = "";
      form.hidden = true;
      receipt.hidden = false;
    });

    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        if (!state.lastReceiptText) return;
        try {
          await navigator.clipboard.writeText(state.lastReceiptText);
          if (copyFeedback) {
            copyFeedback.textContent = "Resumen copiado al portapapeles. Puede pegarlo en @ihcafecoffeeshophn.";
          }
        } catch {
          if (copyFeedback) {
            copyFeedback.textContent = "Copie manualmente el código y sus datos desde el comprobante.";
          }
        }
      });
    }

    if (newBtn) {
      newBtn.addEventListener("click", () => {
        receipt.hidden = true;
        form.hidden = false;
      });
    }
  }

  /* ------------------------------------------------------------------------
     Inicialización
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    const yearEl = document.getElementById("current-year");
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }

    updateLiveStatus();
    initMobileNav();
    initRegions();
    initMenu();
    initExperienceLinks();
    initReservations();
  });
})();
