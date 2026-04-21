import { useState, useEffect, useRef, useCallback } from "react";
import { LoadScript, GoogleMap, OverlayView } from "@react-google-maps/api";

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

const LOCATIONS = [
  {
    id: 1, name: "Central Park", borough: "Manhattan, NY",
    lat: 40.7829, lng: -73.9654,
    rating: 94,
    scores: { Cleanliness: 9.4, Lighting: 8.8, Accessibility: 9.6, "Crowd Level": 7.2, Safety: 9.1 },
    description: "New York's iconic urban oasis spanning 843 acres of meticulously maintained greenery.",
    imagesScraped: 3, lastScan: "2 hours ago",
  },
  {
    id: 2, name: "Times Square", borough: "Midtown, NY",
    lat: 40.7580, lng: -73.9855,
    rating: 72,
    scores: { Cleanliness: 6.8, Lighting: 9.9, Accessibility: 8.2, "Crowd Level": 4.1, Safety: 6.7 },
    description: "The blazing commercial intersection of NYC, famous for its electric billboards and energy.",
    imagesScraped: 3, lastScan: "45 minutes ago",
  },
  {
    id: 3, name: "Brooklyn Bridge", borough: "Brooklyn/Manhattan",
    lat: 40.7061, lng: -73.9969,
    rating: 88,
    scores: { Cleanliness: 8.5, Lighting: 8.1, Accessibility: 7.9, "Crowd Level": 6.8, Safety: 8.8 },
    description: "Historic gothic-revival suspension bridge connecting Manhattan and Brooklyn since 1883.",
    imagesScraped: 3, lastScan: "1 hour ago",
  },
  {
    id: 4, name: "Empire State Building", borough: "Midtown, NY",
    lat: 40.7484, lng: -73.9967,
    rating: 91,
    scores: { Cleanliness: 9.2, Lighting: 9.0, Accessibility: 8.7, "Crowd Level": 6.5, Safety: 9.3 },
    description: "Art deco skyscraper and global icon, offering panoramic views from its legendary observatories.",
    imagesScraped: 3, lastScan: "3 hours ago",
  },
  {
    id: 5, name: "Statue of Liberty", borough: "Liberty Island, NY",
    lat: 40.6892, lng: -74.0445,
    rating: 96,
    scores: { Cleanliness: 9.8, Lighting: 8.4, Accessibility: 7.8, "Crowd Level": 7.0, Safety: 9.9 },
    description: "America's colossal neoclassical sculpture, a symbol of freedom gifted by France in 1886.",
    imagesScraped: 3, lastScan: "30 minutes ago",
  },
  {
    id: 6, name: "High Line Park", borough: "Chelsea, NY",
    lat: 40.7480, lng: -74.0048,
    rating: 89,
    scores: { Cleanliness: 9.1, Lighting: 8.3, Accessibility: 8.5, "Crowd Level": 7.4, Safety: 9.0 },
    description: "Elevated linear park built on a disused railway line, weaving through Chelsea's art galleries.",
    imagesScraped: 3, lastScan: "5 hours ago",
  },
  {
    id: 7, name: "Rockefeller Center", borough: "Midtown, NY",
    lat: 40.7587, lng: -73.9787,
    rating: 85,
    scores: { Cleanliness: 8.8, Lighting: 9.1, Accessibility: 8.9, "Crowd Level": 6.2, Safety: 8.5 },
    description: "Landmark Art Deco complex featuring 19 buildings, famous for its Christmas tree and ice rink.",
    imagesScraped: 3, lastScan: "2 hours ago",
  },
  {
    id: 8, name: "Grand Central Terminal", borough: "Midtown, NY",
    lat: 40.7527, lng: -73.9772,
    rating: 65,
    scores: { Cleanliness: 6.2, Lighting: 7.8, Accessibility: 9.1, "Crowd Level": 3.8, Safety: 6.4 },
    description: "Beaux-Arts masterpiece and one of the world's busiest commuter hubs, a cathedral of transit.",
    imagesScraped: 3, lastScan: "20 minutes ago",
  },
];

