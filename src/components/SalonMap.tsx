import { useEffect, useRef } from "react";
import { Navigation } from "lucide-react";
import { ViewState } from "../types";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Configure default marker icons to load from CDN
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

export function SalonMap({ 
  salons,
  setView, 
  setSelectedSalonId 
}: { 
  salons: any[],
  setView: (v: ViewState) => void, 
  setSelectedSalonId: (id: string) => void 
}) {
  const mapRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    // Initialize Leaflet Map centered on Bangalore
    const map = L.map(containerRef.current, {
      center: [12.95, 77.65],
      zoom: 12,
      zoomControl: false,
    });

    L.control.zoom({ position: "bottomright" }).addTo(map);

    // Add dark theme maps layer (matches dark luxury theme perfectly)
    L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: "abcd",
      maxZoom: 20,
    }).addTo(map);

    mapRef.current = map;

    // Fix for Leaflet initialization in absolute container sizing issue
    setTimeout(() => {
      if (mapRef.current) {
        mapRef.current.invalidateSize();
      }
    }, 400);

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Clear existing markers
    map.eachLayer((layer: any) => {
      if (layer instanceof L.Marker) {
        map.removeLayer(layer);
      }
    });

    // Custom Gold Div Icon
    const goldIcon = L.divIcon({
      className: "custom-div-icon",
      html: `<div style="
        width: 32px;
        height: 32px;
        background: #121212;
        border: 2px solid #EAB308;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 0 10px rgba(234, 179, 8, 0.4);
      ">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#EAB308" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path>
          <circle cx="12" cy="10" r="3"></circle>
        </svg>
      </div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    });

    // Render new markers
    salons.forEach((salon) => {
      if (salon.lat && salon.lng) {
        const marker = L.marker([salon.lat, salon.lng], { icon: goldIcon }).addTo(map);

        const popupContent = `
          <div style="color: #ffffff; font-family: Outfit, ui-sans-serif, system-ui, sans-serif; padding: 4px; min-width: 140px;">
            <p style="margin: 0 0 4px 0; font-weight: 600; font-size: 14px; line-height: 1.2;">${salon.name}</p>
            <p style="margin: 0 0 8px 0; font-size: 12px; color: #a1a1aa;">${salon.area} • ★ ${salon.rating}</p>
            <button id="btn-popup-${salon.id}" style="
              width: 100%;
              background: #EAB308;
              color: #000000;
              border: none;
              padding: 6px 12px;
              border-radius: 6px;
              font-size: 11px;
              font-weight: 600;
              cursor: pointer;
              transition: all 0.2s;
            ">View Profile</button>
          </div>
        `;

        marker.bindPopup(popupContent, {
          closeButton: false,
          className: "custom-popup",
        });

        marker.on("popupopen", () => {
          const btn = document.getElementById(`btn-popup-${salon.id}`);
          if (btn) {
            btn.addEventListener("click", () => {
              setSelectedSalonId(salon.id);
              setView("salon_profile");
            });
          }
        });
      }
    });
  }, [salons, setSelectedSalonId, setView]);

  return (
    <div className="my-24 glass-panel rounded-3xl overflow-hidden relative border border-white/5 h-[500px]">
      <div className="absolute top-6 left-6 z-[1000] bg-black/60 backdrop-blur-md px-6 py-4 rounded-2xl border border-white/10 pointer-events-none">
        <h3 className="text-2xl font-display mb-1 flex items-center gap-2">
          <Navigation className="w-5 h-5 text-gold-400" />
          Bangalore Luxury Map
        </h3>
        <p className="text-sm text-zinc-400">Discover premium salons near you</p>
      </div>

      {/* Map Element */}
      <div ref={containerRef} className="absolute inset-0 w-full h-full z-10" />

      {/* Styled Popup Custom Overlay Styles */}
      <style>{`
        .leaflet-popup-content-wrapper {
          background: #121212 !important;
          border: 1px solid rgba(255, 255, 255, 0.1) !important;
          border-radius: 12px !important;
        }
        .leaflet-popup-tip {
          background: #121212 !important;
          border: 1px solid rgba(255, 255, 255, 0.1) !important;
        }
        .custom-div-icon {
          background: transparent !important;
          border: none !important;
        }
      `}</style>
    </div>
  );
}
