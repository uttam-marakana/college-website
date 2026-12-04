import { site } from './site';

// Institutional details that staff can edit in the admin (Site settings).
// The values in src/config/site.js are the defaults, used until a setting is saved.
export function defaultSettings() {
  return {
    name: site.name,
    tagline: site.tagline,
    affiliation: site.affiliation,
    city: site.city,
    state: site.state,
    description: site.description,
    address: site.address,
    phone: site.phone,
    mobile: site.mobile,
    email: site.email,
    mapEmbed: site.mapEmbed,
    overview: site.overview,
    facilities: site.facilities,
    campuses: site.campuses,
    social: site.social,
    chairman: site.management.chairman,
    chairmanRole: site.management.chairmanRole,
    qualifications: site.management.qualifications,
    network: site.management.network,
    history: site.about.history,
    mission: site.about.mission,
    vision: site.about.vision,
  };
}

const isEmpty = (value) =>
  value == null || (typeof value === 'string' && value.trim() === '') || (Array.isArray(value) && value.length === 0);

// Saved values replace the defaults. An empty saved field keeps the default, so a blank field can't remove the address or phone.
export function mergeSettings(stored) {
  const defaults = defaultSettings();
  if (!stored) return defaults;
  const merged = { ...defaults };
  for (const key of Object.keys(defaults)) {
    if (!isEmpty(stored[key])) merged[key] = stored[key];
  }
  return merged;
}
