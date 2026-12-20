-- V5.6 深潮契约。仅无限与每周三岛同批写入，旧成绩不回填。
-- 每周三岛仍用 scores.week53 和 expedition_week 索引，胜利标记单独保存。
CREATE TABLE pact_reports (
  run TEXT PRIMARY KEY NOT NULL REFERENCES scores(run),
  tide INTEGER NOT NULL CHECK(tide BETWEEN 0 AND 6),
  pacts INTEGER NOT NULL CHECK(pacts >= 0),
  counters INTEGER NOT NULL CHECK(counters >= 0),
  contracts56 INTEGER NOT NULL CHECK(contracts56 >= 0),
  attempts56 INTEGER NOT NULL CHECK(attempts56 >= 0),
  vulnerable_ms INTEGER NOT NULL CHECK(vulnerable_ms BETWEEN 0 AND 86400000),
  boss_ms INTEGER NOT NULL CHECK(boss_ms BETWEEN 0 AND 86400000),
  device56 TEXT NOT NULL CHECK(device56 IN ('touch','mouse')),
  spec56 TEXT NOT NULL CHECK(length(spec56) <= 16),
  sources56 TEXT NOT NULL CHECK(json_valid(sources56) AND json_type(sources56) = 'array'
    AND json_array_length(sources56) <= 6),
  counter_types56 TEXT NOT NULL CHECK(json_valid(counter_types56) AND json_type(counter_types56) = 'array'
    AND json_array_length(counter_types56) = 3),
  weekly_win INTEGER NOT NULL CHECK(weekly_win IN (0,1))
);
