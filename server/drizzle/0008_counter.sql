-- V5.9 通过独立附表记录有效主炮命中、夺招和最终战斗流派。V5.8 历史行留在 surge_reports。
CREATE TABLE counter_reports (
  run TEXT PRIMARY KEY NOT NULL REFERENCES scores(run),
  style TEXT NOT NULL CHECK(style IN ('none','breaker','barrage','dodge','control','survival')),
  direct INTEGER NOT NULL CHECK(direct >= 0),
  weak INTEGER NOT NULL CHECK(weak BETWEEN 0 AND direct),
  perfect_cannons INTEGER NOT NULL CHECK(perfect_cannons BETWEEN 0 AND direct),
  captures INTEGER NOT NULL CHECK(captures >= 0),
  last_move INTEGER NOT NULL CHECK(last_move BETWEEN -1 AND 7),
  elites INTEGER NOT NULL CHECK(elites >= 0),
  volleys INTEGER NOT NULL DEFAULT 0 CHECK(volleys >= 0),
  mods TEXT NOT NULL DEFAULT '[]' CHECK(json_valid(mods) AND json_type(mods)='array' AND json_array_length(mods)<=2),
  sprint_ms INTEGER CHECK(sprint_ms BETWEEN 0 AND 86400000),
  tide INTEGER CHECK(tide BETWEEN 0 AND 9),
  pacts INTEGER CHECK(pacts >= 0),
  counters INTEGER CHECK(counters >= 0),
  contracts56 INTEGER CHECK(contracts56 >= 0),
  attempts56 INTEGER CHECK(attempts56 >= 0),
  vulnerable_ms INTEGER CHECK(vulnerable_ms BETWEEN 0 AND 86400000),
  boss_ms INTEGER CHECK(boss_ms BETWEEN 0 AND 86400000),
  device56 TEXT CHECK(device56 IN ('touch','mouse')),
  spec56 TEXT CHECK(length(spec56) <= 16),
  sources56 TEXT CHECK(sources56 IS NULL OR (json_valid(sources56) AND json_type(sources56) = 'array'
    AND json_array_length(sources56) <= 6)),
  counter_types56 TEXT CHECK(counter_types56 IS NULL OR (json_valid(counter_types56) AND json_type(counter_types56) = 'array'
    AND json_array_length(counter_types56) = 3)),
  weekly_win INTEGER NOT NULL DEFAULT 0 CHECK(weekly_win IN (0,1)),
  -- 未通过核验的战报仍可留存，只有有效的周赛通关局参与排名。
  CHECK(weekly_win = 0 OR (sprint_ms IS NOT NULL AND sprint_ms >= 360000
    AND boss_ms IS NOT NULL AND vulnerable_ms IS NOT NULL AND vulnerable_ms <= boss_ms))
);
