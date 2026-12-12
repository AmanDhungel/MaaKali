import type { ServiceDetail } from "./types";

export const buildDetails: Record<string, ServiceDetail> = {
  "full-house-construction": {
    kind: "build",
    seoTitle: "Turnkey House Construction in the Kathmandu Valley",
    lead: "One team takes your house from foundation to handover: structure, masonry, plumbing, wiring and finishing, built to the approved drawings.",
    showcase: {
      type: "decisions",
      heading: "Four decisions to settle before the first dig",
      items: [
        {
          title: "Turnkey or labour-only",
          detail: "With turnkey, the builder supplies materials and labour; with labour-only, you buy the materials. Turnkey is simpler to manage, labour-only gives you more control over brands.",
        },
        {
          title: "Finishing level",
          detail: "Tiles, sanitary ware, doors and paint vary hugely in price. Fixing the finishing level early keeps the estimate honest.",
        },
        {
          title: "Future floors",
          detail: "If you may add a floor later, the foundation and columns must be designed for it now. It cannot be added cheaply afterwards.",
        },
        {
          title: "Payment stages",
          detail: "Paying against completed stages (foundation, each slab, finishing) keeps cash flow and progress in step.",
        },
      ],
    },
    localNote: {
      heading: "Building for earthquakes and the monsoon",
      body: "Houses in the valley sit in one of Nepal's highest seismic zones, so column sizes, steel detailing and the ties between walls and frame matter more than the finishing. Timing matters too: foundations and slabs are easier to cast outside the heaviest monsoon months, and fresh concrete needs proper curing in the dry season.",
    },
    faqs: [
      {
        q: "How do I keep track of progress?",
        a: "Agree a list of stages and inspect at each one: setting out, foundation, each slab, brickwork, rough plumbing and wiring, then finishing. Steel and concrete are easiest to check before they are covered.",
      },
      {
        q: "What should be checked before a slab is cast?",
        a: "Bar sizes and spacing against the structural drawings, cover blocks under the steel, sleeves for pipes and conduits, and formwork that is level and well propped. None of these can be fixed once the concrete is poured.",
      },
      {
        q: "Why build with a hardware store?",
        a: "The materials come from our own Bhaktapur store, so brands and quantities can be checked against the estimate, and anything the site runs short of is close at hand.",
      },
    ],
    related: ["pre-construction-planning", "soil-testing", "personal-home-construction"],
    cta: { heading: "Planning a full build?", button: "Talk to our construction team →" },
  },

  "personal-home-construction": {
    kind: "build",
    seoTitle: "Custom Home Building Around Your Family's Needs",
    lead: "A house built around how your family lives: rooms for elders, a puja room, a rental floor or a shop front, planned before the first brick.",
    showcase: {
      type: "decisions",
      heading: "Questions that shape a family home",
      items: [
        {
          title: "Who lives here, now and later?",
          detail: "Parents who find stairs hard may need a ground-floor bedroom and bathroom. Children grow into needing their own rooms.",
        },
        {
          title: "Will any floor be rented?",
          detail: "A rental floor or ground-floor shop needs its own entrance, meter and water line, which are easy to plan now and hard to add later.",
        },
        {
          title: "Where do the puja room and kitchen go?",
          detail: "Many families place these by tradition or vastu. It is far easier to design around them than to move them later.",
        },
        {
          title: "What happens on the roof?",
          detail: "Water tanks, a solar heater, drying space or a future room all change what the roof slab and staircase need.",
        },
      ],
    },
    localNote: {
      heading: "Homes that grow in stages",
      body: "Many families in Nepal build one or two floors now and add more as the family or budget grows. That only works if the first stage is designed for it: column sizes, the foundation and the staircase position all need to allow for the final height. Telling your designer the long-term plan is the cheapest decision you will make.",
    },
    faqs: [
      {
        q: "How is this different from full house construction?",
        a: "The building work is the same; the difference is the design stage. More time goes into how your family will use each room, and the layout is drawn around that before structure and costs are fixed.",
      },
      {
        q: "Can we build in stages?",
        a: "Yes, if the structure is designed for the final number of floors from the start. Column starter bars are left protected for the next floor, and the staircase is placed so it can continue up.",
      },
      {
        q: "What should we decide before design starts?",
        a: "How many people and generations will live there, whether any floor will be rented, how many bathrooms you need, parking, and a total budget that includes finishing.",
      },
    ],
    related: ["pre-construction-planning", "interior-designing", "full-house-construction"],
    cta: { heading: "Tell us how your family lives.", button: "Plan your home with us →" },
  },

  "commercial-building-construction": {
    kind: "build",
    seoTitle: "Commercial Building Construction: Shops & Offices",
    lead: "Shops, offices and mixed-use buildings planned for footfall, loads and safety, with structure and services designed for business use.",
    showcase: {
      type: "decisions",
      heading: "What changes when the building is for business",
      items: [
        {
          title: "Use of each floor",
          detail: "Shops, offices, storage and rental flats carry different loads and need different stairs, toilets and wiring.",
        },
        {
          title: "Power supply",
          detail: "Commercial loads may need a three-phase connection, a separate distribution board for each unit and space for backup power.",
        },
        {
          title: "Shopfronts and shutters",
          detail: "Wide openings need beams designed for them, and rolling shutters need space allowed above the opening.",
        },
        {
          title: "Exits and fire safety",
          detail: "Stair widths, exits and fire safety depend on the building's size and use, and are checked during approval.",
        },
      ],
    },
    localNote: {
      heading: "Mixed use is the norm",
      body: "Along main roads in Bhaktapur and across the valley, a typical building has shops on the ground floor and offices or flats above. Planning separate access, meters and water supply for each unit from the start makes renting easier and avoids disputes between tenants later.",
    },
    faqs: [
      {
        q: "Does a commercial building need different approval?",
        a: "Commercial and mixed-use buildings face stricter checks than houses on parking, setbacks and fire safety, depending on size and location. Check the rules for your road and ward before design starts.",
      },
      {
        q: "Can ground-floor shops stay open while we build above?",
        a: "Sometimes, with safe access, covered walkways and noisy work scheduled around opening hours. It has to be planned before work starts, not halfway through.",
      },
      {
        q: "How do we plan for tenants?",
        a: "Give each unit its own electricity meter, water line and toilet access, and define shared areas such as stairs and the roof clearly. Changing these after tenants move in is disruptive and expensive.",
      },
    ],
    related: ["pre-construction-planning", "electrical-work", "full-house-construction"],
    cta: { heading: "Building for business?", button: "Discuss your commercial project →" },
  },

  "room-addition": {
    kind: "build",
    seoTitle: "Adding a Room or Floor to Your House in Nepal",
    lead: "Extra rooms or a new floor on your existing house, starting with a structural check of whether the building can safely carry it.",
    showcase: {
      type: "decisions",
      heading: "Before adding a room or floor",
      items: [
        {
          title: "Can the structure take it?",
          detail: "Columns, beams and the foundation must have been designed for the extra load. This is checked before anything else.",
        },
        {
          title: "Permit amendment",
          detail: "Adding a floor usually means updating the approved drawings with the municipality before work starts.",
        },
        {
          title: "Matching the old house",
          detail: "New plaster, tiles and paint can match the existing house or deliberately contrast with it. Decide which before ordering materials.",
        },
        {
          title: "Living through the work",
          detail: "Plan how the roof water tank, solar heater, noise and dust will affect the family living below.",
        },
      ],
    },
    localNote: {
      heading: "Steel on the roof is not a guarantee",
      body: "Across the valley you see steel bars sticking out of rooftops, left for the next floor. Whether that floor is safe depends on how the house was designed, not on the bars being there. Older houses, and those built before today's code checks, often need strengthening (retrofitting) before they can take more weight.",
    },
    faqs: [
      {
        q: "How do you know if my house can take another floor?",
        a: "An engineer checks the original drawings if they exist, the column and beam sizes, the condition of the concrete and steel, and the foundation. If the house was not designed for it, it may need strengthening first, or a lighter structure on top.",
      },
      {
        q: "Do I need permission to add a floor?",
        a: "In most municipalities, yes: the approved drawings must be amended before construction. An unapproved floor can cause problems with the completion certificate, loans and resale.",
      },
      {
        q: "Can we keep living in the house?",
        a: "Usually, for a floor added on top. Expect noise and dust, and plan for the roof water tank and solar heater to be moved for a while.",
      },
    ],
    related: ["renovation", "waterproofing", "pre-construction-planning"],
    cta: { heading: "Need more space?", button: "Request a structural check →" },
  },
};
