export const COUNTRIES = [
  { label: "Zimbabwe", value: "ZW" },
  { label: "South Africa", value: "ZA" },
  { label: "Botswana", value: "BW" },
  { label: "Zambia", value: "ZM" },
  { label: "Mozambique", value: "MZ" },
  { label: "Namibia", value: "NA" },
  { label: "Malawi", value: "MW" },
  { label: "United Kingdom", value: "GB" },
  { label: "United States", value: "US" },
  { label: "Canada", value: "CA" },
  { label: "Australia", value: "AU" },
  // You can add more countries as needed or use a library like 'world-countries'
].sort((a, b) => (a.label === "Zimbabwe" ? -1 : b.label === "Zimbabwe" ? 1 : a.label.localeCompare(b.label)));