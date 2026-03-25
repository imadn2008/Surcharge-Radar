import { useEffect, useState } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { PERTH_SUBURBS } from "../data/suburbs";
import { SurgeData } from "../lib/api";
import { cn } from "../lib/utils";

// Helper component to recenter map if needed
function MapUpdater({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center);
  }, [center, map]);
  return null;
}

interface MapProps {
  surgeData: SurgeData[];
  selectedSuburbId: string | null;
  onSelectSuburb: (id: string) => void;
}

export default function Map({ surgeData, selectedSuburbId, onSelectSuburb }: MapProps) {
  const [center, setCenter] = useState<[number, number]>([-31.9523, 115.8613]); // Perth CBD

  useEffect(() => {
    if (selectedSuburbId) {
      const suburb = PERTH_SUBURBS.find((s) => s.id === selectedSuburbId);
      if (suburb) {
        setCenter([suburb.lat, suburb.lng]);
      }
    }
  }, [selectedSuburbId]);

  const getSurgeColor = (level: "low" | "medium" | "high") => {
    switch (level) {
      case "high":
        return "#ef4444"; // red-500
      case "medium":
        return "#f97316"; // orange-500
      case "low":
      default:
        return "#3b82f6"; // blue-500
    }
  };

  return (
    <div className="w-full h-full rounded-2xl overflow-hidden shadow-2xl border border-white/10">
      <MapContainer
        center={center}
        zoom={12}
        style={{ height: "100%", width: "100%", background: "#1a1a1a" }}
        zoomControl={false}
      >
        <MapUpdater center={center} />
        {/* Dark theme map tiles */}
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        />
        {PERTH_SUBURBS.map((suburb) => {
          const surge = surgeData.find((s) => s.suburbId === suburb.id);
          const isSelected = selectedSuburbId === suburb.id;
          const color = surge ? getSurgeColor(surge.demandLevel) : "#3b82f6";
          const multiplier = surge?.surgeMultiplier || 1.0;

          // Radius based on surge multiplier
          const radius = isSelected ? 24 : 12 + multiplier * 4;

          return (
            <CircleMarker
              key={suburb.id}
              center={[suburb.lat, suburb.lng]}
              radius={radius}
              pathOptions={{
                color: isSelected ? "#ffffff" : color,
                fillColor: color,
                fillOpacity: isSelected ? 0.8 : 0.5,
                weight: isSelected ? 3 : 1,
              }}
              eventHandlers={{
                click: () => onSelectSuburb(suburb.id),
              }}
            >
              <Popup className="custom-popup">
                <div className="text-center p-1">
                  <h3 className="font-bold text-white text-base">{suburb.name}</h3>
                  <p className={cn(
                    "text-sm font-bold mt-1",
                    surge?.demandLevel === "high" ? "text-red-400" :
                    surge?.demandLevel === "medium" ? "text-orange-400" : "text-blue-400"
                  )}>
                    {multiplier}x Surge
                  </p>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
}
