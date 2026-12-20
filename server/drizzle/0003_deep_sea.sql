-- V5.4 与 V5.3 共用 DB，原有成绩及骑手证不搬迁。最高周目由主线圈数计算。
ALTER TABLE scores ADD COLUMN total_damage INTEGER NOT NULL DEFAULT 0 CHECK(total_damage >= 0);
--> statement-breakpoint
ALTER TABLE scores ADD COLUMN peak_damage INTEGER NOT NULL DEFAULT 0 CHECK(peak_damage >= 0);
--> statement-breakpoint
-- 武器实战等级与外观编号、骑手等级分别存储。旧对局没有实战等级记录。
ALTER TABLE loadouts ADD COLUMN weapon_level INTEGER CHECK(weapon_level BETWEEN 1 AND 10);
--> statement-breakpoint
-- seasons 保留共用日历。各规则独立记录归档进度，包括上线当月已开始的旧赛季。
CREATE TABLE season_rules (
 rules TEXT NOT NULL,
 season TEXT NOT NULL REFERENCES seasons(id),
 archived INTEGER NOT NULL DEFAULT 0 CHECK(archived IN (0,1)),
 PRIMARY KEY(rules,season)
);
--> statement-breakpoint
INSERT INTO season_rules(rules,season,archived)
 SELECT DISTINCT s.rules,s.season,c.archived FROM scores s JOIN seasons c ON c.id=s.season;
