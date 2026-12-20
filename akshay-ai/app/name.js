// The assistant's name doubles as the wake word and the label people see.
// Wake matching is lowercase and can be renamed from the dashboard.
const DEFAULT_NAME = "Akshay";
// Speech recognizers occasionally split or approximate the wake word.
const ALIASES = {
  akshay: ["ak shay", "ok shay", "akshai", "aksha", "aksey"],
  syam: ["sam", "siam", "see am", "sy am", "sham"],
  jarvis: ["jar vis", "service"],
};
const GREETINGS = ["hey", "hi", "hello", "okay", "ok"];
const clean = (name) =>
  String(name || "")
    .replace(/\s+/g, " ")
    .trim();
const valid = (name) => /^[\p{L}][\p{L} .'-]{1,23}$/u.test(name);
const names = (name) => {
  const lower = clean(name).toLowerCase() || DEFAULT_NAME.toLowerCase();
  return [...new Set([lower, ...(ALIASES[lower] || [])])];
};
const wakePhrases = (name) =>
  names(name).flatMap((n) => GREETINGS.map((g) => g + " " + n));
module.exports = { DEFAULT_NAME, names, wakePhrases, clean, valid };
