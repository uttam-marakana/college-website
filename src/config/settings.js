import { site, navItems, footerInformation, footerCompliance } from './site';
import { mergeDefaults } from './mergeDefaults';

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
    navItems,
    footerInformation,
    footerCompliance,
    seoPages: [],
  };
}

// Saved values replace the defaults; empty saved fields keep the default.
export function mergeSettings(stored) {
  return mergeDefaults(stored, defaultSettings());
}
