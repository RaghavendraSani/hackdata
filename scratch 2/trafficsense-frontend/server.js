const express = require('express');
const app = express();
const path = require('path');
const https = require('https');

function fetchOverpass(query) {
  return new Promise((resolve, reject) => {
    const postData = 'data=' + encodeURIComponent(query);
    const options = {
      hostname: 'overpass-api.de',
      path: '/api/interpreter',
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Content-Length': Buffer.byteLength(postData)
      }
    };
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); }
        catch(e) { reject(e); }
      });
    });
    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/dataset', express.static(path.join(__dirname, '../trafficsense/dataset')));
app.use('/outputs/videos', express.static(path.join(__dirname, '../trafficsense/outputs/videos')));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- Mock Data ---
let incidents = [
  {
    id: 'INC-001',
    type: 'accident',
    severity: 'critical',
    status: 'pending',
    title: 'Multi-vehicle collision on Inner Ring Road',
    location: 'Inner Ring Road near AIIMS, New Delhi',
    lat: 28.5670,
    lng: 77.2070,
    timestamp: new Date().getTime() - 1000 * 60 * 15,
    description: 'A multi-vehicle collision involving 3 cars and a tempo has been detected on the Inner Ring Road near AIIMS. Traffic flow has reduced to a single lane. Emergency vehicles have been detected approaching.',
    confidenceScore: 94,
    aiReasoning: 'High confidence based on corroborating signals from CCTV Camera 14 (visual confirmation), GPS anomaly from 47 vehicles showing sudden stop, and citizen report.',
    dataSources: ['CCTV Camera 14', 'GPS Fleet Data', 'Citizen Reports', 'Speed Sensors'],
    affectedVehicles: 340,
    congestionRadius: '2.3 km',
    estimatedDelay: '35 min',
    recommendedAction: 'Deploy nearest Traffic Police Interceptor. Divert incoming traffic from Safdarjung. Alert AIIMS trauma center.'
  },
  {
    id: 'INC-002',
    type: 'signal_failure',
    severity: 'high',
    status: 'pending',
    title: 'Signal failure at ITO Junction',
    location: 'ITO Intersection, New Delhi',
    lat: 28.6290,
    lng: 77.2410,
    timestamp: new Date().getTime() - 1000 * 60 * 45,
    description: 'Traffic signals at ITO junction are completely non-functional causing severe gridlock. Vehicles from all directions are attempting to cross simultaneously.',
    confidenceScore: 98,
    aiReasoning: 'Hardware failure signal received directly from signal controller ITO-02. Verified by extreme congestion buildup across all 4 approach roads via Traffic API.',
    dataSources: ['Signal Controller', 'Traffic API', 'CCTV Feed'],
    affectedVehicles: 1200,
    congestionRadius: '3.5 km',
    estimatedDelay: '45 min',
    recommendedAction: 'Deploy minimum 4 traffic personnel for manual regulation immediately. Dispatch signal repair technician (Priority 1).'
  },
  {
    id: 'INC-003',
    type: 'congestion',
    severity: 'medium',
    status: 'approved',
    title: 'Heavy congestion — Metro construction',
    location: 'Connaught Place Outer Circle, New Delhi',
    lat: 28.6320,
    lng: 77.2190,
    timestamp: new Date().getTime() - 1000 * 60 * 120,
    description: 'Temporary lane closure due to emergency water pipe repair near metro pillar 42. Traffic is piling up towards Barakhamba Road.',
    confidenceScore: 82,
    aiReasoning: 'Consistent slow moving traffic (under 10km/h) detected for 2+ hours corresponding with scheduled NDMC maintenance work list.',
    dataSources: ['GPS Data', 'Municipal Work Roster'],
    affectedVehicles: 450,
    congestionRadius: '1.2 km',
    estimatedDelay: '15 min',
    recommendedAction: 'Update variable message signs (VMS) at Mandi House to suggest alternative routes.'
  },
  {
    id: 'INC-004',
    type: 'breakdown',
    severity: 'low',
    status: 'resolved',
    title: 'Bus breakdown causing left lane block',
    location: 'DND Flyway, Delhi-Noida Border',
    lat: 28.5730,
    lng: 77.2880,
    timestamp: new Date().getTime() - 1000 * 60 * 240,
    description: 'DTC bus breakdown in the left lane. Bus has been towed off the main carriageway.',
    confidenceScore: 96,
    aiReasoning: 'Tow truck GPS confirmed arrival and movement of the stalled vehicle to the depot. Traffic speeds returning to normal baselines.',
    dataSources: ['DTC Control Room', 'Tow Truck GPS'],
    affectedVehicles: 80,
    congestionRadius: '0.5 km',
    estimatedDelay: '0 min',
    recommendedAction: 'No further action required. Close incident log.'
  },
  {
    id: 'INC-005',
    type: 'accident',
    severity: 'critical',
    status: 'pending',
    title: 'Two-wheeler collision with pedestrian',
    location: 'Kashmere Gate ISBT, Old Delhi',
    lat: 28.6670,
    lng: 77.2280,
    timestamp: new Date().getTime() - 1000 * 60 * 5,
    description: 'Serious accident involving a motorcycle and a pedestrian crossing illegally near the bus terminus entrance. Ambulance requested by bystanders.',
    confidenceScore: 88,
    aiReasoning: 'Multiple emergency calls logged from coordinate radius. CCTV confirms stopped vehicles and crowd gathering.',
    dataSources: ['112 Call Logs', 'CCTV Analytics'],
    affectedVehicles: 120,
    congestionRadius: '0.8 km',
    estimatedDelay: '20 min',
    recommendedAction: 'Immediate ambulance dispatch (Unit 12 en route). Dispatch local traffic patrol to clear crowd and secure scene.'
  },
  {
    id: 'INC-006',
    type: 'waterlogging',
    severity: 'high',
    status: 'pending',
    title: 'Severe waterlogging underpass',
    location: 'Minto Road Underpass, New Delhi',
    lat: 28.6358,
    lng: 77.2235,
    timestamp: new Date().getTime() - 1000 * 60 * 30,
    description: 'Over 2 feet of water accumulation in the underpass following sudden downpour. Multiple vehicles stalled.',
    confidenceScore: 92,
    aiReasoning: 'Underpass water level sensors triggered. Visual confirmation of stalled vehicles via camera MR-2.',
    dataSources: ['Water Level Sensors', 'CCTV System'],
    affectedVehicles: 210,
    congestionRadius: '1.5 km',
    estimatedDelay: '30 min',
    recommendedAction: 'Barricade underpass entrances immediately. Dispatch emergency pumping vehicles. Issue advisory via FM radio and VMS.'
  },
  {
    id: 'INC-007',
    type: 'protest',
    severity: 'high',
    status: 'pending',
    title: 'Unplanned protest blocking major intersection',
    location: 'Jantar Mantar Road, New Delhi',
    lat: 28.6276,
    lng: 77.2152,
    timestamp: new Date().getTime() - 1000 * 60 * 20,
    description: 'Crowd of approximately 500 people have blocked the intersection. Traffic is completely halted towards Parliament Street.',
    confidenceScore: 95,
    aiReasoning: 'Social media sentiment analysis spike combined with CCTV crowd density metrics hitting 98% threshold. Zero vehicle movement detected.',
    dataSources: ['Social Media Scraper', 'CCTV Crowd Analytics', 'Traffic Police Radio'],
    affectedVehicles: 850,
    congestionRadius: '2.8 km',
    estimatedDelay: '60+ min',
    recommendedAction: 'Divert all northbound traffic. Deploy rapid action force for crowd control. Notify city law enforcement command center.'
  },
  {
    id: 'INC-008',
    type: 'fire',
    severity: 'critical',
    status: 'pending',
    title: 'Commercial building fire near main road',
    location: 'Karol Bagh Market Entrance, Central Delhi',
    lat: 28.6500,
    lng: 77.1900,
    timestamp: new Date().getTime() - 1000 * 60 * 8,
    description: 'Fire reported in a 4-story building adjacent to the main road. Smoke severely impacting visibility. Fire tenders struggling to access due to narrow lanes.',
    confidenceScore: 99,
    aiReasoning: 'Direct patch with Fire Department dispatch system. IR cameras indicate high thermal anomaly. Air quality sensors show extreme PM2.5 spike.',
    dataSources: ['Fire Dept API', 'IR Thermal Cameras', 'AQI Sensors'],
    affectedVehicles: 300,
    congestionRadius: '1.0 km',
    estimatedDelay: 'Unknown',
    recommendedAction: 'Completely seal off Ajmal Khan Road entrance. Create dedicated green corridor for incoming fire tenders from nearest station.'
  },
  {
    id: 'INC-009',
    type: 'vVIP_movement',
    severity: 'medium',
    status: 'pending',
    title: 'Zero-traffic protocol for convoy',
    location: 'IGI Airport Road to South Block',
    lat: 28.5686,
    lng: 77.1432,
    timestamp: new Date().getTime() - 1000 * 60 * 60,
    description: 'Scheduled VVIP movement requiring rolling blocks along the route from IGI Airport. Anticipating moderate to heavy peripheral congestion.',
    confidenceScore: 100,
    aiReasoning: 'Scheduled event from PMO protocol itinerary.',
    dataSources: ['PMO Itinerary API', 'Police Master Plan'],
    affectedVehicles: 2500,
    congestionRadius: 'Route specific',
    estimatedDelay: '25 min per junction',
    recommendedAction: 'Execute pre-approved signal timing plan VVIP-Alpha. Pre-deploy officers at critical junctions along NH-48.'
  },
  {
    id: 'INC-010',
    type: 'animal',
    severity: 'low',
    status: 'pending',
    title: 'Stray cattle causing slow traffic',
    location: 'Mehrauli-Gurgaon Road, Near Sultanpur',
    lat: 28.4984,
    lng: 77.1422,
    timestamp: new Date().getTime() - 1000 * 60 * 40,
    description: 'A herd of approximately 8 cows are resting on the median and left lane, causing traffic to slow down to a crawl to bypass them.',
    confidenceScore: 78,
    aiReasoning: 'Predictive model analyzing highly localized slow-down without any reported mechanical breakdowns or road work.',
    dataSources: ['GPS Speed Profiles', 'Citizen Tweets'],
    affectedVehicles: 150,
    congestionRadius: '0.3 km',
    estimatedDelay: '8 min',
    recommendedAction: 'Dispatch MCD animal control van. Issue minor slow-down warning to maps providers.'
  },
  {
    id: 'INC-011',
    type: 'accident',
    severity: 'medium',
    status: 'pending',
    title: 'Rear-end collision over flyover',
    location: 'Mukarba Chowk By-Pass, Outer Ring Road',
    lat: 28.7360,
    lng: 77.1590,
    timestamp: new Date().getTime() - 1000 * 60 * 12,
    description: 'Minor rear-end collision between an SUV and a cab on the elevated expressway. Drivers are arguing, blocking the fast lane.',
    confidenceScore: 92,
    aiReasoning: 'Traffic manual flag combined with CCTV footage showing stationary vehicles with hazard lights on.',
    dataSources: ['Operator Input', 'Expressway CCTV'],
    affectedVehicles: 600,
    congestionRadius: '1.8 km',
    estimatedDelay: '18 min',
    recommendedAction: 'Dispatch patrol vehicle to mediate and force vehicles to move to the layby area immediately. Warn trailing traffic.'
  },
  {
    id: 'INC-012',
    type: 'spill',
    severity: 'high',
    status: 'pending',
    title: 'Oil spill from cargo truck',
    location: 'Ghazipur Border, NH-24',
    lat: 28.6256,
    lng: 77.3245,
    timestamp: new Date().getTime() - 1000 * 60 * 25,
    description: 'Cargo truck has leaked a significant amount of oil causing an extreme skidding hazard. 2 two-wheelers have already slipped.',
    confidenceScore: 96,
    aiReasoning: 'Visual ML model detected abnormal road surface reflection (oil sheen). Verified by two separate citizen SOS reports of skidding.',
    dataSources: ['Surface Analytics Camera', 'SOS App'],
    affectedVehicles: 400,
    congestionRadius: '0.9 km',
    estimatedDelay: '30 min',
    recommendedAction: 'Block the affected lanes urgently. Dispatch sand-truck to cover the spill. Send ambulance for slipped riders.'
  },
  {
    id: 'INC-013',
    type: 'infrastructure',
    severity: 'critical',
    status: 'pending',
    title: 'Large sinkhole formed suddenly',
    location: 'Chirag Delhi Flyover descent',
    lat: 28.5385,
    lng: 77.2285,
    timestamp: new Date().getTime() - 1000 * 60 * 3,
    description: 'A portion of the road approximately 3 meters wide has caved in at the descent of the flyover. Imminent danger to fast-moving traffic.',
    confidenceScore: 99,
    aiReasoning: 'Seismic vibration anomaly detected by smart-city sensors followed by complete visual loss of road texture on CCTV.',
    dataSources: ['Vibration Sensors', 'High-Res CCTV'],
    affectedVehicles: 800,
    congestionRadius: '2.5 km',
    estimatedDelay: 'Severe',
    recommendedAction: 'Close flyover entirely. Activate red-light hold on all approaches. Dispatch structural engineering team and heavy barricades.'
  },
  {
    id: 'INC-014',
    type: 'weather',
    severity: 'low',
    status: 'pending',
    title: 'Thick fog reducing visibility',
    location: 'Yamuna Expressway Entrance',
    lat: 28.5284,
    lng: 77.3000,
    timestamp: new Date().getTime() - 1000 * 60 * 120,
    description: 'Early morning winter fog reducing visibility to less than 50 meters near the toll limits.',
    confidenceScore: 100,
    aiReasoning: 'Standard weather report (METAR) cross-referenced with scattered light detection on highway cameras.',
    dataSources: ['IMD Weather Feed', 'Highway Cameras'],
    affectedVehicles: 1500,
    congestionRadius: '5.0 km',
    estimatedDelay: '10 min',
    recommendedAction: 'Activate all road-stud blinkers. Display "FOG AHEAD - SLOW DOWN" on all VMS boards. Enforce 40 km/h speed limit digitally.'
  },
  {
    id: 'INC-015',
    type: 'tree_fall',
    severity: 'medium',
    status: 'pending',
    title: 'Large tree branches fell on parked cars',
    location: 'Lodhi Estate, Central Delhi',
    lat: 28.5908,
    lng: 77.2215,
    timestamp: new Date().getTime() - 1000 * 60 * 55,
    description: 'Heavy branches from an old Lutyens zone tree have snapped and fallen onto parked vehicles, partially protruding into the VIP lane.',
    confidenceScore: 89,
    aiReasoning: 'Resident grievance portal sudden spike matched with spatial location. Acoustic sensors picked up loud crash sound.',
    dataSources: ['NDMC Sahaya App', 'Urban Acoustic Sensors'],
    affectedVehicles: 45,
    congestionRadius: '0.2 km',
    estimatedDelay: '5 min',
    recommendedAction: 'Dispatch NDMC forest cell clearing team with chainsaws. Divert large buses away from the estate.'
  },
  {
    id: 'INC-016',
    type: 'medical',
    severity: 'high',
    status: 'pending',
    title: 'Driver suffered cardiac arrest',
    location: 'Ring Road near Punjabi Bagh',
    lat: 28.6655,
    lng: 77.1325,
    timestamp: new Date().getTime() - 1000 * 60 * 15,
    description: 'A car has abruptly stopped in the middle of the road. Onlookers report the driver appears unconscious behind the wheel.',
    confidenceScore: 85,
    aiReasoning: 'Abnormal vehicle trajectory (sudden swerve and stop without collision). Citizen dialed PCR mentioning "heart attack".',
    dataSources: ['112 Emergency Dispatch', 'Traffic Camera Analysis'],
    affectedVehicles: 110,
    congestionRadius: '0.6 km',
    estimatedDelay: '12 min',
    recommendedAction: 'Highest priority ambulance dispatch. Instruct nearest beat constable to secure the vehicle and attempt CPR if trained.'
  }
];

