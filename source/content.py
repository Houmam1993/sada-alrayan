"""Projects, services and company text. Edit here, then run build.py."""
PROJECTS = [
 dict(id="the-nest-al-barari", t="The Nest, Villa A06", l="Al Barari, Dubai", y="2024–25", cat="Residential", s="Interior fit-out, carpentry and FF&E", by="Interior design by Morph, executed by Sada Alrayan", img=["045","038","042","041","047","048","049"],
      short="Quiet luxury for a double-height villa: veneered joinery, vein-matched marble and layered light.",
      d="A double-height villa in The Nest, finished as a retreat of quiet luxury. We built bespoke veneered wall panels and integrated storage, sourced and vein-matched rare marble for floors and feature walls, selected and supplied the furniture and decor, and installed a layered lighting scheme that warms the rooms from day to night."),
 dict(id="villa-2308-jumeirah-islands", t="Villa 2308", l="Jumeirah Islands, Dubai", y="", cat="Residential", s="Full interior design and turnkey fit-out", by="Design and build by Sada Alrayan", img=["074","056","052","055","057","060","061","062","065","066","069","070","075","076"],
      short="A turnkey villa, from first sketch to handover: glass, timber, marble and light.",
      d="A turnkey mandate covering the whole project, from the first conceptual sketches to the final handover: carpentry, gypsum, lighting, marble and furnishing. Tinted-glass wardrobes and upholstered wall panels in the bedrooms, natural marble with dark timber in the kitchen, and backlit marble bathrooms."),
 dict(id="villa-208-dubai-hills", t="Villa 208", l="Dubai Hills", y="2023", cat="Residential", s="Interiors, ceilings, landscape and pool", by="Fit-out by Sada Alrayan", img=["087","086","088","089","090","091","094","095"],
      short="Upholstered walls, crystal light, sculpted ceilings and a new garden with pool.",
      d="Upholstered bedroom walls, crystal lighting and open timber shelving inside; walnut and vein-cut grey marble in the bathrooms; sculpted gypsum ceilings with hidden light troughs; and outside, a landscaped garden with a new pool."),
 dict(id="luxury-plus-motor-works", t="Luxury Plus Motor Works", l="Al Quoz, Dubai", y="2023", cat="Commercial", s="Car showroom fit-out", by="Fit-out by Sada Alrayan", img=["115","114"],
      short="A car showroom staged like a gallery.",
      d="An automotive showroom staged like a gallery, with high-gloss reflective flooring, sleek linear lighting that traces every curve, and a timber-clad stair up to the offices."),
 dict(id="beauty-base-salon", t="Beauty Base Salon", l="Al Jaddaf, Dubai", y="2022", cat="Commercial", s="Salon fit-out", by="Fit-out by Sada Alrayan", img=["119","120","121"],
      short="Soft pink finishes and fluted panels for a calm salon.",
      d="Soft pink finishes, modern fluted wall panels and sculpted lighting, creating a calm and polished salon."),
 dict(id="tango-media", t="Tango Media", l="City Tower 2, Dubai", y="2019", cat="Commercial", s="Office fit-out", by="Fit-out by Sada Alrayan", img=["125","124","126","130","131"],
      short="Raw concrete, warm timber and greenery for a creative office.",
      d="An industrial workspace where raw concrete textures meet warm natural timber and vertical greenery, with bespoke storage walls, designed to inspire innovation."),
 dict(id="acc-fountain-views", t="ACC Fountain Views", l="Dubai Boulevard", y="2019", cat="Commercial", s="Lobby fit-out", by="Fit-out by Sada Alrayan", img=["134","135","136"],
      short="High ceilings and polished marble in Downtown Dubai.",
      d="In the heart of Downtown Dubai, a premium fit-out where architectural grandeur meets high-end finishes: majestic high ceilings, polished marble and planted lounges."),
 dict(id="al-jasmi-residence", t="Al Jasmi Residence", l="Sharjah", y="2022", cat="Residential", s="Bedroom suites", by="Fit-out by Sada Alrayan", img=["151","156","161","159","154","155"],
      short="Upholstered headboards, linear textures and crystal accents.",
      d="Custom upholstered headboards, intricate linear wall textures and crystal accents for a set of calm, luxurious bedroom suites."),
 dict(id="custom-chandelier", t="Custom Chandelier", l="Private villa, Dubai", y="", cat="Residential", s="Bespoke lighting installation", by="Supply and installation by Sada Alrayan", img=["166","165"],
      short="Crystal chandeliers made for a double-height void.",
      d="Grand crystal-style chandeliers made for the space, then supplied, hung and balanced over a double-height void."),
]
P = {p["id"]: p for p in PROJECTS}
# order on the projects page, and the projects whose photos are sharp enough for full-screen use
ORDER = ["the-nest-al-barari", "villa-2308-jumeirah-islands", "villa-208-dubai-hills", "al-jasmi-residence", "tango-media", "acc-fountain-views", "beauty-base-salon", "luxury-plus-motor-works", "custom-chandelier"]
PROJECTS = [P[i] for i in ORDER]
P["the-nest-al-barari"]["img"] = ["038", "045", "042", "049", "047", "041"]
P["villa-2308-jumeirah-islands"]["img"] = ["074", "075", "065", "056", "061", "062", "057", "076", "060", "070", "066", "055", "069"]
SHARP = {"the-nest-al-barari", "villa-2308-jumeirah-islands"}

