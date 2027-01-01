import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { validateApplianceWattage } from "../utils/applianceValidation";
import "./HospitalDashboard.css";

const STORAGE = {
  profile: "ww-hospital-profile",
  buildings: "ww-hospital-buildings",
  departments: "ww-hospital-departments",
  equipment: "ww-hospital-equipment",
  tariff: "ww-hospital-tariff",
};

const initialProfile = {
  name: "ABC Multi-Speciality Hospital",
  type: "Multi-Speciality Hospital",
  city: "Pune",
  state: "Maharashtra",
  beds: 250,
  schedule: "24/7",
};

const initialBuildings = [
  { id: "building-a", name: "Main Hospital", code: "BLD-A" },
  { id: "building-b", name: "Diagnostic Block", code: "BLD-B" },
];

const initialDepartments = [
  { id: "icu", name: "ICU", buildingId: "building-a" },
  { id: "emergency", name: "Emergency", buildingId: "building-a" },
  { id: "operation", name: "Operation Theatre", buildingId: "building-a" },
  { id: "ward", name: "General Ward", buildingId: "building-a" },
  { id: "laboratory", name: "Laboratory", buildingId: "building-b" },
  { id: "radiology", name: "Radiology", buildingId: "building-b" },
  { id: "pharmacy", name: "Pharmacy", buildingId: "building-b" },
  { id: "administration", name: "Administration", buildingId: "shared" },
];

const initialEquipment = [
  {
    id: "EQ-001",
    name: "Air Conditioner",
    category: "HVAC",
    buildingId: "building-a",
    departmentId: "icu",
    watts: 1500,
    quantity: 4,
    hoursPerDay: 12,
    daysPerMonth: 30,
    status: "Active",
    reference: "Sample equipment",
  },
  {
    id: "EQ-002",
    name: "Ventilator",
    category: "Critical Care",
    buildingId: "building-a",
    departmentId: "icu",
    watts: 300,
    quantity: 5,
    hoursPerDay: 24,
    daysPerMonth: 30,
    status: "Active",
    reference: "Sample equipment",
  },
  {
    id: "EQ-003",
    name: "Operation Theatre Lights",
    category: "Lighting",
    buildingId: "building-a",
    departmentId: "operation",
    watts: 400,
    quantity: 2,
    hoursPerDay: 10,
    daysPerMonth: 26,
    status: "Active",
    reference: "Sample equipment",
  },
  {
    id: "EQ-004",
    name: "Laboratory Analyzer",
    category: "Laboratory",
    buildingId: "building-b",
    departmentId: "laboratory",
    watts: 800,
    quantity: 2,
    hoursPerDay: 8,
    daysPerMonth: 26,
    status: "Active",
    reference: "Sample equipment",
  },
  {
    id: "EQ-005",
    name: "X-Ray Machine",
    category: "Diagnostic",
    buildingId: "building-b",
    departmentId: "radiology",
    watts: 5000,
    quantity: 1,
    hoursPerDay: 5,
    daysPerMonth: 26,
    status: "Active",
    reference: "Sample equipment",
  },
  {
    id: "EQ-006",
    name: "LED Lights",
    category: "Lighting",
    buildingId: "building-b",
    departmentId: "pharmacy",
    watts: 20,
    quantity: 20,
    hoursPerDay: 12,
    daysPerMonth: 30,
    status: "Active",
    reference: "Sample equipment",
  },
];

const menuItems = [
  { id: "overview", label: "Overview", icon: "◫" },
  { id: "profile", label: "Hospital Profile", icon: "⌂" },
  { id: "buildings", label: "Building Management", icon: "▦" },
  { id: "departments", label: "Department Management", icon: "▤" },
  { id: "equipment", label: "Medical Equipment", icon: "⚕" },
  { id: "analytics", label: "Energy Analytics", icon: "▥" },
  { id: "cost", label: "Cost & Bill Forecast", icon: "₹" },
  { id: "peak", label: "Peak Usage Analysis", icon: "⌁" },
  { id: "insights", label: "AI Insights", icon: "✧" },
  { id: "recommendations", label: "Smart Recommendations", icon: "✦" },
  { id: "reports", label: "Reports & Export", icon: "▧" },
  { id: "settings", label: "Settings", icon: "⚙" },
];

function loadData(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function saveData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Dashboard remains usable for this session.
  }
}

function getDailyKwh(item) {
  if (item.status !== "Active") return 0;

  return (
    (Number(item.watts) * Number(item.quantity) * Number(item.hoursPerDay)) /
    1000
  );
}

function getMonthlyKwh(item) {
  return getDailyKwh(item) * Number(item.daysPerMonth);
}

function formatNumber(value, digits = 1) {
  return Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: digits,
  });
}

function getValidation(item) {
  return validateApplianceWattage({
    applianceName: item.name,
    wattage: item.watts,
  });
}

function StatCard({ label, value, detail, icon }) {
  return (
    <div className="hospital-stat-card">
      <div className="hospital-stat-top">
        <span>{label}</span>
        <span className="hospital-stat-icon">{icon}</span>
      </div>
      <strong>{value}</strong>
      <small>{detail}</small>
    </div>
  );
}

