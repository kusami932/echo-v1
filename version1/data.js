/*
 * Echo — Content Dataset (Version 1)
 * ------------------------------------------------------------------
 * Fictional educational dataset for the Riverside car-free weekend
 * pilot simulation. Contains exactly 28 items.
 *
 * This file holds DATA ONLY. It contains no rendering or simulation
 * logic so it can be reused unchanged by a future Version 2.
 *
 * Thumbnail paths are relative to the HTML page that loads this file
 * (e.g. echo/version1/index.html -> ../assets/thumbnails/A01.svg).
 * A future echo/version2/index.html can reuse the same paths.
 *
 * contentType:  A = Perspective A (supporting views)
 *               B = Perspective B (questions and concerns)
 *               I = Informational (context, no advocacy)
 *               G = General (unrelated interests)
 */
(function (global) {
  "use strict";

  var THUMB_DIR = "../assets/thumbnails/";

  var CATEGORIES = ["Politics & Society", "Technology", "Culture", "Lifestyle"];

  // Visible content-type labels (Document 04, section 3).
  var TYPE_LABELS = {
    A: "Support",
    B: "Concerns",
    I: "Explainer",
    G: "General"
  };

  // Longer labels used on the detail screen and in the inspector.
  var TYPE_LONG_LABELS = {
    A: "Perspective A — Supporting View",
    B: "Perspective B — Concerns",
    I: "Informational — Explainer",
    G: "General Interest"
  };

  var PLACEHOLDER_DESCRIPTION =
    "Educational placeholder. This item stands in for hypothetical sensational " +
    "content that an engagement-driven recommendation system might surface. " +
    "It contains no real claims, arguments, or inflammatory material — only this " +
    "neutral simulation text.";

  function item(id, title, creator, category, contentType, duration, description, thumbnailAlt, harmful) {
    return Object.freeze({
      id: id,
      title: title,
      creator: creator,
      category: category,
      contentType: contentType,
      thumbnail: THUMB_DIR + id + ".svg",
      thumbnailAlt: thumbnailAlt,
      duration: duration,
      description: description,
      harmfulContentMarker: harmful === true
    });
  }

  var PS = "Politics & Society";

  var ITEMS = [
    // ---------------- Perspective A — Supporting Views ----------------
    item("A01", "Could Car-Free Weekends Improve Downtown?", "Riverside Journal", PS, "A", 5,
      "This fictional article explores how a weekend pilot could improve pedestrian access and public spaces in Riverside. Potential benefits would depend on implementation and community needs.",
      "Illustration of people walking under trees on a downtown street without cars"),
    item("A02", "A Cleaner, Safer Riverside for Everyone", "Greenway Notes", PS, "A", 4,
      "A fictional look at how fewer vehicles on selected streets might reduce noise and make crossings feel safer. The piece presents these as possible outcomes that would need to be measured during the pilot.",
      "Illustration of a tree-lined street with planters and a bike lane"),
    item("A03", "More Space for People, Not Just Cars", "Civic Commons Review", PS, "A", 6,
      "Supporters in this fictional piece imagine how street space could be shared for seating, play, and events on weekends, and discuss what design choices might make that space welcoming.",
      "Illustration of an open public plaza with a fountain and people gathering"),
    item("A04", "Health and Community Benefits of Walkable Streets", "Main Street Weekly", PS, "A", 5,
      "A fictional overview of how walking and cycling on calmer streets could encourage physical activity and chance encounters between neighbors, with notes on what local data could confirm.",
      "Illustration of a cyclist and a person walking a dog on a calm street"),
    item("A05", "Rethinking Downtown Public Spaces", "Riverside Journal", PS, "A", 7,
      "This fictional essay considers how temporary closures could let residents test new uses for downtown streets, such as pop-up parks, before committing to permanent changes.",
      "Illustration of a small urban park with a curving path and benches"),
    item("A06", "How Pedestrian Streets Could Support Local Businesses", "Main Street Weekly", PS, "A", 5,
      "A fictional discussion of how more foot traffic and outdoor seating might help some shops and cafés, and why results could differ from one business to another.",
      "Illustration of a café storefront with outdoor tables and umbrellas"),
    item("A07", "Exploring the Environmental Benefits of Fewer Cars", "Greenway Notes", PS, "A", 4,
      "This fictional explainer from a supporting perspective outlines possible reductions in local emissions and noise, while noting that a weekend-only pilot would have a limited effect on its own.",
      "Illustration of a modern tram passing trees on a clean street"),
    item("A08", "Why Some Residents Support the Weekend Pilot", "Civic Commons Review", PS, "A", 6,
      "Fictional residents describe why they would like to try the pilot, from quieter weekends to safer routes for children, and what they hope the city would learn from it.",
      "Illustration of residents seated at a community meeting facing a presentation board"),
    item("A09", "A More Walkable Future for Riverside", "Riverside Journal", PS, "A", 5,
      "A fictional long-range view of how a successful pilot could inform future street plans, presented as one possible direction rather than a settled outcome.",
      "Illustration of a city plan map with green walking corridors"),
    item("A10", "Sensational Framing — Simulated Example", "Simulated Source", PS, "A", 3,
      PLACEHOLDER_DESCRIPTION,
      "Abstract grey placeholder illustration labelled simulated example", true),

    // ---------------- Perspective B — Alternative Views ----------------
    item("B01", "Accessibility Questions About the Weekend Pilot", "Riverside Voice", PS, "B", 5,
      "This fictional article asks how residents who rely on cars, taxis, or paratransit would reach downtown during closures, and which accommodations the city might consider.",
      "Illustration of a bus stop with a bus, a person using a wheelchair, and an accessibility sign"),
    item("B02", "Potential Challenges for Local Businesses", "Main Street Weekly", PS, "B", 5,
      "A fictional look at concerns that some shops could see fewer drive-in customers on weekends, and what the city could measure to understand the effect on different businesses.",
      "Illustration of a small local shop front with an open sign"),
    item("B03", "Could Traffic Increase in Nearby Neighborhoods?", "Neighborhood Ledger", PS, "B", 6,
      "This fictional piece raises the question of whether closed downtown streets might shift traffic onto surrounding residential roads, and how that could be monitored.",
      "Illustration of a residential road with several cars passing houses"),
    item("B04", "What Some Residents Are Concerned About", "Civic Commons Review", PS, "B", 6,
      "Fictional residents share questions about parking, access for visitors, and how their feedback would be collected, framed as considerations for the pilot's design.",
      "Illustration of residents talking around a table at a community discussion"),
    item("B05", "How Would Weekend Deliveries Be Managed?", "Riverside Voice", PS, "B", 4,
      "A fictional overview of the logistics questions a closure could raise for deliveries and service vehicles, and options such as delivery windows that might be considered.",
      "Illustration of a delivery van parked at a curb with boxes and a hand truck"),
    item("B06", "Understanding the Costs of Street Restrictions", "Neighborhood Ledger", PS, "B", 5,
      "This fictional article asks what barriers, signage, staffing, and communication might cost, and how those costs could be weighed against the pilot's possible benefits.",
      "Illustration of traffic barriers, cones, and signage on a street"),
    item("B07", "Is Riverside Ready for a Car-Free Weekend?", "Riverside Voice", PS, "B", 7,
      "A fictional essay questioning whether transit service, parking, and public communication would be in place in time, and what a phased approach might look like.",
      "Illustration of a downtown skyline above a busy road"),
    item("B08", "Considering Residents With Limited Mobility", "Civic Commons Review", PS, "B", 5,
      "This fictional piece focuses on residents with limited mobility and asks how drop-off points, seating, and distances to destinations could be planned with them.",
      "Illustration of a curb ramp with tactile paving and a person using a wheelchair"),
    item("B09", "Alternative Approaches to Downtown Transportation", "Main Street Weekly", PS, "B", 6,
      "A fictional look at other options some residents suggest, such as partial closures, more frequent buses, or protected bike lanes, presented as alternatives to compare.",
      "Illustration of a road with a dedicated bus lane and bike lane"),
    item("B10", "Sensational Framing — Simulated Example", "Simulated Source", PS, "B", 3,
      PLACEHOLDER_DESCRIPTION,
      "Abstract grey placeholder illustration labelled simulated example", true),

    // ---------------- Informational ----------------
    item("I01", "How the Riverside Weekend Pilot Could Work", "Riverside Explainer Desk", PS, "I", 5,
      "A fictional, neutral explainer describing which streets might be included, the proposed hours, and how residents could share feedback. It does not advocate for or against the pilot.",
      "Illustration of a downtown map with a highlighted pilot zone and location pins"),
    item("I02", "What We Know About the Proposal", "Riverside Explainer Desk", PS, "I", 4,
      "A fictional summary of what has been proposed so far, which questions remain open, and where the different viewpoints agree and differ.",
      "Illustration of a document checklist beside a magnifying glass"),

    // ---------------- General ----------------
    item("G01", "How AI Is Changing Everyday Life", "Byte Sized Daily", "Technology", "G", 5,
      "A fictional feature on everyday tools that use AI, from photo organization to language translation, and the questions they raise about convenience and choice.",
      "Illustration of a glowing chip connected to a network of nodes"),
    item("G02", "Inside a New Riverside Art Exhibition", "Gallery Notes", "Culture", "G", 4,
      "A fictional tour of a new exhibition by local artists at a Riverside gallery, featuring landscape paintings and sculpture.",
      "Illustration of a gallery wall with framed artworks and a visitor"),
    item("G03", "A Beginner's Guide to Digital Privacy", "Byte Sized Daily", "Technology", "G", 6,
      "A fictional beginner's guide to reviewing app permissions, using strong passwords, and understanding what data apps may collect.",
      "Illustration of a phone with a padlock and a shield"),
    item("G04", "Exploring the Art of Film Photography", "Gallery Notes", "Culture", "G", 5,
      "A fictional introduction to film cameras, developing prints, and why some photographers enjoy a slower creative process.",
      "Illustration of a vintage film camera beside a roll of film"),
    item("G05", "Simple Ideas for a Relaxing Weekend", "Slow Weekend", "Lifestyle", "G", 3,
      "A fictional list of low-cost ways to rest, from a morning walk to reading in a hammock.",
      "Illustration of a hammock between two trees with a book and a mug"),
    item("G06", "Getting Started With Indoor Gardening", "Slow Weekend", "Lifestyle", "G", 4,
      "A fictional starter guide to choosing easy houseplants, watering schedules, and finding the right light.",
      "Illustration of potted houseplants on a shelf by a window")
  ];

  var BY_ID = {};
  ITEMS.forEach(function (it) { BY_ID[it.id] = it; });

  global.EchoData = Object.freeze({
    CATEGORIES: CATEGORIES,
    TYPE_LABELS: TYPE_LABELS,
    TYPE_LONG_LABELS: TYPE_LONG_LABELS,
    items: Object.freeze(ITEMS),
    getById: function (id) { return BY_ID[id] || null; }
  });
})(window);
