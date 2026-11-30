import { buildMarkdown } from "./utils.mjs";
import { renderBoard } from "./render.mjs";

// ---------- data ----------
let data;
try {
  data = await fetch("./data/data.json").then(function (response) {
    if (!response.ok) throw new Error("Unable to load data.json");
    return response.json();
  });
} catch (error) {
  document.getElementById("board").textContent = "Unable to load board data.";
  throw error;
}

const COLUMNS = data.COLUMNS;
const EST_PTS = data.EST_PTS;
const INITIAL = data.INITIAL;
const OWNER_CLASS = data.OWNER_CLASS;

let tickets = []; // live state
let activeFilter = null; // tag string or null
let dragId = null;

// ---------- templates ----------
const board = document.getElementById("board");

// ---------- interactions ----------
board.addEventListener("click", function (event) {
  const tag = event.target.closest(".tag");
  if (!tag || !board.contains(tag)) return;

  activeFilter = activeFilter === tag.dataset.tag ? null : tag.dataset.tag;
  render();
});

board.addEventListener("dragstart", function (event) {
  const card = event.target.closest(".ticket");
  if (!card) return;
  dragId = card.dataset.id;
  card.classList.add("dragging");
  event.dataTransfer.effectAllowed = "move";
  event.dataTransfer.setData("text/plain", dragId);
});

board.addEventListener("dragend", function (event) {
  const card = event.target.closest(".ticket");
  if (card) card.classList.remove("dragging");
  dragId = null;
  board.querySelectorAll(".col.dragover").forEach(function (column) {
    column.classList.remove("dragover");
  });
});

board.addEventListener("dragover", function (event) {
  const column = event.target.closest(".col");
  if (!column || !board.contains(column)) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = "move";
  column.classList.add("dragover");
});

board.addEventListener("dragleave", function (event) {
  const column = event.target.closest(".col");
  if (column && !column.contains(event.relatedTarget))
    column.classList.remove("dragover");
});

board.addEventListener("drop", function (event) {
  const column = event.target.closest(".col");
  if (!column || !board.contains(column)) return;
  event.preventDefault();
  column.classList.remove("dragover");
  const ticket = tickets.find(function (item) {
    return item.id === dragId;
  });
  if (ticket && ticket.col !== column.dataset.col) {
    ticket.col = column.dataset.col;
    dragId = null;
    render();
  }
});

function render() {
  const html = renderBoard(
    COLUMNS,
    tickets,
    activeFilter,
    EST_PTS,
    OWNER_CLASS,
  );
  board.innerHTML = html.boardHtml;
  document.getElementById("summary").innerHTML = html.summaryHtml;

  const badge = document.getElementById("filterBadge");
  if (activeFilter) {
    badge.textContent = "filter: " + activeFilter + " ×";
    badge.classList.add("on");
  } else {
    badge.classList.remove("on");
  }
}

document.getElementById("filterBadge").addEventListener("click", function () {
  activeFilter = null;
  render();
});

// ---------- export ----------
const copyBtn = document.getElementById("copyBtn");
let copyTimer = null;
copyBtn.addEventListener("click", function () {
  const md = buildMarkdown(COLUMNS, tickets, EST_PTS);
  function flash() {
    copyBtn.textContent = "Copied ✓";
    copyBtn.classList.add("copied");
    clearTimeout(copyTimer);
    copyTimer = setTimeout(function () {
      copyBtn.textContent = "Copy as markdown";
      copyBtn.classList.remove("copied");
    }, 1200);
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(md).then(flash, flash);
  } else {
    const ta = document.createElement("textarea");
    ta.value = md;
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
    } catch (e) {}
    document.body.removeChild(ta);
    flash();
  }
});

document.getElementById("resetBtn").addEventListener("click", function () {
  tickets = INITIAL.map(function (t) {
    return Object.assign({}, t);
  });
  activeFilter = null;
  render();
});

// ---------- init ----------
tickets = INITIAL.map(function (t) {
  return Object.assign({}, t);
});
render();
