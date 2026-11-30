function escapeHtml(value) {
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

function cardTemplate(ticket, activeFilter, ownerClasses) {
  const dim = activeFilter && ticket.tag !== activeFilter ? " dim" : "";
  return (
    '<article class="ticket' +
    dim +
    '" draggable="true" data-id="' +
    escapeHtml(ticket.id) +
    '">' +
    '<div class="ticket-top">' +
    '<span class="tid">' +
    escapeHtml(ticket.id) +
    "</span>" +
    '<button type="button" class="tag tag-' +
    escapeHtml(ticket.tag) +
    '" data-tag="' +
    escapeHtml(ticket.tag) +
    '">' +
    escapeHtml(ticket.tag) +
    "</button>" +
    '<span class="est">' +
    escapeHtml(ticket.est) +
    "</span>" +
    "</div>" +
    '<div class="ttitle">' +
    escapeHtml(ticket.title) +
    "</div>" +
    '<div class="ticket-bot"><span class="owner ' +
    escapeHtml(ownerClasses[ticket.owner] || "o1") +
    '">' +
    escapeHtml(ticket.owner) +
    "</span></div>" +
    "</article>"
  );
}

function columnTemplate(
  column,
  tickets,
  activeFilter,
  estimates,
  ownerClasses,
) {
  const columnTickets = tickets.filter(function (ticket) {
    return ticket.col === column.key;
  });
  const points = columnTickets.reduce(function (total, ticket) {
    return total + (estimates[ticket.est] || 0);
  }, 0);
  return (
    '<section class="col" data-col="' +
    escapeHtml(column.key) +
    '">' +
    '<div class="col-head"><h2>' +
    escapeHtml(column.label) +
    '</h2><span class="count">' +
    columnTickets.length +
    "</span></div>" +
    '<div class="col-body">' +
    columnTickets
      .map(function (ticket) {
        return cardTemplate(ticket, activeFilter, ownerClasses);
      })
      .join("") +
    "</div>" +
    '<div class="col-foot">estimate <b>' +
    points +
    " pt" +
    (points === 1 ? "" : "s") +
    "</b></div>" +
    "</section>"
  );
}

export function renderBoard(
  columns,
  tickets,
  activeFilter,
  estimates,
  ownerClasses,
) {
  const counts = {};
  tickets.forEach(function (ticket) {
    counts[ticket.col] = (counts[ticket.col] || 0) + 1;
  });

  return {
    boardHtml: columns
      .map(function (column) {
        return columnTemplate(
          column,
          tickets,
          activeFilter,
          estimates,
          ownerClasses,
        );
      })
      .join(""),
    summaryHtml: columns
      .map(function (column) {
        return (
          "<b>" +
          (counts[column.key] || 0) +
          "</b>&nbsp;" +
          escapeHtml(column.key)
        );
      })
      .join('<span class="dot">·</span>'),
  };
}
