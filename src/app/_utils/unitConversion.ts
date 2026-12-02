export type UnitCategoryId = "length" | "weight" | "temperature" | "area" | "volume" | "speed" | "data" | "time";

export interface UnitDefinition {
  id: string;
  name: string;
  symbol: string;
  /**
   * Linear units: how many base units one of this unit is.
   * Temperature uses toBase/fromBase instead (offsets, not just factors).
   */
  factor?: number;
  toBase?: (value: number) => number;
  fromBase?: (value: number) => number;
}

export interface UnitCategory {
  id: UnitCategoryId;
  label: string;
  /** Whether negative values make sense (only temperature). */
  allowsNegative: boolean;
  units: UnitDefinition[];
  defaultFrom: string;
  defaultTo: string;
}

export const UNIT_CATEGORIES: UnitCategory[] = [
  {
    id: "length",
    label: "Length",
    allowsNegative: false,
    defaultFrom: "km",
    defaultTo: "mi",
    units: [
      { id: "mm", name: "Millimeter", symbol: "mm", factor: 0.001 },
      { id: "cm", name: "Centimeter", symbol: "cm", factor: 0.01 },
      { id: "m", name: "Meter", symbol: "m", factor: 1 },
      { id: "km", name: "Kilometer", symbol: "km", factor: 1000 },
      { id: "in", name: "Inch", symbol: "in", factor: 0.0254 },
      { id: "ft", name: "Foot", symbol: "ft", factor: 0.3048 },
      { id: "yd", name: "Yard", symbol: "yd", factor: 0.9144 },
      { id: "mi", name: "Mile", symbol: "mi", factor: 1609.344 },
      { id: "nmi", name: "Nautical mile", symbol: "nmi", factor: 1852 },
    ],
  },
  {
    id: "weight",
    label: "Weight",
    allowsNegative: false,
    defaultFrom: "kg",
    defaultTo: "lb",
    units: [
      { id: "mg", name: "Milligram", symbol: "mg", factor: 0.000001 },
      { id: "g", name: "Gram", symbol: "g", factor: 0.001 },
      { id: "kg", name: "Kilogram", symbol: "kg", factor: 1 },
      { id: "t", name: "Metric ton", symbol: "t", factor: 1000 },
      { id: "oz", name: "Ounce", symbol: "oz", factor: 0.028349523125 },
      { id: "lb", name: "Pound", symbol: "lb", factor: 0.45359237 },
      { id: "st", name: "Stone", symbol: "st", factor: 6.35029318 },
    ],
  },
  {
    id: "temperature",
    label: "Temperature",
    allowsNegative: true,
    defaultFrom: "c",
    defaultTo: "f",
    units: [
      { id: "c", name: "Celsius", symbol: "°C", toBase: (value) => value, fromBase: (value) => value },
      {
        id: "f",
        name: "Fahrenheit",
        symbol: "°F",
        toBase: (value) => ((value - 32) * 5) / 9,
        fromBase: (value) => (value * 9) / 5 + 32,
      },
      { id: "k", name: "Kelvin", symbol: "K", toBase: (value) => value - 273.15, fromBase: (value) => value + 273.15 },
    ],
  },
  {
    id: "area",
    label: "Area",
    allowsNegative: false,
    defaultFrom: "m2",
    defaultTo: "ft2",
    units: [
      { id: "cm2", name: "Square centimeter", symbol: "cm²", factor: 0.0001 },
      { id: "m2", name: "Square meter", symbol: "m²", factor: 1 },
      { id: "km2", name: "Square kilometer", symbol: "km²", factor: 1_000_000 },
      { id: "ha", name: "Hectare", symbol: "ha", factor: 10_000 },
      { id: "in2", name: "Square inch", symbol: "in²", factor: 0.00064516 },
      { id: "ft2", name: "Square foot", symbol: "ft²", factor: 0.09290304 },
      { id: "ac", name: "Acre", symbol: "ac", factor: 4046.8564224 },
      { id: "mi2", name: "Square mile", symbol: "mi²", factor: 2_589_988.110336 },
    ],
  },
  {
    id: "volume",
    label: "Volume",
    allowsNegative: false,
    defaultFrom: "l",
    defaultTo: "gal",
    units: [
      { id: "ml", name: "Milliliter", symbol: "mL", factor: 0.001 },
      { id: "l", name: "Liter", symbol: "L", factor: 1 },
      { id: "m3", name: "Cubic meter", symbol: "m³", factor: 1000 },
      { id: "tsp", name: "Teaspoon (US)", symbol: "tsp", factor: 0.00492892159375 },
      { id: "tbsp", name: "Tablespoon (US)", symbol: "tbsp", factor: 0.0147867647825 },
      { id: "floz", name: "Fluid ounce (US)", symbol: "fl oz", factor: 0.0295735295625 },
      { id: "cup", name: "Cup (US)", symbol: "cup", factor: 0.2365882365 },
      { id: "gal", name: "Gallon (US)", symbol: "gal", factor: 3.785411784 },
    ],
  },
  {
    id: "speed",
    label: "Speed",
    allowsNegative: false,
    defaultFrom: "kmh",
    defaultTo: "mph",
    units: [
      { id: "ms", name: "Meter per second", symbol: "m/s", factor: 1 },
      { id: "kmh", name: "Kilometer per hour", symbol: "km/h", factor: 1 / 3.6 },
      { id: "mph", name: "Mile per hour", symbol: "mph", factor: 0.44704 },
      { id: "kn", name: "Knot", symbol: "kn", factor: 1852 / 3600 },
      { id: "fts", name: "Foot per second", symbol: "ft/s", factor: 0.3048 },
    ],
  },
  {
    id: "data",
    label: "Data",
    allowsNegative: false,
    defaultFrom: "gb",
    defaultTo: "mb",
    units: [
      { id: "bit", name: "Bit", symbol: "bit", factor: 0.125 },
      { id: "b", name: "Byte", symbol: "B", factor: 1 },
      { id: "kb", name: "Kilobyte", symbol: "KB", factor: 1e3 },
      { id: "mb", name: "Megabyte", symbol: "MB", factor: 1e6 },
      { id: "gb", name: "Gigabyte", symbol: "GB", factor: 1e9 },
      { id: "tb", name: "Terabyte", symbol: "TB", factor: 1e12 },
      { id: "kib", name: "Kibibyte", symbol: "KiB", factor: 1024 },
      { id: "mib", name: "Mebibyte", symbol: "MiB", factor: 1024 ** 2 },
      { id: "gib", name: "Gibibyte", symbol: "GiB", factor: 1024 ** 3 },
    ],
  },
  {
    id: "time",
    label: "Time",
    allowsNegative: false,
    defaultFrom: "h",
    defaultTo: "min",
    units: [
      { id: "ms", name: "Millisecond", symbol: "ms", factor: 0.001 },
      { id: "s", name: "Second", symbol: "s", factor: 1 },
      { id: "min", name: "Minute", symbol: "min", factor: 60 },
      { id: "h", name: "Hour", symbol: "h", factor: 3600 },
      { id: "d", name: "Day", symbol: "d", factor: 86_400 },
      { id: "wk", name: "Week", symbol: "wk", factor: 604_800 },
      { id: "mo", name: "Month (avg.)", symbol: "mo", factor: 2_629_746 },
      { id: "yr", name: "Year (avg.)", symbol: "yr", factor: 31_556_952 },
    ],
  },
];

export function getUnitCategory(id: UnitCategoryId): UnitCategory {
  return UNIT_CATEGORIES.find((category) => category.id === id) ?? UNIT_CATEGORIES[0];
}

export function getUnit(category: UnitCategory, unitId: string): UnitDefinition {
  return category.units.find((unit) => unit.id === unitId) ?? category.units[0];
}

export function convertUnit(value: number, from: UnitDefinition, to: UnitDefinition): number {
  if (from.id === to.id) return value;
  const base = from.toBase ? from.toBase(value) : value * (from.factor ?? 1);
  return to.fromBase ? to.fromBase(base) : base / (to.factor ?? 1);
}

/**
 * Rounds away floating-point noise (0.1 + 0.2 style) and keeps results readable:
 * up to `maxSignificant` significant digits, no trailing zeros.
 */
export function roundForDisplay(value: number, maxSignificant = 10): string {
  if (!Number.isFinite(value)) return "—";
  if (value === 0) return "0";
  const abs = Math.abs(value);
  if (abs >= 1e15 || abs < 1e-9) return value.toExponential(6).replace(/\.?0+e/, "e");
  const rounded = Number(value.toPrecision(maxSignificant));
  return String(rounded);
}
