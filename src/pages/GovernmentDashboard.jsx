
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useCallback
} from "react";

import { useNavigate } from "react-router-dom";
import L from "leaflet";

import "leaflet/dist/leaflet.css";
import "./GovernmentDashboard.css";
import "./GovernmentMaps.css";

// ==========================================
// 1. REGIONAL DATA
// ==========================================

const districts = [
  "Ahilyanagar", "Akola", "Amravati", "Beed", "Bhandara",
  "Buldhana", "Chandrapur", "Chhatrapati Sambhajinagar",
  "Dharashiv", "Dhule", "Gadchiroli", "Gondia", "Hingoli",
  "Jalgaon", "Jalna", "Kolhapur", "Latur", "Mumbai City",
  "Mumbai Suburban", "Nagpur", "Nanded", "Nandurbar", "Nashik",
  "Palghar", "Parbhani", "Pune", "Raigad", "Ratnagiri",
  "Sangli", "Satara", "Sindhudurg", "Solapur", "Thane",
  "Wardha", "Washim", "Yavatmal"
];

const highlightedCities = [
  "Mumbai",
  "Pune",
  "Nagpur",
  "Nashik",
  "Amravati",
  "Chhatrapati Sambhajinagar",
  "Solapur"
];

const states = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry"
];

// ==========================================
// 2. GEOJSON MAP DATA
// ==========================================

const MAP_URLS = {
  india:
    "https://cdn.jsdelivr.net/gh/udit-001/india-maps-data@main/geojson/india.geojson",

  maharashtra:
    "https://cdn.jsdelivr.net/gh/udit-001/india-maps-data@main/geojson/states/maharashtra.geojson"
};

// ==========================================
// 3. DEMONSTRATION ENERGY DATA
// ==========================================

const districtData = districts.map((name, index) => ({
  name,
  energy: 120 + ((index * 37) % 280),
  renewable: 12 + ((index * 7) % 38),
  cost: 8.2 + ((index * 13) % 35) / 10
}));

const stateData = states.map((name, index) => ({
  name,
  energy: 900 + ((index * 173) % 2200),
  renewable: 15 + ((index * 9) % 45)
}));

// ==========================================
// 4. REGION NAME HELPERS
// ==========================================

function normalizeName(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]/g, "");
}

function getFeatureName(feature) {
  const properties = feature?.properties || {};

  const possibleNames = [
    properties.name,
    properties.NAME_1,
    properties.NAME_2,
    properties.NAME,
    properties.st_nm,
    properties.ST_NM,
    properties.STNAME,
    properties.dtname,
    properties.DTNAME,
    properties.DISTRICT,
    properties.district,
    properties.state,
    properties.STATE,
    properties.shapeName
  ];

  return (
    possibleNames.find(
      value => typeof value === "string" && value.trim()
    ) || "Unknown region"
  );
}

function findDistrict(name) {
  const aliases = {
    ahilyanagar: ["ahmednagar"],
    chhatrapatisambhajinagar: ["aurangabad"],
    dharashiv: ["osmanabad"]
  };

  const wanted = normalizeName(name);

  return districtData.find(item => {
    const itemName = normalizeName(item.name);

    return (
      itemName === wanted ||
      (aliases[itemName] || []).includes(wanted)
    );
  });
}

function findState(name) {
  const aliases = {
    delhi: [
      "nctofdelhi",
      "nationalcapitalterritoryofdelhi"
    ],

    dadraandnagarhavelianddamananddiu: [
      "dadranagarhaveli",
      "damananddiu"
    ]
  };

  const wanted = normalizeName(name);

  return stateData.find(item => {
    const itemName = normalizeName(item.name);

    return (
      itemName === wanted ||
      (aliases[itemName] || []).includes(wanted)
    );
  });
}

// ==========================================
// 5. REUSABLE STATISTICS CARD
// ==========================================

function StatCard({ icon, title, value, subtitle }) {
  return (
    <div className="gov-stat-card">
      <div className="gov-stat-icon">{icon}</div>

      <div>
        <p>{title}</p>
        <h2>{value}</h2>
        <span>{subtitle}</span>
      </div>
    </div>
  );
}

