// universal site config

// format for date: MM-DD-YYYY - if it's single digit, add 0!
// format for time, military time: HH-MM

// general scav-stuff. when it starts and end
const startConfigDate = "12-28-2026";
const startConfigTime = "07-30";
const endConfigDate = "01-01-2027";
const endConfigTime = "17-00";

// after scav ends, true lets everyone still view the site (they can't submit answers).
// false sends everyone except admins to /scavover
const archiveMode = true

// in a challenge, makers can put a link, and this gives a
// popup to WHERE it goes. (warning) false to disable
const linkProtection = true

// ban evasion. someone using the same browser (cookie) as a banned person always gets locked.
// if only the fingerprint matches, they're just flagged on the admin page. (warning) true locks
// them too, but identical laptops (like school ones) can match, so innocent people may get locked!
const fingerprintOnlyLocks = false
// same thing, but for when both the fingerprint AND the IP match. this catches incognito, but two
// people with the same laptop on the same wifi can match too.
const fingerprintAndIPLocks = false
// ignore an IP if more accounts than this use it, since it's probably a school or something
const maxAccountsPerIP = 5

// scavdle stuff
/*
scavdleRollTimeSplits is how often each "split" of scavdle is.
pointsByPlace how many points should be given to the winner
*/
const scavdleRollTimeSplits = 60; // in minutes
const pointsByPlace = [5, 3, 2, 1]
const scavdleEnabled = false







// do NOT chnage these values. the following is computed from
// the actual config values you set.
const [sMonth, sDay, sYear] = startConfigDate.split("-").map(Number);
const [sHour, sMin] = startConfigTime.split("-").map(Number);
const startDate = new Date(sYear, sMonth - 1, sDay, sHour, sMin);

const [eMonth, eDay, eYear] = endConfigDate.split("-").map(Number);
const [eHour, eMin] = endConfigTime.split("-").map(Number);
const endDate = new Date(eYear, eMonth - 1, eDay, eHour, eMin);

export { startDate, endDate, scavdleRollTimeSplits, pointsByPlace, archiveMode, scavdleEnabled, linkProtection, fingerprintOnlyLocks, fingerprintAndIPLocks, maxAccountsPerIP }