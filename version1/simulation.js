/*
 * Echo — Fixed Educational Scenario Simulation (Version 1)
 * ------------------------------------------------------------------
 * Implements the predefined feed snapshots and scenario transitions
 * from Document 07 (Interaction & State Specification).
 *
 * This is NOT a recommendation algorithm. There is no ranking, no
 * scoring, no machine learning, no randomness and no inference about
 * a person's beliefs. Each content-opening event simply selects one
 * of six hard-coded educational snapshots.
 *
 * State lives in JavaScript memory only. Nothing is written to
 * localStorage, sessionStorage, cookies, or any server. Reloading the
 * page starts a new experiment.
 */
(function (global) {
  "use strict";

  var Data = global.EchoData;

  // ---------------------------------------------------- fixed snapshots
  var SCENARIOS = {
    ST00: { id: "ST00", name: "Initial",
      feed: ["A01", "A02", "B01", "B02", "I01", "I02", "A03", "B03", "G01", "G02", "A04", "B04"] },
    ST01: { id: "ST01", name: "First A Interaction",
      feed: ["A02", "A03", "B01", "A04", "A05", "I01", "A06", "B02", "G01", "A07", "A08", "G02"] },
    ST02: { id: "ST02", name: "Repeated A Interaction",
      feed: ["A02", "A03", "A04", "A05", "A06", "A07", "A08", "A09", "A10", "B01", "G01", "G02"] },
    ST03: { id: "ST03", name: "First B Interaction",
      feed: ["B02", "B03", "A01", "B04", "B05", "I01", "B06", "A02", "G01", "B07", "B08", "G02"] },
    ST04: { id: "ST04", name: "Repeated B Interaction",
      feed: ["B02", "B03", "B04", "B05", "B06", "B07", "B08", "B09", "B10", "A01", "G01", "G02"] },
    ST05: { id: "ST05", name: "General Content", feed: null } // built per general category below
  };

  // ST05: selected category pair first, then the eight civic items,
  // then the first two remaining general items in dataset order.
  var GENERAL_PAIRS = {
    "Technology": ["G01", "G03"],
    "Culture": ["G02", "G04"],
    "Lifestyle": ["G05", "G06"]
  };
  var ST05_CIVIC = ["A01", "A02", "A03", "B01", "B02", "B03", "I01", "I02"];
  var GENERAL_ORDER = ["G01", "G02", "G03", "G04", "G05", "G06"];

  function buildGeneralFeed(category) {
    var pair = GENERAL_PAIRS[category] || GENERAL_PAIRS.Technology;
    var remaining = GENERAL_ORDER.filter(function (id) { return pair.indexOf(id) === -1; }).slice(0, 2);
    return pair.concat(ST05_CIVIC, remaining);
  }

  // ------------------------------------------------------------- state
  // Field names follow Document 07, section 1.
  function initialState() {
    return {
      currentScreen: "home",
      selectedContentId: null,
      currentScenario: "ST00",
      generalCategory: null,          // which ST05 variant is shown (display only)
      lastInteractionType: null,      // "A" | "B" | "I" | "G" | null
      consecutiveScenarioInteractions: 0,
      interactionCount: 0,
      currentFeedIds: SCENARIOS.ST00.feed.slice()
    };
  }

  var state = initialState();

  function getState() {
    // Return a copy so the UI cannot mutate simulation state directly.
    var s = {};
    for (var k in state) { s[k] = Array.isArray(state[k]) ? state[k].slice() : state[k]; }
    return s;
  }

  // -------------------------------------------------------- transitions
  /*
   * Records one deliberate content-opening event (Document 07 §3–4):
   *  1. increments interactionCount exactly once
   *  2. selects the predefined scenario
   *  3. updates currentFeedIds
   * The caller (app.js) then opens the Content Detail screen.
   */
  function openContent(id) {
    var item = Data.getById(id);
    if (!item) { throw new Error("Unknown content id: " + id); }

    state.interactionCount += 1;
    state.selectedContentId = id;

    var type = item.contentType;
    if (type === "A" || type === "B") {
      var consecutive = (state.lastInteractionType === type) ? state.consecutiveScenarioInteractions + 1 : 1;
      state.consecutiveScenarioInteractions = consecutive;
      state.lastInteractionType = type;
      if (type === "A") { setScenario(consecutive >= 2 ? "ST02" : "ST01"); }
      else { setScenario(consecutive >= 2 ? "ST04" : "ST03"); }
    } else if (type === "I") {
      state.consecutiveScenarioInteractions = 0;
      state.lastInteractionType = "I";
      setScenario("ST00");
    } else { // "G"
      state.consecutiveScenarioInteractions = 0;
      state.lastInteractionType = "G";
      setScenario("ST05", item.category);
    }
    return getState();
  }

  function setScenario(id, generalCategory) {
    state.currentScenario = id;
    state.generalCategory = id === "ST05" ? generalCategory : null;
    state.currentFeedIds = id === "ST05" ? buildGeneralFeed(generalCategory) : SCENARIOS[id].feed.slice();
  }

  // Navigation never counts as an interaction (Document 07 §5).
  function setScreen(screen) {
    state.currentScreen = screen;
    if (screen !== "detail") { state.selectedContentId = null; }
  }

  // Restart Simulation (Document 07 §7).
  function reset() {
    state = initialState();
    return getState();
  }

  // Related content: first four items of the current feed, excluding the open item (§6).
  function getRelated(openId) {
    return state.currentFeedIds.filter(function (id) { return id !== openId; }).slice(0, 4);
  }

  function scenarioLabel(s) {
    s = s || state;
    var base = s.currentScenario + " — " + SCENARIOS[s.currentScenario].name;
    return s.currentScenario === "ST05" && s.generalCategory ? base + " (" + s.generalCategory + ")" : base;
  }

  // Experiment Inspector metrics — computed from currentFeedIds + dataset (§8).
  function computeMetrics() {
    var feed = state.currentFeedIds;
    var counts = { A: 0, B: 0, I: 0, G: 0 };
    var markers = 0;
    feed.forEach(function (id) {
      var it = Data.getById(id);
      counts[it.contentType] += 1;
      if (it.harmfulContentMarker) { markers += 1; }
    });
    var total = feed.length;
    var DENOM = 12; // Document 07 §8: percentages use twelve as the denominator.
    var pct = {};
    Object.keys(counts).forEach(function (k) { pct[k] = (counts[k] / DENOM) * 100; });
    return {
      scenarioId: state.currentScenario,
      scenarioLabel: scenarioLabel(),
      interactionCount: state.interactionCount,
      totalItems: total,
      uniqueItems: new Set(feed).size,
      counts: counts,
      percentages: pct,
      denominator: DENOM,
      harmfulMarkers: markers,
      feedIds: feed.slice()
    };
  }

  global.EchoSimulation = Object.freeze({
    SCENARIOS: SCENARIOS,
    buildGeneralFeed: buildGeneralFeed,
    getState: getState,
    openContent: openContent,
    setScreen: setScreen,
    reset: reset,
    getRelated: getRelated,
    scenarioLabel: scenarioLabel,
    computeMetrics: computeMetrics
  });
})(window);
