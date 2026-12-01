export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, function (character) {
    return {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[character];
  });
}

export function buildMarkdown(columns, tickets, estimates) {
  const lines = [];
  lines.push("# Acme — Cycle 14 triage");
  lines.push("");

  for (const column of columns) {
    const rows = tickets.filter((ticket) => ticket.col === column.key);
    const points = rows.reduce(
      (total, ticket) => total + (estimates[ticket.est] || 0),
      0,
    );

    lines.push(`## ${column.label} (${rows.length} · ${points} pts)`);
    lines.push("");
    lines.push(`_${column.rationale}_`);
    lines.push("");

    for (const ticket of rows) {
      lines.push(
        `- **${ticket.id}** ${ticket.title} — ${ticket.tag}, ${ticket.est}, ${ticket.owner}`,
      );
    }

    lines.push("");
  }

  return lines.join("\n");
}