// ==========================================
// 6. INTERACTIVE GEOGRAPHIC MAP
// ==========================================

function GeographicMap({
  mode,
  selectedName,
  onSelectRegion
}) {
  const mapElement = useRef(null);

  const [loading, setLoading] = useState(true);
  const [mapError, setMapError] = useState("");

  useEffect(() => {
    if (!mapElement.current) return;

    let map;
    let geoJsonLayer;
    let selectedLayer = null;
    let cancelled = false;

    async function createMap() {
      setLoading(true);
      setMapError("");

      try {
        map = L.map(mapElement.current, {
          scrollWheelZoom: true,
          zoomControl: true
        });

        L.tileLayer(
          "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
          {
            attribution:
              '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            maxZoom: 18
          }
        ).addTo(map);

        if (mode === "india") {
          map.setView([22.5, 79], 4.5);
        } else {
          map.setView([19.5, 76.5], 6);
        }

        // Download geographic boundaries.
        const response = await fetch(MAP_URLS[mode]);

        if (!response.ok) {
          throw new Error(
            `Map download failed. HTTP status: ${response.status}`
          );
        }

        const geoJson = await response.json();

        if (cancelled) return;

        if (
          !geoJson.features ||
          geoJson.features.length === 0
        ) {
          throw new Error(
            "No geographic regions found in the map file."
          );
        }

        const defaultStyle = {
          color: "#4c7890",
          weight: 1.2,
          opacity: 1,
          fillColor: "#123b4b",
          fillOpacity: 0.65
        };

        geoJsonLayer = L.geoJSON(geoJson, {
          style: feature => {
            const featureName = getFeatureName(feature);

            const isSelected =
              normalizeName(featureName) ===
              normalizeName(selectedName);

            return {
              ...defaultStyle,

              color: isSelected
                ? "#ffffff"
                : "#4c7890",

              weight: isSelected ? 2.5 : 1.2,

              fillColor: isSelected
                ? "#16a875"
                : "#123b4b",

              fillOpacity: isSelected ? 0.9 : 0.65
            };
          },

          onEachFeature: (feature, layer) => {
            const regionName = getFeatureName(feature);

            layer.bindTooltip(regionName, {
              sticky: true,
              direction: "top"
            });

            layer.on({
              mouseover: event => {
                event.target.setStyle({
                  fillColor: "#36d9a0",
                  fillOpacity: 0.9,
                  weight: 2
                });
              },

              mouseout: event => {
                if (selectedLayer === event.target) {
                  event.target.setStyle({
                    ...defaultStyle,
                    color: "#ffffff",
                    weight: 2.5,
                    fillColor: "#16a875",
                    fillOpacity: 0.9
                  });
                } else {
                  geoJsonLayer.resetStyle(event.target);
                }
              },

              click: () => {
                if (selectedLayer) {
                  geoJsonLayer.resetStyle(selectedLayer);
                }

                selectedLayer = layer;

                layer.setStyle({
                  color: "#ffffff",
                  weight: 2.5,
                  fillColor: "#16a875",
                  fillOpacity: 0.9
                });

                onSelectRegion(regionName);

                if (layer.getBounds) {
                  map.fitBounds(layer.getBounds(), {
                    padding: [30, 30],
                    maxZoom: mode === "india" ? 7 : 9
                  });
                }
              }
            });
          }
        }).addTo(map);

        const bounds = geoJsonLayer.getBounds();

        if (bounds.isValid()) {
          map.fitBounds(bounds, {
            padding: [15, 15]
          });
        }

        setLoading(false);

        setTimeout(() => {
          if (!cancelled && map) {
            map.invalidateSize();
          }
        }, 200);

      } catch (error) {
        if (!cancelled) {
          setMapError(
            error.message ||
            "Unable to load the geographic map."
          );

          setLoading(false);
        }
      }
    }

    createMap();

    return () => {
      cancelled = true;

      if (map) {
        map.remove();
      }
    };
  }, [mode, selectedName, onSelectRegion]);

  return (
    <div className="gov-map-shell">

      <div
        ref={mapElement}
        className="gov-leaflet-map"
        aria-label={
          mode === "india"
            ? "Interactive India state map"
            : "Interactive Maharashtra district map"
        }
      />

      {loading && (
        <div className="gov-map-message">
          Loading geographic boundaries...
        </div>
      )}

      {mapError && (
        <div className="gov-map-error">
          <strong>Map could not be loaded</strong>

          <p>{mapError}</p>

          <small>
            Check your internet connection and map data URL.
          </small>
        </div>
      )}

      <div className="gov-map-help">
        Click a region to view its sample statistics.
        Use the map controls or mouse wheel to zoom.
      </div>

    </div>
  );
}

