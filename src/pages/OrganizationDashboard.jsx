
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { validateApplianceWattage } from "../utils/applianceValidation";
import "./OrganizationDashboard.css";

const initialOrganization = {
  id: "org-1",
  name: "ABC Educational Group",
  type: "College",
  location: "Pune, Maharashtra",
  size: "Large",
  buildingMode: "single",
  workingHours: "9 AM - 6 PM",
  employeeCount: 250,
};

const initialBuildings = [
  { id: "building-1", name: "Main Building", location: "Pune" },
];

const initialDepartments = [
  { id: "dept-1", name: "Administration", buildingId: "" },
  { id: "dept-2", name: "Classrooms", buildingId: "building-1" },
];

const initialEquipment = [
  {
    id: "equipment-1",
    name: "Air Conditioner",
    departmentId: "dept-2",
    watts: 1500,
    hoursPerDay: 8,
    quantity: 5,
  },
];

const menus = [
  ["Overview", "◈"],
  ["Organization Profile", "▤"],
  ["Building Management", "▦"],
  ["Department Management", "♙"],
  ["Equipment Management", "⚡"],
  ["Energy Analytics", "▥"],
  ["Cost & Bill Forecast", "₹"],
  ["Peak Usage Analysis", "⌁"],
  ["AI Insights", "✧"],
  ["Smart Recommendations", "♧"],
  ["Reports & Export", "⇩"],
  ["Settings", "⚙"],
];

