// Data module for Lawanson Realty

const MOCK_LISTINGS = [
    {
        id: 1,
        agentId: "sarah",
        title: "Working Ranch with Historic Dairy Barns",
        price: 1250000,
        displayPrice: "$1,250,000",
        listingType: "buy", // 'buy' or 'rent'
        location: "Pleasantville, CA 94566",
        address: "742 Evergreen Terrace",
        city: "Pleasantville",
        state: "CA",
        zip: "94566",
        type: "House",
        beds: 4,
        baths: 3.5,
        sqft: 3200,
        pricePerSqft: 390,
        yearBuilt: 2018,
        garage: 3,
        hoa: 150, // monthly
        estInsurance: 280, // monthly
        estTaxRate: 1.2, // annual %
        featured: true,
        tag: "New Listing",
        status: "Active",
        description: "A working ranch on open coastal grassland: a four-bedroom white ranch house, a historic dairy barn and outbuildings, fenced paddocks and cypress windbreaks. Room for a family, a business, or both.",
        amenities: ["Central A/C", "Smart Home System", "Fenced Yard", "Outdoor Kitchen", "Fireplace", "Solar Panels"],
        images: ["ranch1", "ranch2", "ranch3"]
    },
    {
        id: 2,
        agentId: "jessica",
        title: "Two-Level Furnished Flat in Noe Valley",
        price: 3800,
        displayPrice: "$3,800/mo",
        listingType: "rent",
        location: "San Francisco, CA 94114",
        address: "418 Sanchez Street",
        city: "San Francisco",
        state: "CA",
        zip: "94114",
        type: "Apartment",
        beds: 1,
        baths: 1,
        sqft: 850,
        pricePerSqft: 4.47,
        yearBuilt: 1912,
        garage: 0,
        hoa: 0,
        estInsurance: 45,
        estTaxRate: 0,
        featured: true,
        tag: "For Rent",
        status: "Active",
        description: "A furnished flat over two levels of a 1912 house: a dining room open to a white farmhouse kitchen with a bay window, and a staircase up to a bright bedroom. A short walk to the shops on 24th Street and the J-Church line.",
        amenities: ["Furnished", "In-Unit Laundry", "Bay Window Kitchen", "Pet Friendly", "Near J-Church"],
        images: ["apat", "flat2", "flat3"]
    },
    {
        id: 3,
        agentId: "jessica",
        title: "Charming Modern Condo near University Campus",
        price: 495000,
        displayPrice: "$495,000",
        listingType: "buy",
        location: "Oakland, CA 94611",
        address: "2410 Piedmont Avenue",
        city: "Oakland",
        state: "CA",
        zip: "94611",
        type: "Condo",
        beds: 2,
        baths: 2,
        sqft: 1100,
        pricePerSqft: 450,
        yearBuilt: 1998,
        garage: 1,
        hoa: 300,
        estInsurance: 110,
        estTaxRate: 1.15,
        featured: false,
        tag: "Hot Deal",
        status: "Active",
        description: "An ideal starter home or high-yield investment property. Freshly painted with updated hardwood flooring, custom cabinetry, two spacious sunlit bedrooms, and private community pool access.",
        amenities: ["Community Pool", "Private Balcony", "Secure Entry", "Extra Storage", "Dishwasher"],
        images: ["condo", "condo2", "condo3"]
    },
    {
        id: 4,
        agentId: "david",
        title: "Expansive Vacant Lot - Ready for Custom Estate",
        price: 210000,
        displayPrice: "$210,000",
        listingType: "buy",
        location: "Marin County, CA 94901",
        address: "500 Redwood Highway",
        city: "Marin County",
        state: "CA",
        zip: "94901",
        type: "Land",
        beds: 0,
        baths: 0,
        sqft: 14000,
        pricePerSqft: 15,
        yearBuilt: "N/A",
        garage: 0,
        hoa: 0,
        estInsurance: 20,
        estTaxRate: 1.1,
        featured: false,
        tag: "Investment",
        status: "Active",
        description: "A rare opportunity to acquire a spacious, buildable parcel in highly sought-after Marin County. Utilities are stubbed to the property line. Topographical survey and preliminary architectural plans included.",
        amenities: ["Prime Location", "Flat Topography", "Utilities at Street", "Mountain Views"],
        images: ["lot", "lot2", "lot3"]
    },
    {
        id: 5,
        agentId: "michael",
        title: "Classic Tudor Estate with Enclosed Garden",
        price: 999000,
        displayPrice: "$999,000",
        listingType: "buy",
        location: "San Jose, CA 95125",
        address: "1420 Willow Glen Way",
        city: "San Jose",
        state: "CA",
        zip: "95125",
        type: "House",
        beds: 5,
        baths: 4,
        sqft: 4000,
        pricePerSqft: 250,
        yearBuilt: 1978,
        garage: 2,
        hoa: 0,
        estInsurance: 210,
        estTaxRate: 1.25,
        featured: true,
        tag: "Price Drop",
        status: "Active",
        description: "Timeless craftsmanship meets modern family comfort. Featuring original oak floors, two stone fireplaces, formal dining hall, gourmet island kitchen, and a lush private backyard built for entertaining.",
        amenities: ["Formal Dining Room", "Two Fireplaces", "Finished Basement", "Wine Cellar", "Lush Lawn"],
        images: ["tudor", "tudor2", "tudor3"]
    },
    {
        id: 6,
        agentId: "sarah",
        title: "Marina Villa with Pool and Walled Garden",
        price: 3500000,
        displayPrice: "$3,500,000",
        listingType: "buy",
        location: "San Francisco, CA 94123",
        address: "2800 Marina Boulevard",
        city: "San Francisco",
        state: "CA",
        zip: "94123",
        type: "House",
        beds: 3,
        baths: 3,
        sqft: 2500,
        pricePerSqft: 1400,
        yearBuilt: 2010,
        garage: 2,
        hoa: 950,
        estInsurance: 650,
        estTaxRate: 1.2,
        featured: true,
        tag: "Luxury",
        status: "Active",
        description: "A white-roofed villa set in mature palms, with a formal pool terrace, a walled garden and rooms that open straight onto the lawn. A short walk from the Marina Green.",
        amenities: ["Pool", "Walled Garden", "Pool House", "Wine Cellar", "Two-Car Garage"],
        images: ["pent", "villa2", "villa3"]
    }
];

