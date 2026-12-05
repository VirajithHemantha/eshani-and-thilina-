/**
 * Shared wedding configuration.
 * Used by both the invitation (App.tsx) and the admin link generator (Admin.tsx),
 * so bride/groom names only need to be changed here.
 */
export const INVITATION = {
  couple: {
    bride: "ඒෂානි",
    groom: "තිළිණ",
    brideFull: "ඒෂානි",
    groomFull: "තිළිණ",
  },
  parents: {
    brideFather: "ජයසේන හබරගොඩ",
    brideMother: "රමණි රත්නායක",
    groomFather: "ශාන්ත හෙට්ටිආරච්චි",
    groomMother: "ශ්‍රියානි හෙට්ටිආරච්චි",
  },
  date: {
    displayNumeric: "27 . 01 . 2027",
    displayLong: "වර්ෂ 2027 ක් වූ ජනවාරි මස 27 වන දින",
    countdownTarget: "2027-01-27T16:21:00+05:30",
  },
  time: {
    ceremonyStart: "සවස 4.21",
    registration: "සවස 6.17",
    reception: "සවස 6.00",
  },
  venue: {
    name: "Wet Water Resort @ Grand Lotus Ballroom",
    city: "ගම්පහ",
    mapQuery: "Wet Water Resort, Gampaha",
    googleMapsLink: "https://www.google.com/maps/search/?api=1&query=Wet+Water+Resort+Gampaha",
  },
  rsvpContacts: [],
} as const;

/**
 * Google Apps Script Web App URL (see code.gs).
 * After deploying code.gs, paste the "/exec" URL here.
 */
export const GOOGLE_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbzCINsyAumPyki71WxtG7nonDqL1on2gD21n7uU9z1XAKBRkyXWbzK8OCtiShy53NhBog/exec";