function ProgressBar({ label, value, total, suffix = "kWh" }) {
  const percentage = total > 0 ? Math.min((value / total) * 100, 100) : 0;

  return (
    <div className="hospital-progress-item">
      <div className="hospital-progress-heading">
        <span>{label}</span>
        <strong>
          {formatNumber(value)} {suffix}
        </strong>
      </div>
      <div className="hospital-progress-track">
        <div
          className="hospital-progress-fill"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

function ChartBars({ data, labelKey, valueKey, suffix = "kWh" }) {
  const max = Math.max(...data.map((item) => Number(item[valueKey]) || 0), 1);

  return (
    <div className="hospital-chart">
      {data.map((item) => (
        <div className="hospital-chart-column" key={item[labelKey]}>
          <div className="hospital-chart-value">
            {formatNumber(item[valueKey])}
          </div>
          <div className="hospital-chart-bar-area">
            <div
              className="hospital-chart-bar"
              style={{
                height: `${Math.max((item[valueKey] / max) * 100, 2)}%`,
              }}
              title={`${item[labelKey]}: ${formatNumber(
                item[valueKey],
              )} ${suffix}`}
            />
          </div>
          <span>{item[labelKey]}</span>
        </div>
      ))}
    </div>
  );
}

function HospitalDashboard() {
  const navigate = useNavigate();

  const [activeSection, setActiveSection] = useState("overview");
  const [profile, setProfile] = useState(() =>
    loadData(STORAGE.profile, initialProfile),
  );
  const [buildings, setBuildings] = useState(() =>
    loadData(STORAGE.buildings, initialBuildings),
  );
  const [departments, setDepartments] = useState(() =>
    loadData(STORAGE.departments, initialDepartments),
  );
  const [equipment, setEquipment] = useState(() =>
    loadData(STORAGE.equipment, initialEquipment),
  );
  const [tariff, setTariff] = useState(() => {
    const storedRate = loadData(STORAGE.tariff, 8);
    return Math.max(0, Number(storedRate) || 0);
  });

  const [period, setPeriod] = useState("daily");
  const [buildingFilter, setBuildingFilter] = useState("all");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formError, setFormError] = useState("");
  const [wattageWarning, setWattageWarning] = useState(null);
  const [pendingEquipment, setPendingEquipment] = useState(null);

  const [managementForm, setManagementForm] = useState("");
  const [notice, setNotice] = useState("");
  const [profileDraft, setProfileDraft] = useState(profile);

  const [buildingDraft, setBuildingDraft] = useState({
    name: "",
    code: "",
  });

  const [departmentDraft, setDepartmentDraft] = useState({
    name: "",
    buildingId: "",
  });

  const [equipmentForm, setEquipmentForm] = useState({
    name: "",
    category: "General",
    buildingId: buildings[0]?.id || "",
    departmentId: departments[0]?.id || "",
    watts: "",
    quantity: 1,
    hoursPerDay: 8,
    daysPerMonth: 30,
    status: "Active",
    reference: "",
  });

  useEffect(() => saveData(STORAGE.profile, profile), [profile]);
  useEffect(() => saveData(STORAGE.buildings, buildings), [buildings]);
  useEffect(() => saveData(STORAGE.departments, departments), [departments]);
  useEffect(() => saveData(STORAGE.equipment, equipment), [equipment]);
  useEffect(() => saveData(STORAGE.tariff, tariff), [tariff]);

  const activeEquipment = equipment.filter((item) => item.status === "Active");

  const dailyEnergy = activeEquipment.reduce(
    (sum, item) => sum + getDailyKwh(item),
    0,
  );

  const monthlyEnergy = activeEquipment.reduce(
    (sum, item) => sum + getMonthlyKwh(item),
    0,
  );

  const yearlyEnergy = activeEquipment.reduce(
    (sum, item) => sum + getDailyKwh(item) * 365,
    0,
  );

  const dailyCost = dailyEnergy * tariff;
  const monthlyCost = monthlyEnergy * tariff;
  const yearlyCost = yearlyEnergy * tariff;

  const filteredEquipment = useMemo(() => {
    return equipment.filter((item) => {
      const matchesSearch = `${item.name} ${item.id} ${item.category}`
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesBuilding =
        buildingFilter === "all" || item.buildingId === buildingFilter;

      const matchesDepartment =
        departmentFilter === "all" || item.departmentId === departmentFilter;

      return matchesSearch && matchesBuilding && matchesDepartment;
    });
  }, [equipment, search, buildingFilter, departmentFilter]);

  const buildingEnergy = buildings.map((building) => ({
    ...building,
    energy: activeEquipment
      .filter((item) => item.buildingId === building.id)
      .reduce((sum, item) => sum + getDailyKwh(item), 0),
  }));

  const departmentEnergy = departments.map((department) => ({
    ...department,
    energy: activeEquipment
      .filter((item) => item.departmentId === department.id)
      .reduce((sum, item) => sum + getDailyKwh(item), 0),
  }));

  const equipmentEnergy = activeEquipment
    .map((item) => ({
      ...item,
      energy: getDailyKwh(item),
    }))
    .sort((a, b) => b.energy - a.energy);

  const periodMultiplier =
    period === "daily" ? 1 : period === "monthly" ? 30 : 365;

  const periodLabel =
    period === "daily" ? "Daily" : period === "monthly" ? "Monthly" : "Yearly";

  function resetEquipmentForm() {
    setEquipmentForm({
      name: "",
      category: "General",
      buildingId: buildings[0]?.id || "",
      departmentId: departments[0]?.id || "",
      watts: "",
      quantity: 1,
      hoursPerDay: 8,
      daysPerMonth: 30,
      status: "Active",
      reference: "",
    });

    setEditingId(null);
    setFormError("");
    setWattageWarning(null);
    setPendingEquipment(null);
  }

  function openAddForm() {
    resetEquipmentForm();
    setShowForm(true);
  }

  function openEditForm(item) {
    setEquipmentForm({ ...item });
    setEditingId(item.id);
    setFormError("");
    setWattageWarning(null);
    setPendingEquipment(null);
    setShowForm(true);
  }

  function saveEquipment(record) {
    if (editingId) {
      setEquipment((current) =>
        current.map((item) => (item.id === editingId ? record : item)),
      );
    } else {
      setEquipment((current) => [
        ...current,
        {
          ...record,
          id: `EQ-${Date.now()}`,
        },
      ]);
    }

    setShowForm(false);
    resetEquipmentForm();
    setNotice("Equipment record saved successfully.");
  }

  function handleEquipmentSubmit(event) {
    event.preventDefault();

    const watts = Number(equipmentForm.watts);
    const quantity = Number(equipmentForm.quantity);
    const hours = Number(equipmentForm.hoursPerDay);
    const days = Number(equipmentForm.daysPerMonth);

    if (!equipmentForm.name.trim()) {
      setFormError("Please enter an equipment name.");
      return;
    }

    if (!Number.isFinite(watts) || watts <= 0 || watts > 100000) {
      setFormError(
        "Enter a valid wattage greater than 0 and not above 100,000 W.",
      );
      return;
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      setFormError("Quantity must be a whole number of at least 1.");
      return;
    }

    if (!Number.isFinite(hours) || hours <= 0 || hours > 24) {
      setFormError("Operating hours must be more than 0 and no more than 24.");
      return;
    }

    if (!Number.isInteger(days) || days < 1 || days > 31) {
      setFormError("Operating days must be between 1 and 31.");
      return;
    }

    const record = {
      ...equipmentForm,
      name: equipmentForm.name.trim(),
      watts,
      quantity,
      hoursPerDay: hours,
      daysPerMonth: days,
    };

    const validation = validateApplianceWattage({
      applianceName: record.name,
      wattage: record.watts,
    });

    if (validation.status === "invalid") {
      setWattageWarning(validation);
      setFormError(validation.message);
      return;
    }

    if (
      validation.status === "warning" ||
      validation.status === "needs_review"
    ) {
      setWattageWarning(validation);
      setPendingEquipment(record);
      setFormError("");
      return;
    }

    setWattageWarning(null);
    setPendingEquipment(null);
    setFormError("");
    saveEquipment(record);
  }

  function confirmEquipment() {
    if (!pendingEquipment) return;

    const record = pendingEquipment;

    setPendingEquipment(null);
    setWattageWarning(null);
    setFormError("");

    saveEquipment(record);
  }

  function deleteEquipment(id) {
    const confirmed = window.confirm("Delete this equipment record?");

    if (!confirmed) return;

    setEquipment((current) => current.filter((item) => item.id !== id));
  }

  function getBuildingName(id) {
    if (id === "shared") return "Hospital-wide";

    return buildings.find((item) => item.id === id)?.name || "Unassigned";
  }

  function getDepartmentName(id) {
    return departments.find((item) => item.id === id)?.name || "Unassigned";
  }

  function saveProfile(event) {
    event.preventDefault();

    setProfile({
      ...profileDraft,
      beds: Number(profileDraft.beds) || 0,
    });

    setManagementForm("");
    setNotice("Hospital profile saved.");
  }

  function addBuilding(event) {
    event.preventDefault();

    const record = {
      ...buildingDraft,
      id: `building-${Date.now()}`,
    };

    setBuildings((current) => [...current, record]);
    setBuildingDraft({ name: "", code: "" });
    setManagementForm("");
    setNotice("Building added.");
  }

  function removeBuilding(id) {
    setBuildings((current) => current.filter((item) => item.id !== id));

    setDepartments((current) =>
      current.map((item) =>
        item.buildingId === id ? { ...item, buildingId: "shared" } : item,
      ),
    );

    setEquipment((current) =>
      current.map((item) =>
        item.buildingId === id ? { ...item, buildingId: "" } : item,
      ),
    );

    setNotice(
      "Building removed. Related records were kept and marked unassigned/shared.",
    );
  }

  function addDepartment(event) {
    event.preventDefault();

    const record = {
      ...departmentDraft,
      id: `department-${Date.now()}`,
    };

    setDepartments((current) => [...current, record]);
    setDepartmentDraft({ name: "", buildingId: "" });
    setManagementForm("");
    setNotice("Department added.");
  }

  function removeDepartment(id) {
    setDepartments((current) => current.filter((item) => item.id !== id));

    setEquipment((current) =>
      current.map((item) =>
        item.departmentId === id ? { ...item, departmentId: "" } : item,
      ),
    );

    setNotice("Department removed. Equipment was kept and marked unassigned.");
  }

  function exportReport() {
    const rows = [
      ["WattWise AI Hospital Energy Report"],
      ["Hospital", profile.name],
      ["Location", `${profile.city}, ${profile.state}`],
      ["Daily estimate (kWh)", dailyEnergy.toFixed(2)],
      ["Monthly estimate (kWh)", monthlyEnergy.toFixed(2)],
      ["Tariff (₹/kWh)", tariff],
      ["Estimated monthly cost (₹)", monthlyCost.toFixed(2)],
      [],
      [
        "Equipment ID",
        "Equipment",
        "Building",
        "Department",
        "Status",
        "Watts",
        "Quantity",
        "Hours/day",
        "Days/month",
        "Monthly kWh",
        "Validation",
      ],
      ...equipment.map((item) => [
        item.id,
        item.name,
        getBuildingName(item.buildingId),
        getDepartmentName(item.departmentId),
        item.status,
        item.watts,
        item.quantity,
        item.hoursPerDay,
        item.daysPerMonth,
        getMonthlyKwh(item).toFixed(2),
        getValidation(item).status,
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
      new Blob([csv], {
        type: "text/csv;charset=utf-8",
      }),
    );

    const link = document.createElement("a");
    link.href = url;
    link.download = "wattwise-hospital-energy-report.csv";
    link.click();

    URL.revokeObjectURL(url);
  }

  function resetDemoData() {
    Object.values(STORAGE).forEach((key) => localStorage.removeItem(key));

    setProfile(initialProfile);
    setProfileDraft(initialProfile);
    setBuildings(initialBuildings);
    setDepartments(initialDepartments);
    setEquipment(initialEquipment);
    setTariff(8);
    setNotice("Hospital demo data reset.");
  }

  function renderOverview() {
    return (
      <>
        <div className="hospital-page-heading">
          <div>
            <p className="hospital-eyebrow">HOSPITAL ENERGY MANAGEMENT</p>
            <h2>Hospital Overview</h2>
            <p>Monitor estimated energy consumption across your hospital.</p>
          </div>
          <span className="hospital-demo-label">DEMO DATA</span>
        </div>

        <div className="hospital-stats-grid">
          <StatCard
            label="Daily Energy"
            value={`${formatNumber(dailyEnergy)} kWh`}
            detail="Estimated per day"
            icon="⚡"
          />
          <StatCard
            label="Monthly Energy"
            value={`${formatNumber(monthlyEnergy)} kWh`}
            detail="Based on equipment schedules"
            icon="▦"
          />
          <StatCard
            label="Daily Cost"
            value={`₹${formatNumber(dailyCost)}`}
            detail={`At ₹${tariff}/unit`}
            icon="₹"
          />
          <StatCard
            label="Monthly Cost"
            value={`₹${formatNumber(monthlyCost)}`}
            detail="Estimated energy charge"
            icon="◷"
          />
          <StatCard
            label="Buildings"
            value={buildings.length}
            detail="Registered buildings"
            icon="▥"
          />
          <StatCard
            label="Departments"
            value={departments.length}
            detail="Registered departments"
            icon="▤"
          />
        </div>

        <div className="hospital-content-grid">
          <section className="hospital-panel hospital-panel-wide">
            <div className="hospital-panel-heading">
              <div>
                <h3>Building-wise energy</h3>
                <p>Estimated daily consumption</p>
              </div>
              <button
                className="hospital-text-button"
                onClick={() => setActiveSection("analytics")}
              >
                View analytics →
              </button>
            </div>

            {buildingEnergy.map((item) => (
              <ProgressBar
                key={item.id}
                label={item.name}
                value={item.energy}
                total={dailyEnergy}
              />
            ))}
          </section>

          <section className="hospital-panel">
            <div className="hospital-panel-heading">
              <div>
                <h3>Equipment summary</h3>
                <p>Current registered records</p>
              </div>
            </div>

            <div className="hospital-summary-number">{equipment.length}</div>
            <p className="hospital-muted">Equipment records</p>

            <div className="hospital-summary-number">
              {activeEquipment.length}
            </div>
            <p className="hospital-muted">Active equipment records</p>

            <button
              className="hospital-primary-button hospital-full-button"
              onClick={() => setActiveSection("equipment")}
            >
              Manage equipment
            </button>
          </section>
        </div>

        <section className="hospital-panel">
          <div className="hospital-panel-heading">
            <div>
              <h3>Department-wise energy</h3>
              <p>Estimated daily consumption by department</p>
            </div>
          </div>

          <div className="hospital-department-grid">
            {departmentEnergy.map((item) => (
              <div className="hospital-mini-card" key={item.id}>
                <span>{item.name}</span>
                <strong>{formatNumber(item.energy)} kWh</strong>
              </div>
            ))}
          </div>
        </section>
      </>
    );
  }

  function renderEquipment() {
    return (
      <>
        <div className="hospital-page-heading">
          <div>
            <p className="hospital-eyebrow">STEP 12</p>
            <h2>Medical Equipment Management</h2>
            <p>
              Add equipment, validate wattage and estimate electricity
              consumption.
            </p>
          </div>

          <button className="hospital-primary-button" onClick={openAddForm}>
            + Add Equipment
          </button>
        </div>

        <div className="hospital-stats-grid hospital-stats-four">
          <StatCard
            label="Equipment Records"
            value={equipment.length}
            detail="All registered records"
            icon="⚕"
          />
          <StatCard
            label="Total Quantity"
            value={equipment.reduce(
              (sum, item) => sum + Number(item.quantity),
              0,
            )}
            detail="Total equipment units"
            icon="▦"
          />
          <StatCard
            label="Active Records"
            value={activeEquipment.length}
            detail="Included in estimates"
            icon="✓"
          />
          <StatCard
            label="Daily Energy"
            value={`${formatNumber(dailyEnergy)} kWh`}
            detail="Estimated consumption"
            icon="⚡"
          />
        </div>

        {showForm && (
          <section className="hospital-panel hospital-form-panel">
            <div className="hospital-panel-heading">
              <div>
                <h3>
                  {editingId ? "Edit Equipment" : "Add Medical Equipment"}
                </h3>
                <p>Enter equipment details and operating schedule.</p>
              </div>

              <button
                className="hospital-close-button"
                onClick={() => {
                  setShowForm(false);
                  resetEquipmentForm();
                }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleEquipmentSubmit}>
              <div className="hospital-form-grid">
                <label>
                  Equipment name
                  <input
                    value={equipmentForm.name}
                    onChange={(e) =>
                      setEquipmentForm({
                        ...equipmentForm,
                        name: e.target.value,
                      })
                    }
                    placeholder="e.g. Ventilator"
                  />
                </label>

                <label>
                  Category
                  <select
                    value={equipmentForm.category}
                    onChange={(e) =>
                      setEquipmentForm({
                        ...equipmentForm,
                        category: e.target.value,
                      })
                    }
                  >
                    {[
                      "General",
                      "Critical Care",
                      "HVAC",
                      "Lighting",
                      "Laboratory",
                      "Diagnostic",
                    ].map((value) => (
                      <option key={value}>{value}</option>
                    ))}
                  </select>
                </label>

                <label>
                  Building
                  <select
                    value={equipmentForm.buildingId}
                    onChange={(e) =>
                      setEquipmentForm({
                        ...equipmentForm,
                        buildingId: e.target.value,
                      })
                    }
                  >
                    {buildings.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Department
                  <select
                    value={equipmentForm.departmentId}
                    onChange={(e) =>
                      setEquipmentForm({
                        ...equipmentForm,
                        departmentId: e.target.value,
                      })
                    }
                  >
                    {departments.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Rated wattage (W)
                  <input
                    type="number"
                    min="1"
                    max="100000"
                    value={equipmentForm.watts}
                    onChange={(e) => {
                      setEquipmentForm({
                        ...equipmentForm,
                        watts: e.target.value,
                      });
                      setWattageWarning(null);
                      setPendingEquipment(null);
                    }}
                    placeholder="e.g. 300"
                  />
                  <small className="hospital-field-hint">
                    Use the manufacturer's rated power where available.
                  </small>
                </label>

                <label>
                  Quantity
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={equipmentForm.quantity}
                    onChange={(e) =>
                      setEquipmentForm({
                        ...equipmentForm,
                        quantity: e.target.value,
                      })
                    }
                  />
                </label>

                <label>
                  Operating hours per day
                  <input
                    type="number"
                    min="0.1"
                    max="24"
                    step="0.1"
                    value={equipmentForm.hoursPerDay}
                    onChange={(e) =>
                      setEquipmentForm({
                        ...equipmentForm,
                        hoursPerDay: e.target.value,
                      })
                    }
                  />
                </label>

                <label>
                  Operating days per month
                  <input
                    type="number"
                    min="1"
                    max="31"
                    step="1"
                    value={equipmentForm.daysPerMonth}
                    onChange={(e) =>
                      setEquipmentForm({
                        ...equipmentForm,
                        daysPerMonth: e.target.value,
                      })
                    }
                  />
                </label>

                <label>
                  Status
                  <select
                    value={equipmentForm.status}
                    onChange={(e) =>
                      setEquipmentForm({
                        ...equipmentForm,
                        status: e.target.value,
                      })
                    }
                  >
                    <option>Active</option>
                    <option>Inactive</option>
                    <option>Maintenance</option>
                  </select>
                </label>

                <label>
                  Manufacturer / model reference (optional)
                  <input
                    value={equipmentForm.reference}
                    onChange={(e) =>
                      setEquipmentForm({
                        ...equipmentForm,
                        reference: e.target.value,
                      })
                    }
                    placeholder="Model or specification reference"
                  />
                </label>
              </div>

              {equipmentForm.watts !== "" && (
                <div
                  className={`hospital-validation ${
                    wattageWarning?.status || "checking"
                  }`}
                >
                  <strong>
                    Wattage check:{" "}
                    {wattageWarning
                      ? wattageWarning.status.replace("_", " ").toUpperCase()
                      : "READY TO CHECK"}
                  </strong>

                  <p>
                    {wattageWarning
                      ? wattageWarning.message
                      : "The wattage will be checked when you save this equipment."}
                  </p>

                  {wattageWarning?.range && (
                    <p>
                      Suggested range: {wattageWarning.range.min} W –{" "}
                      {wattageWarning.range.max} W
                    </p>
                  )}

                  {pendingEquipment && (
                    <div className="hospital-validation-actions">
                      <p>
                        Please verify this value against the equipment
                        manufacturer's rated power before confirming.
                      </p>

                      <button
                        type="button"
                        className="hospital-primary-button"
                        onClick={confirmEquipment}
                      >
                        Confirm & Save Equipment
                      </button>
                    </div>
                  )}
                </div>
              )}

              {formError && <p className="hospital-error">{formError}</p>}

              <div className="hospital-form-actions">
                <button
                  type="button"
                  className="hospital-secondary-button"
                  onClick={() => {
                    setShowForm(false);
                    resetEquipmentForm();
                  }}
                >
                  Cancel
                </button>

                <button type="submit" className="hospital-primary-button">
                  Save Equipment
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="hospital-panel">
          <div className="hospital-panel-heading">
            <div>
              <h3>Equipment records</h3>
              <p>Search, filter, edit and remove equipment.</p>
            </div>
          </div>

          <div className="hospital-filter-row">
            <input
              className="hospital-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search equipment..."
            />

            <select
              value={buildingFilter}
              onChange={(e) => setBuildingFilter(e.target.value)}
            >
              <option value="all">All buildings</option>
              {buildings.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>

            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
            >
              <option value="all">All departments</option>
              {departments.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <div className="hospital-table-wrap">
            <table className="hospital-table">
              <thead>
                <tr>
                  <th>Equipment</th>
                  <th>Building / Department</th>
                  <th>Wattage</th>
                  <th>Quantity</th>
                  <th>Daily kWh</th>
                  <th>Validation</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredEquipment.map((item) => {
                  const validation = getValidation(item);

                  return (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.name}</strong>
                        <small>
                          {item.id} · {item.category}
                        </small>
                      </td>

                      <td>
                        {getBuildingName(item.buildingId)}
                        <small>{getDepartmentName(item.departmentId)}</small>
                      </td>

                      <td>{formatNumber(item.watts, 0)} W</td>
                      <td>{item.quantity}</td>
                      <td>{formatNumber(getDailyKwh(item))}</td>

                      <td>
                        <span
                          className={`hospital-status ${validation.status}`}
                        >
                          {validation.status.replace("_", " ")}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`hospital-status ${item.status.toLowerCase()}`}
                        >
                          {item.status}
                        </span>
                      </td>

                      <td>
                        <div className="hospital-actions">
                          <button onClick={() => openEditForm(item)}>
                            Edit
                          </button>
                          <button
                            className="hospital-delete-button"
                            onClick={() => deleteEquipment(item.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {filteredEquipment.length === 0 && (
                  <tr>
                    <td colSpan="8" className="hospital-empty">
                      No equipment records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <p className="hospital-note">
            Energy estimates use rated wattage × quantity × operating hours.
            Actual equipment power can vary.
          </p>
        </section>
      </>
    );
  }

  function renderAnalytics() {
    const buildingData = buildingEnergy.map((item) => ({
      name: item.name.replace(" ", "\n"),
      energy: item.energy,
    }));

    const departmentData = departmentEnergy.map((item) => ({
      name: item.name,
      energy: item.energy,
    }));

    const selectedEquipment = equipmentEnergy.filter((item) => {
      const matchesBuilding =
        buildingFilter === "all" || item.buildingId === buildingFilter;

      const matchesDepartment =
        departmentFilter === "all" || item.departmentId === departmentFilter;

      return matchesBuilding && matchesDepartment;
    });

    return (
      <>
        <div className="hospital-page-heading">
          <div>
            <p className="hospital-eyebrow">STEP 13</p>
            <h2>Energy Analytics</h2>
            <p>
              Explore estimated energy consumption across buildings, departments
              and equipment.
            </p>
          </div>
          <span className="hospital-demo-label">ESTIMATED DATA</span>
        </div>

        <div className="hospital-filter-row hospital-analytics-filters">
          <select value={period} onChange={(e) => setPeriod(e.target.value)}>
            <option value="daily">Daily</option>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </select>

          <select
            value={buildingFilter}
            onChange={(e) => setBuildingFilter(e.target.value)}
          >
            <option value="all">All buildings</option>
            {buildings.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>

          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
          >
            <option value="all">All departments</option>
            {departments.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        <div className="hospital-stats-grid hospital-stats-four">
          <StatCard
            label={`${periodLabel} Energy`}
            value={`${formatNumber(dailyEnergy * periodMultiplier)} kWh`}
            detail="Equipment-based estimate"
            icon="⚡"
          />
          <StatCard
            label="Active Equipment"
            value={activeEquipment.length}
            detail="Active records"
            icon="✓"
          />
          <StatCard
            label="Buildings"
            value={buildings.length}
            detail="Registered buildings"
            icon="▥"
          />
          <StatCard
            label="Departments"
            value={departments.length}
            detail="Registered departments"
            icon="▤"
          />
        </div>

        <section className="hospital-panel">
          <div className="hospital-panel-heading">
            <div>
              <h3>Consumption trend</h3>
              <p>Illustrative daily profile, scaled to the selected period.</p>
            </div>
            <span className="hospital-status estimated">Estimated</span>
          </div>

          <ChartBars
            data={[
              { label: "Mon", value: dailyEnergy * periodMultiplier * 0.88 },
              { label: "Tue", value: dailyEnergy * periodMultiplier * 0.95 },
              { label: "Wed", value: dailyEnergy * periodMultiplier * 0.92 },
              { label: "Thu", value: dailyEnergy * periodMultiplier * 1.05 },
              { label: "Fri", value: dailyEnergy * periodMultiplier * 1.1 },
              { label: "Sat", value: dailyEnergy * periodMultiplier * 0.82 },
              { label: "Sun", value: dailyEnergy * periodMultiplier * 0.78 },
            ]}
            labelKey="label"
            valueKey="value"
          />

          <p className="hospital-note">
            This is an illustrative profile, not measured historical data.
            Actual trend charts require dated meter readings.
          </p>
        </section>

        <div className="hospital-content-grid">
          <section className="hospital-panel">
            <div className="hospital-panel-heading">
              <div>
                <h3>Building breakdown</h3>
                <p>Estimated daily kWh</p>
              </div>
            </div>

            {buildingData.map((item) => (
              <ProgressBar
                key={item.name}
                label={item.name.replace("\n", " ")}
                value={item.energy}
                total={dailyEnergy}
              />
            ))}
          </section>

          <section className="hospital-panel">
            <div className="hospital-panel-heading">
              <div>
                <h3>Department breakdown</h3>
                <p>Estimated daily kWh</p>
              </div>
            </div>

            {departmentData.map((item) => (
              <ProgressBar
                key={item.name}
                label={item.name}
                value={item.energy}
                total={dailyEnergy}
              />
            ))}
          </section>
        </div>

        <section className="hospital-panel">
          <div className="hospital-panel-heading">
            <div>
              <h3>Equipment breakdown</h3>
              <p>Highest estimated daily consumption first</p>
            </div>
          </div>

          {selectedEquipment.map((item) => (
            <ProgressBar
              key={item.id}
              label={item.name}
              value={item.energy}
              total={dailyEnergy}
            />
          ))}

          {selectedEquipment.length === 0 && (
            <p className="hospital-empty">No matching equipment.</p>
          )}
        </section>
      </>
    );
  }

  function renderCost() {
    return (
      <>
        <div className="hospital-page-heading">
          <div>
            <p className="hospital-eyebrow">STEP 14</p>
            <h2>Cost & Bill Forecast</h2>
            <p>Estimate electricity expenses using your configurable tariff.</p>
          </div>
          <span className="hospital-demo-label">ESTIMATES ONLY</span>
        </div>

        <section className="hospital-panel hospital-tariff-panel">
          <div>
            <h3>Electricity tariff settings</h3>
            <p>Set your demo electricity price per unit (1 unit = 1 kWh).</p>
          </div>

          <label className="hospital-tariff-input">
            <span>₹ per unit</span>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={tariff}
              onChange={(e) => setTariff(Math.max(0, Number(e.target.value)))}
            />
          </label>
        </section>

        <div className="hospital-stats-grid">
          <StatCard
            label="Daily Cost"
            value={`₹${formatNumber(dailyCost)}`}
            detail={`${formatNumber(dailyEnergy)} kWh × tariff`}
            icon="₹"
          />
          <StatCard
            label="Monthly Forecast"
            value={`₹${formatNumber(monthlyCost)}`}
            detail={`${formatNumber(monthlyEnergy)} kWh`}
            icon="▦"
          />
          <StatCard
            label="Yearly Forecast"
            value={`₹${formatNumber(yearlyCost, 0)}`}
            detail={`${formatNumber(yearlyEnergy, 0)} kWh`}
            icon="◷"
          />
          <StatCard
            label="Tariff"
            value={`₹${formatNumber(tariff, 2)}`}
            detail="Per kWh / unit"
            icon="⚡"
          />
        </div>

        <section className="hospital-panel">
          <div className="hospital-panel-heading">
            <div>
              <h3>Monthly cost projection</h3>
              <p>Illustrative forecast assuming a consistent daily load.</p>
            </div>
          </div>

          <ChartBars
            data={Array.from({ length: 12 }, (_, index) => ({
              month: [
                "Jan",
                "Feb",
                "Mar",
                "Apr",
                "May",
                "Jun",
                "Jul",
                "Aug",
                "Sep",
                "Oct",
                "Nov",
                "Dec",
              ][index],
              cost: monthlyCost,
            }))}
            labelKey="month"
            valueKey="cost"
            suffix="₹"
          />
        </section>

        <div className="hospital-content-grid">
          <section className="hospital-panel">
            <div className="hospital-panel-heading">
              <div>
                <h3>Building-wise cost</h3>
                <p>Estimated daily energy charges</p>
              </div>
            </div>

            {buildingEnergy.map((item) => (
              <ProgressBar
                key={item.id}
                label={item.name}
                value={item.energy * tariff}
                total={dailyCost}
                suffix="₹"
              />
            ))}
          </section>

          <section className="hospital-panel">
            <div className="hospital-panel-heading">
              <div>
                <h3>Department-wise cost</h3>
                <p>Estimated daily energy charges</p>
              </div>
            </div>

            {departmentEnergy.map((item) => (
              <ProgressBar
                key={item.id}
                label={item.name}
                value={item.energy * tariff}
                total={dailyCost}
                suffix="₹"
              />
            ))}
          </section>
        </div>

        <section className="hospital-panel">
          <div className="hospital-panel-heading">
            <div>
              <h3>Compare with actual electricity bill</h3>
              <p>
                Enter an uploaded bill amount to compare it with the monthly
                estimate.
              </p>
            </div>
          </div>

          <ActualBillComparison estimated={monthlyCost} />

          <p className="hospital-note">
            This comparison is indicative. Differences may result from billing
            periods, fixed charges, demand charges, taxes or tariff structures.
          </p>
        </section>
      </>
    );
  }

  function renderPeak() {
    const hourlyProfile = [
      { time: "12 AM", factor: 0.55 },
      { time: "4 AM", factor: 0.5 },
      { time: "8 AM", factor: 0.68 },
      { time: "10 AM", factor: 0.78 },
      { time: "12 PM", factor: 0.9 },
      { time: "2 PM", factor: 1 },
      { time: "4 PM", factor: 0.94 },
      { time: "6 PM", factor: 0.82 },
      { time: "8 PM", factor: 0.7 },
      { time: "10 PM", factor: 0.6 },
    ];

    const hourlyData = hourlyProfile.map((item) => ({
      ...item,
      demand: (dailyEnergy * item.factor) / 24,
    }));

    const peak = Math.max(...hourlyData.map((item) => item.demand), 0);

    const average = hourlyData.length
      ? hourlyData.reduce((sum, item) => sum + item.demand, 0) /
        hourlyData.length
      : 0;

    const peakPeriod =
      hourlyData.find((item) => item.demand === peak)?.time || "N/A";

    return (
      <>
        <div className="hospital-page-heading">
          <div>
            <p className="hospital-eyebrow">STEP 15</p>
            <h2>Peak Usage Analysis</h2>
            <p>
              Explore estimated demand patterns and identify periods for further
              investigation.
            </p>
          </div>
          <span className="hospital-demo-label">ILLUSTRATIVE PROFILE</span>
        </div>

        <div className="hospital-stats-grid">
          <StatCard
            label="Estimated Peak Profile"
            value={`${formatNumber(peak)} kWh/h`}
            detail="Calculated profile indicator, not measured kW"
            icon="⚡"
          />
          <StatCard
            label="Average Profile"
            value={`${formatNumber(average)} kWh/h`}
            detail="Across displayed sample points"
            icon="◷"
          />
          <StatCard
            label="Highest Sample Period"
            value={peakPeriod}
            detail="Illustrative profile"
            icon="⌁"
          />
          <StatCard
            label="Daily Energy"
            value={`${formatNumber(dailyEnergy)} kWh`}
            detail="Equipment schedule estimate"
            icon="▦"
          />
        </div>

        <section className="hospital-panel">
          <div className="hospital-panel-heading">
            <div>
              <h3>Hourly demand profile</h3>
              <p>Illustrative distribution based on daily estimated energy.</p>
            </div>
          </div>

          <ChartBars
            data={hourlyData}
            labelKey="time"
            valueKey="demand"
            suffix="kWh/h"
          />

          <p className="hospital-note">
            This profile distributes estimated daily energy across example time
            periods. It is not actual hourly meter demand and cannot identify a
            real peak demand charge.
          </p>
        </section>

        <div className="hospital-content-grid">
          <section className="hospital-panel">
            <div className="hospital-panel-heading">
              <div>
                <h3>Time-period comparison</h3>
                <p>Illustrative energy allocation</p>
              </div>
            </div>

            {[
              { name: "Night", factor: 0.25 },
              { name: "Morning", factor: 0.28 },
              { name: "Afternoon", factor: 0.27 },
              { name: "Evening", factor: 0.2 },
            ].map((item) => (
              <ProgressBar
                key={item.name}
                label={item.name}
                value={dailyEnergy * item.factor}
                total={dailyEnergy}
              />
            ))}
          </section>

          <section className="hospital-panel">
            <div className="hospital-panel-heading">
              <div>
                <h3>Building peak profile</h3>
                <p>Estimated daily energy contribution</p>
              </div>
            </div>

            {buildingEnergy.map((item) => (
              <ProgressBar
                key={item.id}
                label={item.name}
                value={item.energy}
                total={dailyEnergy}
              />
            ))}
          </section>
        </div>

        <section className="hospital-panel">
          <div className="hospital-panel-heading">
            <div>
              <h3>Department contribution</h3>
              <p>Estimated daily energy, not measured peak demand</p>
            </div>
          </div>

          {departmentEnergy
            .slice()
            .sort((a, b) => b.energy - a.energy)
            .map((item) => (
              <ProgressBar
                key={item.id}
                label={item.name}
                value={item.energy}
                total={dailyEnergy}
              />
            ))}
        </section>

        <div className="hospital-safety-note">
          <strong>Clinical safety:</strong> WattWise AI must never recommend
          switching off ventilators, patient monitors, life-support systems or
          other critical medical equipment. Peak analysis is for monitoring and
          human-reviewed planning only.
        </div>
      </>
    );
  }

  function renderProfile() {
    return (
      <section className="hospital-panel">
        <div className="hospital-panel-heading">
          <div>
            <h3>Hospital profile</h3>
            <p>Hospital identity, location and operating details</p>
          </div>

          {!managementForm && (
            <button
              className="hospital-secondary-button"
              onClick={() => {
                setProfileDraft(profile);
                setManagementForm("profile");
              }}
            >
              Edit profile
            </button>
          )}
        </div>

        {managementForm === "profile" ? (
          <form onSubmit={saveProfile}>
            <div className="hospital-form-grid">
              <label>
                Hospital name
                <input
                  value={profileDraft.name}
                  onChange={(e) =>
                    setProfileDraft({
                      ...profileDraft,
                      name: e.target.value,
                    })
                  }
                  required
                />
              </label>

              <label>
                Hospital type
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
                    "Multi-Speciality Hospital",
                    "General Hospital",
                    "Speciality Clinic",
                    "Teaching Hospital",
                    "Diagnostic Centre",
                    "Other",
                  ].map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>

              <label>
                City
                <input
                  value={profileDraft.city}
                  onChange={(e) =>
                    setProfileDraft({
                      ...profileDraft,
                      city: e.target.value,
                    })
                  }
                  required
                />
              </label>

              <label>
                State
                <input
                  value={profileDraft.state}
                  onChange={(e) =>
                    setProfileDraft({
                      ...profileDraft,
                      state: e.target.value,
                    })
                  }
                  required
                />
              </label>

              <label>
                Bed capacity
                <input
                  type="number"
                  min="0"
                  value={profileDraft.beds}
                  onChange={(e) =>
                    setProfileDraft({
                      ...profileDraft,
                      beds: e.target.value,
                    })
                  }
                />
              </label>

              <label>
                Operating schedule
                <input
                  value={profileDraft.schedule}
                  onChange={(e) =>
                    setProfileDraft({
                      ...profileDraft,
                      schedule: e.target.value,
                    })
                  }
                />
              </label>
            </div>

            <div className="hospital-form-actions">
              <button
                type="button"
                className="hospital-secondary-button"
                onClick={() => setManagementForm("")}
              >
                Cancel
              </button>
              <button className="hospital-primary-button">Save profile</button>
            </div>
          </form>
        ) : (
          <div className="hospital-profile-grid">
            {[
              ["Hospital name", profile.name],
              ["Type", profile.type],
              ["City", profile.city],
              ["State", profile.state],
              ["Bed capacity", profile.beds],
              ["Operating schedule", profile.schedule],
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
  }

  function renderBuildings() {
    return (
      <section className="hospital-panel">
        <div className="hospital-panel-heading">
          <div>
            <h3>Building management</h3>
            <p>Manage hospital buildings and diagnostic blocks</p>
          </div>

          <button
            className="hospital-primary-button"
            onClick={() =>
              setManagementForm(managementForm === "building" ? "" : "building")
            }
          >
            {managementForm === "building" ? "Cancel" : "+ Add building"}
          </button>
        </div>

        {managementForm === "building" && (
          <form className="hospital-management-form" onSubmit={addBuilding}>
            <label>
              Building name
              <input
                value={buildingDraft.name}
                onChange={(e) =>
                  setBuildingDraft({
                    ...buildingDraft,
                    name: e.target.value,
                  })
                }
                required
              />
            </label>

            <label>
              Building code
              <input
                value={buildingDraft.code}
                onChange={(e) =>
                  setBuildingDraft({
                    ...buildingDraft,
                    code: e.target.value,
                  })
                }
                placeholder="e.g. BLD-C"
              />
            </label>

            <button className="hospital-primary-button">Save building</button>
          </form>
        )}

        <div className="hospital-management-list">
          {buildings.map((item) => (
            <article key={item.id}>
              <div className="hospital-management-symbol">▦</div>

              <div className="hospital-management-copy">
                <strong>{item.name}</strong>
                <small>
                  {item.code || "No code"} ·{" "}
                  {
                    departments.filter(
                      (department) => department.buildingId === item.id,
                    ).length
                  }{" "}
                  departments ·{" "}
                  {
                    equipment.filter((entry) => entry.buildingId === item.id)
                      .length
                  }{" "}
                  equipment records
                </small>
              </div>

              <button
                className="hospital-delete-button"
                onClick={() => removeBuilding(item.id)}
              >
                Remove
              </button>
            </article>
          ))}

          {buildings.length === 0 && (
            <p className="hospital-empty">
              No buildings registered. Add a building to organize departments.
            </p>
          )}
        </div>
      </section>
    );
  }

  function renderDepartments() {
    return (
      <section className="hospital-panel">
        <div className="hospital-panel-heading">
          <div>
            <h3>Department management</h3>
            <p>Group equipment by clinical and support departments</p>
          </div>

          <button
            className="hospital-primary-button"
            onClick={() =>
              setManagementForm(
                managementForm === "department" ? "" : "department",
              )
            }
          >
            {managementForm === "department" ? "Cancel" : "+ Add department"}
          </button>
        </div>

        {managementForm === "department" && (
          <form className="hospital-management-form" onSubmit={addDepartment}>
            <label>
              Department name
              <input
                value={departmentDraft.name}
                onChange={(e) =>
                  setDepartmentDraft({
                    ...departmentDraft,
                    name: e.target.value,
                  })
                }
                required
              />
            </label>

            <label>
              Building
              <select
                value={departmentDraft.buildingId}
                onChange={(e) =>
                  setDepartmentDraft({
                    ...departmentDraft,
                    buildingId: e.target.value,
                  })
                }
              >
                <option value="shared">Shared / hospital-wide</option>
                {buildings.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>

            <button className="hospital-primary-button">Save department</button>
          </form>
        )}

        <div className="hospital-management-list">
          {departments.map((item) => (
            <article key={item.id}>
              <div className="hospital-management-symbol">▤</div>

              <div className="hospital-management-copy">
                <strong>{item.name}</strong>
                <small>
                  {getBuildingName(item.buildingId)} ·{" "}
                  {
                    equipment.filter((entry) => entry.departmentId === item.id)
                      .length
                  }{" "}
                  equipment records
                </small>
              </div>

              <button
                className="hospital-delete-button"
                onClick={() => removeDepartment(item.id)}
              >
                Remove
              </button>
            </article>
          ))}

          {departments.length === 0 && (
            <p className="hospital-empty">
              No departments registered. Add a department to classify equipment.
            </p>
          )}
        </div>
      </section>
    );
  }

  function renderInsights() {
    const top = equipmentEnergy[0];

    const maintenanceCount = equipment.filter(
      (item) => item.status === "Maintenance",
    ).length;

    const inactiveCount = equipment.filter(
      (item) => item.status === "Inactive",
    ).length;

    return (
      <section className="hospital-panel">
        <h3>Hospital energy insights</h3>
        <p className="hospital-muted">
          Rule-based observations from your equipment register.
        </p>

        <div className="hospital-insight">
          <strong>Largest modeled energy load</strong>
          <p>
            {top
              ? `${top.name} uses an estimated ${formatNumber(
                  getMonthlyKwh(top),
                )} kWh per month across ${top.quantity} unit(s).`
              : "Add equipment to see usage insights."}
          </p>
        </div>

        <div className="hospital-insight">
          <strong>Equipment status review</strong>
          <p>
            {maintenanceCount} record(s) marked for maintenance and{" "}
            {inactiveCount} inactive record(s). Only active equipment is
            included in the energy totals.
          </p>
        </div>

        <div className="hospital-insight">
          <strong>Estimate accuracy</strong>
          <p>
            Compare rated power, operating schedules, and model details with
            equipment labels and actual bills.
          </p>
        </div>

        <div className="hospital-safety-note">
          <strong>Patient safety:</strong> These insights do not make
          operational decisions. Never switch off or change settings on
          life-support, monitoring, refrigeration, or other critical equipment
          based on dashboard estimates.
        </div>

        <p className="hospital-note">
          Demonstration rules only; no external AI model or live meter is
          connected.
        </p>
      </section>
    );
  }

  function renderRecommendations() {
    const recommendations = [
      [
        "Review non-clinical schedules",
        "Align lighting and office equipment schedules with occupancy where it does not affect clinical care.",
      ],
      [
        "Check HVAC maintenance",
        "Review filters and service schedules; use approved clinical temperature and ventilation requirements.",
      ],
      [
        "Track equipment at department level",
        "Assign every record to the correct building and department to make estimates easier to review.",
      ],
      [
        "Compare estimates with bills",
        "Use utility bills and meter readings to check modeled costs and identify where more data is needed.",
      ],
      [
        "Keep critical care protected",
        "Do not reduce or interrupt life-support, patient monitoring, sterilization, or other clinical equipment to pursue energy savings.",
      ],
    ];

    return (
      <section className="hospital-panel">
        <h3>Smart recommendations</h3>
        <p className="hospital-muted">
          Human-reviewed facility planning suggestions.
        </p>

        {recommendations.map(([title, body]) => (
          <div className="hospital-insight" key={title}>
            <strong>{title}</strong>
            <p>{body}</p>
          </div>
        ))}

        <div className="hospital-safety-note">
          Any operational change must be reviewed by qualified hospital
          facilities and clinical staff first.
        </div>
      </section>
    );
  }

  function renderReports() {
    return (
      <section className="hospital-panel">
        <h3>Reports & export</h3>
        <p className="hospital-muted">
          Export current hospital profile, equipment register and modeled cost
          summary.
        </p>

        <div className="hospital-report-card">
          <div>
            <strong>Hospital energy summary</strong>
            <p>
              {buildings.length} buildings · {departments.length} departments ·{" "}
              {equipment.length} equipment records
            </p>
            <small>
              {formatNumber(monthlyEnergy)} kWh estimated monthly use · ₹
              {formatNumber(monthlyCost)} estimated cost
            </small>
          </div>

          <button className="hospital-primary-button" onClick={exportReport}>
            ↓ Download CSV
          </button>
        </div>

        <p className="hospital-note">
          Export includes demo inputs and estimates; it is not a utility
          statement or clinical operations report.
        </p>
      </section>
    );
  }

  function renderSettings() {
    return (
      <section className="hospital-panel">
        <h3>Dashboard settings</h3>
        <p className="hospital-muted">
          Manage the local demo tariff and saved hospital data.
        </p>

        <label className="hospital-tariff-input hospital-settings-rate">
          <span>Default tariff (₹ per kWh)</span>
          <input
            type="number"
            min="0"
            step="0.01"
            value={tariff}
            onChange={(e) =>
              setTariff(Math.max(0, Number(e.target.value) || 0))
            }
          />
        </label>

        <div className="hospital-insight">
          <strong>Local storage</strong>
          <p>
            Profile, buildings, departments, equipment and tariff are saved in
            this browser on this device.
          </p>
        </div>

        <button className="hospital-reset-button" onClick={resetDemoData}>
          Reset hospital demo data
        </button>
      </section>
    );
  }

  const currentItem =
    menuItems.find((item) => item.id === activeSection) || menuItems[0];

  return (
    <div className="hospital-dashboard">
      <aside className="hospital-sidebar">
        <div className="hospital-brand">
          <div className="hospital-brand-mark">W</div>
          <div>
            <strong>
              WattWise <span>AI</span>
            </strong>
            <small>HOSPITAL ENERGY</small>
          </div>
        </div>

        <div className="hospital-sidebar-label">WORKSPACE</div>

        <nav className="hospital-navigation">
          {menuItems.map((item) => (
            <button
              key={item.id}
              className={activeSection === item.id ? "active" : ""}
              onClick={() => {
                setActiveSection(item.id);
                setSearch("");
                setBuildingFilter("all");
                setDepartmentFilter("all");
                setShowForm(false);
                setWattageWarning(null);
                setPendingEquipment(null);
                setFormError("");
              }}
            >
              <span className="hospital-nav-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="hospital-sidebar-footer">
          <span className="hospital-online-dot" />
          Demo mode active
        </div>

        <button className="hospital-home-button" onClick={() => navigate("/")}>
          ← Back to home
        </button>
      </aside>

      <main className="hospital-main">
        <header className="hospital-topbar">
          <div>
            <span className="hospital-topbar-label">HOSPITAL WORKSPACE</span>
            <h1>{currentItem.label}</h1>
          </div>

          <div className="hospital-user">
            <div className="hospital-user-avatar">H</div>
            <div>
              <strong>Hospital Admin</strong>
              <small>{profile.name}</small>
            </div>
          </div>
        </header>

        <div className="hospital-main-content">
          {notice && (
            <div className="hospital-notice" role="status">
              {notice}
              <button
                onClick={() => setNotice("")}
                aria-label="Dismiss notification"
              >
                ×
              </button>
            </div>
          )}

          {activeSection === "overview" && renderOverview()}
          {activeSection === "profile" && renderProfile()}
          {activeSection === "buildings" && renderBuildings()}
          {activeSection === "departments" && renderDepartments()}
          {activeSection === "equipment" && renderEquipment()}
          {activeSection === "analytics" && renderAnalytics()}
          {activeSection === "cost" && renderCost()}
          {activeSection === "peak" && renderPeak()}
          {activeSection === "insights" && renderInsights()}
          {activeSection === "recommendations" && renderRecommendations()}
          {activeSection === "reports" && renderReports()}
          {activeSection === "settings" && renderSettings()}
        </div>
      </main>
    </div>
  );
}

function ActualBillComparison({ estimated }) {
  const [actual, setActual] = useState("");

  const actualValue = Number(actual);
  const difference = actual === "" ? null : actualValue - estimated;

  return (
    <div className="hospital-bill-comparison">
      <label>
        Actual bill amount (₹)
        <input
          type="number"
          min="0"
          step="0.01"
          value={actual}
          onChange={(event) => setActual(event.target.value)}
          placeholder="Enter amount from your electricity bill"
        />
      </label>

      <div className="hospital-comparison-results">
        <div>
          <span>Estimated bill</span>
          <strong>₹{formatNumber(estimated)}</strong>
        </div>

        <div>
          <span>Actual bill</span>
          <strong>
            {actual === "" ? "Not entered" : `₹${formatNumber(actualValue)}`}
          </strong>
        </div>

        {difference !== null && (
          <div>
            <span>Difference</span>
            <strong
              className={
                difference > 0
                  ? "hospital-cost-higher"
                  : difference < 0
                    ? "hospital-cost-lower"
                    : ""
              }
            >
              {difference > 0 ? "+" : ""}₹{formatNumber(difference)}
            </strong>
          </div>
        )}
      </div>
    </div>
  );
}

export default HospitalDashboard;
