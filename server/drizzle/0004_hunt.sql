-- V5.5 远征战报。仅在同批结算时写入，本表不回填旧对局，也不改变旧榜名次。
CREATE TABLE hunt_reports (
  run TEXT PRIMARY KEY NOT NULL REFERENCES scores(run),
  interrupts INTEGER NOT NULL CHECK(interrupts >= 0),
  wounds INTEGER NOT NULL CHECK(wounds >= 0),
  healed INTEGER NOT NULL CHECK(healed >= 0),
  blocks INTEGER NOT NULL CHECK(blocks >= 0)
);
