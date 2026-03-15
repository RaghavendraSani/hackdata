import React, { useState, useEffect, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, Navigation, Car, Shield, Flame, Activity } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

// Fix generic leaflet icon path issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom Icons
const createCustomIcon = (type) => {
  let colorClass = 'marker-police'; // default
  let iconHtml = '<div style="color:white;display:flex;align-items:center;justify-content:center;height:100%;width:100%;"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg></div>';
  
  if (type === 'fire_station') {
    colorClass = 'marker-fire';
    iconHtml = '<div style="color:white;display:flex;align-items:center;justify-content:center;height:100%;width:100%;"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0011 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 11-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 002.5 2.5z"></path></svg></div>';
  } else if (type === 'hospital' || type === 'ambulance_station') {
    colorClass = 'marker-hospital';
    iconHtml = '<div style="color:white;display:flex;align-items:center;justify-content:center;height:100%;width:100%;"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg></div>';
  } else if (type === 'clinic') {
    colorClass = 'marker-clinic';
    iconHtml = '<div style="color:white;display:flex;align-items:center;justify-content:center;height:100%;width:100%;"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="12" y1="8" x2="12" y2="16"></line><line x1="8" y1="12" x2="16" y2="12"></line></svg></div>';
  }

  return L.divIcon({
    className: `marker-icon ${colorClass}`,
    html: iconHtml,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16]
  });
};

const incidentIcon = L.divIcon({
  className: 'marker-icon marker-incident',
  html: '<div style="color:white;display:flex;align-items:center;justify-content:center;height:100%;width:100%;"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg></div>',
  iconSize: [40, 40],
  iconAnchor: [20, 20],
  popupAnchor: [0, -20]
});

// Haversine Distance Formula (km)
const getDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; 
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
  return R * c;
};

// Map Events Component
const MapInteraction = ({ setIncidentMarker }) => {
  useMapEvents({
    click(e) {
      setIncidentMarker([e.latlng.lat, e.latlng.lng]);
    },
  });
  return null;
};

