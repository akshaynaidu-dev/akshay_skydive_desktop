import test from "node:test";
import assert from "node:assert/strict";
import {
  buildWakePhrases,
  isSafeHttpsUrl,
  isStopCommand,
  isValidAssistantName,
  parseCommand,
  shouldRequireApproval,
  stripWakePrefix,
} from "./intentEngine";

test("wake phrase validation and generation defaults to Akshay", () => {
  assert.equal(isValidAssistantName("Akshay"), true);
  assert.equal(isValidAssistantName("Nova AI"), true);
  assert.equal(isValidAssistantName("x"), false);
  assert.equal(isValidAssistantName("drop table;"), false);

  const phrases = buildWakePhrases("Akshay");
  assert.ok(phrases.includes("hey akshay"));
  assert.ok(phrases.includes("hi ak shay"));
});

test("stripWakePrefix removes greeting and custom assistant name", () => {
  assert.equal(stripWakePrefix("Hey Akshay, open Chrome"), "open Chrome");
  assert.equal(stripWakePrefix("Hi Nova, scroll down", "Nova"), "scroll down");
  assert.equal(stripWakePrefix("YouTube par lo-fi search karo"), "YouTube par lo-fi search karo");
});

test("isSafeHttpsUrl enforces https without embedded credentials", () => {
  assert.equal(isSafeHttpsUrl("https://www.youtube.com/results?search_query=lofi"), true);
  assert.equal(isSafeHttpsUrl("http://example.com"), false);
  assert.equal(isSafeHttpsUrl("javascript:alert(1)"), false);
  assert.equal(isSafeHttpsUrl("https://user:pass@example.com"), false);
});

test("parseCommand supports English, Hindi, and Hinglish intents", () => {
  const yt = parseCommand("YouTube par lo-fi music search karo");
  assert.equal(yt.intent, "web_search");
  assert.equal(yt.targetUrl, "https://www.youtube.com/results?search_query=lo-fi%20music");

  const calc = parseCommand("कैलकुलेटर खोलो");
  assert.equal(calc.intent, "open_app");
  assert.equal(calc.normalized, "open calculator");

  const scroll = parseCommand("neeche scroll karo");
  assert.equal(scroll.intent, "scroll");
  assert.equal(scroll.requiresKeyboardOrPointer, true);

  const email = parseCommand("Send quarterly report email to team");
  assert.equal(email.intent, "sensitive");
  assert.equal(email.isSensitive, true);
  assert.equal(email.matchedRule, "outbound-message");
});

test("isStopCommand handles English, Hindi, and Hinglish stop triggers", () => {
  assert.equal(isStopCommand("stop"), true);
  assert.equal(isStopCommand("Hey Akshay, ruko!"), true);
  assert.equal(isStopCommand("रुको"), true);
  assert.equal(isStopCommand("open notepad"), false);
});

test("shouldRequireApproval honors safe-by-default matters mode", () => {
  const sensitive = parseCommand("Delete old downloads");
  const scroll = parseCommand("scroll down");
  const web = parseCommand("Search cats on Google");

  assert.equal(shouldRequireApproval(sensitive, "matters"), true);
  assert.equal(shouldRequireApproval(scroll, "matters"), false);
  assert.equal(shouldRequireApproval(web, "matters"), false);

  assert.equal(shouldRequireApproval(scroll, "all"), true);
  assert.equal(shouldRequireApproval(web, "all"), false);

  assert.equal(shouldRequireApproval(sensitive, "never"), false);
});