const MOCK_AGENTS = [
    {
        id: "sarah",
        name: "Sarah Chen",
        license: "DRE #01928374",
        title: "Senior Luxury Homes Specialist",
        phone: "(555) 501-1234",
        email: "sarah.c@lawansonrealty.com",
        location: "San Francisco & Oakland Hills",
        image: "img/agent-f1.webp",
        experienceYears: 12,
        salesCount: 145,
        bio: "Specializing in high-end residential estates and architectural landmarks across the Bay Area for over a decade."
    },
    {
        id: "michael",
        name: "Michael Rodriguez",
        license: "DRE #02049182",
        title: "Residential Advisor",
        phone: "(555) 501-5678",
        email: "michael.r@lawansonrealty.com",
        location: "San Jose & Silicon Valley",
        image: "img/agent-m2.webp",
        experienceYears: 8,
        salesCount: 92,
        bio: "Passionate about helping first-time buyers navigate competitive Silicon Valley markets with clarity and ease."
    },
    {
        id: "jessica",
        name: "Jessica Lee",
        license: "DRE #02194830",
        title: "Urban Condos & Leasing Specialist",
        phone: "(555) 501-9012",
        email: "jessica.l@lawansonrealty.com",
        location: "San Francisco Financial District",
        image: "img/agent-f2.webp",
        experienceYears: 6,
        salesCount: 78,
        bio: "Dedicated expert in downtown luxury high-rises, investment condos, and high-end rental properties."
    },
    {
        id: "david",
        name: "David Kim",
        license: "DRE #01837465",
        title: "Commercial & Land Advisor",
        phone: "(555) 501-3456",
        email: "david.k@lawansonrealty.com",
        location: "Marin County & North Bay",
        image: "img/agent-m1.webp",
        experienceYears: 15,
        salesCount: 210,
        bio: "Specializing in land development, custom home sites, and strategic property investments throughout Marin."
    }
];

// Helper Data Utilities
function getAllListings() {
    return MOCK_LISTINGS;
}

function getListingById(id) {
    return MOCK_LISTINGS.find(l => l.id === parseInt(id, 10));
}

function getAgentById(id) {
    return MOCK_AGENTS.find(a => a.id === id);
}

function getAgentListings(agentId) {
    return MOCK_LISTINGS.filter(l => l.agentId === agentId);
}
