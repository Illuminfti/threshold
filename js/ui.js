import { RECEIPT_VIEW } from "./seed.js";
import { dollarsToCents, formatCents } from "./money.js";
import {
  addPerson,
  applyCorrectLine,
  getState,
  removeLine,
  resetAssignments,
  restoreSeededPhoto,
  selectLine,
  setPayer,
  setPhoto,
  snapshot,
  subscribe,
  toggleAssignee,
} from "./store.js";
import { playDemoScript } from "./tools.js";
import { onWebmcpStatus, webmcpStatus } from "./webmcp.js";

let root;
let pencil = null;

export function mount(el) {
  root = el;
  subscribe(render);
  onWebmcpStatus(render);
  render();
}

function personById(id) {
  return getState().people.find((p) => p.id === id);
}

function overlayStyle(line) {
  const top = (line.y0 / RECEIPT_VIEW.height) * 100;
  const height = ((line.y1 - line.y0) / RECEIPT_VIEW.height) * 100;
  return `top:${top}%;height:${Math.max(height, 2.2)}%;`;
}

function paint(line) {
  const people = (line.assignees || []).map((a) => personById(a.personId)).filter(Boolean);
  if (!people.length) return "transparent";
  if (people.length === 1) return hex(people[0].color, 0.38);
  const stops = people.map((p, i) => {
    const a = (i / people.length) * 100;
    const b = ((i + 1) / people.length) * 100;
    return `${hex(p.color, 0.4)} ${a}%, ${hex(p.color, 0.4)} ${b}%`;
  });
  return `linear-gradient(90deg, ${stops.join(", ")})`;
}

