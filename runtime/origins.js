// Shared public application navigation. No authentication or permission decisions here.
const brandRuntime = window.LR_RUNTIME || {};
function brandOrigin(key, fallback) {
  const value = brandRuntime[key];
  if (!value) return fallback;
  const url = new URL(value);
  if (url.protocol !== "https:" || url.username || url.password || url.origin !== value) {
    throw new Error("Invalid Lampas Runners origin: " + key);
  }
  return value;
}
const brandWww = brandOrigin("www", "https://www.lampasrunners.pt");
const brandCalendar = brandOrigin("calendar", "https://calendar.lampasrunners.pt");
const brandRegistrations = brandOrigin("registrations", "https://registrations.lampasrunners.pt");
const brandAdmin = brandOrigin("admin", "https://admin.lampasrunners.pt");
export { brandOrigin, brandWww, brandCalendar, brandRegistrations, brandAdmin };
