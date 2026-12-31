
// WattWise AI - Common Appliance Wattage Validation System

// 1. Predefined wattage ranges (in watts)
const applianceRanges = {
  laptop: { min: 20, max: 240 },
  "laptop charger": { min: 20, max: 240 },
  fan: { min: 25, max: 100 },
  "ceiling fan": { min: 25, max: 100 },
  "led bulb": { min: 3, max: 30 },
  "led light": { min: 3, max: 30 },
  television: { min: 30, max: 300 },
  tv: { min: 30, max: 300 },
  refrigerator: { min: 50, max: 500 },
  fridge: { min: 50, max: 500 },
  "air conditioner": { min: 500, max: 3500 },
  ac: { min: 500, max: 3500 },
  "washing machine": { min: 300, max: 2000 },
  computer: { min: 50, max: 500 },
  desktop: { min: 100, max: 800 },
  "mobile charger": { min: 5, max: 100 },
  "ev charger": { min: 500, max: 11000 }
}

// 2. Common validation function
export function validateApplianceWattage({
  applianceName,
  wattage,
  manufacturerSpec = null
}) {
  const name = String(applianceName || "").trim().toLowerCase();
  const watts = Number(wattage);

  // Check whether the entered wattage is valid
  if (!name || !Number.isFinite(watts) || watts <= 0) {
    return {
      status: "invalid",
      message: "Enter a valid appliance name and wattage greater than zero.",
      range: null,
      source: null
    };
  }

  // 3. Manufacturer specification has priority
  if (manufacturerSpec) {
    let min = Number(manufacturerSpec.min);
    let max = Number(manufacturerSpec.max);

    // A single rated wattage can also be provided
    if (
      Number.isFinite(Number(manufacturerSpec.watts)) &&
      manufacturerSpec.watts > 0
    ) {
      const ratedWatts = Number(manufacturerSpec.watts);
      min = ratedWatts * 0.8;
      max = ratedWatts * 1.2;
    }

    if (
      Number.isFinite(min) &&
      Number.isFinite(max) &&
      min > 0 &&
      max >= min
    ) {
      const isValid = watts >= min && watts <= max;

      return {
        status: isValid ? "valid" : "warning",
        message: isValid
          ? "Wattage is within the manufacturer specification range."
          : "Wattage differs from the manufacturer specification. Please check it.",
        range: { min, max },
        source: manufacturerSpec.source || "Manufacturer specification"
      };
    }
  }

  // 4. Check predefined appliance range
  const range = applianceRanges[name];

  if (!range) {
    return {
      status: "needs_review",
      message: "No reference range found. Please check the appliance label or specifications.",
      range: null,
      source: "No reference data available"
    };
  }

  const isWithinRange =
    watts >= range.min && watts <= range.max;

  // 5. Return validation result
  return {
    status: isWithinRange ? "valid" : "warning",
    message: isWithinRange
      ? "Entered wattage is within the estimated reference range."
      : "Entered wattage is outside the estimated reference range. Please confirm or correct it.",
    range,
    source: "Predefined estimated range"
  };
}