const responseTokens = [];

function generateToken(incidentId, responders, selectedAuthorities) {
  const token = {
    tokenId: 'TKN-' + Date.now().toString(36).toUpperCase(),
    incidentId: incidentId,
    generatedAt: new Date().toISOString(),
    status: 'dispatched',
    responders: responders || [],
    selectedAuthorities: selectedAuthorities || []
  };
  responseTokens.push(token);
  return token;
}

// Helper to calculate stats
function getStats() {
  const total = incidents.length;
  const critical = incidents.filter(i => i.severity === 'critical').length;
  const pending = incidents.filter(i => i.status === 'pending').length;
  const resolved = incidents.filter(i => i.status === 'resolved').length;
  let totalConf = 0;
  incidents.forEach(i => totalConf += i.confidenceScore);
  const avgConfidence = total === 0 ? 0 : Math.round(totalConf / total);

  return { total, critical, pending, resolved, avgConfidence };
}



// Mock current employee data
const currentEmployee = {
  name: 'Raghavendra K.',
  initials: 'RK',
  id: 'EMP-4821',
  role: 'Traffic Operator',
  department: 'Bengaluru Traffic Management Centre',
  email: 'raghavendra.k@btmc.gov.in',
  phone: '+91 98765 43210',
  joinDate: '12 Aug 2022',
  shift: 'Day Shift (06:00 – 14:00)',
  credibilityScore: 87,
  totalActionsThisMonth: 142,
  approvalRate: 94,
  avgResponseTime: '2m 18s',
  incidentHistory: [
    { id: 'INC-004', title: 'Bus breakdown causing left lane block', action: 'resolved', timestamp: new Date().getTime() - 1000 * 60 * 240 },
    { id: 'INC-003', title: 'Heavy congestion — MG Road Metro construction', action: 'approved', timestamp: new Date().getTime() - 1000 * 60 * 120 },
    { id: 'INC-012', title: 'Oil spill from cargo truck', action: 'escalated', timestamp: new Date().getTime() - 1000 * 60 * 90 },
    { id: 'INC-002', title: 'Signal failure at Silk Board Junction', action: 'approved', timestamp: new Date().getTime() - 1000 * 60 * 60 },
    { id: 'INC-010', title: 'Stray cattle causing slow traffic', action: 'rejected', timestamp: new Date().getTime() - 1000 * 60 * 45 },
    { id: 'INC-015', title: 'Large tree branches fell on parked cars', action: 'approved', timestamp: new Date().getTime() - 1000 * 60 * 30 },
    { id: 'INC-001', title: 'Multi-vehicle collision on Outer Ring Road', action: 'approved', timestamp: new Date().getTime() - 1000 * 60 * 15 },
  ]
};