const getRatingColor = (r) => r >= 80 ? "#22c55e" : r >= 50 ? "#eab308" : "#ef4444";
const getRatingBg = (r) => r >= 80 ? "rgba(34,197,94,0.15)" : r >= 50 ? "rgba(234,179,8,0.15)" : "rgba(239,68,68,0.15)";
const getRatingLabel = (r) => r >= 80 ? "Excellent" : r >= 50 ? "Average" : "Poor";

const NYC_CENTER = { lat: 40.7400, lng: -73.9950 };

const DARK_MAP_STYLES = [
  { elementType: "geometry", stylers: [{ color: "#0d1b3a" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#0d1b3a" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#4a6fa5" }] },
  { featureType: "administrative.locality", elementType: "labels.text.fill", stylers: [{ color: "#8babd8" }] },
  { featureType: "poi", elementType: "labels.text.fill", stylers: [{ color: "#5a7fa5" }] },
  { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#0a1f3a" }] },
  { featureType: "poi.park", elementType: "labels.text.fill", stylers: [{ color: "#3d6b52" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#1a2d52" }] },
  { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#0d1b3a" }] },
  { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#4a6fa5" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#1e3a6a" }] },
  { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#0d1b3a" }] },
  { featureType: "road.highway", elementType: "labels.text.fill", stylers: [{ color: "#5a8acd" }] },
  { featureType: "transit", elementType: "geometry", stylers: [{ color: "#0a1a35" }] },
  { featureType: "transit.station", elementType: "labels.text.fill", stylers: [{ color: "#4a6fa5" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#050e20" }] },
  { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#2a4a7a" }] },
  { featureType: "water", elementType: "labels.text.stroke", stylers: [{ color: "#050e20" }] },
];

const LIGHT_MAP_STYLES = [
  { elementType: "geometry", stylers: [{ color: "#f0f4ff" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#f0f4ff" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#4a6fa5" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#dbe6f7" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#c5d8f5" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#b3cef5" }] },
  { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#d4edda" }] },
  { featureType: "transit", elementType: "geometry", stylers: [{ color: "#dde8f5" }] },
];

const MAP_CONTAINER_STYLE = { width: "100%", height: "100%" };

export default function RateMapAI() {
  const [selected, setSelected] = useState(null);
  const [hovered, setHovered] = useState(null);
  const [modal, setModal] = useState(null);
  const [search, setSearch] = useState("");
  const [minRating, setMinRating] = useState(0);
  const [darkMode, setDarkMode] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [mapLoaded, setMapLoaded] = useState(false);
  const mapRef = useRef(null);

  useEffect(() => {
    setTimeout(() => setMounted(true), 100);
  }, []);

  const onMapLoad = useCallback((map) => {
    mapRef.current = map;
    setMapLoaded(true);
  }, []);

  const flyTo = useCallback((loc) => {
    setSelected(loc);
    if (mapRef.current) {
      mapRef.current.panTo({ lat: loc.lat, lng: loc.lng });
      mapRef.current.setZoom(15);
    }
  }, []);

  const filtered = LOCATIONS.filter(l =>
    l.name.toLowerCase().includes(search.toLowerCase()) && l.rating >= minRating
  );

  const bg = darkMode ? "#070d1a" : "#f0f4f8";
  const surface = darkMode ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)";
  const surfaceHover = darkMode ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.07)";
  const glass = darkMode ? "rgba(10,20,45,0.85)" : "rgba(255,255,255,0.90)";
  const border = darkMode ? "rgba(59,130,246,0.2)" : "rgba(59,130,246,0.3)";
  const text = darkMode ? "#e2e8f0" : "#1e293b";
  const textMuted = darkMode ? "#64748b" : "#94a3b8";
  const accent = "#3b82f6";

  return (
    <div style={{
      width: "100%", height: "100vh", background: bg,
      fontFamily: "'DM Sans', 'Helvetica Neue', sans-serif",
      color: text, display: "flex", flexDirection: "column",
      overflow: "hidden", transition: "background 0.4s",
      opacity: mounted ? 1 : 0, transform: mounted ? "none" : "translateY(8px)",
      transitionProperty: "opacity, transform, background",
      transitionDuration: "0.5s",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(59,130,246,0.3); border-radius: 2px; }
        .loc-row:hover { background: ${surfaceHover} !important; }
        @keyframes pulse { 0%,100%{transform:scale(1);opacity:0.6} 50%{transform:scale(1.5);opacity:0} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:none} }
        @keyframes shimmer { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
        .shimmer {
          background: linear-gradient(90deg, rgba(255,255,255,0.05) 25%, rgba(255,255,255,0.1) 50%, rgba(255,255,255,0.05) 75%);
          background-size: 200% 100%;
          animation: shimmer 2s infinite;
        }
        .score-bar { transition: width 0.8s cubic-bezier(0.16,1,0.3,1); }
        .card-anim { animation: fadeUp 0.3s cubic-bezier(0.16,1,0.3,1) both; }
        .modal-overlay { animation: fadeUp 0.25s ease both; }
        .custom-marker { cursor: pointer; position: relative; display: flex; flex-direction: column; align-items: center; }
        .custom-marker:hover .marker-ring { transform: scale(1.3) !important; opacity: 1 !important; }
        /* Hide default Google Maps UI clutter */
        .gm-bundled-control, .gm-control-active, .gmnoprint { display: none !important; }
        .gm-style .gm-style-cc { display: none !important; }
      `}</style>

      {/* NAVBAR */}
      <nav style={{
        height: 60, background: glass, backdropFilter: "blur(20px)",
        borderBottom: `1px solid ${border}`, display: "flex",
        alignItems: "center", padding: "0 20px", gap: 12,
        flexShrink: 0, zIndex: 50, position: "relative",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 0 20px rgba(59,130,246,0.4)",
          }}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <circle cx="8" cy="8" r="6" stroke="white" strokeWidth="1.5"/>
              <circle cx="8" cy="8" r="2.5" fill="white"/>
              <line x1="8" y1="2" x2="8" y2="0" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
              <line x1="14" y1="8" x2="16" y2="8" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
              <line x1="8" y1="14" x2="8" y2="16" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
              <line x1="2" y1="8" x2="0" y2="8" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.2 }}>
              RateMap <span style={{ color: accent }}>AI</span>
            </div>
            <div style={{ fontSize: 10, color: textMuted, letterSpacing: "0.06em", textTransform: "uppercase" }}>
              Location Intelligence
            </div>
          </div>
        </div>

        <div style={{ flex: 1 }} />

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{
            display: "flex", alignItems: "center", gap: 6,
            background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.3)",
            borderRadius: 20, padding: "4px 10px", fontSize: 11,
          }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#22c55e",
              animation: "pulse 2s infinite" }} />
            <span style={{ color: "#22c55e", fontWeight: 500 }}>AI Active</span>
          </div>

          <div style={{
            display: "flex", alignItems: "center", gap: 6, fontSize: 12,
            color: textMuted, background: surface,
            border: `1px solid ${border}`, borderRadius: 20, padding: "4px 12px",
          }}>
            <span>{LOCATIONS.length} Locations</span>
            <span style={{ color: border }}>·</span>
            <span style={{ color: accent }}>{LOCATIONS.filter(l => l.rating >= 80).length} Excellent</span>
          </div>

          <button onClick={() => setDarkMode(!darkMode)} style={{
            width: 36, height: 36, borderRadius: 8, border: `1px solid ${border}`,
            background: surface, cursor: "pointer", color: text,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 16, transition: "all 0.2s",
          }}>
            {darkMode ? "☀️" : "🌙"}
          </button>

          <button onClick={() => setSidebarOpen(!sidebarOpen)} style={{
            width: 36, height: 36, borderRadius: 8, border: `1px solid ${border}`,
            background: sidebarOpen ? `rgba(59,130,246,0.15)` : surface,
            cursor: "pointer", color: sidebarOpen ? accent : text,
            display: "flex", alignItems: "center", justifyContent: "center",
            transition: "all 0.2s",
          }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <rect x="1" y="2" width="4" height="10" rx="1" fill="currentColor" opacity="0.5"/>
              <rect x="7" y="2" width="6" height="2" rx="1" fill="currentColor"/>
              <rect x="7" y="6" width="6" height="2" rx="1" fill="currentColor"/>
              <rect x="7" y="10" width="6" height="2" rx="1" fill="currentColor"/>
            </svg>
          </button>
        </div>
      </nav>

      {/* MAIN CONTENT */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden", position: "relative" }}>

        {/* MAP */}
        <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
          <LoadScript googleMapsApiKey={GOOGLE_MAPS_API_KEY} loadingElement={
            <div style={{
              width: "100%", height: "100%", display: "flex",
              alignItems: "center", justifyContent: "center",
              background: darkMode ? "#070d1a" : "#f0f4f8",
              flexDirection: "column", gap: 12,
            }}>
              <div style={{
                width: 40, height: 40, borderRadius: "50%",
                border: `3px solid ${accent}`, borderTopColor: "transparent",
                animation: "spin 0.8s linear infinite",
              }}/>
              <div style={{ fontSize: 12, color: textMuted }}>Loading Google Maps...</div>
              <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            </div>
          }>
            <GoogleMap
              mapContainerStyle={MAP_CONTAINER_STYLE}
              center={NYC_CENTER}
              zoom={13}
              onLoad={onMapLoad}
              options={{
                styles: darkMode ? DARK_MAP_STYLES : LIGHT_MAP_STYLES,
                disableDefaultUI: true,
                zoomControl: false,
                scrollwheel: true,
                gestureHandling: "greedy",
                clickableIcons: false,
              }}
            >
              {/* Custom Markers */}
              {LOCATIONS.map((loc) => {
                const isSelected = selected?.id === loc.id;
                const isHovered = hovered === loc.id;
                const color = getRatingColor(loc.rating);

                return (
                  <OverlayView
                    key={loc.id}
                    position={{ lat: loc.lat, lng: loc.lng }}
                    mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}
                    getPixelPositionOffset={(w, h) => ({ x: -w / 2, y: -h / 2 })}
                  >
                    <div
                      className="custom-marker"
                      onClick={() => flyTo(loc)}
                      onMouseEnter={() => setHovered(loc.id)}
                      onMouseLeave={() => setHovered(null)}
                      style={{
                        display: "flex", flexDirection: "column", alignItems: "center",
                        gap: 4, padding: 8, position: "relative",
                        zIndex: isSelected ? 20 : 10,
                        transition: "transform 0.3s cubic-bezier(0.34,1.56,0.64,1)",
                        transform: isSelected ? "scale(1.15)" : "scale(1)",
                      }}
                    >
                      {/* Pulse ring */}
                      <div style={{
                        position: "absolute",
                        width: isSelected ? 40 : 32, height: isSelected ? 40 : 32,
                        borderRadius: "50%", border: `2px solid ${color}`,
                        opacity: isSelected ? 0.6 : 0.25,
                        transition: "all 0.4s ease",
                        animation: isSelected ? "pulse 2s infinite" : "none",
                        top: "50%", left: "50%",
                        transform: "translate(-50%, -50%)",
                        pointerEvents: "none",
                      }} className="marker-ring" />

                      {/* Main dot */}
                      <div style={{
                        width: isSelected ? 22 : 16, height: isSelected ? 22 : 16,
                        borderRadius: "50%", background: color,
                        boxShadow: `0 0 ${isSelected ? 20 : 10}px ${color}88`,
                        border: `2px solid ${darkMode ? "#070d1a" : "#f0f4f8"}`,
                        transition: "all 0.3s cubic-bezier(0.34,1.56,0.64,1)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        zIndex: 2, position: "relative",
                      }}>
                        <div style={{
                          width: isSelected ? 7 : 5, height: isSelected ? 7 : 5,
                          borderRadius: "50%", background: "white", opacity: 0.9,
                          transition: "all 0.3s",
                        }} />
                      </div>

                      {/* Tooltip label */}
                      {(isSelected || isHovered) && (
                        <div className="card-anim" style={{
                          position: "absolute", top: "calc(100% + 2px)", left: "50%",
                          transform: "translateX(-50%)",
                          background: glass, backdropFilter: "blur(12px)",
                          border: `1px solid ${border}`, borderRadius: 8,
                          padding: "4px 10px", whiteSpace: "nowrap", pointerEvents: "none",
                          zIndex: 30,
                        }}>
                          <div style={{ fontSize: 11, fontWeight: 600, color: text }}>{loc.name}</div>
                          <div style={{ fontSize: 10, color, fontWeight: 600, textAlign: "center" }}>{loc.rating}/100</div>
                        </div>
                      )}
                    </div>
                  </OverlayView>
                );
              })}
            </GoogleMap>
          </LoadScript>

          {/* Coordinate badge */}
          <div style={{
            position: "absolute", bottom: 20, left: 20,
            background: glass, backdropFilter: "blur(8px)",
            border: `1px solid ${border}`, borderRadius: 8,
            padding: "6px 12px", fontSize: 10, color: textMuted,
            fontFamily: "'DM Mono', monospace", letterSpacing: "0.05em",
            zIndex: 10, pointerEvents: "none",
          }}>
            40.7° N · 74.0° W · NYC Metro
          </div>

          {/* Selected info card */}
          {selected && (
            <div className="card-anim" style={{
              position: "absolute", left: 20, top: 20,
              width: 280, background: glass, backdropFilter: "blur(20px)",
              border: `1px solid ${border}`, borderRadius: 16,
              overflow: "hidden", zIndex: 30,
              boxShadow: "0 20px 60px rgba(0,0,0,0.4)",
            }}>
              {/* Image placeholder */}
              <div style={{
                height: 120, background: `linear-gradient(135deg, rgba(59,130,246,0.2), rgba(139,92,246,0.2))`,
                display: "flex", alignItems: "center", justifyContent: "center",
                position: "relative", overflow: "hidden",
              }} className="shimmer">
                <div style={{ textAlign: "center", opacity: 0.5 }}>
                  <div style={{ fontSize: 28 }}>🏙️</div>
                  <div style={{ fontSize: 10, color: textMuted, marginTop: 4 }}>AI Image Preview</div>
                </div>
                <button onClick={() => setSelected(null)} style={{
                  position: "absolute", top: 8, right: 8, width: 24, height: 24,
                  borderRadius: "50%", background: "rgba(0,0,0,0.5)", border: "none",
                  cursor: "pointer", color: "white", fontSize: 12, display: "flex",
                  alignItems: "center", justifyContent: "center",
                }}>✕</button>
                <div style={{
                  position: "absolute", top: 8, left: 8,
                  background: getRatingBg(selected.rating),
                  border: `1px solid ${getRatingColor(selected.rating)}44`,
                  borderRadius: 20, padding: "2px 8px", fontSize: 10,
                  color: getRatingColor(selected.rating), fontWeight: 600,
                }}>
                  {getRatingLabel(selected.rating)}
                </div>
              </div>

              <div style={{ padding: "14px 16px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 600, lineHeight: 1.3 }}>{selected.name}</div>
                    <div style={{ fontSize: 11, color: textMuted, marginTop: 2 }}>{selected.borough}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 22, fontWeight: 700, color: getRatingColor(selected.rating), lineHeight: 1 }}>
                      {selected.rating}
                    </div>
                    <div style={{ fontSize: 9, color: textMuted }}>/ 100</div>
                  </div>
                </div>

                {/* Rating bar */}
                <div style={{ marginBottom: 12 }}>
                  <div style={{
                    height: 4, background: darkMode ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)",
                    borderRadius: 2, overflow: "hidden",
                  }}>
                    <div className="score-bar" style={{
                      height: "100%", width: `${selected.rating}%`,
                      background: `linear-gradient(90deg, ${getRatingColor(selected.rating)}, ${getRatingColor(selected.rating)}99)`,
                      borderRadius: 2,
                    }} />
                  </div>
                </div>

                {/* Sub-scores */}
                <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 14 }}>
                  {Object.entries(selected.scores).map(([key, val]) => (
                    <div key={key} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ fontSize: 10, color: textMuted, width: 80, flexShrink: 0 }}>{key}</div>
                      <div style={{ flex: 1, height: 3, background: darkMode ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)", borderRadius: 2, overflow: "hidden" }}>
                        <div className="score-bar" style={{
                          height: "100%", width: `${val * 10}%`,
                          background: getRatingColor(val * 10), borderRadius: 2,
                        }} />
                      </div>
                      <div style={{ fontSize: 10, fontWeight: 600, color: text, fontFamily: "'DM Mono'", width: 24, textAlign: "right" }}>
                        {val.toFixed(1)}
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ display: "flex", gap: 8 }}>
                  <div style={{ fontSize: 10, color: textMuted, flex: 1 }}>
                    🕐 Scanned {selected.lastScan}
                  </div>
                  <button onClick={() => setModal(selected)} style={{
                    background: `linear-gradient(135deg, ${accent}, #8b5cf6)`,
                    border: "none", borderRadius: 8, padding: "6px 14px",
                    color: "white", fontSize: 11, fontWeight: 600, cursor: "pointer",
                    boxShadow: `0 4px 15px rgba(59,130,246,0.3)`,
                    transition: "all 0.2s",
                  }}>
                    View Details →
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* SIDEBAR */}
        <div style={{
          width: sidebarOpen ? 340 : 0, flexShrink: 0,
          transition: "width 0.4s cubic-bezier(0.16,1,0.3,1)",
          overflow: "hidden",
        }}>
          <div style={{
            width: 340, height: "100%", background: glass, backdropFilter: "blur(20px)",
            borderLeft: `1px solid ${border}`, display: "flex", flexDirection: "column",
            overflow: "hidden",
          }}>
            {/* Sidebar header */}
            <div style={{ padding: "16px 16px 12px", borderBottom: `1px solid ${border}` }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: textMuted, letterSpacing: "0.08em",
                textTransform: "uppercase", marginBottom: 12 }}>Location Index</div>

              {/* Search */}
              <div style={{ position: "relative", marginBottom: 10 }}>
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none"
                  style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", opacity: 0.4 }}>
                  <circle cx="5" cy="5" r="4" stroke={text} strokeWidth="1.5"/>
                  <line x1="8.5" y1="8.5" x2="11" y2="11" stroke={text} strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
                <input
                  value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Search locations..."
                  style={{
                    width: "100%", padding: "8px 10px 8px 28px",
                    background: surface, border: `1px solid ${border}`,
                    borderRadius: 10, color: text, fontSize: 12, outline: "none",
                  }}
                />
              </div>

              {/* Filter */}
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ fontSize: 11, color: textMuted, whiteSpace: "nowrap" }}>Min score</div>
                <input type="range" min="0" max="95" step="5" value={minRating}
                  onChange={e => setMinRating(+e.target.value)}
                  style={{ flex: 1, accentColor: accent }} />
                <div style={{
                  fontSize: 11, fontWeight: 600, color: accent, fontFamily: "'DM Mono'",
                  minWidth: 24, textAlign: "right"
                }}>{minRating}</div>
              </div>
            </div>

            {/* Stats strip */}
            <div style={{ display: "flex", gap: 0, borderBottom: `1px solid ${border}` }}>
              {[
                { label: "Total", value: filtered.length, color: text },
                { label: "Excellent", value: filtered.filter(l => l.rating >= 80).length, color: "#22c55e" },
                { label: "Average", value: filtered.filter(l => l.rating >= 50 && l.rating < 80).length, color: "#eab308" },
                { label: "Poor", value: filtered.filter(l => l.rating < 50).length, color: "#ef4444" },
              ].map((s, i) => (
                <div key={i} style={{
                  flex: 1, padding: "8px 0", textAlign: "center",
                  borderRight: i < 3 ? `1px solid ${border}` : "none",
                }}>
                  <div style={{ fontSize: 16, fontWeight: 700, color: s.color }}>{s.value}</div>
                  <div style={{ fontSize: 9, color: textMuted, textTransform: "uppercase", letterSpacing: "0.05em" }}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* Location list */}
            <div style={{ flex: 1, overflowY: "auto" }}>
              {filtered.length === 0 && (
                <div style={{ padding: 24, textAlign: "center", color: textMuted, fontSize: 12 }}>
                  No locations match your filter
                </div>
              )}
              {filtered.sort((a, b) => b.rating - a.rating).map((loc, i) => {
                const isActive = selected?.id === loc.id;
                return (
                  <div
                    key={loc.id}
                    className="loc-row"
                    onClick={() => flyTo(loc)}
                    style={{
                      padding: "12px 16px",
                      borderBottom: `1px solid ${border}`,
                      cursor: "pointer", display: "flex", gap: 12,
                      background: isActive ? `rgba(59,130,246,0.08)` : "transparent",
                      borderLeft: isActive ? `2px solid ${accent}` : "2px solid transparent",
                      transition: "all 0.2s",
                      animation: `fadeUp 0.3s ${i * 0.04}s both`,
                    }}
                  >
                    <div style={{
                      width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                      background: getRatingBg(loc.rating),
                      border: `1px solid ${getRatingColor(loc.rating)}44`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: getRatingColor(loc.rating),
                        fontFamily: "'DM Mono'" }}>
                        {loc.rating}
                      </div>
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>{loc.name}</div>
                      <div style={{ fontSize: 11, color: textMuted, marginBottom: 6 }}>{loc.borough}</div>
                      <div style={{ height: 3, background: darkMode ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)",
                        borderRadius: 2, overflow: "hidden" }}>
                        <div className="score-bar" style={{
                          height: "100%", width: `${loc.rating}%`,
                          background: getRatingColor(loc.rating), borderRadius: 2,
                        }} />
                      </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end",
                      justifyContent: "space-between", flexShrink: 0 }}>
                      <div style={{
                        fontSize: 9, color: getRatingColor(loc.rating), fontWeight: 600,
                        textTransform: "uppercase", letterSpacing: "0.05em",
                      }}>{getRatingLabel(loc.rating)}</div>
                      <button onClick={e => { e.stopPropagation(); setModal(loc); }} style={{
                        fontSize: 9, color: accent, background: "none",
                        border: "none", cursor: "pointer", padding: 0,
                      }}>Details</button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Sidebar footer */}
            <div style={{
              padding: "10px 16px", borderTop: `1px solid ${border}`,
              display: "flex", alignItems: "center", gap: 8, fontSize: 10, color: textMuted,
            }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#22c55e" }} />
              AI scan running · Last updated 2 min ago
            </div>
          </div>
        </div>
      </div>

      {/* DETAIL MODAL */}
      {modal && (
        <div
          className="modal-overlay"
          onClick={e => { if (e.target === e.currentTarget) setModal(null); }}
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)",
            backdropFilter: "blur(8px)", display: "flex",
            alignItems: "center", justifyContent: "center", zIndex: 100, padding: 20,
          }}
        >
          <div className="card-anim" style={{
            width: "100%", maxWidth: 700, maxHeight: "90vh",
            background: darkMode ? "#0d1b3a" : "#ffffff",
            border: `1px solid ${border}`, borderRadius: 20,
            overflow: "hidden", display: "flex", flexDirection: "column",
            boxShadow: "0 40px 120px rgba(0,0,0,0.6)",
          }}>
            {/* Modal header */}
            <div style={{
              padding: "20px 24px", borderBottom: `1px solid ${border}`,
              display: "flex", alignItems: "center", gap: 16,
              background: `linear-gradient(135deg, rgba(59,130,246,0.1), rgba(139,92,246,0.05))`,
            }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                  <h2 style={{ fontSize: 20, fontWeight: 700, letterSpacing: "-0.02em" }}>{modal.name}</h2>
                  <div style={{
                    background: getRatingBg(modal.rating),
                    border: `1px solid ${getRatingColor(modal.rating)}44`,
                    borderRadius: 20, padding: "2px 10px", fontSize: 11,
                    color: getRatingColor(modal.rating), fontWeight: 700,
                  }}>{getRatingLabel(modal.rating)}</div>
                </div>
                <div style={{ fontSize: 13, color: textMuted }}>{modal.borough} · {modal.description}</div>
              </div>
              <div style={{ textAlign: "center" }}>
                <div style={{
                  fontSize: 42, fontWeight: 800, color: getRatingColor(modal.rating),
                  lineHeight: 1, fontFamily: "'DM Mono'",
                  textShadow: `0 0 30px ${getRatingColor(modal.rating)}66`,
                }}>{modal.rating}</div>
                <div style={{ fontSize: 12, color: textMuted }}>AI Score / 100</div>
              </div>
              <button onClick={() => setModal(null)} style={{
                width: 32, height: 32, borderRadius: "50%",
                background: surface, border: `1px solid ${border}`,
                cursor: "pointer", color: text, fontSize: 16,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>✕</button>
            </div>

            <div style={{ overflowY: "auto", flex: 1 }}>
              {/* Image slots */}
              <div style={{ padding: "20px 24px", borderBottom: `1px solid ${border}` }}>
                <div style={{ fontSize: 11, color: textMuted, textTransform: "uppercase",
                  letterSpacing: "0.08em", marginBottom: 12, fontWeight: 600 }}>
                  AI-Scraped Images ({modal.imagesScraped})
                </div>
                <div style={{ display: "flex", gap: 12 }}>
                  {[1, 2, 3].map(i => (
                    <div key={i} style={{
                      flex: 1, height: 120, borderRadius: 12,
                      background: `linear-gradient(135deg, rgba(59,130,246,${0.1 + i * 0.04}), rgba(139,92,246,${0.08 + i * 0.03}))`,
                      border: `1px solid ${border}`, display: "flex",
                      flexDirection: "column", alignItems: "center", justifyContent: "center",
                      gap: 6, fontSize: 11, color: textMuted,
                    }} className="shimmer">
                      <div style={{ fontSize: 22, opacity: 0.5 }}>📷</div>
                      <div>Image {i}</div>
                      <div style={{ fontSize: 9, color: accent }}>Scraped</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Detailed scores */}
              <div style={{ padding: "20px 24px", borderBottom: `1px solid ${border}` }}>
                <div style={{ fontSize: 11, color: textMuted, textTransform: "uppercase",
                  letterSpacing: "0.08em", marginBottom: 16, fontWeight: 600 }}>
                  Rating Breakdown
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  {Object.entries(modal.scores).map(([key, val]) => (
                    <div key={key}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                        <div style={{ fontSize: 13, fontWeight: 500 }}>{key}</div>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <div style={{ fontSize: 11, color: textMuted }}>
                            {Array.from({ length: 10 }, (_, i) => (
                              <span key={i} style={{ color: i < Math.floor(val) ? getRatingColor(val * 10) : "rgba(128,128,128,0.3)" }}>●</span>
                            ))}
                          </div>
                          <div style={{ fontSize: 14, fontWeight: 700, fontFamily: "'DM Mono'",
                            color: getRatingColor(val * 10) }}>{val.toFixed(1)}</div>
                        </div>
                      </div>
                      <div style={{ height: 6, background: darkMode ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)",
                        borderRadius: 3, overflow: "hidden" }}>
                        <div className="score-bar" style={{
                          height: "100%", width: `${val * 10}%`,
                          background: `linear-gradient(90deg, ${getRatingColor(val * 10)}, ${getRatingColor(val * 10)}99)`,
                          borderRadius: 3, boxShadow: `0 0 8px ${getRatingColor(val * 10)}66`,
                        }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Meta info */}
              <div style={{ padding: "16px 24px", display: "flex", gap: 16 }}>
                {[
                  { label: "Coordinates", value: `${modal.lat}°N, ${Math.abs(modal.lng)}°W`, icon: "📍" },
                  { label: "Images Scraped", value: `${modal.imagesScraped} photos`, icon: "🖼️" },
                  { label: "Last Scan", value: modal.lastScan, icon: "🕐" },
                  { label: "AI Confidence", value: "98.2%", icon: "🤖" },
                ].map(m => (
                  <div key={m.label} style={{
                    flex: 1, padding: "12px", borderRadius: 10,
                    background: surface, border: `1px solid ${border}`, textAlign: "center",
                  }}>
                    <div style={{ fontSize: 18, marginBottom: 4 }}>{m.icon}</div>
                    <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 2, fontFamily: "'DM Mono'" }}>{m.value}</div>
                    <div style={{ fontSize: 10, color: textMuted }}>{m.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
