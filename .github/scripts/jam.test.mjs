import { test } from "node:test";
import assert from "node:assert/strict";
import {
  COUNTING_LASTS,
  VOTING_CLOSES,
  VOTING_OPENS,
  freezeComment,
  frozenSha,
  isEntry,
  jamVotes,
  phase,
} from "./jam.mjs";

const at = (iso) => Date.parse(iso);

test("the jam moves through its phases on its dates", () => {
  assert.equal(phase(at("2027-01-09T19:00:00Z")), "building");
  assert.equal(phase(VOTING_OPENS - 1), "building");
  assert.equal(phase(VOTING_OPENS), "voting");
  assert.equal(phase(VOTING_CLOSES - 1), "voting");
  assert.equal(phase(VOTING_CLOSES), "counting");
  assert.equal(phase(at("2027-02-06T23:40:00Z")), "counting");
  assert.equal(phase(VOTING_CLOSES + COUNTING_LASTS), "after");
  assert.equal(phase(at("2027-02-13T19:00:00Z")), "after");
});

test("the voting week opens on Saturday 30 January and closes on Saturday 6 February, at 19:00 UTC", () => {
  assert.equal(new Date(VOTING_OPENS).getUTCDay(), 6);
  assert.equal(new Date(VOTING_CLOSES).getUTCDay(), 6);
  assert.equal(new Date(VOTING_OPENS).toISOString(), "2027-01-30T19:00:00.000Z");
  assert.equal(new Date(VOTING_CLOSES).toISOString(), "2027-02-06T19:00:00.000Z");
});

test("an entry is a pull request with the game-proposal label", () => {
  assert.equal(isEntry([{ name: "game-proposal" }]), true);
  assert.equal(isEntry(["bug", "game-proposal"]), true);
  assert.equal(isEntry([{ name: "maintenance" }]), false);
  assert.equal(isEntry([]), false);
});

test("only 👍 cast during the voting week count", () => {
  const reactions = [
    { content: "+1", created_at: "2027-01-10T12:00:00Z" },
    { content: "+1", created_at: "2027-01-30T19:00:00Z" },
    { content: "+1", created_at: "2027-02-03T08:00:00Z" },
    { content: "-1", created_at: "2027-02-03T08:00:00Z" },
    { content: "heart", created_at: "2027-02-03T08:00:00Z" },
    { content: "+1", created_at: "2027-02-06T19:00:00Z" },
  ];
  assert.equal(jamVotes(reactions), 2);
});

test("the frozen commit is read back from a trusted freeze comment only", () => {
  const comments = [
    { user: { login: "someone", type: "User" }, author_association: "CONTRIBUTOR", body: freezeComment("bad0000") },
    { user: { login: "melnkakis", type: "User" }, author_association: "OWNER", body: freezeComment("abc1234def") },
    { user: { login: "someone", type: "User" }, author_association: "NONE", body: "nice game!" },
  ];
  assert.equal(frozenSha(comments), "abc1234def");
  assert.equal(frozenSha([{ user: { type: "Bot" }, author_association: "NONE", body: freezeComment("b07b07b") }]), "b07b07b");
  assert.equal(frozenSha(comments.slice(0, 1)), null);
  assert.equal(frozenSha([]), null);
});