const MapModule = () => {
  const [poiData, setPoiData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [trafficEnabled, setTrafficEnabled] = useState(false);
  const [filter, setFilter] = useState('ALL');
  
  const [incidentMarker, setIncidentMarker] = useState(null);
  const [nearestServices, setNearestServices] = useState(null);
  const [isCalculating, setIsCalculating] = useState(false);

  // Bounds for Delhi
  const delhiBounds = [[28.40, 76.84], [28.88, 77.55]];
  const center = [28.6139, 77.2090];

  const tomtomKey = import.meta.env.VITE_TOMTOM_KEY;
  const orsKey = import.meta.env.VITE_ORS_KEY;

  // 1. Fetch Overpass API on load
  useEffect(() => {
    const fetchPOIs = async () => {
      try {
        const query = `
          [out:json][timeout:25];
          (
            node["amenity"="police"](28.40,76.84,28.88,77.55);
            node["amenity"="fire_station"](28.40,76.84,28.88,77.55);
            node["amenity"="hospital"](28.40,76.84,28.88,77.55);
            node["amenity"="clinic"](28.40,76.84,28.88,77.55);
            node["emergency"="ambulance_station"](28.40,76.84,28.88,77.55);
          );
          out body;
        `;
        const res = await fetch('https://overpass-api.de/api/interpreter', {
          method: 'POST',
          body: query
        });
        const data = await res.json();
        
        const mapped = data.elements.map(el => ({
          id: el.id,
          lat: el.lat,
          lon: el.lon,
          type: el.tags.amenity || el.tags.emergency,
          name: el.tags.name || 'Unnamed Facility',
          phone: el.tags.phone || el.tags['contact:phone'] || 'N/A',
          address: el.tags['addr:full'] || el.tags['addr:street'] || 'Delhi, India'
        }));
        setPoiData(mapped);
      } catch (err) {
        console.error("Failed to fetch Overpass data:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPOIs();
  }, []);

  // 2. Handle map click -> Find Nearest -> Call ORS
  useEffect(() => {
    if (!incidentMarker || poiData.length === 0) return;

    const calculateNearest = async () => {
      setIsCalculating(true);
      const [iLat, iLon] = incidentMarker;

      // Group POIs
      const police = poiData.filter(p => p.type === 'police');
      const fire = poiData.filter(p => p.type === 'fire_station');
      const medical = poiData.filter(p => p.type === 'hospital' || p.type === 'clinic' || p.type === 'ambulance_station');

      const sortByDist = (arr) => {
        return arr.map(p => ({ ...p, haversine: getDistance(iLat, iLon, p.lat, p.lon) }))
                  .sort((a,b) => a.haversine - b.haversine)
                  .slice(0, 3); // Get top 3 of each
      };

      const topPolice = sortByDist(police);
      const topFire = sortByDist(fire);
      const topMed = sortByDist(medical);
      
      const allTop = [...topPolice, ...topFire, ...topMed];
      
      if (allTop.length === 0) {
        setIsCalculating(false);
        return;
      }

      // Prepare ORS Matrix payload
      // ORS format: locations array of [lon, lat]. Source is index 0. Destinations are 1 to N
      const locations = [[iLon, iLat], ...allTop.map(p => [p.lon, p.lat])];
      const destinations = allTop.map((_, idx) => idx + 1); // indices in locations array

      try {
        const payload = {
          locations: locations,
          sources: [0], // From incident
          destinations: destinations, // To responders
          metrics: ["distance", "duration"]
        };

        const res = await fetch('https://api.openrouteservice.org/v2/matrix/driving-car', {
          method: 'POST',
          headers: {
            'Authorization': orsKey,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        });
        
        const matrixData = await res.json();
        
        if (matrixData.distances && matrixData.durations) {
          // Map back to our top arrays
          // matrixData.distances[0] is array of distances from source 0 to all destinations
          const addOrsData = (arr, startIndex) => {
            return arr.map((p, i) => {
              const globalIdx = startIndex + i;
              return {
                ...p,
                roadDistKm: (matrixData.distances[0][globalIdx] / 1000).toFixed(2),
                etaMin: Math.ceil(matrixData.durations[0][globalIdx] / 60)
              };
            }).sort((a,b) => a.etaMin - b.etaMin);
          };

          setNearestServices({
            police: addOrsData(topPolice, 0),
            fire: addOrsData(topFire, topPolice.length),
            medical: addOrsData(topMed, topPolice.length + topFire.length)
          });
        }
      } catch (err) {
        console.error("ORS check failed:", err);
      } finally {
        setIsCalculating(false);
      }
    };

    calculateNearest();
  }, [incidentMarker, poiData, orsKey]);

  // Render Filters
  const filteredPOIs = poiData.filter(p => {
    if (filter === 'ALL') return true;
    if (filter === 'POLICE') return p.type === 'police';
    if (filter === 'FIRE') return p.type === 'fire_station';
    if (filter === 'HOSPITAL') return p.type === 'hospital';
    if (filter === 'EMERGENCY') return p.type === 'clinic' || p.type === 'ambulance_station';
    return true;
  });

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="brand">
          <Activity color="#2563eb" />
          TRAFFICSENSE DELHI
          <div className="live-badge">
            <div className="live-dot" /> LIVE
          </div>
        </div>
        
        <div className="header-controls">
          <div className="toggle-wrapper" onClick={() => setTrafficEnabled(!trafficEnabled)}>
            <span>Live Traffic (TomTom)</span>
            <button className={`toggle-btn ${trafficEnabled ? 'active' : ''}`}>
              <div className="toggle-knob" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <div className="main-content">
        {/* Map Area */}
        <div className="map-wrapper">
          {isLoading && (
            <div className="loader-overlay">
              <div className="spinner"></div>
              <div>Syncing OpenStreetMap Overpass Nodes...</div>
            </div>
          )}
          
          <MapContainer 
            center={center} 
            zoom={11} 
            maxBounds={delhiBounds}
            maxBoundsViscosity={1.0}
            minZoom={10}
            style={{ width: '100%', height: '100%' }}
            zoomControl={false}
          >
            {/* Base Layer */}
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/">OSM</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            
            {/* TomTom Traffic Layer */}
            {trafficEnabled && tomtomKey && (
              <TileLayer
                attribution='&copy; TomTom'
                url={`https://api.tomtom.com/traffic/map/4/tile/flow/relative/{z}/{x}/{y}.png?key=${tomtomKey}`}
                opacity={0.8}
                maxZoom={22}
              />
            )}

            {/* Event Listener for Clicks */}
            <MapInteraction setIncidentMarker={setIncidentMarker} />

            {/* POI Markers */}
            {filteredPOIs.map(poi => (
              <Marker 
                key={poi.id} 
                position={[poi.lat, poi.lon]} 
                icon={createCustomIcon(poi.type)}
              >
                <Popup className="custom-popup">
                  <div className="popup-title">{poi.name}</div>
                  <div className="popup-detail" style={{textTransform: 'capitalize'}}>{poi.type.replace('_', ' ')}</div>
                  <div className="popup-detail">📞 {poi.phone}</div>
                  <div className="popup-detail">📍 {poi.address}</div>
                </Popup>
              </Marker>
            ))}

            {/* Incident Marker */}
            {incidentMarker && (
              <Marker position={incidentMarker} icon={incidentIcon}>
                <Popup className="custom-popup">
                  <div className="popup-title">Incident Location</div>
                </Popup>
              </Marker>
            )}
          </MapContainer>
        </div>

        {/* Sidebar Panel */}
        <div className="sidebar" style={{ transform: 'translateX(0)' }}>
          <div className="sidebar-header">
            <h2 className="sidebar-title">Emergency Dispatch</h2>
            <div className="sidebar-subtitle">Click the map to place an incident marker</div>
            
            <div className="filters">
              {['ALL', 'POLICE', 'FIRE', 'HOSPITAL', 'EMERGENCY'].map(f => (
                <button 
                  key={f}
                  className={`filter-btn ${filter === f ? 'active' : ''}`}
                  onClick={() => setFilter(f)}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="sidebar-content">
            {!incidentMarker ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <MapPin size={24} />
                </div>
                <h3>Awaiting Incident</h3>
                <p>Click anywhere on the map to set an incident location and calculate response routes securely.</p>
              </div>
            ) : isCalculating ? (
              <div className="empty-state">
                <div className="spinner" style={{width: 30, height: 30, borderWidth: 2}}></div>
                <p>Calculating live road distances via OpenRouteService Matrix API...</p>
              </div>
            ) : nearestServices ? (
              <div className="results-section">
                
                {/* Police Group */}
                {nearestServices.police.length > 0 && (
                  <div className="category-group">
                    <div className="category-title"><Shield size={16} color="#3b82f6" /> Nearest Police</div>
                    {nearestServices.police.map(s => (
                      <ServiceCard key={s.id} s={s} incident={incidentMarker} />
                    ))}
                  </div>
                )}

                {/* Fire Group */}
                {nearestServices.fire.length > 0 && (
                  <div className="category-group">
                    <div className="category-title"><Flame size={16} color="#ef4444" /> Nearest Fire Units</div>
                    {nearestServices.fire.map(s => (
                      <ServiceCard key={s.id} s={s} incident={incidentMarker} />
                    ))}
                  </div>
                )}

                {/* Medical Group */}
                {nearestServices.medical.length > 0 && (
                  <div className="category-group">
                    <div className="category-title"><Activity size={16} color="#10b981" /> Nearest Medical</div>
                    {nearestServices.medical.map(s => (
                      <ServiceCard key={s.id} s={s} incident={incidentMarker} />
                    ))}
                  </div>
                )}
                
              </div>
            ) : (
              <p>No nearby services found.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const ServiceCard = ({ s, incident }) => {
  const gmapsLink = `https://www.google.com/maps/dir/?api=1&origin=${incident[0]},${incident[1]}&destination=${s.lat},${s.lon}`;

  return (
    <div className="service-card">
      <div className="card-header">
        <div>
          <div className="card-title">{s.name}</div>
          <div className="card-distance">{s.address}</div>
        </div>
      </div>
      
      <div style={{ display: 'flex', gap: '12px', marginBottom: '8px' }}>
        <div className="eta-badge">
          <Car size={14} /> {s.etaMin} mins
        </div>
        <div style={{ fontSize: '13px', color: '#64748b', display: 'flex', alignItems: 'center' }}>
          🛣️ {s.roadDistKm} km
        </div>
      </div>

      <div className="card-actions">
        <a href={gmapsLink} target="_blank" rel="noreferrer" className="btn-navigate">
          <Navigation size={14} /> Navigate
        </a>
      </div>
    </div>
  );
};

export default MapModule;