// -- Emergency Corridor Passkey System ----------------------------
const corridorPasskeys = {
  'EMP-4821': { passkey: 'CORRIDOR-ALPHA-7', name: 'Raghavendra K.',  clearanceLevel: 'LEVEL-2' },
  'EMP-1001': { passkey: 'CORRIDOR-BRAVO-3', name: 'Priya S.',        clearanceLevel: 'LEVEL-1' },
  'EMP-2233': { passkey: 'CORRIDOR-GAMMA-9', name: 'Amit D.',         clearanceLevel: 'LEVEL-3' },
};

// In-memory session store for corridor access (token -> operator info)
const corridorSessions = {};

function generateCorridorToken() {
  return 'CRS-' + Date.now().toString(36).toUpperCase() + '-' +
         Math.random().toString(36).substring(2, 6).toUpperCase();
}

// In-memory store for created corridors (for demo/display purposes)
const activeCorridor = [];

// Routes
app.get('/', (req, res) => {
  res.redirect('/login');
});

app.get('/dashboard', (req, res) => {
  res.render('dashboard', { incidents, stats: getStats(), employee: currentEmployee });
});

app.get('/smart-rerouting', (req, res) => {
  res.render('smart-rerouting', { incidents, employee: currentEmployee });
});

// Step 1: Always show the gate page first
app.get('/emergency-corridor', (req, res) => {
  res.render('emergency-corridor-gate', { error: null });
});

