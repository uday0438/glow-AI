import json
import os

db_path = r"c:\Users\UDAYV\Downloads\glow-AI-main\glow-AI-main\db.json"

if os.path.exists(db_path):
    with open(db_path, "r", encoding="utf-8") as f:
        data = json.load(f)
    
    salons = data["salons"]
    
    # Update tags on existing salons
    tag_map = {
        "s1": ["Bridal Makeup", "Hair Coloring", "Luxury Spa", "Luxury", "Color Experts"],
        "s2": ["Skin Care", "Nail Art", "Hair Styling", "Organic"],
        "s3": ["Hair Extensions", "Premium Styling", "Makeup", "Luxury"],
        "s4": ["French Styling", "Balayage Highlight", "Caviar Spa", "Luxury", "Color Experts"],
        "s5": ["French Aesthetics", "Organic Care", "Global Color", "Organic", "Color Experts"],
        "s6": ["Modern Shag", "Keratin Smoothing", "Color Pop", "Color Experts"],
        "s7": ["Hydrafacial", "Spa Rituals", "Vibrant Color", "Organic", "Color Experts"],
        "s8": ["Traditional Glam", "Classic Fades", "Beard Trim", "Luxury"]
    }
    
    for salon in salons:
        if salon["id"] in tag_map:
            salon["tags"] = tag_map[salon["id"]]
            
    # Add new salons
    new_salons = [
        {
            "id": "s9",
            "name": "Toni & Guy Indiranagar",
            "rating": 4.7,
            "reviews": 310,
            "area": "Indiranagar",
            "lat": 12.9780,
            "lng": 77.6440,
            "image": "https://images.unsplash.com/photo-1560066984-138dadb4c035?q=80&w=2874&auto=format&fit=crop",
            "gallery": [
                "https://images.unsplash.com/photo-1560066984-138dadb4c035?q=80&w=2874&auto=format&fit=crop",
                "https://images.unsplash.com/photo-1522337660859-02fbefca4702?q=80&w=2938&auto=format&fit=crop"
            ],
            "tags": ["Global Grooming", "Color Experts", "Creative Cuts", "Luxury", "Color Experts"],
            "priceRange": "₹2500+",
            "description": "Toni & Guy Indiranagar delivers global standard grooming and style innovation. Famous for advanced color transitions and creative hair solutions.",
            "services": [
                { "name": "Creative Cut & Styling", "price": 2500, "category": "Hair" },
                { "name": "Balayage Global Color", "price": 8000, "category": "Hair" },
                { "name": "Luxury Hair Spa Ritual", "price": 3500, "category": "Hair" }
            ],
            "aiSummary": {
                "pros": ["Internationally certified stylists", "Superior coloring techniques", "Impeccable salon standards"],
                "cons": ["High weekend rush", "Surge in styling prices"]
            },
            "stylists": [
                {
                    "name": "Javed K.",
                    "role": "Creative Director",
                    "rating": 4.9,
                    "reviewsCount": 140,
                    "experience": "10 years",
                    "specialty": "Balayage & Coloring",
                    "slots": 1,
                    "review": "Javed did a wonderful balayage! Exceeded my expectations."
                },
                {
                    "name": "Samantha P.",
                    "role": "Precision Stylist",
                    "rating": 4.8,
                    "reviewsCount": 95,
                    "experience": "7 years",
                    "specialty": "Precision Haircuts & Styling",
                    "slots": 3,
                    "review": "Samantha is incredibly skilled. Best cut I've had in years!"
                }
            ]
        },
        {
            "id": "s10",
            "name": "Mirrors and Within",
            "rating": 4.8,
            "reviews": 180,
            "area": "Lavelle Road",
            "lat": 12.9720,
            "lng": 77.5950,
            "image": "https://images.unsplash.com/photo-1522337660859-02fbefca4702?q=80&w=2938&auto=format&fit=crop",
            "gallery": [
                "https://images.unsplash.com/photo-1522337660859-02fbefca4702?q=80&w=2938&auto=format&fit=crop",
                "https://images.unsplash.com/photo-1600948836101-f9ffda59d250?q=80&w=2936&auto=format&fit=crop"
            ],
            "tags": ["Custom Esthetics", "Bridal Glow", "Premium Haircut", "Luxury"],
            "priceRange": "₹3500+",
            "description": "Mirrors and Within is a luxurious oasis at Lavelle Road offering customized haircuts and high-end skin care treatments.",
            "services": [
                { "name": "Signature HydraFacial", "price": 6000, "category": "Skin" },
                { "name": "Luxury Styling & Cut", "price": 3000, "category": "Hair" },
                { "name": "Elite Bridal Airbrush Makeup", "price": 16000, "category": "Makeup" }
            ],
            "aiSummary": {
                "pros": ["Quiet luxury ambience", "Elite skin rituals", "Highly attentive staff"],
                "cons": ["Premium pricing", "Very limited appointment slots"]
            },
            "stylists": [
                {
                    "name": "Tina R.",
                    "role": "Senior Esthetician",
                    "rating": 4.8,
                    "reviewsCount": 85,
                    "experience": "9 years",
                    "specialty": "Bespoke Bridal Glow & Skin Care",
                    "slots": 2,
                    "review": "Tina's facials are the absolute best in town. Skin feels amazing!"
                },
                {
                    "name": "Rajesh M.",
                    "role": "Elite Hairdresser",
                    "rating": 4.9,
                    "reviewsCount": 112,
                    "experience": "11 years",
                    "specialty": "Precision Styling & Creative Haircuts",
                    "slots": 4,
                    "review": "Rajesh is a master of scissor work. Absolutely loved the style."
                }
            ]
        },
        {
            "id": "s11",
            "name": "Bounce Urban Spa",
            "rating": 4.7,
            "reviews": 220,
            "area": "Jayanagar",
            "lat": 12.9300,
            "lng": 77.5850,
            "image": "https://images.unsplash.com/photo-1600948836101-f9ffda59d250?q=80&w=2936&auto=format&fit=crop",
            "gallery": [
                "https://images.unsplash.com/photo-1600948836101-f9ffda59d250?q=80&w=2936&auto=format&fit=crop",
                "https://images.unsplash.com/photo-1580618672591-eb180b1a973f?q=80&w=2938&auto=format&fit=crop"
            ],
            "tags": ["Organic Care", "Spa Rituals", "Natural Skin", "Organic"],
            "priceRange": "₹2200-5500",
            "description": "Bounce Urban Spa blends urban hair care with natural therapies. Specializing in organic hair spa, body therapy, and rejuvenating detox treatments.",
            "services": [
                { "name": "Organic Detox Therapy", "price": 4500, "category": "Spa" },
                { "name": "Detoxifying Hair Spa", "price": 2800, "category": "Hair" },
                { "name": "Natural Herbal Facial", "price": 3200, "category": "Skin" }
            ],
            "aiSummary": {
                "pros": ["Holistic and natural care", "Relaxing therapy rooms", "Premium eco-friendly products"],
                "cons": ["Pre-booking required for spa rooms", "Higher price for organic treatments"]
            },
            "stylists": [
                {
                    "name": "Aman S.",
                    "role": "Spa Ritualist",
                    "rating": 4.7,
                    "reviewsCount": 70,
                    "experience": "6 years",
                    "specialty": "Organic Spa Rituals & Massages",
                    "slots": 1,
                    "review": "Aman gave the most relaxing hair spa experience ever!"
                },
                {
                    "name": "Divya N.",
                    "role": "Skin Glow Therapist",
                    "rating": 4.8,
                    "reviewsCount": 64,
                    "experience": "5 years",
                    "specialty": "Natural Glow Treatments",
                    "slots": 2,
                    "review": "Divya is expert with organic skin masks. Flawless glow!"
                }
            ]
        }
    ]
    
    # Check if they are already added to avoid duplicates
    existing_ids = {s["id"] for s in salons}
    for ns in new_salons:
        if ns["id"] not in existing_ids:
            salons.append(ns)
            
    with open(db_path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)
    print("db.json updated successfully!")
else:
    print("db.json not found!")