function hex(color, alpha) {
  if (!color) return `rgba(212,165,116,${alpha})`;
  const n = color.replace("#", "");
  const r = parseInt(n.slice(0, 2), 16);
  const g = parseInt(n.slice(2, 4), 16);
  const b = parseInt(n.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function initials(name) {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function render() {
  if (!root) return;
  const snap = snapshot();
  const check = snap.check;
  const selected = snap.lines.find((l) => l.id === snap.selectedLineId) || null;

  root.innerHTML = `
    <div class="grain" aria-hidden="true"></div>
    <header class="mast">
      <div class="brand">
        <p class="eyebrow">the photo stays</p>
        <h1>Split</h1>
      </div>
      <p class="lede">Same check. One page. An agent reads the lines. A person sends the ask.</p>
      <div class="mast-meta" id="webmcp-pill"></div>
    </header>

    <main class="table">
      <section class="stage" aria-label="Receipt on the table">
        <div class="photo-frame ${snap.seeded ? "is-seeded" : "is-live"}" id="photo-frame">
          <div class="photo-stack" id="drop-target">
            <img class="receipt-photo" id="receipt-photo" alt="${snap.merchant} guest check" src="${snap.photoSrc}" />
            <div class="overlays" id="overlays"></div>
            <div class="balance-strip" id="balance-strip"></div>
          </div>
          <div class="photo-caption">
            <span>${snap.merchant}${snap.table ? ` · table ${snap.table}` : ""}</span>
            <span>${snap.photoStayed ? "never left this page" : ""}</span>
          </div>
        </div>
        <div class="dropbar">
          <label class="file-pill">
            <input id="file" type="file" accept="image/*" hidden />
            Drop a bill or pick a photo
          </label>
          <button type="button" class="ghost" id="use-seed">Use the seeded dinner</button>
          <button type="button" class="ghost" id="play-script">Play the 90s</button>
        </div>
      </section>

      <aside class="rail" aria-label="Table and ask">
        <section class="card seats">
          <div class="card-head">
            <h2>The table</h2>
            <p>${snap.note}</p>
          </div>
          <div class="chips" id="chips"></div>
          <form class="seat-form" id="seat-form">
            <input name="name" maxlength="24" placeholder="Add a name" autocomplete="off" />
            <button type="submit">Seat</button>
          </form>
        </section>

        <section class="card tabs">
          <div class="card-head">
            <h2>On this check</h2>
            <p class="${check.sumsToBill ? "ok" : "warn"}">${
              check.sumsToBill
                ? `Foots to ${formatCents(check.bill, snap.currency)}`
                : "Does not foot — keep assigning"
            }</p>
          </div>
          <ul class="totals" id="totals"></ul>
        </section>

        <section class="card napkin">
          <div class="card-head">
            <h2>The ask</h2>
            <p>Drafted here. Sent by a person. Never by Split.</p>
          </div>
          <pre class="ask" id="ask">${escapeHtml(snap.draftAsk || "No ask on the table yet.")}</pre>
          <div class="ask-actions">
            <button type="button" class="copy" id="copy-ask" ${snap.draftAsk ? "" : "disabled"}>Copy the ask</button>
            <button type="button" class="send" disabled title="There is no send tool. A human sends this elsewhere.">Send · disabled</button>
          </div>
        </section>

        <div class="utility">
          <button type="button" class="ghost" id="reset">Reset assignments</button>
          ${selected && selected.kind === "item" && !snap.seeded ? `<button type="button" class="ghost" id="remove-line">Remove ${escapeHtml(selected.name)}</button>` : ""}
        </div>
        ${snap.flash ? `<p class="flash">${escapeHtml(snap.flash)}</p>` : ""}
      </aside>
    </main>
  `;

  paintOverlays(snap);
  paintChips(snap);
  paintTotals(snap, check);
  paintWebmcp();
  bind(snap);
}

function paintOverlays(snap) {
  const overlays = document.getElementById("overlays");
  overlays.innerHTML = snap.lines
    .map((line) => {
      const people = (line.assignees || []).map((a) => personById(a.personId)).filter(Boolean);
      const selected = snap.selectedLineId === line.id;
      const labels = people
        .map((p) => `<i style="background:${p.color}">${escapeHtml(initials(p.name))}</i>`)
        .join("");
      return `<button type="button" class="hit ${selected ? "is-on" : ""} ${people.length ? "is-assigned" : ""}" data-line="${line.id}" style="${overlayStyle(line)}background:${paint(line)}">
        <span class="hit-name">${escapeHtml(line.name)}</span>
        <span class="hit-people">${labels}</span>
      </button>`;
    })
    .join("");

  const strip = document.getElementById("balance-strip");
  if (!snap.people.length) {
    strip.innerHTML = `<span>Seat the table. Lines wait on the paper.</span>`;
    return;
  }
  strip.innerHTML = snap.check.people
    .map((p) => {
      const person = personById(p.id);
      return `<span class="pill" style="--c:${person?.color || "#d4a574"}"><b>${escapeHtml(p.name)}</b> ${formatCents(p.total, snap.currency)}${p.isPayer ? " · paid" : ""}</span>`;
    })
    .join("");
  if (snap.check.unassignedSum) {
    strip.innerHTML += `<span class="pill open">open ${formatCents(snap.check.unassignedSum, snap.currency)}</span>`;
  }
}

function paintChips(snap) {
  const chips = document.getElementById("chips");
  if (!snap.people.length) {
    chips.innerHTML = `<p class="empty">No one seated. Four friends ate here. One did not drink.</p>`;
    return;
  }
  chips.innerHTML = snap.people
    .map((p) => {
      const on = snap.selectedLineId && (snap.lines.find((l) => l.id === snap.selectedLineId)?.assignees || []).some((a) => a.personId === p.id);
      return `<button type="button" class="chip ${snap.payerId === p.id ? "is-payer" : ""} ${on ? "is-on" : ""}" data-person="${p.id}" style="--c:${p.color}">
        <i></i>
        <span>${escapeHtml(p.name)}</span>
        ${snap.payerId === p.id ? "<em>paid the house</em>" : "<em>mark payer</em>"}
      </button>`;
    })
    .join("");
}

function paintTotals(snap, check) {
  const totals = document.getElementById("totals");
  if (!snap.people.length) {
    totals.innerHTML = `<li class="empty">Totals land on the photo as soon as people have lines.</li>`;
    return;
  }
  totals.innerHTML = check.people
    .map((p) => {
      const person = personById(p.id);
      return `<li>
        <span class="swatch" style="background:${person?.color}"></span>
        <div>
          <strong>${escapeHtml(p.name)}</strong>
          <small>${formatCents(p.items, snap.currency)} food · ${formatCents(p.tax + p.service + p.tip, snap.currency)} share</small>
        </div>
        <b>${formatCents(p.total, snap.currency)}</b>
      </li>`;
    })
    .join("");
}

function paintWebmcp() {
  const el = document.getElementById("webmcp-pill");
  const status = webmcpStatus();
  if (status.available && status.registered) {
    el.innerHTML = `<span class="pill live">${status.registered} site tools · ${status.via}</span>`;
  } else if (status.available) {
    el.innerHTML = `<span class="pill mid">WebMCP present · registering</span>`;
  } else {
    el.innerHTML = `<span class="pill dim">WebMCP off in this browser · the table still works</span>`;
  }
}

function bind(snap) {
  document.getElementById("file").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (file) takeFile(file);
  });
  document.getElementById("use-seed").addEventListener("click", () => restoreSeededPhoto());
  document.getElementById("play-script").addEventListener("click", async () => {
    restoreSeededPhoto();
    await playDemoScript({ delay: 90 });
  });
  document.getElementById("reset").addEventListener("click", () => resetAssignments());
  const remove = document.getElementById("remove-line");
  if (remove) remove.addEventListener("click", () => removeLine(snap.selectedLineId));

  document.getElementById("seat-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = new FormData(e.target).get("name");
    addPerson(name);
    e.target.reset();
  });

  document.getElementById("chips").addEventListener("click", (e) => {
    const chip = e.target.closest("[data-person]");
    if (!chip) return;
    const id = chip.dataset.person;
    const person = personById(id);
    if (!person) return;
    if (e.target.closest("em") || !snap.selectedLineId) {
      setPayer(person.name);
      return;
    }
    toggleAssignee(snap.selectedLineId, id);
  });

  document.getElementById("overlays").addEventListener("click", (e) => {
    const hit = e.target.closest("[data-line]");
    if (!hit) return;
    e.stopPropagation();
    selectLine(hit.dataset.line);
  });

  document.getElementById("receipt-photo").addEventListener("click", (e) => {
    if (snap.seeded) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const y = ((e.clientY - rect.top) / rect.height) * RECEIPT_VIEW.height;
    openPencil(y);
  });

  document.getElementById("copy-ask").addEventListener("click", async () => {
    if (!snap.draftAsk) return;
    try {
      await navigator.clipboard.writeText(snap.draftAsk);
    } catch {
      window.prompt("Copy the ask", snap.draftAsk);
    }
  });

  const frame = document.getElementById("drop-target");
  ["dragenter", "dragover"].forEach((type) => {
    frame.addEventListener(type, (e) => {
      e.preventDefault();
      frame.classList.add("is-drop");
    });
  });
  ["dragleave", "drop"].forEach((type) => {
    frame.addEventListener(type, (e) => {
      e.preventDefault();
      frame.classList.remove("is-drop");
    });
  });
  frame.addEventListener("drop", (e) => {
    const file = e.dataTransfer?.files?.[0];
    if (file && file.type.startsWith("image/")) takeFile(file);
  });
}

function takeFile(file) {
  const url = URL.createObjectURL(file);
  setPhoto(url, { objectUrl: url, seeded: false });
}

function openPencil(y) {
  closePencil();
  pencil = document.createElement("form");
  pencil.className = "pencil";
  pencil.innerHTML = `
    <p>Read it off the photo</p>
    <input name="name" placeholder="item as printed" required maxlength="40" />
    <input name="price" placeholder="0.00" inputmode="decimal" required />
    <div>
      <button type="submit">Paint the line</button>
      <button type="button" class="ghost" data-cancel>Cancel</button>
    </div>
  `;
  document.getElementById("photo-frame").appendChild(pencil);
  pencil.querySelector("[data-cancel]").addEventListener("click", closePencil);
  pencil.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(pencil);
    const priceCents = dollarsToCents(data.get("price"));
    if (priceCents == null) return;
    applyCorrectLine({
      name: data.get("name"),
      priceCents,
      y0: y - 13,
      y1: y + 13,
    });
    closePencil();
  });
  pencil.querySelector("input").focus();
}

function closePencil() {
  pencil?.remove();
  pencil = null;
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
