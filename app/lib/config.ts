// universal site config

// format for date: MM-DD-YYYY - if it's single digit, add 0!
// format for time, military time: HH-MM

const startConfigDate = "12-18-2026";
const startConfigTime = "20-00";

const endConfigDate = "12-19-2026";
const endConfigTime = "19-30";

const scavdleRollTimeSplits = 60; // in minutes










// do NOT chnage these values. the following is computed from
// the actual config values you set.
const [sMonth, sDay, sYear] = startConfigDate.split("-").map(Number);
const [sHour, sMin] = startConfigTime.split("-").map(Number);
const startDate = new Date(sYear, sMonth - 1, sDay, sHour, sMin);

const [eMonth, eDay, eYear] = endConfigDate.split("-").map(Number);
const [eHour, eMin] = endConfigTime.split("-").map(Number);
const endDate = new Date(eYear, eMonth - 1, eDay, eHour, eMin);

export { startDate, endDate, scavdleRollTimeSplits }