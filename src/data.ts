import { Salon } from "./types";

export const SALONS: Salon[] = [
  {
    id: "s1",
    name: "Luxe Studio Indiranagar",
    rating: 4.8,
    reviews: 342,
    area: "Indiranagar",
    lat: 12.9716,
    lng: 77.6412,
    image: "https://images.unsplash.com/photo-1560066984-138dadb4c035?q=80&w=2874&auto=format&fit=crop",
    gallery: [
      "https://images.unsplash.com/photo-1560066984-138dadb4c035?q=80&w=2874&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1522337660859-02fbefca4702?q=80&w=2938&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1600948836101-f9ffda59d250?q=80&w=2936&auto=format&fit=crop"
    ],
    tags: ["Bridal Makeup", "Hair Coloring", "Luxury Spa", "Luxury", "Color Experts"],
    priceRange: "₹3000+",
    description: "Experience the pinnacle of luxury beauty at Luxe Studio. Our internationally trained experts specialize in bespoke bridal makeovers and advanced hair coloring techniques.",
    services: [
      { name: "Bridal Airbrush Makeup", price: 15000, category: "Makeup" },
      { name: "Balayage Global Color", price: 8000, category: "Hair" },
      { name: "Keratin Treatment", price: 6000, category: "Hair" },
      { name: "Signature Gold Facial", price: 4500, category: "Skin" }
    ],
    aiSummary: {
      pros: ["Exceptional bridal makeup", "Premium ambiance and hygiene", "Highly skilled colorists"],
      cons: ["Advance booking required on weekends", "Premium pricing"]
    },
    stylists: [
      {
        name: "Alisha R.",
        role: "Master Stylist & Colorist",
        rating: 4.9,
        reviewsCount: 84,
        experience: "8 years",
        specialty: "Balayage & Styling",
        slots: 1,
        review: "Alisha is absolutely brilliant at global color! Best experience ever."
      },
      {
        name: "David M.",
        role: "Creative Director",
        rating: 4.8,
        reviewsCount: 110,
        experience: "12 years",
        specialty: "Bespoke Bridal Makeovers",
        slots: 3,
        review: "David did my wedding makeup. Outstanding and flawless!"
      }
    ]
  },
  {
    id: "s2",
    name: "Aura Beauty Lounge",
    rating: 4.7,
    reviews: 215,
    area: "Koramangala",
    lat: 12.9352,
    lng: 77.6245,
    image: "https://images.unsplash.com/photo-1580618672591-eb180b1a973f?q=80&w=2938&auto=format&fit=crop",
    gallery: [
      "https://images.unsplash.com/photo-1580618672591-eb180b1a973f?q=80&w=2938&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?q=80&w=2940&auto=format&fit=crop"
    ],
    tags: ["Skin Care", "Nail Art", "Hair Styling", "Organic"],
    priceRange: "₹2000-5000",
    description: "Aura Beauty Lounge aims to bring out your inner glow. Specializing in Korean glass skin treatments and intricate nail artistry in a relaxing environment.",
    services: [
      { name: "Korean Glass Skin Facial", price: 3500, category: "Skin" },
      { name: "Gel Extensions & Chrome", price: 2200, category: "Nails" },
      { name: "Advanced Hair Spa", price: 1800, category: "Hair" }
    ],
    aiSummary: {
      pros: ["Best in class nail art", "Effective skin treatments", "Cozy and relaxing vibe"],
      cons: ["Limited parking space", "Smaller team, might have waiting times"]
    },
    stylists: [
      {
        name: "Chloe K.",
        role: "Skin Therapist",
        rating: 4.8,
        reviewsCount: 72,
        experience: "6 years",
        specialty: "Korean Glass Skin",
        slots: 2,
        review: "My skin has never looked so clear. Thank you Chloe!"
      },
      {
        name: "Ji-Min H.",
        role: "Nail Artist",
        rating: 4.9,
        reviewsCount: 95,
        experience: "5 years",
        specialty: "Chrome Nail Art & Extensions",
        slots: 4,
        review: "Incredible attention to detail on the chrome nails!"
      }
    ]
  },
  {
    id: "s3",
    name: "The Velvet Chair",
    rating: 4.9,
    reviews: 488,
    area: "Whitefield",
    lat: 12.9698,
    lng: 77.7500,
    image: "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?q=80&w=2942&auto=format&fit=crop",
    gallery: [
      "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?q=80&w=2942&auto=format&fit=crop"
    ],
    tags: ["Hair Extensions", "Premium Styling", "Makeup", "Luxury"],
    priceRange: "₹4000+",
    description: "Where sophistication meets style. The Velvet Chair is Whitefield's premier destination for high-end hair extensions and celebrity-style makeup.",
    services: [
      { name: "Premium Hair Extensions", price: 20000, category: "Hair" },
      { name: "Party Makeup", price: 5000, category: "Makeup" },
      { name: "Deep Conditioning", price: 2500, category: "Hair" }
    ],
    aiSummary: {
      pros: ["Top-tier hair extensions", "Celebrity styling experience", "Excellent customer service"],
      cons: ["Very expensive", "Often booked out weeks in advance"]
    },
    stylists: [
      {
        name: "Sophia L.",
        role: "Extensions Specialist",
        rating: 4.9,
        reviewsCount: 125,
        experience: "9 years",
        specialty: "Premium Hair Extensions",
        slots: 1,
        review: "Love my volume and length. Sophia is the extension queen."
      },
      {
        name: "Marcus V.",
        role: "Senior Stylist",
        rating: 4.8,
        reviewsCount: 140,
        experience: "11 years",
        specialty: "Celebrity Cut & Styling",
        slots: 2,
        review: "Marcus cut my hair exactly how I pictured. Masterful work."
      }
    ]
  },
  {
    id: "s4",
    name: "Franck Provost Paris HSR",
    rating: 4.8,
    reviews: 290,
    area: "HSR Layout",
    lat: 12.9100,
    lng: 77.6450,
    image: "https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?q=80&w=2940&auto=format&fit=crop",
    gallery: [
      "https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?q=80&w=2940&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1560066984-138dadb4c035?q=80&w=2874&auto=format&fit=crop"
    ],
    tags: ["French Styling", "Balayage Highlight", "Caviar Spa", "Luxury", "Color Experts"],
    priceRange: "₹3500+",
    description: "Experience authentic French luxury beauty at Franck Provost. Our expert stylists, trained in Parisian techniques, specialize in custom balayage, contour cuts, and premium hair rituals.",
    services: [
      { name: "Provost Signature Balayage", price: 9500, category: "Hair" },
      { name: "Parisian Contour Cut & Style", price: 2500, category: "Hair" },
      { name: "Caviar Luxury Hair Spa", price: 5000, category: "Hair" }
    ],
    aiSummary: {
      pros: ["Pioneers in balayage techniques", "Sophisticated Parisian ambiance", "Thorough custom consultations"],
      cons: ["Advance bookings required", "Premium service charge"]
    },
    stylists: [
      {
        name: "Luc A.",
        role: "Master Colorist",
        rating: 4.9,
        reviewsCount: 88,
        experience: "10 years",
        specialty: "French Balayage Techniques",
        slots: 3,
        review: "Luc did my hair in Parisian style, absolutely stunning!"
      },
      {
        name: "Emma B.",
        role: "Precision Haircutter",
        rating: 4.7,
        reviewsCount: 56,
        experience: "7 years",
        specialty: "Contour Cuts & Framing",
        slots: 1,
        review: "Emma is precise and gives beautiful face framing layers."
      }
    ]
  },
  {
    id: "s5",
    name: "Jean-Claude Biguine (JCB)",
    rating: 4.7,
    reviews: 412,
    area: "Indiranagar",
    lat: 12.9750,
    lng: 77.6380,
    image: "https://images.unsplash.com/photo-1522337660859-02fbefca4702?q=80&w=2940&auto=format&fit=crop",
    gallery: [
      "https://images.unsplash.com/photo-1522337660859-02fbefca4702?q=80&w=2940&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1580618672591-eb180b1a973f?q=80&w=2938&auto=format&fit=crop"
    ],
    tags: ["French Aesthetics", "Organic Care", "Global Color", "Organic", "Color Experts"],
    priceRange: "₹2500-6000",
    description: "Jean-Claude Biguine brings classic French aesthetics and wellness to Indiranagar. Renowned for custom global coloring, therapeutic body wellness, and certified organic face therapies.",
    services: [
      { name: "French Global Hair Color", price: 6500, category: "Hair" },
      { name: "Organic Radiance Facial", price: 4000, category: "Skin" },
      { name: "Biguine Body Wellness Therapy", price: 4500, category: "Spa" }
    ],
    aiSummary: {
      pros: ["Impeccable hygiene and safety", "Vast range of skin and body rituals", "Highly professional stylists"],
      cons: ["High weekend surge prices", "Waiting times can occur during rush hours"]
    },
    stylists: [
      {
        name: "Antoine D.",
        role: "Global Colorist",
        rating: 4.8,
        reviewsCount: 104,
        experience: "8 years",
        specialty: "French Global Color",
        slots: 2,
        review: "Excellent color matching and advice by Antoine."
      },
      {
        name: "Sarah P.",
        role: "Wellness Therapist",
        rating: 4.9,
        reviewsCount: 92,
        experience: "6 years",
        specialty: "Body Wellness Rituals",
        slots: 4,
        review: "Sarah has magic hands. The body wellness spa was amazing."
      }
    ]
  },
  {
    id: "s6",
    name: "Bounce Style Lounge",
    rating: 4.8,
    reviews: 320,
    area: "Koramangala",
    lat: 12.9340,
    lng: 77.6180,
    image: "https://images.unsplash.com/photo-1562322140-8baeececf3df?q=80&w=2938&auto=format&fit=crop",
    gallery: [
      "https://images.unsplash.com/photo-1562322140-8baeececf3df?q=80&w=2938&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1580618672591-eb180b1a973f?q=80&w=2938&auto=format&fit=crop"
    ],
    tags: ["Modern Shag", "Keratin Smoothing", "Color Pop", "Color Experts"],
    priceRange: "₹2000-5000",
    description: "Bounce Style Lounge stands for contemporary style and high energy. Known for precision cutting, styling transformations, and texturizing treatments in Koramangala.",
    services: [
      { name: "Precision Creative Haircut", price: 2200, category: "Hair" },
      { name: "Smooth Keratin Treatment", price: 5500, category: "Hair" },
      { name: "Vibrant Hair Highlights", price: 4000, category: "Hair" }
    ],
    aiSummary: {
      pros: ["Excellent with textured haircuts", "Fun and youthful environment", "Great styling consultations"],
      cons: ["Loud ambient music", "Frequently booked out by regular clients"]
    },
    stylists: [
      {
        name: "Vikram S.",
        role: "Styling Specialist",
        rating: 4.8,
        reviewsCount: 112,
        experience: "9 years",
        specialty: "Textured Shags & Layers",
        slots: 1,
        review: "Vikram transformed my look completely! Love the layers."
      },
      {
        name: "Priya N.",
        role: "Keratin Expert",
        rating: 4.7,
        reviewsCount: 80,
        experience: "6 years",
        specialty: "Smooth Keratin & Hydration",
        slots: 3,
        review: "Priya got rid of all my frizz. Incredible keratin work."
      }
    ]
  },
  {
    id: "s7",
    name: "Bodycraft Salon and Spa",
    rating: 4.7,
    reviews: 540,
    area: "Indiranagar",
    lat: 12.9650,
    lng: 77.6400,
    image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?q=80&w=2940&auto=format&fit=crop",
    gallery: [
      "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?q=80&w=2940&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1600948836101-f9ffda59d250?q=80&w=2936&auto=format&fit=crop"
    ],
    tags: ["Hydrafacial", "Spa Rituals", "Vibrant Color", "Organic", "Color Experts"],
    priceRange: "₹2500+",
    description: "With over two decades of trust, Bodycraft is Indiranagar's go-to wellness spa and hair lounge. Specializing in targeted skincare diagnostics and advanced highlights.",
    services: [
      { name: "Advanced HydraFacial Therapy", price: 5000, category: "Skin" },
      { name: "Vibrant Global Highlights", price: 7500, category: "Hair" },
      { name: "Aromatherapy Massage Spa", price: 3800, category: "Spa" }
    ],
    aiSummary: {
      pros: ["Highly trusted brand in Bangalore", "Advanced clinical skincare treatments", "Extremely spacious design"],
      cons: ["Can feel a bit commercial rather than boutique", "Weekend crowds may delay bookings"]
    },
    stylists: [
      {
        name: "Ritu V.",
        role: "Clinical Aesthetician",
        rating: 4.9,
        reviewsCount: 204,
        experience: "10 years",
        specialty: "HydraFacials & Acne Therapy",
        slots: 2,
        review: "The HydraFacial by Ritu made my face feel so fresh."
      },
      {
        name: "Sameer K.",
        role: "Creative Colorist",
        rating: 4.8,
        reviewsCount: 190,
        experience: "8 years",
        specialty: "Vibrant Fashion Colors",
        slots: 4,
        review: "Sameer is the go-to guy for pinks/blues! Exceptional."
      }
    ]
  },
  {
    id: "s8",
    name: "Play Salon",
    rating: 4.6,
    reviews: 195,
    area: "Whitefield",
    lat: 12.9600,
    lng: 77.7200,
    image: "https://images.unsplash.com/photo-1560066984-138dadb4c035?q=80&w=2874&auto=format&fit=crop",
    gallery: [
      "https://images.unsplash.com/photo-1560066984-138dadb4c035?q=80&w=2874&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1522337660859-02fbefca4702?q=80&w=2938&auto=format&fit=crop"
    ],
    tags: ["Traditional Glam", "Classic Fades", "Beard Trim", "Luxury"],
    priceRange: "₹1800-4500",
    description: "Play Salon is a premium boutique salon catering to modern style-seekers in Whitefield. Renowned for sharp grooming, traditional bridal glams, and professional blowouts.",
    services: [
      { name: "Classic Fade & Haircut", price: 1200, category: "Hair" },
      { name: "Traditional Bridal Glam", price: 9500, category: "Makeup" },
      { name: "Therapeutic Scalp Spa", price: 2000, category: "Hair" }
    ],
    aiSummary: {
      pros: ["Outstanding men's grooming cuts", "Quick and professional services", "Friendly and helpful staff"],
      cons: ["Limited spaces for body spa therapies", "Pricing for basic grooming is on the higher side"]
    },
    stylists: [
      {
        name: "Natasha D.",
        role: "Bridal Glam Artist",
        rating: 4.6,
        reviewsCount: 75,
        experience: "7 years",
        specialty: "Traditional Bridal Glam",
        slots: 1,
        review: "Natasha did my sangeet makeup. It lasted all night!"
      },
      {
        name: "Rohit P.",
        role: "Master Barber",
        rating: 4.7,
        reviewsCount: 98,
        experience: "5 years",
        specialty: "Classic Fades & Beard Shaves",
        slots: 2,
        review: "Quick, clean shave and haircut. Highly recommended."
      }
    ]
  },
  {
    id: "s9",
    name: "Toni & Guy Indiranagar",
    rating: 4.7,
    reviews: 310,
    area: "Indiranagar",
    lat: 12.9780,
    lng: 77.6440,
    image: "https://images.unsplash.com/photo-1560066984-138dadb4c035?q=80&w=2874&auto=format&fit=crop",
    gallery: [
      "https://images.unsplash.com/photo-1560066984-138dadb4c035?q=80&w=2874&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1522337660859-02fbefca4702?q=80&w=2938&auto=format&fit=crop"
    ],
    tags: ["Global Grooming", "Color Experts", "Creative Cuts", "Luxury", "Color Experts"],
    priceRange: "₹2500+",
    description: "Toni & Guy Indiranagar delivers global standard grooming and style innovation. Famous for advanced color transitions and creative hair solutions.",
    services: [
      { name: "Creative Cut & Styling", price: 2500, category: "Hair" },
      { name: "Balayage Global Color", price: 8000, category: "Hair" },
      { name: "Luxury Hair Spa Ritual", price: 3500, category: "Hair" }
    ],
    aiSummary: {
      pros: ["Internationally certified stylists", "Superior coloring techniques", "Impeccable salon standards"],
      cons: ["High weekend rush", "Surge in styling prices"]
    },
    stylists: [
      {
        name: "Javed K.",
        role: "Creative Director",
        rating: 4.9,
        reviewsCount: 140,
        experience: "10 years",
        specialty: "Balayage & Coloring",
        slots: 1,
        review: "Javed did a wonderful balayage! Exceeded my expectations."
      },
      {
        name: "Samantha P.",
        role: "Precision Stylist",
        rating: 4.8,
        reviewsCount: 95,
        experience: "7 years",
        specialty: "Precision Haircuts & Styling",
        slots: 3,
        review: "Samantha is incredibly skilled. Best cut I've had in years!"
      }
    ]
  },
  {
    id: "s10",
    name: "Mirrors and Within",
    rating: 4.8,
    reviews: 180,
    area: "Lavelle Road",
    lat: 12.9720,
    lng: 77.5950,
    image: "https://images.unsplash.com/photo-1522337660859-02fbefca4702?q=80&w=2938&auto=format&fit=crop",
    gallery: [
      "https://images.unsplash.com/photo-1522337660859-02fbefca4702?q=80&w=2938&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1600948836101-f9ffda59d250?q=80&w=2936&auto=format&fit=crop"
    ],
    tags: ["Custom Esthetics", "Bridal Glow", "Premium Haircut", "Luxury"],
    priceRange: "₹3500+",
    description: "Mirrors and Within is a luxurious oasis at Lavelle Road offering customized haircuts and high-end skin care treatments.",
    services: [
      { name: "Signature HydraFacial", price: 6000, category: "Skin" },
      { name: "Luxury Styling & Cut", price: 3000, category: "Hair" },
      { name: "Elite Bridal Airbrush Makeup", price: 16000, category: "Makeup" }
    ],
    aiSummary: {
      pros: ["Quiet luxury ambience", "Elite skin rituals", "Highly attentive staff"],
      cons: ["Premium pricing", "Very limited appointment slots"]
    },
    stylists: [
      {
        name: "Tina R.",
        role: "Senior Esthetician",
        rating: 4.8,
        reviewsCount: 85,
        experience: "9 years",
        specialty: "Bespoke Bridal Glow & Skin Care",
        slots: 2,
        review: "Tina's facials are the absolute best in town. Skin feels amazing!"
      },
      {
        name: "Rajesh M.",
        role: "Elite Hairdresser",
        rating: 4.9,
        reviewsCount: 112,
        experience: "11 years",
        specialty: "Precision Styling & Creative Haircuts",
        slots: 4,
        review: "Rajesh is a master of scissor work. Absolutely loved the style."
      }
    ]
  },
  {
    id: "s11",
    name: "Bounce Urban Spa",
    rating: 4.7,
    reviews: 220,
    area: "Jayanagar",
    lat: 12.9300,
    lng: 77.5850,
    image: "https://images.unsplash.com/photo-1600948836101-f9ffda59d250?q=80&w=2936&auto=format&fit=crop",
    gallery: [
      "https://images.unsplash.com/photo-1600948836101-f9ffda59d250?q=80&w=2936&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1580618672591-eb180b1a973f?q=80&w=2938&auto=format&fit=crop"
    ],
    tags: ["Organic Care", "Spa Rituals", "Natural Skin", "Organic"],
    priceRange: "₹2200-5500",
    description: "Bounce Urban Spa blends urban hair care with natural therapies. Specializing in organic hair spa, body therapy, and rejuvenating detox treatments.",
    services: [
      { name: "Organic Detox Therapy", price: 4500, category: "Spa" },
      { name: "Detoxifying Hair Spa", price: 2800, category: "Hair" },
      { name: "Natural Herbal Facial", price: 3200, category: "Skin" }
    ],
    aiSummary: {
      pros: ["Holistic and natural care", "Relaxing therapy rooms", "Premium eco-friendly products"],
      cons: ["Pre-booking required for spa rooms", "Higher price for organic treatments"]
    },
    stylists: [
      {
        name: "Aman S.",
        role: "Spa Ritualist",
        rating: 4.7,
        reviewsCount: 70,
        experience: "6 years",
        specialty: "Organic Spa Rituals & Massages",
        slots: 1,
        review: "Aman gave the most relaxing hair spa experience ever!"
      },
      {
        name: "Divya N.",
        role: "Skin Glow Therapist",
        rating: 4.8,
        reviewsCount: 64,
        experience: "5 years",
        specialty: "Natural Glow Treatments",
        slots: 2,
        review: "Divya is expert with organic skin masks. Flawless glow!"
      }
    ]
  }
];

export const TRENDING_SEARCHES = [
  "Korean Glass Skin",
  "Balayage Hair",
  "Bridal Airbrush Makeup",
  "Chrome Nails",
  "Keratin Treatment"
];
