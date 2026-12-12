import type { ServiceDetail } from "./types";

export const repairDetails: Record<string, ServiceDetail> = {
  renovation: {
    kind: "repair",
    seoTitle: "Home Renovation in Bhaktapur: Kitchens & Baths",
    lead: "Bring an older house up to date: new kitchen and bathrooms, rewiring, replumbing and layout changes, done in the right order.",
    showcase: {
      type: "signs",
      heading: "Signs your house is due for renovation",
      items: [
        {
          sign: "Old switches, no MCBs, or breakers that trip often",
          meaning: "The wiring may not cope with today's appliances. Rewiring is easiest while walls are open anyway.",
        },
        {
          sign: "Rusty pipes or brownish water",
          meaning: "Old galvanised iron (GI) pipes corrode inside. Replacing them is one of the most common renovation jobs.",
        },
        {
          sign: "Damp patches and peeling paint",
          meaning: "Moisture is getting in somewhere. The source has to be fixed before new plaster and paint go on.",
        },
        {
          sign: "Rooms that no longer suit the family",
          meaning: "Walls can sometimes be moved, but load-bearing walls and columns need an engineer's check first.",
        },
      ],
    },
    localNote: {
      heading: "Renovating Newari and older brick houses",
      body: "Many homes in and around Bhaktapur have load-bearing brick walls, timber floors and carved windows. They need a lighter touch than RCC houses: removing a wall or adding heavy stone flooring can overload the structure, and cement plaster on old mud-mortar brick can trap moisture. Inside the heritage core, check the municipality's facade rules before changing the front.",
    },
    faqs: [
      {
        q: "What order should renovation work follow?",
        a: "Structure first, then hidden services (plumbing, wiring, waterproofing), then plaster, flooring, carpentry, and paint last. Working the other way round means breaking new finishes to reach pipes and cables.",
      },
      {
        q: "Can we renovate one room at a time?",
        a: "Yes, and many families do. Plan the whole house first so pipes and cables run sensibly, then work through it room by room.",
      },
      {
        q: "Will we need to move out?",
        a: "Not always. Kitchens and bathrooms are the most disruptive; plan a temporary kitchen or bathroom, or schedule those rooms for a time you can stay elsewhere.",
      },
    ],
    related: ["plumbing-solutions", "electrical-work", "marble-tile-works"],
    cta: { heading: "Time to update your home?", button: "Plan a renovation →" },
  },

  repairing: {
    kind: "repair",
    seoTitle: "House Repairs in Bhaktapur: Leaks, Cracks & Faults",
    lead: "Dripping taps, cracked plaster, sparking switches and sticking doors fixed by our own team, with parts from our Bhaktapur store.",
    showcase: {
      type: "signs",
      heading: "Common problems and what they usually mean",
      items: [
        {
          sign: "Dripping tap or a toilet that keeps running",
          meaning: "Usually a worn washer, cartridge or flush valve. A quick fix that stops your tank emptying.",
        },
        {
          sign: "Hairline cracks in plaster",
          meaning: "Often shrinkage and only cosmetic. Wide, diagonal or growing cracks need an engineer's look.",
        },
        {
          sign: "A switch or socket that sparks or feels warm",
          meaning: "A loose connection or an overloaded circuit. Switch it off and get it checked; don't keep using it.",
        },
        {
          sign: "Doors and windows that stick",
          meaning: "Wood swelling in the monsoon, or dropped hinges. Usually fixed by adjusting or replacing hardware.",
        },
      ],
    },
    localNote: {
      heading: "Repairs follow the seasons",
      body: "In the valley, roof leaks and damp walls show up in the monsoon, while winter brings geyser faults and overloaded circuits as heaters come on. A quick check of roof drains, tank valves and geyser connections before each season prevents most emergency repairs.",
    },
    faqs: [
      {
        q: "What counts as a small repair?",
        a: "Changing a tap, fixing a flush, replacing a switch or socket, adjusting a door or patching plaster. If you're not sure, describe the problem when you call and we'll tell you what is involved.",
      },
      {
        q: "Who supplies the parts?",
        a: "Parts come from our own hardware store, so common taps, fittings, switches and door hardware are close at hand.",
      },
      {
        q: "When is a crack serious?",
        a: "Cracks wider than a few millimetres, diagonal cracks running from the corners of doors and windows, cracks in beams or columns, or cracks that keep growing need a structural check, not just filling.",
      },
    ],
    related: ["plumbing-solutions", "electrical-work", "waterproofing"],
    cta: { heading: "Something broken at home?", button: "Request a repair →" },
  },

  waterproofing: {
    kind: "repair",
    seoTitle: "Roof & Bathroom Waterproofing in Bhaktapur",
    lead: "Leaking roofs, damp walls and seeping bathrooms sealed at the source, with membranes and coatings suited to flat roofs and wet areas.",
    showcase: {
      type: "signs",
      heading: "Where the water is coming from",
      items: [
        {
          sign: "Ceiling stains after rain",
          meaning: "Water is getting through the roof or terrace, often at cracks, drains or where the parapet meets the floor.",
        },
        {
          sign: "Damp wall next to a bathroom",
          meaning: "Water escaping through tile joints, the floor trap, or pipe joints inside the wall.",
        },
        {
          sign: "Paint bubbling at the bottom of walls",
          meaning: "Rising damp from the ground, or rainwater collecting against the outside wall.",
        },
        {
          sign: "White powder on bricks or plaster",
          meaning: "Salts left behind by moving water (efflorescence), a sign moisture is passing through the wall.",
        },
      ],
    },
    localNote: {
      heading: "Flat roofs and four months of rain",
      body: "Most houses in the valley have flat concrete roofs that double as terraces, with water tanks and solar heaters on top. From June to September they take heavy, repeated rain, so small cracks, blocked drains and badly sealed pipe openings turn into leaks. The best time to waterproof is the dry season, before the monsoon starts.",
    },
    faqs: [
      {
        q: "Can a leak be fixed from inside?",
        a: "Rarely for good. Water has to be stopped where it enters: on the roof, the terrace or the wet side of the wall. Treating only the inside hides the stain for a while.",
      },
      {
        q: "Which waterproofing suits a terrace?",
        a: "It depends on foot traffic and what sits on top. Exposed membranes or coatings suit roofs people rarely walk on; terraces in daily use usually need a membrane protected under tiles or screed, with a proper slope to the drains.",
      },
      {
        q: "Why do bathrooms start leaking?",
        a: "Usually through cracked grout, a badly sealed floor trap, or pipe joints inside the wall. Waterproofing the floor and lower walls before tiling prevents it in new bathrooms.",
      },
    ],
    related: ["plumbing-solutions", "professional-painting", "repairing"],
    cta: { heading: "Fix it before the rains.", button: "Book a waterproofing check →" },
  },

  "plumbing-solutions": {
    kind: "repair",
    seoTitle: "Plumber in Bhaktapur: Pipes, Tanks & Drainage",
    lead: "Water lines, tanks and pumps, bathroom fittings and drainage installed or repaired by our plumbers, with pipes and fittings from our store.",
    showcase: {
      type: "signs",
      heading: "Plumbing problems we see most",
      items: [
        {
          sign: "Weak pressure on upper floors",
          meaning: "Tank height, pump size or partly blocked pipes. Often fixable without replacing the whole line.",
        },
        {
          sign: "The tank empties faster than it should",
          meaning: "A hidden leak, a toilet that keeps running, or a float valve letting the tank overflow.",
        },
        {
          sign: "Bad smell from drains",
          meaning: "A dried-out or missing trap, or a vent pipe that isn't doing its job.",
        },
        {
          sign: "Brownish or rusty water",
          meaning: "Old galvanised (GI) pipes corroding inside, or sediment building up in the tank.",
        },
      ],
    },
    localNote: {
      heading: "Tanks, pumps and intermittent supply",
      body: "Municipal water in much of the valley arrives only on certain days or hours, so most homes rely on an underground tank, a pump and a rooftop tank, sometimes topped up by water tankers. Plumbing here has to handle storage, pumping and gravity supply, and usually a filter for sediment. A good layout keeps pressure even on every floor.",
    },
    faqs: [
      {
        q: "Which pipes are best for water supply?",
        a: "For new work inside the house, plastic pipes such as PPR or CPVC are common for hot and cold water, with UPVC or HDPE for other lines. Our Pipes and Fittings 101 guide explains the differences.",
      },
      {
        q: "What should be checked when a geyser is installed?",
        a: "A proper earth connection and its own circuit for an electric geyser, a pressure-relief valve, and pipes rated for hot water. Gas geysers must vent outside and should never be installed inside a closed bathroom.",
      },
      {
        q: "Why does the pump keep running?",
        a: "Often a stuck float switch, a leak on the outlet side, or air in the suction line. Running dry damages the pump, so get it checked quickly.",
      },
    ],
    related: ["waterproofing", "repairing", "renovation"],
    cta: { heading: "Need a plumber?", button: "Book a plumbing visit →" },
  },

  "electrical-work": {
    kind: "repair",
    seoTitle: "Electrician in Bhaktapur: Wiring & Lighting",
    lead: "Concealed wiring, distribution boards, earthing, lighting and fault-finding for homes and shops, planned around the load you actually use.",
    showcase: {
      type: "signs",
      heading: "Electrical warning signs",
      items: [
        {
          sign: "The MCB trips when two appliances run",
          meaning: "That circuit is overloaded. Geysers, heaters and induction cookers each need their own circuit.",
        },
        {
          sign: "A tingle from a tap, geyser or metal body",
          meaning: "Poor or missing earthing. Switch off and get it checked straight away.",
        },
        {
          sign: "Flickering lights or warm switches",
          meaning: "Loose connections or undersized wire, both of which are fire risks.",
        },
        {
          sign: "Extension boards everywhere",
          meaning: "Not enough sockets. Adding sockets where you need them is safer than chaining boards.",
        },
      ],
    },
    localNote: {
      heading: "Winter loads and voltage swings",
      body: "Winter evenings in the valley bring geysers, heaters and induction cookers on at the same time, which is when undersized wiring shows. Voltage can also swing, so many homes add stabilisers or inverter backup. Separate circuits, good earthing and an earth-leakage breaker (RCD) for wet areas make a house safe for this kind of use.",
    },
    faqs: [
      {
        q: "What is an RCD or ELCB, and do I need one?",
        a: "It is a breaker that cuts the power when current leaks to earth, which is what happens when someone gets a shock. It is strongly recommended for bathrooms, kitchens and outdoor circuits, alongside proper earthing.",
      },
      {
        q: "When should wiring be done in a new house?",
        a: "Conduits and boxes go in after brickwork and before plaster. Plan socket and switch positions around the furniture layout so you don't end up relying on extension boards.",
      },
      {
        q: "Can old wiring be upgraded without breaking walls?",
        a: "Sometimes, if the old conduits are usable and new wire can be pulled through. Otherwise neat surface trunking avoids cutting plaster.",
      },
    ],
    related: ["renovation", "ventilation", "commercial-building-construction"],
    cta: { heading: "Electrical fault or new wiring?", button: "Book an electrician →" },
  },

  ventilation: {
    kind: "repair",
    seoTitle: "Kitchen & Bathroom Exhaust Fans and Ventilation",
    lead: "Exhaust fans, kitchen chimneys and ducting that clear steam, cooking smoke and damp, so walls stay dry and the air stays fresh.",
    showcase: {
      type: "signs",
      heading: "Signs a room needs better ventilation",
      items: [
        {
          sign: "Black mould on the bathroom ceiling",
          meaning: "Steam has nowhere to go. An exhaust fan vented to the outside solves it.",
        },
        {
          sign: "Kitchen walls turning sticky or yellow",
          meaning: "Cooking smoke and oil are settling on surfaces. A chimney or exhaust above the stove helps.",
        },
        {
          sign: "Water on the windows on winter mornings",
          meaning: "Moist air trapped in a closed house. Short, controlled ventilation reduces it without losing much heat.",
        },
        {
          sign: "A musty smell in closed rooms",
          meaning: "Stale, damp air. Cross-ventilation or a small fan keeps it moving.",
        },
      ],
    },
    localNote: {
      heading: "Closed windows, gas cooking",
      body: "In winter most homes keep their windows shut, while cooking on LPG and drying clothes indoors add moisture and fumes. Bathrooms with gas geysers are the biggest risk: they must vent outside. In valley homes, ventilation is a health and safety issue, not only a comfort one.",
    },
    faqs: [
      {
        q: "Exhaust fan or kitchen chimney?",
        a: "An exhaust fan on an outside wall moves air out of the room; a chimney (hood) captures smoke and oil right above the stove. For heavy daily cooking, a ducted chimney works best.",
      },
      {
        q: "Does a windowless bathroom need ducting?",
        a: "Yes. Without an outside wall, the fan needs a duct to the outside or to a shaft. Venting into the false ceiling just moves the damp somewhere else.",
      },
      {
        q: "Will a fan make the house cold?",
        a: "Running a bathroom or kitchen fan only while the room is in use removes moisture without much heat loss. A timer makes this automatic.",
      },
    ],
    related: ["electrical-work", "modular-kitchen", "waterproofing"],
    cta: { heading: "Damp or stuffy rooms?", button: "Ask about ventilation →" },
  },
};