// Step 2: Verify passkey
app.post('/emergency-corridor/verify', (req, res) => {
  const { employeeId, passkey } = req.body;
  const record = corridorPasskeys[employeeId];

  if (!record || record.passkey !== passkey) {
    return res.render('emergency-corridor-gate', {
      error: 'Invalid Employee ID or Passkey. Access denied.'
    });
  }

  const token = generateCorridorToken();
  corridorSessions[token] = {
    employeeId,
    name: record.name,
    clearanceLevel: record.clearanceLevel,
    issuedAt: Date.now(),
    expiresAt: Date.now() + 60 * 60 * 1000
  };

  res.redirect('/emergency-corridor/access?token=' + token);
});

// Step 3: Protected corridor page
app.get('/emergency-corridor/access', (req, res) => {
  const token = req.query.token;
  const session = corridorSessions[token];

  if (!session || Date.now() > session.expiresAt) {
    if (token && corridorSessions[token]) delete corridorSessions[token];
    return res.render('emergency-corridor-gate', {
      error: 'Session expired or invalid. Please re-authenticate.'
    });
  }

  res.render('emergency-corridor', {
    incidents,
    employee: currentEmployee,
    corridorSession: session,
    sessionToken: token
  });
});

// Step 4: Logout from corridor session
app.post('/emergency-corridor/logout', (req, res) => {
  const { token } = req.body;
  if (token && corridorSessions[token]) {
    delete corridorSessions[token];
  }
  res.redirect('/emergency-corridor');
});