SERVICES = [
 dict(id="fit-out", one="Villas and apartments, from shell to finished home.", t="Interior fit-out and turnkey", img="042", p="We turn shell spaces into finished, high-end interiors. Joinery, custom finishes and MEP are managed together, so every detail is built as it was drawn, with one team accountable from start to finish.", tags=["Villas", "Apartments", "Joinery", "MEP coordination", "Furniture", "Handover"]),
 dict(id="renovation", one="New layouts and finishes for working offices.", t="Office renovation", img="125", p="We bring existing offices up to date with layouts that fit how your team works today, modern finishes and careful phasing to keep disruption to your business low.", tags=["Space planning", "Partitions", "Ceilings", "Lighting", "Phased works"]),
 dict(id="commercial", one="Showrooms, salons, lobbies and restaurants.", t="Commercial interiors", img="136", p="Showrooms, salons, lobbies and restaurants built as a physical extension of your brand, planned around how customers move and what they should remember.", tags=["Showrooms", "Salons", "Lobbies", "Restaurants", "Retail"]),
 dict(id="special", one="Pavilions, restoration and custom lighting.", t="Special projects", img="166", p="Pavilions, heritage restoration and one-off installations that need technical expertise as much as craftsmanship.", tags=["Pavilions", "Restoration", "Installations", "Custom lighting"]),
]
TRADES = [("Carpentry and joinery", "Wall panels, wardrobes, kitchens and storage."), ("Marble and tiling", "Sourcing, vein matching and installation."), ("Decorative ceilings", "Gypsum ceilings with hidden light troughs."), ("Cladding and partitions", "Fluted panels, upholstery, glass and stone."), ("Lighting design", "Architectural and decorative lighting."), ("Furniture and decor", "Selection, supply and styling."), ("Landscape and pools", "Gardens, hardscape and pool works."), ("Drawings and approvals", "Shop drawings and Dubai authority approvals.")]
STEPS = [("Survey", "We measure and study the space, then plan layouts that work and feel balanced."), ("3D design", "Realistic visuals let you walk through every room and refine it before work starts."), ("Drawings and approvals", "We prepare precise shop drawings and manage the Dubai authority approvals."), ("Build and handover", "Our craftsmen build it, our engineers supervise it, and you receive a finished space.")]
SECTORS = ["Luxury villas", "Apartments", "Offices", "Retail and showrooms", "Hotels and restaurants", "Healthcare and wellness", "Education and government"]