function readSaved(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

function OrganizationDashboard() {
  const navigate = useNavigate();

  const [activeSection, setActiveSection] = useState("Overview");

  const [organization, setOrganization] = useState(() => ({
    ...initialOrganization,
    ...readSaved("ww-organization-profile", {}),
  }));

  const [buildings, setBuildings] = useState(() =>
    readSaved("ww-organization-buildings", initialBuildings),
  );

  const [departments, setDepartments] = useState(() =>
    readSaved("ww-organization-departments", initialDepartments),
  );

  const [equipment, setEquipment] = useState(() =>
    readSaved("ww-organization-equipment", initialEquipment),
  );

  const [tariff, setTariff] = useState(() => {
    const saved = localStorage.getItem("ww-organization-rate");
    return saved === null ? 10 : Math.max(0, Number(saved) || 0);
  });

  const [editingProfile, setEditingProfile] = useState(false);
  const [profileDraft, setProfileDraft] = useState(organization);

  const [buildingDraft, setBuildingDraft] = useState({
    name: "",
    location: "",
  });

  const [departmentDraft, setDepartmentDraft] = useState({
    name: "",
    buildingId: "",
  });

  const [equipmentDraft, setEquipmentDraft] = useState({
    name: "",
    departmentId: "",
    watts: "",
    hoursPerDay: "",
    quantity: 1,
  });

  const [formOpen, setFormOpen] = useState(false);
  const [notice, setNotice] = useState("");

  // Common Appliance Wattage Validation states
  const [wattageWarning, setWattageWarning] = useState(null);
  const [pendingEquipment, setPendingEquipment] = useState(null);

  function persist(key, value, setter) {
    setter(value);
    localStorage.setItem(key, JSON.stringify(value));
  }

  const dailyKwh = useMemo(
    () =>
      equipment.reduce(
        (sum, item) =>
          sum + (item.watts * item.hoursPerDay * item.quantity) / 1000,
        0,
      ),
    [equipment],
  );

  const monthlyKwh = dailyKwh * 30;
  const yearlyKwh = dailyKwh * 365;
  const monthlyCost = monthlyKwh * tariff;

  const rankedEquipment = [...equipment].sort(
    (a, b) =>
      b.watts * b.hoursPerDay * b.quantity -
      a.watts * a.hoursPerDay * a.quantity,
  );

  const departmentName = (id) =>
    departments.find((department) => department.id === id)?.name ||
    "Unassigned";

  const buildingName = (id) =>
    buildings.find((building) => building.id === id)?.name ||
    "Organization-wide";

  function addBuilding(event) {
    event.preventDefault();

    const value = {
      ...buildingDraft,
      id: `building-${Date.now()}`,
    };

    persist(
      "ww-organization-buildings",
      [...buildings, value],
      setBuildings,
    );

    setBuildingDraft({ name: "", location: "" });
    setFormOpen(false);
    setNotice("Building added.");
  }

  function removeBuilding(id) {
    persist(
      "ww-organization-buildings",
      buildings.filter((item) => item.id !== id),
      setBuildings,
    );

    const nextDepartments = departments.map((item) =>
      item.buildingId === id ? { ...item, buildingId: "" } : item,
    );

    persist(
      "ww-organization-departments",
      nextDepartments,
      setDepartments,
    );
  }

  function addDepartment(event) {
    event.preventDefault();

    persist(
      "ww-organization-departments",
      [
        ...departments,
        { ...departmentDraft, id: `dept-${Date.now()}` },
      ],
      setDepartments,
    );

    setDepartmentDraft({ name: "", buildingId: "" });
    setFormOpen(false);
    setNotice("Department added.");
  }

  function removeDepartment(id) {
    persist(
      "ww-organization-departments",
      departments.filter((item) => item.id !== id),
      setDepartments,
    );

    persist(
      "ww-organization-equipment",
      equipment.map((item) =>
        item.departmentId === id
          ? { ...item, departmentId: "" }
          : item,
      ),
      setEquipment,
    );
  }

  // Reset equipment form
  function resetEquipmentForm() {
    setEquipmentDraft({
      name: "",
      departmentId: "",
      watts: "",
      hoursPerDay: "",
      quantity: 1,
    });

    setWattageWarning(null);
    setPendingEquipment(null);
  }

  // Update equipment form and clear previous validation
  function updateEquipmentDraft(field, value) {
    setEquipmentDraft((previous) => ({
      ...previous,
      [field]: value,
    }));

    setWattageWarning(null);
    setPendingEquipment(null);
  }

  // Save validated equipment
  function saveEquipment(item) {
    persist(
      "ww-organization-equipment",
      [...equipment, item],
      setEquipment,
    );

    resetEquipmentForm();
    setFormOpen(false);
    setNotice("Equipment added and wattage validation completed.");
  }

  // Add equipment with common wattage validation
  function addEquipment(event) {
    event.preventDefault();

    const item = {
      ...equipmentDraft,
      id: `equipment-${Date.now()}`,
      watts: Number(equipmentDraft.watts),
      hoursPerDay: Number(equipmentDraft.hoursPerDay),
      quantity: Number(equipmentDraft.quantity),
    };

    // Basic form validation
    if (
      !item.name.trim() ||
      !Number.isFinite(item.watts) ||
      item.watts <= 0 ||
      !Number.isFinite(item.hoursPerDay) ||
      item.hoursPerDay <= 0 ||
      item.hoursPerDay > 24 ||
      !Number.isFinite(item.quantity) ||
      item.quantity <= 0
    ) {
      setNotice(
        "Please enter valid equipment details, wattage, runtime and quantity.",
      );
      return;
    }

    // Check appliance wattage using shared utility
    const result = validateApplianceWattage({
      applianceName: item.name,
      wattage: item.watts,
    });

    // Invalid wattage cannot be saved
    if (result.status === "invalid") {
      setWattageWarning(result);
      setPendingEquipment(null);
      return;
    }

    // Unusual or unknown wattage requires user review
    if (
      result.status === "warning" ||
      result.status === "needs_review"
    ) {
      setWattageWarning(result);
      setPendingEquipment(item);
      return;
    }

    // Valid wattage can be saved directly
    saveEquipment(item);
  }

  // User confirms an unusual or unknown wattage
  function confirmEquipment() {
    if (!pendingEquipment) return;

    saveEquipment(pendingEquipment);
  }

  function saveProfile(event) {
    event.preventDefault();

    persist(
      "ww-organization-profile",
      profileDraft,
      setOrganization,
    );

    setEditingProfile(false);
    setNotice("Organization profile saved.");
  }

  function saveRate(value) {
    const next = Math.max(0, Number(value) || 0);

    setTariff(next);
    localStorage.setItem("ww-organization-rate", String(next));
  }

  function exportCsv() {
    const rows = [
      ["WattWise AI Organization Energy Report"],
      ["Organization", organization.name],
      ["Location", organization.location],
      ["Daily estimate (kWh)", dailyKwh.toFixed(2)],
      ["Monthly estimate (kWh)", monthlyKwh.toFixed(2)],
      ["Rate (₹/kWh)", tariff],
      ["Estimated monthly cost (₹)", monthlyCost.toFixed(2)],
      [],
      [
        "Equipment",
        "Department",
        "Building",
        "Power (W)",
        "Hours/day",
        "Quantity",
        "kWh/day",
      ],
      ...equipment.map((item) => [
        item.name,
        departmentName(item.departmentId),
        buildingName(
          departments.find((d) => d.id === item.departmentId)?.buildingId,
        ),
        item.watts,
        item.hoursPerDay,
        item.quantity,
        ((item.watts * item.hoursPerDay * item.quantity) / 1000).toFixed(2),
      ]),
    ];

    const csv = rows
      .map((row) =>
        row
          .map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`)
          .join(","),
      )
      .join("\n");

    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" }),
    );

    const link = document.createElement("a");
    link.href = url;
    link.download = "wattwise-organization-energy-report.csv";
    link.click();

    URL.revokeObjectURL(url);
  }

  const formField = (label, input) => (
    <label>
      {label}
      {input}
    </label>
  );

  const equipmentList = equipment.map((item) => (
    <div className="org-data-row" key={item.id}>
      <div>
        <strong>{item.name}</strong>
        <small>{departmentName(item.departmentId)}</small>
      </div>

      <span>{item.watts} W</span>
      <span>{item.hoursPerDay} h/day</span>

      <strong>
        {(
          (item.watts * item.hoursPerDay * item.quantity) /
          1000
        ).toFixed(2)}{" "}
        kWh/day
      </strong>

      <button
        className="org-remove"
        onClick={() =>
          persist(
            "ww-organization-equipment",
            equipment.filter((entry) => entry.id !== item.id),
            setEquipment,
          )
        }
      >
        Remove
      </button>
    </div>
  ));

  function renderSection() {
    if (activeSection === "Overview")
      return (
        <>
          <section className="org-welcome">
            <div>
              <p>ORGANIZATION ENERGY MANAGEMENT</p>
              <h2>Welcome, {organization.name}</h2>
              <span>
                Review modeled energy use across buildings, departments, and
                equipment.
              </span>
            </div>
            <div className="org-welcome-icon">↗</div>
          </section>

          <section className="org-stats">
            <article className="org-stat-card">
              <span>Daily consumption</span>
              <h3>
                {dailyKwh.toFixed(1)} <small>kWh</small>
              </h3>
              <small>Equipment estimate</small>
            </article>

            <article className="org-stat-card">
              <span>Monthly consumption</span>
              <h3>
                {monthlyKwh.toFixed(0)} <small>kWh</small>
              </h3>
              <small>30 day estimate</small>
            </article>

            <article className="org-stat-card">
              <span>Monthly energy cost</span>
              <h3>
                ₹
                {monthlyCost.toLocaleString("en-IN", {
                  maximumFractionDigits: 0,
                })}
              </h3>
              <small>At ₹{tariff}/kWh</small>
            </article>

            <article className="org-stat-card">
              <span>Buildings</span>
              <h3>{buildings.length}</h3>
              <small>Registered locations</small>
            </article>
          </section>

          <div className="org-content-grid">
            <section className="org-panel">
              <h2>Organization snapshot</h2>

              <p>
                <strong>Type</strong>
                <span>{organization.type}</span>
              </p>

              <p>
                <strong>Location</strong>
                <span>{organization.location}</span>
              </p>

              <p>
                <strong>Departments</strong>
                <span>{departments.length}</span>
              </p>

              <p>
                <strong>Equipment entries</strong>
                <span>{equipment.length}</span>
              </p>
            </section>

            <section className="org-panel">
              <h2>Top modeled energy users</h2>

              {rankedEquipment.slice(0, 4).map((item) => {
                const value =
                  (item.watts * item.hoursPerDay * item.quantity) / 1000;

                return (
                  <div className="org-meter" key={item.id}>
                    <div>
                      <span>{item.name}</span>
                      <strong>{value.toFixed(1)} kWh</strong>
                    </div>

                    <div className="org-track">
                      <i
                        style={{
                          width: `${
                            dailyKwh
                              ? Math.max(3, (value / dailyKwh) * 100)
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}

              {!equipment.length && (
                <p>No equipment has been added.</p>
              )}
            </section>
          </div>
        </>
      );

    if (activeSection === "Organization Profile")
      return (
        <section className="org-panel">
          <div className="org-panel-heading">
            <div>
              <h2>Organization profile</h2>
              <p>Organization identity and operating details</p>
            </div>

            {!editingProfile && (
              <button
                className="org-secondary"
                onClick={() => {
                  setProfileDraft(organization);
                  setEditingProfile(true);
                }}
              >
                Edit profile
              </button>
            )}
          </div>

          {editingProfile ? (
            <form className="org-form" onSubmit={saveProfile}>
              {formField(
                "Organization name",
                <input
                  value={profileDraft.name}
                  onChange={(e) =>
                    setProfileDraft({
                      ...profileDraft,
                      name: e.target.value,
                    })
                  }
                  required
                />,
              )}

              {formField(
                "Organization type",
                <select
                  value={profileDraft.type}
                  onChange={(e) =>
                    setProfileDraft({
                      ...profileDraft,
                      type: e.target.value,
                    })
                  }
                >
                  {[
                    "College",
                    "School",
                    "Hospital",
                    "Government",
                    "Nonprofit",
                    "Corporate office",
                    "Factory",
                    "Other",
                  ].map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>,
              )}

              {formField(
                "Location",
                <input
                  value={profileDraft.location}
                  onChange={(e) =>
                    setProfileDraft({
                      ...profileDraft,
                      location: e.target.value,
                    })
                  }
                  required
                />,
              )}

              {formField(
                "Organization size",
                <select
                  value={profileDraft.size}
                  onChange={(e) =>
                    setProfileDraft({
                      ...profileDraft,
                      size: e.target.value,
                    })
                  }
                >
                  {["Small", "Medium", "Large", "Enterprise"].map(
                    (item) => (
                      <option key={item}>{item}</option>
                    ),
                  )}
                </select>,
              )}

              {formField(
                "Working hours",
                <input
                  value={profileDraft.workingHours}
                  onChange={(e) =>
                    setProfileDraft({
                      ...profileDraft,
                      workingHours: e.target.value,
                    })
                  }
                />,
              )}

              {formField(
                "Employees / members",
                <input
                  type="number"
                  min="0"
                  value={profileDraft.employeeCount}
                  onChange={(e) =>
                    setProfileDraft({
                      ...profileDraft,
                      employeeCount: e.target.value,
                    })
                  }
                />,
              )}

              <div className="org-form-actions">
                <button className="org-primary">Save profile</button>

                <button
                  type="button"
                  className="org-secondary"
                  onClick={() => setEditingProfile(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="org-info-grid">
              {[
                ["Name", organization.name],
                ["Type", organization.type],
                ["Location", organization.location],
                ["Size", organization.size],
                ["Working hours", organization.workingHours],
                ["Employees / members", organization.employeeCount],
                ["Building setup", organization.buildingMode],
              ].map(([label, value]) => (
                <article key={label}>
                  <span>{label}</span>
                  <strong>{value || "Not set"}</strong>
                </article>
              ))}
            </div>
          )}
        </section>
      );

    if (activeSection === "Building Management")
      return (
        <section className="org-panel">
          <div className="org-panel-heading">
            <div>
              <h2>Building management</h2>
              <p>Register locations in your organization</p>
            </div>

            <button
              className="org-primary"
              onClick={() => setFormOpen(!formOpen)}
            >
              {formOpen ? "Cancel" : "+ Add building"}
            </button>
          </div>

          {formOpen && (
            <form className="org-form" onSubmit={addBuilding}>
              {formField(
                "Building name",
                <input
                  value={buildingDraft.name}
                  onChange={(e) =>
                    setBuildingDraft({
                      ...buildingDraft,
                      name: e.target.value,
                    })
                  }
                  required
                />,
              )}

              {formField(
                "Location",
                <input
                  value={buildingDraft.location}
                  onChange={(e) =>
                    setBuildingDraft({
                      ...buildingDraft,
                      location: e.target.value,
                    })
                  }
                  required
                />,
              )}

              <button className="org-primary">Save building</button>
            </form>
          )}

          <div className="org-info-grid">
            {buildings.map((item) => (
              <article key={item.id}>
                <span>Building</span>
                <strong>{item.name}</strong>
                <p>{item.location}</p>

                <small>
                  {
                    departments.filter(
                      (d) => d.buildingId === item.id,
                    ).length
                  }{" "}
                  departments
                </small>

                <button
                  className="org-remove"
                  onClick={() => removeBuilding(item.id)}
                >
                  Remove building
                </button>
              </article>
            ))}
          </div>

          {!buildings.length && <p>No buildings registered.</p>}
        </section>
      );

    if (activeSection === "Department Management")
      return (
        <section className="org-panel">
          <div className="org-panel-heading">
            <div>
              <h2>Department management</h2>
              <p>Organize departments by building or organization-wide</p>
            </div>

            <button
              className="org-primary"
              onClick={() => setFormOpen(!formOpen)}
            >
              {formOpen ? "Cancel" : "+ Add department"}
            </button>
          </div>

          {formOpen && (
            <form className="org-form" onSubmit={addDepartment}>
              {formField(
                "Department name",
                <input
                  value={departmentDraft.name}
                  onChange={(e) =>
                    setDepartmentDraft({
                      ...departmentDraft,
                      name: e.target.value,
                    })
                  }
                  required
                />,
              )}

              {formField(
                "Building",
                <select
                  value={departmentDraft.buildingId}
                  onChange={(e) =>
                    setDepartmentDraft({
                      ...departmentDraft,
                      buildingId: e.target.value,
                    })
                  }
                >
                  <option value="">Organization-wide</option>

                  {buildings.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>,
              )}

              <button className="org-primary">Save department</button>
            </form>
          )}

          <div className="org-info-grid">
            {departments.map((item) => (
              <article key={item.id}>
                <span>Department</span>
                <strong>{item.name}</strong>
                <p>{buildingName(item.buildingId)}</p>

                <small>
                  {
                    equipment.filter(
                      (entry) => entry.departmentId === item.id,
                    ).length
                  }{" "}
                  equipment entries
                </small>

                <button
                  className="org-remove"
                  onClick={() => removeDepartment(item.id)}
                >
                  Remove department
                </button>
              </article>
            ))}
          </div>

          {!departments.length && <p>No departments registered.</p>}
        </section>
      );

    if (activeSection === "Equipment Management")
      return (
        <section className="org-panel">
          <div className="org-panel-heading">
            <div>
              <h2>Equipment register</h2>
              <p>
                Record rated power, runtime, quantity, and department
              </p>
            </div>

            <button
              className="org-primary"
              onClick={() => {
                setFormOpen(!formOpen);
                setWattageWarning(null);
                setPendingEquipment(null);
              }}
            >
              {formOpen ? "Cancel" : "+ Add equipment"}
            </button>
          </div>

          {formOpen && (
            <form className="org-form" onSubmit={addEquipment}>
              {formField(
                "Equipment name",
                <input
                  value={equipmentDraft.name}
                  onChange={(e) =>
                    updateEquipmentDraft("name", e.target.value)
                  }
                  required
                  placeholder="Example: Laptop, Fan, AC"
                />,
              )}

              {formField(
                "Department",
                <select
                  value={equipmentDraft.departmentId}
                  onChange={(e) =>
                    updateEquipmentDraft(
                      "departmentId",
                      e.target.value,
                    )
                  }
                >
                  <option value="">Unassigned</option>

                  {departments.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>,
              )}

              {formField(
                "Rated power (W)",
                <input
                  type="number"
                  min="1"
                  value={equipmentDraft.watts}
                  onChange={(e) =>
                    updateEquipmentDraft("watts", e.target.value)
                  }
                  required
                  placeholder="Example: 100"
                />,
              )}

              {formField(
                "Hours per day",
                <input
                  type="number"
                  min="0.1"
                  max="24"
                  step="0.1"
                  value={equipmentDraft.hoursPerDay}
                  onChange={(e) =>
                    updateEquipmentDraft(
                      "hoursPerDay",
                      e.target.value,
                    )
                  }
                  required
                />,
              )}

              {formField(
                "Quantity",
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={equipmentDraft.quantity}
                  onChange={(e) =>
                    updateEquipmentDraft("quantity", e.target.value)
                  }
                  required
                />,
              )}

              {/* Common Appliance Wattage Validation */}
              {wattageWarning && (
                <div
                  className={`org-wattage-warning org-wattage-${wattageWarning.status}`}
                  role="alert"
                >
                  <strong>
                    {wattageWarning.status === "invalid"
                      ? "Invalid wattage"
                      : wattageWarning.status === "needs_review"
                        ? "Appliance wattage needs review"
                        : "Unusual appliance wattage detected"}
                  </strong>

                  <p>{wattageWarning.message}</p>

                  {wattageWarning.range && (
                    <p>
                      Suggested wattage range:{" "}
                      {wattageWarning.range.min} W –{" "}
                      {wattageWarning.range.max} W
                    </p>
                  )}

                  {wattageWarning.status === "invalid" ? (
                    <p>
                      Please correct the wattage before adding this
                      equipment.
                    </p>
                  ) : (
                    <>
                      <p>
                        Please check the appliance rating label or
                        manufacturer specifications before confirming.
                      </p>

                      <div className="org-wattage-actions">
                        <button
                          type="button"
                          className="org-primary"
                          onClick={confirmEquipment}
                          disabled={!pendingEquipment}
                        >
                          Confirm and add equipment
                        </button>

                        <button
                          type="button"
                          className="org-secondary"
                          onClick={() => {
                            setWattageWarning(null);
                            setPendingEquipment(null);
                          }}
                        >
                          Correct wattage
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}

              <button
                type="submit"
                className="org-primary"
              >
                Check wattage and add equipment
              </button>
            </form>
          )}

          <div className="org-data-head">
            <span>Equipment / department</span>
            <span>Power</span>
            <span>Runtime</span>
            <span>Daily use</span>
            <span />
          </div>

          {equipmentList}

          {!equipment.length && <p>No equipment registered.</p>}
        </section>
      );

    if (activeSection === "Energy Analytics")
      return (
        <section className="org-panel">
          <h2>Energy analytics</h2>

          <p className="org-lede">
            Calculated from registered equipment, operating hours, and
            quantity.
          </p>

          <div className="org-analytics-grid">
            <article>
              <span>Daily</span>
              <strong>{dailyKwh.toFixed(2)} kWh</strong>
            </article>

            <article>
              <span>Monthly</span>
              <strong>{monthlyKwh.toFixed(1)} kWh</strong>
            </article>

            <article>
              <span>Annualized</span>
              <strong>{yearlyKwh.toFixed(0)} kWh</strong>
            </article>

            <article>
              <span>Average daily cost</span>
              <strong>₹{(dailyKwh * tariff).toFixed(2)}</strong>
            </article>
          </div>

          <h3 className="org-subhead">
            Equipment share of modeled daily use
          </h3>

          {rankedEquipment.map((item) => {
            const value =
              (item.watts * item.hoursPerDay * item.quantity) / 1000;

            return (
              <div className="org-meter" key={item.id}>
                <div>
                  <span>
                    {item.name} · {departmentName(item.departmentId)}
                  </span>
                  <strong>{value.toFixed(2)} kWh/day</strong>
                </div>

                <div className="org-track">
                  <i
                    style={{
                      width: `${
                        dailyKwh
                          ? Math.max(3, (value / dailyKwh) * 100)
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>
            );
          })}

          <p className="org-note">
            These are estimates, not live meter readings.
          </p>
        </section>
      );

    if (activeSection === "Cost & Bill Forecast")
      return (
        <section className="org-panel">
          <h2>Cost and bill forecast</h2>

          <p className="org-lede">
            Set an assumed energy rate for a basic usage cost estimate.
          </p>

          <label className="org-rate">
            Electricity rate (₹ per kWh)
            <input
              type="number"
              min="0"
              step="0.1"
              value={tariff}
              onChange={(e) => saveRate(e.target.value)}
            />
          </label>

          <div className="org-forecast">
            <span>Estimated monthly energy cost</span>

            <strong>
              ₹
              {monthlyCost.toLocaleString("en-IN", {
                maximumFractionDigits: 2,
              })}
            </strong>

            <small>
              {monthlyKwh.toFixed(1)} kWh × ₹{tariff}/kWh · 30 day
              estimate
            </small>
          </div>

          <p className="org-note">
            Excludes demand charges, fixed fees, taxes, tariff slabs, and
            time-of-use pricing.
          </p>
        </section>
      );

    if (activeSection === "Peak Usage Analysis")
      return (
        <section className="org-panel">
          <h2>Peak usage analysis</h2>

          <p className="org-lede">
            Ranked by modeled daily energy use; this does not measure
            simultaneous demand.
          </p>

          {rankedEquipment.map((item, index) => {
            const value =
              (item.watts * item.hoursPerDay * item.quantity) / 1000;

            return (
              <div className="org-peak-row" key={item.id}>
                <span>{index + 1}</span>

                <div>
                  <strong>{item.name}</strong>

                  <div className="org-track">
                    <i
                      style={{
                        width: `${
                          dailyKwh
                            ? Math.max(3, (value / dailyKwh) * 100)
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>

                <strong>{value.toFixed(2)} kWh/day</strong>

                <small>
                  {dailyKwh
                    ? ((value / dailyKwh) * 100).toFixed(0)
                    : 0}
                  %
                </small>
              </div>
            );
          })}

          {!equipment.length && <p>No equipment to rank yet.</p>}

          <p className="org-note">
            Actual peak demand requires interval meter readings.
          </p>
        </section>
      );

    if (activeSection === "AI Insights")
      return (
        <section className="org-panel">
          <h2>Organization energy insights</h2>

          <p className="org-lede">
            Rule-based demo observations from your register.
          </p>

          <div className="org-insight">
            <strong>
              Largest modeled load:{" "}
              {rankedEquipment[0]?.name || "No equipment"}
            </strong>

            <p>
              {rankedEquipment[0]
                ? `${(
                    (rankedEquipment[0].watts *
                      rankedEquipment[0].hoursPerDay *
                      rankedEquipment[0].quantity) /
                    1000
                  ).toFixed(2)} kWh/day across ${
                    rankedEquipment[0].quantity
                  } unit(s).`
                : "Add equipment to see estimates."}
            </p>
          </div>

          <div className="org-insight">
            <strong>Organization footprint</strong>
            <p>
              {buildings.length} building(s), {departments.length}{" "}
              department(s), and {equipment.length} equipment entries
              are included.
            </p>
          </div>

          <div className="org-insight">
            <strong>Estimate quality</strong>
            <p>
              Use rated watts and typical runtime; compare with meter
              readings to refine the model.
            </p>
          </div>

          <p className="org-note">
            No external AI model or live meter is connected.
          </p>
        </section>
      );

    if (activeSection === "Smart Recommendations")
      return (
        <section className="org-panel">
          <h2>Smart recommendations</h2>

          <p className="org-lede">
            Practical energy checks for multi-building organizations.
          </p>

          {[
            [
              "Schedule HVAC by occupancy",
              "Review operating hours in each building and avoid conditioning unoccupied areas.",
            ],
            [
              "Track departments consistently",
              "Assign equipment to departments so modeled usage can be compared by team.",
            ],
            [
              "Review lighting schedules",
              "Use zone controls and switch off lighting in unused spaces where practical.",
            ],
            [
              "Plan equipment maintenance",
              "Keep filters, motors, and refrigeration components maintained according to manufacturer guidance.",
            ],
            [
              "Use bill and meter data",
              "Compare estimates with actual bills and readings before making budget or savings decisions.",
            ],
          ].map(([title, body]) => (
            <div className="org-insight" key={title}>
              <strong>{title}</strong>
              <p>{body}</p>
            </div>
          ))}
        </section>
      );

    if (activeSection === "Reports & Export")
      return (
        <section className="org-panel">
          <h2>Reports and export</h2>

          <p className="org-lede">
            Export profile context, modeled costs, and the equipment
            register to CSV.
          </p>

          <div className="org-report">
            <div>
              <strong>Organization energy summary</strong>

              <p>
                {buildings.length} buildings · {departments.length}{" "}
                departments · {equipment.length} equipment entries ·{" "}
                {monthlyKwh.toFixed(1)} kWh/month estimated
              </p>
            </div>

            <button className="org-primary" onClick={exportCsv}>
              ↓ Download CSV
            </button>
          </div>

          <p className="org-note">
            The CSV contains demo inputs and estimates, not a utility
            statement.
          </p>
        </section>
      );

    return (
      <section className="org-panel">
        <h2>Dashboard settings</h2>

        <p className="org-lede">
          Manage the local estimate rate and demo data.
        </p>

        <label className="org-rate">
          Default electricity rate (₹ per kWh)
          <input
            type="number"
            min="0"
            step="0.1"
            value={tariff}
            onChange={(e) => saveRate(e.target.value)}
          />
        </label>

        <div className="org-insight">
          <strong>Local data</strong>
          <p>
            Organization profile, buildings, departments, and equipment
            are saved in this browser on this device.
          </p>
        </div>

        <button
          className="org-danger"
          onClick={() => {
            [
              "ww-organization-profile",
              "ww-organization-buildings",
              "ww-organization-departments",
              "ww-organization-equipment",
              "ww-organization-rate",
            ].forEach((key) => localStorage.removeItem(key));

            setOrganization(initialOrganization);
            setProfileDraft(initialOrganization);
            setBuildings(initialBuildings);
            setDepartments(initialDepartments);
            setEquipment(initialEquipment);
            setTariff(10);
            resetEquipmentForm();
            setNotice("Organization demo data reset.");
          }}
        >
          Reset demo data
        </button>
      </section>
    );
  }

  return (
    <div className="organization-dashboard">
      <aside className="org-sidebar">
        <div className="org-brand">
          <div className="org-brand-icon">W</div>

          <div>
            <h2>
              WattWise <span>AI</span>
            </h2>
            <small>Organization energy</small>
          </div>
        </div>

        <div className="org-user">
          <div className="org-avatar">
            {organization.name.charAt(0).toUpperCase()}
          </div>

          <div>
            <strong>{organization.name}</strong>
            <small>{organization.type}</small>
          </div>
        </div>

        <p className="org-menu-label">ORGANIZATION MENU</p>

        <nav>
          {menus.map(([name, icon]) => (
            <button
              key={name}
              className={activeSection === name ? "active" : ""}
              onClick={() => {
                setActiveSection(name);
                setFormOpen(false);
                setEditingProfile(false);
                setWattageWarning(null);
                setPendingEquipment(null);
                setNotice("");
              }}
            >
              <span>{icon}</span>
              {name}
            </button>
          ))}
        </nav>

        <button
          className="org-home-button"
          onClick={() => navigate("/")}
        >
          ← Back to home
        </button>
      </aside>

      <main className="org-main">
        <header className="org-header">
          <div>
            <p>WATTWISE AI / ORGANIZATION</p>
            <h1>{activeSection}</h1>
            <span>Energy management for {organization.name}</span>
          </div>

          <span className="org-status">● Demo estimates</span>
        </header>

        {notice && (
          <div className="org-notice" role="status">
            {notice}

            <button
              onClick={() => setNotice("")}
              aria-label="Dismiss"
            >
              ×
            </button>
          </div>
        )}

        {renderSection()}

        <footer className="org-footer">
          <span>WattWise AI · Organization workspace</span>
          <span>
            Illustrative estimates · Not live electricity readings
          </span>
        </footer>
      </main>
    </div>
  );
}

export default OrganizationDashboard;
