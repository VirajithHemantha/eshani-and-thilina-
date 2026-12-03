/**
 * Shared wedding configuration.
 * Used by both the invitation (App.tsx) and the admin link generator (Admin.tsx),
 * so bride/groom names only need to be changed here.
 */
export const INVITATION = {
  couple: {
    bride: "සචිනි",
    groom: "කසුන්",
    brideFull: "සචිනි නෙත්මි දිසානායක",
    groomFull: "කසුන් තරංග බණ්ඩාර",
  },
  date: {
    displayNumeric: "19 . 03 . 2027",
    displayLong: "වර්ෂ 2027 ක් වූ මාර්තු මස 19 වන දින",
    countdownTarget: "2027-03-19T10:10:00+05:30",
  },
  time: {
    ceremonyStart: "පෙ.ව. 10:10",
    ceremonyEnd: "ප.ව. 3:30",
    registration: "පෙ.ව. 10:45",
    welcome: "පෙ.ව. 9:30",
  },
  venue: {
    name: "Grandeeza Hotel",
    city: "Negombo",
    mapQuery: "Grandeeza Hotel, Negombo",
    googleMapsLink: "https://maps.app.goo.gl/oFXbL74vBvHcvBX69",
  },
  rsvpContacts: [],
} as const;

/**
 * Google Apps Script Web App URL (see code.gs).
 * After deploying code.gs, paste the "/exec" URL here.
 */
export const GOOGLE_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbzCINsyAumPyki71WxtG7nonDqL1on2gD21n7uU9z1XAKBRkyXWbzK8OCtiShy53NhBog/exec";
