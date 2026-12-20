-- 旧版 scores.bosses 保持原义。V5.3 的总击杀含隐藏首领，普通圈数独立统计。
ALTER TABLE scores ADD COLUMN voyages INTEGER NOT NULL DEFAULT 0 CHECK(voyages >= 0);
--> statement-breakpoint
ALTER TABLE scores ADD COLUMN flawless INTEGER NOT NULL DEFAULT 0 CHECK(flawless >= 0);
--> statement-breakpoint
ALTER TABLE scores ADD COLUMN week53 INTEGER;
--> statement-breakpoint
CREATE INDEX expedition_week ON scores(rules,division,mode,week53,status,player);
--> statement-breakpoint
CREATE TABLE boss_times (
 run TEXT NOT NULL REFERENCES scores(run),
 boss INTEGER NOT NULL CHECK(boss BETWEEN 0 AND 10),
 milliseconds INTEGER NOT NULL CHECK(milliseconds BETWEEN 1 AND 86400000),
 PRIMARY KEY(run,boss)
);
--> statement-breakpoint
CREATE INDEX boss_speed ON boss_times(boss,milliseconds,run);
--> statement-breakpoint
-- 每个首领分别颁奖，同一赛季的奖牌数量可能超过单页容量。
CREATE INDEX rider_medals ON season_results(player,rules,season DESC,place,division,mode,metric) WHERE place<=3;