app.get('/live-incidents', (req, res) => {
  res.render('live-incidents', { incidents, employee: currentEmployee });
});

app.get('/login', (req, res) => {
  res.render('login');
});

app.post('/login', (req, res) => {
  res.redirect('/dashboard');
});

app.get('/incident/:id', (req, res) => {
  const incident = incidents.find(i => i.id === req.params.id);
  if (!incident) return res.status(404).send('Incident not found');
  res.render('incident-detail', { incident, employee: currentEmployee });
});

app.get('/ai-analysis', (req, res) => {
  res.render('ai-analysis', { title: 'AI Video Analysis', employee: currentEmployee });
});

// API endpoints for actions
app.post('/api/incidents/:id/approve', async (req, res) => {
  const incident = incidents.find(i => i.id === req.params.id);
  if (!incident) return res.status(404).json({ success: false, message: 'Not found' });

  // Read selected authorities from the request body
  const selectedAuthorities = req.body.selectedAuthorities || [];
  if (!Array.isArray(selectedAuthorities) || selectedAuthorities.length === 0) {
    return res.status(400).json({ success: false, message: 'Please select at least one authority to report to.' });
  }

  // Map frontend keys to Overpass amenity values and display names
  const authorityMap = {
    'police':       { amenity: 'police',       label: 'Police Station' },
    'hospital':     { amenity: 'hospital',     label: 'Hospital' },
    'fire_station': { amenity: 'fire_station', label: 'Fire Station' }
  };

  const validSelections = selectedAuthorities.filter(a => authorityMap[a]);
  if (validSelections.length === 0) {
    return res.status(400).json({ success: false, message: 'Invalid authority selection.' });
  }

  incident.status = 'approved';

  let responders = [];
  try {
    const lat = incident.lat;
    const lng = incident.lng;
    const radius = 5000;

    // Build Overpass query dynamically based on user selection
    const queryParts = validSelections.flatMap(key => {
      const amenity = authorityMap[key].amenity;
      return [
        `node["amenity"="${amenity}"](around:${radius},${lat},${lng});`,
        `way["amenity"="${amenity}"](around:${radius},${lat},${lng});`
      ];
    });

    const query = `
      [out:json][timeout:10];
      (
        ${queryParts.join('\n        ')}
      );
      out center 1;
    `;

    const data = await fetchOverpass(query);

    // Only extract responders for the authorities the user selected
    validSelections.forEach(key => {
      const amenity = authorityMap[key].amenity;
      const label   = authorityMap[key].label;
      const element = data.elements.find(e => e.tags && e.tags.amenity === amenity);
      if (element) {
        responders.push({
          type: label,
          name: element.tags.name || 'Nearest ' + label,
          address: [element.tags['addr:street'], element.tags['addr:city']].filter(Boolean).join(', ') || 'Address on file',
          lat: element.lat || element.center?.lat,
          lng: element.lon || element.center?.lon
        });
      } else {
        responders.push({
          type: label,
          name: 'Nearest ' + label,
          address: 'Locating via GPS...',
          lat: null,
          lng: null
        });
      }
    });

  } catch (err) {
    // Fallback: show only the selected authorities with placeholder info
    responders = validSelections.map(key => ({
      type: authorityMap[key].label,
      name: 'Nearest ' + authorityMap[key].label,
      address: 'Locating via GPS...',
      lat: null,
      lng: null
    }));
  }

  const token = generateToken(incident.id, responders, validSelections);

  res.json({
    success: true,
    message: 'Incident approved. Response token generated.',
    token: token,
    responders: responders,
    incidentLocation: incident.location
  });
});

