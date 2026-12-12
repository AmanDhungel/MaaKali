import type { ServiceDetail } from "./types";

export const planningDetails: Record<string, ServiceDetail> = {
  "pre-construction-planning": {
    kind: "planning",
    seoTitle: "House Design & Naksa Approval in Bhaktapur",
    lead: "Drawings, an itemised estimate and municipality approval sorted before you build, so your house is designed, costed and legal from day one.",
    showcase: {
      type: "deliverables",
      heading: "What you get before construction starts",
      items: [
        {
          title: "Architectural drawings",
          detail: "Floor plans, elevations and sections that show exactly what will be built, room by room.",
        },
        {
          title: "Structural design",
          detail: "Foundation, column and beam design by a structural engineer, following Nepal's National Building Code for earthquake safety.",
        },
        {
          title: "BOQ and cost estimate",
          detail: "An itemised bill of quantities, so you can see what each stage costs and compare quotes line by line.",
        },
        {
          title: "Permit drawing set",
          detail: "The drawings and documents your municipality needs for building permission (naksa pass), prepared and followed up.",
        },
      ],
    },
    localNote: {
      heading: "Why approval comes first in the Kathmandu Valley",
      body: "Municipalities across the valley, including Bhaktapur, Madhyapur Thimi and Suryabinayak, need approved drawings before construction starts and issue a completion certificate at the end. Building without them can cause trouble later with bank loans, utility connections and selling the property. Since the 2015 earthquake, structural drawings are checked more closely, so it pays to get them right the first time.",
    },
    faqs: [
      {
        q: "What is a BOQ and why do I need one?",
        a: "A bill of quantities lists every material and work item in the house with its quantity and rate. It turns a rough budget into numbers you can check, makes contractor quotes comparable, and shows cost overruns early instead of at the end.",
      },
      {
        q: "How early should I start planning?",
        a: "Before you buy materials or hire labour. Design and approval take time, and changing a drawing is far cheaper than changing a built wall. If you may add floors later, say so now so the foundation and columns are designed for them.",
      },
      {
        q: "I already have drawings from an architect. Where do we start?",
        a: "Bring them along. If the drawings are approved, planning moves straight to the estimate, material choices and construction schedule.",
      },
    ],
    related: ["site-survey", "soil-testing", "full-house-construction"],
    cta: { heading: "Starting a new house?", button: "Book a planning meeting →" },
  },

  "site-survey": {
    kind: "planning",
    seoTitle: "Land Survey & Plot Measurement in Bhaktapur",
    lead: "Boundary, area and level survey of your plot, with setbacks pegged on the ground, so the design fits the land you actually own.",
    showcase: {
      type: "deliverables",
      heading: "What the survey gives you",
      items: [
        {
          title: "Boundary and area check",
          detail: "The plot measured on the ground and compared with your land ownership certificate (lalpurja) and the survey office map.",
        },
        {
          title: "Levels across the plot",
          detail: "Spot levels and contours, so plinth height, drainage and entrance steps can be designed properly.",
        },
        {
          title: "Setback marking",
          detail: "Road and side setbacks pegged on site, so the building line matches what the municipality will approve.",
        },
        {
          title: "Measured drawing",
          detail: "A survey drawing your designer can work from directly, instead of rough measurements.",
        },
      ],
    },
    localNote: {
      heading: "Ropani, aana and road widening",
      body: "Land in the valley is measured in ropani, aana, paisa and daam, and the area on paper does not always match the ground. Older plots in particular can lose area to road widening or to a neighbour's wall built slightly off the line. A survey before design shows the true usable area after setbacks, which decides how big the house can be.",
    },
    faqs: [
      {
        q: "Do I need a survey if I already have the lalpurja and map?",
        a: "Usually, yes. The certificate and survey office map show the legal parcel, but not the levels, existing structures or exactly where boundary walls stand. Designers need real measurements, and a mismatch is far cheaper to find before construction than after.",
      },
      {
        q: "What should I bring to the survey?",
        a: "A copy of the land ownership certificate (lalpurja), the plot map from the survey office if you have it, and any earlier drawings. If a boundary is unclear, it helps to have the neighbour present.",
      },
      {
        q: "What is a setback?",
        a: "The minimum distance a building must keep from the road and from neighbouring plots. It depends on the road width and the municipality, so it is marked on site before the building footprint is fixed.",
      },
    ],
    related: ["pre-construction-planning", "soil-testing", "room-addition"],
    cta: { heading: "Know your land before you design.", button: "Book a site survey →" },
  },

  "soil-testing": {
    kind: "planning",
    seoTitle: "Soil Testing for House Foundations in Bhaktapur",
    lead: "Borehole soil investigation that gives your engineer the bearing capacity and water table, so the foundation is safe without being oversized.",
    showcase: {
      type: "deliverables",
      heading: "What a soil investigation includes",
      items: [
        {
          title: "Boreholes and samples",
          detail: "Holes drilled where the building's main loads will sit, with soil samples taken at different depths.",
        },
        {
          title: "Field tests",
          detail: "Standard penetration tests (SPT) on site, measuring how firm each soil layer is.",
        },
        {
          title: "Laboratory analysis",
          detail: "Grain size, moisture and other properties tested in the lab to classify the soil.",
        },
        {
          title: "Soil report",
          detail: "Bearing capacity, water-table depth and a foundation recommendation for your structural engineer.",
        },
      ],
    },
    localNote: {
      heading: "The valley was once a lake",
      body: "Much of the Kathmandu Valley sits on old lake-bed deposits of clay, silt and sand, and the ground can change a lot between neighbouring plots. Soft or waterlogged layers decide what kind of foundation is safe, and some areas carry a higher risk of liquefaction in a strong earthquake. A soil test replaces guesswork with measured data.",
    },
    faqs: [
      {
        q: "Is a soil test required for a house?",
        a: "It depends on the municipality and the size of the building; larger buildings are more likely to need a soil report for approval. Even when it is optional, it costs little compared with the foundation it protects.",
      },
      {
        q: "How many boreholes does a plot need?",
        a: "That depends on the plot and the building footprint. Small residential plots often need only a few, placed under the main loads; the engineer decides the number and depth.",
      },
      {
        q: "Can a soil test save money?",
        a: "Often, yes. Without data, engineers design conservatively. Knowing the real bearing capacity can avoid an unnecessarily large foundation, or show early that a stronger one is needed.",
      },
    ],
    related: ["pre-construction-planning", "site-survey", "full-house-construction"],
    cta: { heading: "Build on measured ground.", button: "Book a soil test →" },
  },
};
