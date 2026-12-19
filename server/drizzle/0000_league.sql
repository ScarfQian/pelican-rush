CREATE TABLE players (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 name TEXT NOT NULL,
 device_hash TEXT NOT NULL UNIQUE,
 recovery_hash TEXT NOT NULL UNIQUE,
 level INTEGER NOT NULL DEFAULT 1,
 look TEXT NOT NULL,
 badges TEXT NOT NULL DEFAULT '[]',
 created INTEGER NOT NULL,
 renamed INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE TABLE rooms (
 code TEXT PRIMARY KEY NOT NULL,
 owner INTEGER NOT NULL REFERENCES players(id),
 name TEXT NOT NULL,
 division TEXT NOT NULL,
 mode TEXT NOT NULL,
 metric TEXT NOT NULL,
 capacity INTEGER NOT NULL CHECK(capacity BETWEEN 2 AND 50),
 created INTEGER NOT NULL,
 ends INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE room_members (
 code TEXT NOT NULL REFERENCES rooms(code),
 player INTEGER NOT NULL REFERENCES players(id),
 joined INTEGER NOT NULL,
 PRIMARY KEY(code,player)
);
--> statement-breakpoint
CREATE INDEX room_enrollment ON room_members(player,joined);
--> statement-breakpoint
CREATE TABLE runs (
 id TEXT PRIMARY KEY NOT NULL,
 player INTEGER NOT NULL REFERENCES players(id),
 rules TEXT NOT NULL,
 division TEXT NOT NULL,
 mode TEXT NOT NULL,
 room TEXT REFERENCES rooms(code),
 started INTEGER NOT NULL,
 state TEXT NOT NULL DEFAULT 'open',
 reason TEXT
);
--> statement-breakpoint
CREATE INDEX runs_by_player ON runs(player,started);
--> statement-breakpoint
CREATE TABLE seasons (
 id TEXT PRIMARY KEY NOT NULL,
 ends INTEGER NOT NULL,
 archived INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE TABLE scores (
 run TEXT PRIMARY KEY NOT NULL REFERENCES runs(id),
 player INTEGER NOT NULL REFERENCES players(id),
 division TEXT NOT NULL,
 mode TEXT NOT NULL,
 rules TEXT NOT NULL,
 season TEXT NOT NULL REFERENCES seasons(id),
 room TEXT REFERENCES rooms(code),
 finished INTEGER NOT NULL,
 score INTEGER NOT NULL,
 seconds INTEGER NOT NULL,
 combo INTEGER NOT NULL,
 bosses INTEGER NOT NULL,
 dodges INTEGER NOT NULL,
 meters INTEGER NOT NULL,
 hits INTEGER NOT NULL,
 status TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX leader_scope ON scores(rules,division,mode,status,finished,player);
--> statement-breakpoint
CREATE INDEX room_scope ON scores(room,player,status);
--> statement-breakpoint
CREATE INDEX personal_scores ON scores(player,finished);
--> statement-breakpoint
CREATE INDEX season_scope ON scores(season,rules,status);
--> statement-breakpoint
CREATE TABLE loadouts (
 run TEXT PRIMARY KEY NOT NULL REFERENCES scores(run),
 level INTEGER NOT NULL,
 look TEXT NOT NULL,
 badges TEXT NOT NULL,
 skills TEXT NOT NULL,
 evolutions TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE season_results (
 season TEXT NOT NULL REFERENCES seasons(id),
 rules TEXT NOT NULL,
 division TEXT NOT NULL,
 mode TEXT NOT NULL,
 metric TEXT NOT NULL,
 player INTEGER NOT NULL REFERENCES players(id),
 run TEXT NOT NULL REFERENCES scores(run),
 place INTEGER NOT NULL,
 PRIMARY KEY(season,rules,division,mode,metric,player)
);
--> statement-breakpoint
CREATE TABLE reports (
 run TEXT NOT NULL REFERENCES scores(run),
 reporter INTEGER NOT NULL REFERENCES players(id),
 reason TEXT NOT NULL,
 created INTEGER NOT NULL,
 state TEXT NOT NULL DEFAULT 'pending',
 PRIMARY KEY(run,reporter)
);
--> statement-breakpoint
CREATE TABLE quotas (
 bucket TEXT PRIMARY KEY NOT NULL,
 expires INTEGER NOT NULL,
 uses INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX quotas_expiry ON quotas(expires);
