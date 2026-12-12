import type { ServiceDetail } from "./types";

export const finishDetails: Record<string, ServiceDetail> = {
  carpentry: {
    kind: "finish",
    seoTitle: "Carpentry in Bhaktapur: Doors, Windows & Wardrobes",
    lead: "Doors, windows, wardrobes and built-in furniture made and fitted by our carpenters, in solid wood or boards to suit the room and budget.",
    showcase: {
      type: "options",
      heading: "Choosing the right wood",
      columns: ["Material", "Best for", "Keep in mind"],
      items: [
        {
          name: "Sal (sakhuwa) hardwood",
          goodFor: "Main doors, frames and windows that face weather and heavy use",
          watchOut: "Heavy and costly; must be well seasoned or it can twist",
        },
        {
          name: "Plywood",
          goodFor: "Wardrobes, cabinets and shelving",
          watchOut: "Use a moisture-resistant grade in kitchens and bathrooms",
        },
        {
          name: "MDF or particle board",
          goodFor: "Budget furniture and painted panels in dry rooms",
          watchOut: "Swells if it gets wet; keep it away from sinks and floors",
        },
        {
          name: "Flush or panel doors",
          goodFor: "Inside rooms that don't need a solid hardwood door",
          watchOut: "Check the core quality and how well the edges are finished",
        },
      ],
    },
    localNote: {
      heading: "Bhaktapur's woodworking tradition",
      body: "Bhaktapur is known for carved windows and fine timber work, and many older homes still have hardwood frames worth restoring rather than replacing. For new work, the main local issue is moisture: wood that isn't seasoned or sealed swells in the monsoon and shrinks in the dry winter, which is why a door sticks in one season and rattles in the next.",
    },
    faqs: [
      {
        q: "Solid wood or plywood for wardrobes?",
        a: "Plywood is the usual choice for the wardrobe body: stable, strong and easier to work than solid wood. Solid wood is worth the cost for doors and visible frames.",
      },
      {
        q: "How do we prevent termites?",
        a: "Use treated or naturally resistant timber, keep wood off damp floors and walls, and treat the ground during construction. Check skirting and door frames regularly.",
      },
      {
        q: "Can old carved windows be repaired?",
        a: "Often, yes. Loose joints can be reglued, rotten sections replaced in matching wood and the frame resealed, keeping the original character.",
      },
    ],
    related: ["modular-kitchen", "interior-designing", "home-furnishing"],
    cta: { heading: "Need doors, windows or wardrobes?", button: "Talk to our carpenters →" },
  },

  "marble-tile-works": {
    kind: "finish",
    seoTitle: "Tile & Marble Fitting for Floors and Bathrooms",
    lead: "Floors, walls, bathrooms and countertops laid level with tight joints, in ceramic, vitrified, granite or marble.",
    showcase: {
      type: "options",
      heading: "Which surface goes where",
      columns: ["Surface", "Best for", "Keep in mind"],
      items: [
        {
          name: "Ceramic tiles",
          goodFor: "Bathroom and kitchen walls",
          watchOut: "Softer and more porous; not ideal for busy floors",
        },
        {
          name: "Vitrified tiles",
          goodFor: "Living room and bedroom floors",
          watchOut: "Polished finishes get slippery when wet",
        },
        {
          name: "Marble",
          goodFor: "Stairs, living rooms and puja rooms",
          watchOut: "Stains from acids and oil; needs sealing and polishing over the years",
        },
        {
          name: "Granite",
          goodFor: "Kitchen counters and outdoor steps",
          watchOut: "Heavy; needs solid support and good edge finishing",
        },
        {
          name: "Anti-skid tiles",
          goodFor: "Bathroom floors, balconies and ramps",
          watchOut: "Textured surfaces take more scrubbing to clean",
        },
      ],
    },
    localNote: {
      heading: "Slopes, stairs and slippery floors",
      body: "Most bathrooms in Nepali homes are open wet areas without a shower tray, so the slope to the floor drain matters as much as the tile itself. On stairs and open terraces, polished stone becomes dangerous in the monsoon. Choose textured or matt finishes wherever floors get wet.",
    },
    faqs: [
      {
        q: "How much extra tile should I buy?",
        a: "Around 5–10% more than the measured area covers cuts and breakage, a little more for diagonal layouts. Buy everything from one batch so the shade matches.",
      },
      {
        q: "Why do some tiles sound hollow?",
        a: "There are gaps in the adhesive or mortar underneath. Hollow tiles crack more easily; full-bed fixing with the right adhesive prevents it.",
      },
      {
        q: "Can new tiles go over old ones?",
        a: "Sometimes, if the old tiles are firmly stuck and level and the extra height doesn't affect doors and floor drains. Otherwise they come off first.",
      },
    ],
    related: ["waterproofing", "renovation", "deep-cleaning"],
    cta: { heading: "Choosing tiles or marble?", button: "Get a tiling quote →" },
  },

  "professional-painting": {
    kind: "finish",
    seoTitle: "House Painting in Bhaktapur: Interior & Exterior",
    lead: "Interior and exterior painting with proper preparation (repairs, putty and primer) so the finish survives monsoon damp and dry winters.",
    showcase: {
      type: "options",
      heading: "Picking the right paint",
      columns: ["Paint", "Best for", "Keep in mind"],
      items: [
        {
          name: "Interior emulsion",
          goodFor: "Living rooms and bedrooms",
          watchOut: "Washable grades cost more but clean far better",
        },
        {
          name: "Exterior weather coat",
          goodFor: "Outside walls in sun and rain",
          watchOut: "Needs a dry, sound wall; over damp it peels",
        },
        {
          name: "Enamel",
          goodFor: "Metal grilles, gates and wooden doors",
          watchOut: "Strong smell; keep rooms ventilated while it dries",
        },
        {
          name: "Texture finish",
          goodFor: "Feature walls and exteriors",
          watchOut: "Hard to patch invisibly later",
        },
        {
          name: "Waterproof coating",
          goodFor: "Parapets, exposed walls and terraces",
          watchOut: "Only works if cracks are repaired first",
        },
      ],
    },
    localNote: {
      heading: "When to paint in the valley",
      body: "The dry months from autumn to spring are the best time to paint, especially outside: walls need to be dry, and fresh paint shouldn't meet heavy rain. Paint that peels within a year is nearly always a moisture or preparation problem rather than a paint problem, so fix leaks and damp before repainting.",
    },
    faqs: [
      {
        q: "Why is my paint peeling?",
        a: "Usually because moisture is coming through the wall, the surface wasn't cleaned or primed, or the paint went onto fresh plaster too early. Fix the cause first, or the new paint will peel too.",
      },
      {
        q: "How long should new plaster dry before painting?",
        a: "Several weeks at least, longer in damp weather. Painting too soon traps moisture and leads to patches and peeling.",
      },
      {
        q: "Do walls need putty?",
        a: "Putty fills small dents and gives interior walls a smooth base. It isn't needed everywhere, and on exterior walls the wrong putty can soak up water.",
      },
    ],
    related: ["waterproofing", "interior-designing", "deep-cleaning"],
    cta: { heading: "Ready for a fresh coat?", button: "Get a painting quote →" },
  },

  "false-ceiling": {
    kind: "finish",
    seoTitle: "False Ceiling Installation: Gypsum, POP & PVC",
    lead: "Gypsum, POP and PVC false ceilings with built-in lighting, chosen for each room's moisture, budget and look.",
    showcase: {
      type: "options",
      heading: "Gypsum, POP or PVC?",
      columns: ["Ceiling type", "Best for", "Keep in mind"],
      items: [
        {
          name: "Gypsum board",
          goodFor: "Living rooms and bedrooms",
          watchOut: "Not for damp rooms unless a moisture-resistant board is used",
        },
        {
          name: "POP (plaster of Paris)",
          goodFor: "Curves and detailed designs",
          watchOut: "Applied wet on site, so slower and messier than boards",
        },
        {
          name: "PVC panels",
          goodFor: "Bathrooms, kitchens and balconies",
          watchOut: "Looks less premium and can sag with heat",
        },
        {
          name: "Grid (tile) ceiling",
          goodFor: "Shops and offices that need access above",
          watchOut: "A commercial look in a home",
        },
      ],
    },
    localNote: {
      heading: "Under a flat concrete roof",
      body: "Many top-floor rooms in valley homes sit right under a flat concrete roof that heats up in summer, turns cold in winter and sometimes leaks in the monsoon. A false ceiling can help with comfort, but fix any roof leak first: water above a gypsum ceiling stains it and makes it sag.",
    },
    faqs: [
      {
        q: "Gypsum or PVC for a bathroom?",
        a: "PVC copes with moisture better. If you want gypsum, use moisture-resistant board and make sure the bathroom has an exhaust fan.",
      },
      {
        q: "How much height does a false ceiling take?",
        a: "It depends on the design and lighting: a plain flat ceiling needs less drop than layered designs with cove lights. Keep it minimal in rooms with low ceilings.",
      },
      {
        q: "Can ceiling fans hang from a false ceiling?",
        a: "No. Fans are fixed to the concrete slab above with a rod through the false ceiling. Plan their wiring and lights before the ceiling is closed.",
      },
    ],
    related: ["electrical-work", "interior-designing", "professional-painting"],
    cta: { heading: "Planning a new ceiling?", button: "Get a false ceiling quote →" },
  },

  "modular-kitchen": {
    kind: "finish",
    seoTitle: "Modular Kitchen Design & Installation in Bhaktapur",
    lead: "Kitchens designed around how you cook: cabinets, counter, sink, gas and chimney planned together, then made to measure and installed.",
    showcase: {
      type: "options",
      heading: "Which kitchen layout fits your room",
      columns: ["Layout", "Best for", "Keep in mind"],
      items: [
        {
          name: "L-shaped",
          goodFor: "Most homes; fits a corner and keeps stove, sink and fridge close",
          watchOut: "Corner cabinets need good fittings to be usable",
        },
        {
          name: "Straight (one wall)",
          goodFor: "Small flats and narrow kitchens",
          watchOut: "Limited counter space",
        },
        {
          name: "U-shaped",
          goodFor: "Large kitchens that need lots of storage",
          watchOut: "Feels cramped if the room is narrow",
        },
        {
          name: "Parallel (galley)",
          goodFor: "Long kitchens with a walkway between counters",
          watchOut: "Needs enough width between the two sides",
        },
      ],
    },
    localNote: {
      heading: "Made for pressure cookers and big pots",
      body: "Nepali kitchens work hard: pressure cookers, large pots for rice and dal, and an LPG cylinder that needs a safe, ventilated place. A good modular kitchen plans a ventilated cylinder cabinet, a deep sink, a heat-proof counter beside the stove and a chimney that vents outside, rather than copying a catalogue layout.",
    },
    faqs: [
      {
        q: "Which material is best for kitchen cabinets?",
        a: "Moisture-resistant plywood or other water-resistant boards, especially near the sink. Standard MDF or particle board swells if water gets in.",
      },
      {
        q: "Granite or engineered stone for the counter?",
        a: "Granite is common, tough and handles heat well. Engineered stone comes in more colours but doesn't like very hot pots put straight onto it.",
      },
      {
        q: "Where should the gas cylinder go?",
        a: "In a ventilated cabinet or outside the kitchen, with a proper regulator and hose, away from the stove's heat and from electrical points, and easy to reach to shut off.",
      },
    ],
    related: ["carpentry", "ventilation", "marble-tile-works"],
    cta: { heading: "Want a new kitchen?", button: "Book a kitchen design visit →" },
  },

  "interior-designing": {
    kind: "finish",
    seoTitle: "Interior Design for Homes in Bhaktapur & Kathmandu",
    lead: "Room layouts, colours, lighting, furniture and storage planned together, so the finished home looks coherent and works every day.",
    showcase: {
      type: "options",
      heading: "Where interior design makes the biggest difference",
      columns: ["Approach", "Best for", "Keep in mind"],
      items: [
        {
          name: "Space planning first",
          goodFor: "Small flats and oddly shaped rooms",
          watchOut: "Furniture has to be measured, not guessed",
        },
        {
          name: "Built-in storage",
          goodFor: "Homes short on space",
          watchOut: "Costs more upfront than loose furniture",
        },
        {
          name: "Layered lighting",
          goodFor: "Living rooms and bedrooms",
          watchOut: "Wiring must be planned before walls and ceilings are finished",
        },
        {
          name: "Local materials and crafts",
          goodFor: "A warm, Nepali character",
          watchOut: "Handmade pieces vary and take time; order early",
        },
      ],
    },
    localNote: {
      heading: "Homes with many uses",
      body: "Many homes in the valley combine family living, a puja room, guest space and sometimes a home office or rental floor. Interiors work best when each room's main use is decided first. Local materials such as timber, brick and hand-woven textiles add warmth, and they hide everyday dust better than glossy finishes.",
    },
    faqs: [
      {
        q: "Where should we start?",
        a: "With how you use each room and what you already own. A measured plan of furniture and storage comes before colours and decor.",
      },
      {
        q: "Can we keep our existing furniture?",
        a: "Usually, and it saves money. Good pieces can be refinished or reupholstered, and the new design built around them.",
      },
      {
        q: "How do we make a small room feel bigger?",
        a: "Light colours, mirrors, furniture raised on legs, storage that runs to the ceiling, and fewer, larger pieces instead of many small ones.",
      },
    ],
    related: ["modular-kitchen", "false-ceiling", "home-furnishing"],
    cta: { heading: "Planning your interiors?", button: "Book a design consultation →" },
  },

  "home-furnishing": {
    kind: "finish",
    seoTitle: "Curtains, Blinds & Upholstery for Your Home",
    lead: "Curtains, blinds, upholstery and soft furnishings measured and fitted for each room, from dark bedrooms to warm winter living rooms.",
    showcase: {
      type: "options",
      heading: "Window and fabric options",
      columns: ["Option", "Best for", "Keep in mind"],
      items: [
        {
          name: "Lined curtains",
          goodFor: "Living rooms and bedrooms",
          watchOut: "Heavier; needs a strong rod or track",
        },
        {
          name: "Blackout curtains",
          goodFor: "Bedrooms and TV rooms",
          watchOut: "Choose fade-resistant fabric for sunny windows",
        },
        {
          name: "Roller or Venetian blinds",
          goodFor: "Kitchens, offices and small windows",
          watchOut: "Slats collect dust",
        },
        {
          name: "Sheer curtains",
          goodFor: "Daytime privacy without losing light",
          watchOut: "No insulation on their own",
        },
        {
          name: "Reupholstery",
          goodFor: "Good sofas and chairs with worn fabric",
          watchOut: "Check the frame and foam before choosing fabric",
        },
      ],
    },
    localNote: {
      heading: "Dressing windows for winter",
      body: "Most homes in the valley have no insulation, and a lot of winter warmth escapes through the windows. Lined curtains that reach the floor help keep rooms warmer, while dust in the dry months makes washable, removable covers the practical choice.",
    },
    faqs: [
      {
        q: "How long should curtains be?",
        a: "For warmth and a tailored look, to just above the floor. Sill-length curtains suit kitchens and windows above furniture.",
      },
      {
        q: "Curtain rod or track?",
        a: "Rods suit lighter curtains and a decorative look. Tracks run more smoothly, carry heavier lined curtains and can be hidden in a false ceiling.",
      },
      {
        q: "Is reupholstering worth it?",
        a: "For a sofa or chair with a solid wooden frame, often yes. New foam and fabric can be better value than replacing it.",
      },
    ],
    related: ["interior-designing", "carpentry", "deep-cleaning"],
    cta: { heading: "Finishing your rooms?", button: "Get a furnishing quote →" },
  },

  "water-fountain": {
    kind: "finish",
    seoTitle: "Indoor & Garden Water Fountain Installation",
    lead: "Indoor and garden water features with the right pump, safe wiring and easy maintenance, so they keep running instead of turning green.",
    showcase: {
      type: "options",
      heading: "Types of water feature",
      columns: ["Feature", "Best for", "Keep in mind"],
      items: [
        {
          name: "Wall fountain",
          goodFor: "Courtyards and entrance walls",
          watchOut: "The wall behind it must be waterproofed",
        },
        {
          name: "Indoor tabletop fountain",
          goodFor: "Living rooms and offices",
          watchOut: "Water evaporates; top it up often",
        },
        {
          name: "Garden pond with fountain",
          goodFor: "Larger gardens",
          watchOut: "Algae and mosquitoes if the water stops moving",
        },
        {
          name: "Stone spout (dhunge dhara style)",
          goodFor: "Traditional courtyards",
          watchOut: "Needs a drain and a recirculating pump to save water",
        },
      ],
    },
    localNote: {
      heading: "A Kathmandu Valley tradition",
      body: "Stone water spouts (dhunge dhara) have been part of valley towns like Bhaktapur for centuries. A modern recirculating version brings the same sound of running water to a courtyard without wasting any, which matters where supply is limited. Outdoor features also need a plan for monsoon overflow and dry-season evaporation.",
    },
    faqs: [
      {
        q: "Does a fountain use a lot of water?",
        a: "A recirculating fountain reuses the same water and only needs topping up for evaporation and splashing.",
      },
      {
        q: "How do I keep the water clean?",
        a: "Keep it circulating, clean the pump filter regularly, keep still water out of direct sun where possible, and change it when it turns cloudy.",
      },
      {
        q: "Is it safe to run electricity to an outdoor fountain?",
        a: "Yes, with outdoor-rated cable and sockets, an earth-leakage breaker (RCD) and a pump made for submersion.",
      },
    ],
    related: ["plumbing-solutions", "electrical-work", "interior-designing"],
    cta: { heading: "Want a water feature?", button: "Discuss a fountain →" },
  },

  "deep-cleaning": {
    kind: "finish",
    seoTitle: "Post-Construction & Move-In Deep Cleaning",
    lead: "Cement dust, paint splashes and grime removed after building work or before you move in, with care for new tiles, glass and fittings.",
    showcase: {
      type: "options",
      heading: "Types of deep clean",
      columns: ["Clean", "Best for", "Keep in mind"],
      items: [
        {
          name: "Post-construction clean",
          goodFor: "New builds and finished renovations",
          watchOut: "Cement residue needs the right cleaner; never acid on marble",
        },
        {
          name: "Move-in or move-out clean",
          goodFor: "Empty flats and houses",
          watchOut: "Easiest before furniture arrives",
        },
        {
          name: "Kitchen degreasing",
          goodFor: "Stoves, chimneys, tiles and cabinets",
          watchOut: "Chimney filters may need soaking or replacing",
        },
        {
          name: "Bathroom descaling",
          goodFor: "Taps, glass and tiles with hard-water marks",
          watchOut: "Acidic cleaners damage marble and some fittings",
        },
      ],
    },
    localNote: {
      heading: "Dust and hard water",
      body: "Valley homes fight two stubborn kinds of dirt: fine dust in the dry months, and white scale from hard water on taps, glass and tiles. New buildings add cement and paint residue. Each needs a different cleaner, and the wrong one, such as acid on marble, leaves permanent marks.",
    },
    faqs: [
      {
        q: "When should a new house be deep cleaned?",
        a: "After every trade has finished, including painting and electrical fittings, and before furniture and curtains go in.",
      },
      {
        q: "Can cement stains be removed from tiles?",
        a: "Usually, with a cleaner suited to the tile. Marble and other natural stone need gentler products than vitrified or ceramic tiles.",
      },
      {
        q: "What should we do before the cleaning team arrives?",
        a: "Clear personal items from surfaces, make sure water and electricity are on, and point out any delicate surfaces or fittings.",
      },
    ],
    related: ["home-furnishing", "professional-painting", "marble-tile-works"],
    cta: { heading: "Moving in or just finished building?", button: "Book a deep clean →" },
  },
};
