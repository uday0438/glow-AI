export interface Salon {
  id: string;
  name: string;
  rating: number;
  reviews: number;
  area: string;
  lat?: number;
  lng?: number;
  image: string;
  gallery: string[];
  tags: string[];
  priceRange: string;
  services: Service[];
  aiSummary: {
    pros: string[];
    cons: string[];
  };
  description: string;
  stylists?: Stylist[];
}

export interface Stylist {
  name: string;
  role: string;
  rating: number;
  reviewsCount: number;
  experience: string;
  specialty: string;
  slots: number;
  review: string;
}

export interface Service {
  name: string;
  price: number;
  category: "Hair" | "Makeup" | "Skin" | "Nails" | "Spa";
}

export type ViewState = "home" | "quiz" | "salon_profile" | "booking" | "wishlist" | "simulator" | "price_predictor";