app.post('/api/incidents/:id/reject', (req, res) => {
  const incident = incidents.find(i => i.id === req.params.id);
  if (incident) {
    incident.status = 'rejected';
    res.json({ success: true, message: 'Incident rejected' });
  } else {
    res.status(404).json({ success: false, message: 'Not found' });
  }
});

// API endpoint for token details
app.get('/api/tokens/:tokenId', (req, res) => {
  const token = responseTokens.find(t => t.tokenId === req.params.tokenId);
  if (!token) return res.status(404).json({ success: false, message: 'Token not found' });
  const incident = incidents.find(i => i.id === token.incidentId);
  res.json({
    success: true,
    token: token,
    incident: incident || null
  });
});

// Authenticated corridor creation
app.post('/api/corridor/create', (req, res) => {
  const { sessionToken, corridorType, origin, destination, priorityLevel } = req.body;
  const session = corridorSessions[sessionToken];
  if (!session || Date.now() > session.expiresAt) {
    return res.status(401).json({ success: false, message: 'Unauthorized. Session token invalid or expired.' });
  }
  if (!origin || !origin.trim() || !destination || !destination.trim()) {
    return res.status(400).json({ success: false, message: 'Origin and Destination are required.' });
  }
  const corridorId = 'CRD-' + Date.now().toString(36).toUpperCase();
  const newCorridor = {
    corridorId, corridorType, origin: origin.trim(), destination: destination.trim(),
    priorityLevel, createdBy: session.name, employeeId: session.employeeId,
    clearanceLevel: session.clearanceLevel, createdAt: new Date().toISOString(), status: 'active'
  };
  activeCorridor.push(newCorridor);
  res.json({ success: true, message: 'Emergency corridor activated.', corridor: newCorridor });
});

app.get('/tokens', (req, res) => {
  res.render('tokens', { tokens: responseTokens, incidents, employee: currentEmployee });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n  ╔══════════════════════════════════════════╗`);
  console.log(`  ║    🚦 TRAFFICSENSE — Frontend Server     ║`);
  console.log(`  ╠══════════════════════════════════════════╣`);
  console.log(`  ║  🌐 http://localhost:${PORT}              ║`);
  console.log(`  ║  🔑 Login:     http://localhost:${PORT}/login     ║`);
  console.log(`  ║  📊 Dashboard: http://localhost:${PORT}/dashboard ║`);
  console.log(`  ╚══════════════════════════════════════════╝\n`);
});
