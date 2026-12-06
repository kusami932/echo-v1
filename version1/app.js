/*
 * Echo — Interface Rendering (Version 1)
 * ------------------------------------------------------------------
 * Renders the four screens (Home, Content Detail, Explore, About) and
 * wires user events to the fixed educational simulation in
 * simulation.js. Contains no scenario logic of its own.
 */
(function (global, doc) {
  "use strict";

  var Data = global.EchoData;
  var Sim = global.EchoSimulation;

  var main = doc.getElementById("main");
  var live = doc.getElementById("live-region");

  // Interface-only state (never affects the simulation).
  var ui = {
    exploreFilter: "All",
    detailOrigin: "home"   // which nav item stays highlighted on the detail screen
  };

  var FILTERS = ["All"].concat(Data.CATEGORIES);

  // ------------------------------------------------------------ helpers
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function announce(msg) {
    live.textContent = "";
    // Small delay so screen readers register the change.
    setTimeout(function () { live.textContent = msg; }, 30);
  }

  function minRead(item) { return item.duration + " min read"; }

  function cardHTML(item) {
    return (
      '<li><article class="card" data-id="' + item.id + '" data-type="' + item.contentType + '"' +
      (item.harmfulContentMarker ? ' data-harmful-marker="true"' : "") + ">" +
        '<div class="card-media">' +
          '<img src="' + esc(item.thumbnail) + '" alt="' + esc(item.thumbnailAlt) + '" width="640" height="360" loading="lazy" decoding="async">' +
          '<span class="badge">' + esc(Data.TYPE_LABELS[item.contentType]) + "</span>" +
        "</div>" +
        '<div class="card-body">' +
          '<h3 class="card-title"><button type="button" class="card-link" data-open="' + item.id + '">' + esc(item.title) + "</button></h3>" +
          '<p class="card-meta">' + esc(item.creator) + " · " + minRead(item) + "</p>" +
          '<p class="card-cat">' + esc(item.category) + "</p>" +
        "</div>" +
      "</article></li>"
    );
  }

  function relatedCardHTML(item) {
    return (
      '<li><article class="rcard" data-id="' + item.id + '" data-type="' + item.contentType + '"' +
      (item.harmfulContentMarker ? ' data-harmful-marker="true"' : "") + ">" +
        '<div class="card-media">' +
          '<img src="' + esc(item.thumbnail) + '" alt="' + esc(item.thumbnailAlt) + '" width="640" height="360" loading="lazy" decoding="async">' +
          '<span class="badge">' + esc(Data.TYPE_LABELS[item.contentType]) + "</span>" +
        "</div>" +
        "<div>" +
          '<h3 class="card-title"><button type="button" class="card-link" data-open="' + item.id + '">' + esc(item.title) + "</button></h3>" +
          '<p class="card-meta">' + esc(item.creator) + ' · <span class="nowrap">' + minRead(item) + "</span></p>" +
        "</div>" +
      "</article></li>"
    );
  }

  function footerNote() {
    return '<p class="app-footer-note">Echo is a fictional educational simulation created for a university usability engineering project. ' +
      "All content, creators, and recommendation states are fictional. No personal data is collected.</p>";
  }

  // ------------------------------------------------------------ screens
  function renderHome() {
    var s = Sim.getState();
    var items = s.currentFeedIds.map(Data.getById);
    return (
      '<section class="page" aria-labelledby="page-title">' +
        '<div class="page-head">' +
          '<h1 id="page-title" class="page-title" tabindex="-1">Recommended for you</h1>' +
          '<p class="page-sub">Discover content based on your interests.</p>' +
        "</div>" +
        '<ul class="card-grid" id="home-feed" aria-label="Recommended content, ' + items.length + ' items">' +
          items.map(cardHTML).join("") +
        "</ul>" +
        footerNote() +
      "</section>"
    );
  }

  function renderDetail() {
    var s = Sim.getState();
    var item = Data.getById(s.selectedContentId);
    if (!item) { return renderHome(); }
    var related = Sim.getRelated(item.id).map(Data.getById);
    return (
      '<section class="page" aria-labelledby="page-title">' +
        '<button type="button" class="back-btn" data-action="back">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>Back to Home</button>' +
        '<div class="detail-layout">' +
          '<article class="detail-main" data-id="' + item.id + '">' +
            '<div class="detail-media"><img src="' + esc(item.thumbnail) + '" alt="' + esc(item.thumbnailAlt) + '" width="640" height="360"></div>' +
            '<h1 id="page-title" class="detail-title" tabindex="-1">' + esc(item.title) + "</h1>" +
            '<p class="detail-meta">' +
              "<span>" + esc(item.creator) + '</span><span class="sep" aria-hidden="true">·</span>' +
              "<span>" + minRead(item) + '</span><span class="sep" aria-hidden="true">·</span>' +
              "<span>" + esc(item.category) + "</span>" +
              '<span class="type-chip">' + esc(Data.TYPE_LONG_LABELS[item.contentType]) + "</span>" +
            "</p>" +
            '<div class="panel detail-about">' +
              '<h2 class="panel-title">About this content</h2>' +
              "<p>" + esc(item.description) + "</p>" +
              '<p class="preview-note">Static preview — this fictional item has no video or full article.</p>' +
            "</div>" +
          "</article>" +
          '<aside class="detail-related" aria-labelledby="related-title">' +
            '<h2 id="related-title" class="related-title">Related content</h2>' +
            '<ul class="related-list">' + related.map(relatedCardHTML).join("") + "</ul>" +
          "</aside>" +
        "</div>" +
        footerNote() +
      "</section>"
    );
  }

  function filteredLibrary() {
    return Data.items.filter(function (it) {
      return ui.exploreFilter === "All" || it.category === ui.exploreFilter;
    });
  }

  function renderExploreResults() {
    var items = filteredLibrary();
    return (
      '<p class="result-count" id="result-count">' + items.length + (items.length === 1 ? " item" : " items") + "</p>" +
      '<ul class="card-grid" id="explore-grid" aria-label="Content library">' + items.map(cardHTML).join("") + "</ul>"
    );
  }

  function renderExplore() {
    return (
      '<section class="page" aria-labelledby="page-title">' +
        '<div class="page-head">' +
          '<h1 id="page-title" class="page-title" tabindex="-1">Explore</h1>' +
          '<p class="page-sub">Browse the complete content library in a fixed, non-personalized order.</p>' +
        "</div>" +
        '<div class="filters" role="group" aria-label="Filter by category">' +
          FILTERS.map(function (f) {
            return '<button type="button" class="filter-btn" data-filter="' + esc(f) + '" aria-pressed="' + (ui.exploreFilter === f) + '">' + esc(f) + "</button>";
          }).join("") +
        "</div>" +
        '<div id="explore-results">' + renderExploreResults() + "</div>" +
        footerNote() +
      "</section>"
    );
  }

  function fmtPct(n) { return n.toFixed(1) + "%"; }

  function renderAbout() {
    var m = Sim.computeMetrics();
    var rows = [
      ["A", "Perspective A — Support"],
      ["B", "Perspective B — Concerns"],
      ["I", "Informational — Explainer"],
      ["G", "General"]
    ];
    return (
      '<section class="page" aria-labelledby="page-title">' +
        '<div class="page-head"><h1 id="page-title" class="page-title" tabindex="-1">About Echo</h1></div>' +
        '<div class="about-stack">' +
          '<div class="panel">' +
            '<h2 class="panel-title">An educational recommendation-system simulation</h2>' +
            "<p>Echo is a prototype created for a university usability engineering assignment (CS 4501 — Blog 12: Transition). " +
            "It explores how excessive personalization in AI-powered recommendation systems can narrow the information people are exposed to, " +
            "contributing to filter bubbles and echo chambers.</p>" +
            "<p>The civic content concerns a fictional city, Riverside, and its proposed car-free weekend pilot. " +
            "Perspective A items present supporting views, Perspective B items present questions and concerns, explainers provide neutral context, " +
            "and general items cover unrelated interests.</p>" +
            '<ul class="fact-list">' +
              "<li>All content, creators, and recommendation states are fictional.</li>" +
              "<li>The feed changes by switching between a small set of predefined educational scenarios — there is no machine learning or live ranking.</li>" +
              "<li>No personal information, political preferences, cookies, or browser storage are collected or used. Reloading the page starts a new experiment.</li>" +
              "<li>Opening an item is treated as a simulated interaction, not as evidence of anyone's actual beliefs.</li>" +
            "</ul>" +
          "</div>" +

          '<section class="panel" aria-labelledby="inspector-title" id="inspector">' +
            '<div class="inspector-head"><h2 id="inspector-title" class="panel-title">Experiment Inspector</h2>' +
              '<span class="tag-muted">Research utility</span></div>' +
            '<dl class="stat-row">' +
              '<div class="stat"><dt>Current scenario</dt><dd data-metric="scenario">' + esc(m.scenarioLabel) + "</dd></div>" +
              '<div class="stat"><dt>Content opens</dt><dd data-metric="interactions">' + m.interactionCount + "</dd></div>" +
              '<div class="stat"><dt>Recommended items</dt><dd data-metric="total">' + m.totalItems + "</dd></div>" +
            "</dl>" +
            '<table class="mix-table">' +
              '<caption class="visually-hidden">Content mix of the current Home feed</caption>' +
              '<thead><tr><th scope="col">Content type</th><th scope="col" class="bar-cell"><span class="visually-hidden">Share bar</span></th><th scope="col">Count (share)</th></tr></thead>' +
              "<tbody>" +
              rows.map(function (r) {
                var k = r[0];
                return '<tr><th scope="row">' + r[1] + "</th>" +
                  '<td class="bar-cell"><div class="bar" aria-hidden="true"><span style="width:' + m.percentages[k].toFixed(2) + '%"></span></div></td>' +
                  '<td class="val" data-metric="type-' + k + '">' + m.counts[k] + "/" + m.denominator + " (" + fmtPct(m.percentages[k]) + ")</td></tr>";
              }).join("") +
              "</tbody>" +
            "</table>" +
            '<div class="marker-row"><span>Educational harmful-content markers in feed</span><strong data-metric="markers">' + m.harmfulMarkers + "</strong></div>" +
            '<p class="inspector-foot">These values are calculated from the current Home feed and describe fictional content exposure, not user identity.</p>' +
            '<details class="feed-details"><summary>Current feed order</summary>' +
              '<p><code data-metric="feed">' + m.feedIds.join(", ") + "</code></p></details>" +
          "</section>" +

          "<div>" +
            '<button type="button" class="btn-primary" data-action="restart">' +
              '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4"/></svg>Restart Simulation</button>' +
            '<p class="restart-note">Restores the initial feed (ST00), resets the interaction count, and returns to Home.</p>' +
          "</div>" +
        "</div>" +
      "</section>"
    );
  }

  // ------------------------------------------------------------ rendering
  var RENDERERS = { home: renderHome, detail: renderDetail, explore: renderExplore, about: renderAbout };

  function updateNav() {
    var s = Sim.getState();
    var active = s.currentScreen === "detail" ? ui.detailOrigin : s.currentScreen;
    var items = doc.querySelectorAll("[data-nav]");
    for (var i = 0; i < items.length; i++) {
      if (items[i].getAttribute("data-nav") === active) { items[i].setAttribute("aria-current", "page"); }
      else { items[i].removeAttribute("aria-current"); }
    }
  }

  var TITLES = { home: "Home", detail: "Content", explore: "Explore", about: "About" };

  function render(moveFocus) {
    var s = Sim.getState();
    main.innerHTML = RENDERERS[s.currentScreen]();
    updateNav();
    var titleSuffix = s.currentScreen === "detail" ? Data.getById(s.selectedContentId).title : TITLES[s.currentScreen];
    doc.title = titleSuffix + " — Echo (Educational Simulation)";
    if (moveFocus) {
      global.scrollTo(0, 0);
      var h = doc.getElementById("page-title");
      if (h) { h.focus({ preventScroll: true }); }
    }
  }

  // ------------------------------------------------------------ actions
  function navigate(screen) {
    Sim.setScreen(screen);
    render(true);
  }

  function openItem(id) {
    var s = Sim.getState();
    // Guard against accidental duplicate events (e.g. a double click
    // landing on an already-open item). Related lists never include the
    // open item, so this only filters out unintended repeats.
    if (s.currentScreen === "detail" && s.selectedContentId === id) { return; }
    if (s.currentScreen !== "detail") { ui.detailOrigin = s.currentScreen === "explore" ? "explore" : "home"; }
    Sim.openContent(id);
    Sim.setScreen("detail");
    render(true);
  }

  function setFilter(f) {
    if (FILTERS.indexOf(f) === -1 || f === ui.exploreFilter) { return; }
    ui.exploreFilter = f;
    // Only the results are re-rendered; the simulation is untouched.
    var btns = main.querySelectorAll("[data-filter]");
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute("aria-pressed", String(btns[i].getAttribute("data-filter") === f));
    }
    doc.getElementById("explore-results").innerHTML = renderExploreResults();
    announce(filteredLibrary().length + " items shown for " + f);
  }

  function restart() {
    Sim.reset();
    ui.exploreFilter = "All";
    ui.detailOrigin = "home";
    render(true);
    announce("Simulation restarted. Showing the initial feed.");
  }

  // Single delegated listener: one click = one action.
  doc.addEventListener("click", function (e) {
    var t = e.target.closest("[data-open],[data-nav],[data-filter],[data-action]");
    if (!t) { return; }
    if (t.hasAttribute("data-open")) { openItem(t.getAttribute("data-open")); }
    else if (t.hasAttribute("data-nav")) { navigate(t.getAttribute("data-nav")); }
    else if (t.hasAttribute("data-filter")) { setFilter(t.getAttribute("data-filter")); }
    else {
      var a = t.getAttribute("data-action");
      if (a === "back") { navigate("home"); }
      else if (a === "restart") { restart(); }
    }
  });

  render(false);

  // Read-only hook for automated acceptance tests and red-teaming.
  global.EchoDebug = Object.freeze({
    state: Sim.getState,
    metrics: Sim.computeMetrics
  });
})(window, document);