// ==========================================
// 7. MAIN GOVERNMENT DASHBOARD
// ==========================================

export default function GovernmentDashboard() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("overview");

  const [mapMode, setMapMode] = useState("maharashtra");

  const [selectedDistrict, setSelectedDistrict] =
    useState("Pune");

  const [selectedState, setSelectedState] =
    useState("Maharashtra");

  const [search, setSearch] = useState("");

  // Selected district information.
  const currentDistrict = useMemo(
    () =>
      districtData.find(
        item => item.name === selectedDistrict
      ) || districtData[0],
    [selectedDistrict]
  );

  // Selected state information.
  const currentState =
    stateData.find(
      item => item.name === selectedState
    ) || stateData[0];

  // District search.
  const filteredDistricts = districtData.filter(item =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  // Dashboard navigation.
  const navigation = [
    { id: "overview", label: "Overview", icon: "▦" },
    { id: "monitoring", label: "Energy Monitoring", icon: "⚡" },
    { id: "districts", label: "District Management", icon: "⌖" },
    { id: "renewable", label: "Renewable Energy", icon: "☀" },
    { id: "insights", label: "AI Insights", icon: "✧" },
    { id: "reports", label: "Reports", icon: "▤" }
  ];

  // Handle map region selection.
  const handleMapSelection = useCallback(
    name => {
      if (mapMode === "india") {
        const matchedState = findState(name);

        if (matchedState) {
          setSelectedState(matchedState.name);
        }
      } else {
        const matchedDistrict = findDistrict(name);

        if (matchedDistrict) {
          setSelectedDistrict(matchedDistrict.name);
        }
      }
    },
    [mapMode]
  );

  // Export district report.
  function exportDistrictReport() {
    const rows = [
      [
        "District",
        "Estimated Energy (MWh)",
        "Renewable Share (%)",
        "Estimated Cost Index"
      ],

      ...districtData.map(item => [
        item.name,
        item.energy,
        item.renewable,
        item.cost
      ])
    ];

    const csv = rows
      .map(row =>
        row
          .map(value =>
            `"${String(value).replaceAll('"', '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download =
      "wattwise-maharashtra-demo-report.csv";

    link.click();

    URL.revokeObjectURL(url);
  }

  // ========================================
  // DASHBOARD UI
  // ========================================

  return (
    <div className="gov-dashboard">

      {/* SIDEBAR */}

      <aside className="gov-sidebar">

        <div className="gov-brand">

          <div className="gov-brand-logo">
            W
          </div>

          <div>
            <h2>WattWise AI</h2>
            <span>Government Portal</span>
          </div>

        </div>

        <div className="gov-menu-title">
          MAIN MENU
        </div>

        <nav>
          {navigation.map(item => (
            <button
              key={item.id}
              className={
                activeTab === item.id ? "active" : ""
              }
              onClick={() => setActiveTab(item.id)}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="gov-sidebar-bottom">

          <div className="gov-verified">
            <span>●</span>
            Demo administrator

            <small>
              Verification workflow required
            </small>
          </div>

          <button
            className="gov-back-button"
            onClick={() => navigate("/")}
          >
            ← Back to Home
          </button>

        </div>

      </aside>

      {/* MAIN DASHBOARD */}

      <main className="gov-main">

        {/* HEADER */}

        <header className="gov-header">

          <div>

            <p className="gov-eyebrow">
              GOVERNMENT ENERGY INTELLIGENCE
            </p>

            <h1>
              {
                navigation.find(
                  item => item.id === activeTab
                )?.label
              }
            </h1>

            <p className="gov-subtitle">
              National and Maharashtra regional energy overview
            </p>

          </div>

          <div className="gov-header-right">

            <span className="gov-demo-badge">
              DEMO DATA
            </span>

            <div className="gov-admin">

              <div className="gov-avatar">
                GA
              </div>

              <div>
                <strong>Government Admin</strong>
                <small>Demo account</small>
              </div>

            </div>

          </div>

        </header>

        {/* DEMO NOTICE */}

        <div className="gov-notice">

          <strong>Demonstration mode:</strong>{" "}
          All energy figures on this dashboard are
          illustrative sample data, not official government
          electricity records. Live data requires an
          authorized data source.

        </div>

        {/* ==================================
            OVERVIEW SECTION
        ================================== */}

        {activeTab === "overview" && (
          <>

            {/* STATISTICS */}

            <section className="gov-stats-grid">

              <StatCard
                icon="⚡"
                title="Estimated Energy"
                value="12,840 MWh"
                subtitle="Illustrative regional total"
              />

              <StatCard
                icon="⌖"
                title="Districts"
                value="36"
                subtitle="Maharashtra districts"
              />

              <StatCard
                icon="☀"
                title="Renewable Share"
                value="32.5%"
                subtitle="Illustrative contribution"
              />

              <StatCard
                icon="₹"
                title="Estimated Cost"
                value="₹8.42 Cr"
                subtitle="Sample cost estimate"
              />

            </section>

            {/* INTERACTIVE MAP */}

            <section className="gov-panel gov-geography-panel">

              <div className="gov-panel-heading">

                <div>

                  <p className="gov-eyebrow">
                    GEOGRAPHIC MONITORING
                  </p>

                  <h2>
                    India & Maharashtra Energy Overview
                  </h2>

                </div>

                <div className="gov-switch">

                  <button
                    className={
                      mapMode === "india" ? "selected" : ""
                    }
                    onClick={() => setMapMode("india")}
                  >
                    India
                  </button>

                  <button
                    className={
                      mapMode === "maharashtra"
                        ? "selected"
                        : ""
                    }
                    onClick={() =>
                      setMapMode("maharashtra")
                    }
                  >
                    Maharashtra
                  </button>

                </div>

              </div>

              <div className="gov-map-layout">

                <div className="gov-map-main">

                  <GeographicMap
                    key={mapMode}
                    mode={mapMode}
                    selectedName={
                      mapMode === "india"
                        ? selectedState
                        : selectedDistrict
                    }
                    onSelectRegion={handleMapSelection}
                  />

                </div>

                {/* MAP INFORMATION PANEL */}

                <div className="gov-map-information">

                  {mapMode === "india" ? (
                    <>

                      <p className="gov-eyebrow">
                        SELECTED STATE
                      </p>

                      <h3>{selectedState}</h3>

                      <select
                        value={selectedState}
                        onChange={event =>
                          setSelectedState(event.target.value)
                        }
                      >
                        {states.map(state => (
                          <option
                            key={state}
                            value={state}
                          >
                            {state}
                          </option>
                        ))}
                      </select>

                      <div className="gov-map-stat">

                        <span>Estimated energy</span>

                        <strong>
                          {currentState.energy.toLocaleString(
                            "en-IN"
                          )}{" "}
                          MWh
                        </strong>

                      </div>

                      <div className="gov-map-stat">

                        <span>Renewable share</span>

                        <strong>
                          {currentState.renewable}%
                        </strong>

                      </div>

                    </>
                  ) : (
                    <>

                      <p className="gov-eyebrow">
                        SELECTED DISTRICT
                      </p>

                      <h3>{selectedDistrict}</h3>

                      <select
                        value={selectedDistrict}
                        onChange={event =>
                          setSelectedDistrict(event.target.value)
                        }
                      >
                        {districts.map(district => (
                          <option
                            key={district}
                            value={district}
                          >
                            {district}
                          </option>
                        ))}
                      </select>

                      <div className="gov-map-stat">

                        <span>Estimated energy</span>

                        <strong>
                          {currentDistrict.energy} MWh
                        </strong>

                      </div>

                      <div className="gov-map-stat">

                        <span>Renewable share</span>

                        <strong>
                          {currentDistrict.renewable}%
                        </strong>

                      </div>

                      <div className="gov-map-stat">

                        <span>Cost index</span>

                        <strong>
                          {currentDistrict.cost.toFixed(1)}
                        </strong>

                      </div>

                    </>
                  )}

                  <div className="gov-map-data-note">

                    These figures are generated demo values.
                    Clicking the map selects a region; it does
                    not retrieve real electricity consumption.

                  </div>

                </div>

              </div>

              <p className="gov-map-footnote">

                Geographic boundaries are loaded from a public
                GeoJSON dataset. Verify administrative boundaries
                against official sources before production use.

              </p>

            </section>

            {/* LOWER OVERVIEW */}

            <section className="gov-two-columns">

              {/* HIGHLIGHTED CITIES */}

              <div className="gov-panel">

                <div className="gov-panel-heading">

                  <div>

                    <p className="gov-eyebrow">
                      REGIONAL COMPARISON
                    </p>

                    <h2>Highlighted Cities</h2>

                  </div>

                </div>

                <div className="gov-city-list">

                  {highlightedCities.map(city => {

                    const district = districtData.find(
                      item =>
                        item.name === city ||
                        (
                          city === "Mumbai" &&
                          item.name === "Mumbai City"
                        )
                    );

                    return (
                      <button
                        key={city}
                        onClick={() => {
                          setSelectedDistrict(
                            district?.name || "Pune"
                          );

                          setMapMode("maharashtra");
                          setActiveTab("monitoring");
                        }}
                      >

                        <span>{city}</span>

                        <strong>
                          {district?.energy || 0} MWh
                        </strong>

                        <span>View →</span>

                      </button>
                    );
                  })}

                </div>

              </div>

              {/* RENEWABLE CONTRIBUTION */}

              <div className="gov-panel">

                <div className="gov-panel-heading">

                  <div>

                    <p className="gov-eyebrow">
                      ENERGY PERFORMANCE
                    </p>

                    <h2>Renewable Contribution</h2>

                  </div>

                </div>

                <div className="gov-renewable-circle">

                  <strong>32.5%</strong>

                  <span>
                    Sample renewable share
                  </span>

                </div>

                <p className="gov-muted">

                  Illustrative solar, wind and other renewable
                  contribution. Replace with verified energy-source
                  data before publication.

                </p>

              </div>

            </section>

          </>
        )}

        {/* ==================================
            ENERGY MONITORING
        ================================== */}

        {activeTab === "monitoring" && (
          <section className="gov-panel">

            <p className="gov-eyebrow">
              DISTRICT ENERGY MONITORING
            </p>

            <h2>Monitor Maharashtra Districts</h2>

            <p className="gov-muted">
              Choose a district to view its sample energy profile.
            </p>

            <select
              value={selectedDistrict}
              onChange={event =>
                setSelectedDistrict(event.target.value)
              }
            >
              {districts.map(district => (
                <option
                  key={district}
                  value={district}
                >
                  {district}
                </option>
              ))}
            </select>

            <div className="gov-stats-grid gov-inner-stats">

              <StatCard
                icon="⚡"
                title="Estimated Energy"
                value={`${currentDistrict.energy} MWh`}
                subtitle={selectedDistrict}
              />

              <StatCard
                icon="☀"
                title="Renewable Share"
                value={`${currentDistrict.renewable}%`}
                subtitle="Illustrative figure"
              />

              <StatCard
                icon="₹"
                title="Cost Index"
                value={currentDistrict.cost.toFixed(1)}
                subtitle="Demo index only"
              />

            </div>

          </section>
        )}

        {/* ==================================
            DISTRICT MANAGEMENT
        ================================== */}

        {activeTab === "districts" && (
          <section className="gov-panel">

            <div className="gov-panel-heading">

              <div>

                <p className="gov-eyebrow">
                  MAHARASHTRA REGION
                </p>

                <h2>District Management</h2>

              </div>

              <span className="gov-count">
                36 Districts
              </span>

            </div>

            <input
              className="gov-search"
              placeholder="Search district..."
              value={search}
              onChange={event =>
                setSearch(event.target.value)
              }
            />

            <div className="gov-table-wrap">

              <table className="gov-table">

                <thead>
                  <tr>
                    <th>District</th>
                    <th>Estimated Energy</th>
                    <th>Renewable Share</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>

                  {filteredDistricts.map(item => (
                    <tr key={item.name}>

                      <td>{item.name}</td>

                      <td>{item.energy} MWh</td>

                      <td>{item.renewable}%</td>

                      <td>

                        <button
                          onClick={() => {
                            setSelectedDistrict(item.name);
                            setActiveTab("monitoring");
                          }}
                        >
                          View details
                        </button>

                      </td>

                    </tr>
                  ))}

                </tbody>

              </table>

              {filteredDistricts.length === 0 && (
                <p className="gov-muted">
                  No matching district found.
                </p>
              )}

            </div>

          </section>
        )}

        {/* ==================================
            RENEWABLE ENERGY
        ================================== */}

        {activeTab === "renewable" && (
          <section className="gov-panel">

            <p className="gov-eyebrow">
              CLEAN ENERGY MONITORING
            </p>

            <h2>Renewable Energy Tracking</h2>

            <div className="gov-stats-grid gov-inner-stats">

              <StatCard
                icon="☀"
                title="Solar"
                value="18.5%"
                subtitle="Illustrative share"
              />

              <StatCard
                icon="🌬"
                title="Wind"
                value="9.0%"
                subtitle="Illustrative share"
              />

              <StatCard
                icon="💧"
                title="Hydro & Other"
                value="5.0%"
                subtitle="Illustrative share"
              />

            </div>

            <p className="gov-muted">

              These sample percentages are placeholders, not
              measured Maharashtra generation statistics.

            </p>

          </section>
        )}

        {/* ==================================
            AI INSIGHTS
        ================================== */}

        {activeTab === "insights" && (
          <section className="gov-panel">

            <p className="gov-eyebrow">
              RULE-BASED DEMONSTRATION
            </p>

            <h2>AI Energy Insights</h2>

            <div className="gov-insight">

              <strong>Regional comparison</strong>

              <p>
                Compare district-level energy intensity after
                verified data is connected.
              </p>

            </div>

            <div className="gov-insight">

              <strong>Renewable energy opportunity</strong>

              <p>
                Review districts with lower renewable contribution
                using reliable generation data.
              </p>

            </div>

            <div className="gov-insight">

              <strong>Unusual consumption patterns</strong>

              <p>
                Automated anomaly detection requires historical
                meter or utility datasets.
              </p>

            </div>

            <p className="gov-muted">

              These are rule-based demonstration suggestions,
              not live AI findings or official alerts.

            </p>

          </section>
        )}

        {/* ==================================
            REPORTS
        ================================== */}

        {activeTab === "reports" && (
          <section className="gov-panel">

            <p className="gov-eyebrow">
              DATA EXPORT
            </p>

            <h2>Government Energy Reports</h2>

            <p className="gov-muted">

              Export the 36-district demonstration dataset as a
              CSV file that can be opened in Excel.

            </p>

            <button
              className="gov-primary-button"
              onClick={exportDistrictReport}
            >
              ↓ Export Maharashtra CSV Report
            </button>

          </section>
        )}

        {/* FOOTER */}

        <footer className="gov-footer">

          WattWise AI · ART Vision · Government Energy Intelligence

          <span>
            Demo environment – not an official government portal
          </span>

        </footer>

      </main>

    </div>
  );
}
