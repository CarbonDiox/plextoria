ALTER TABLE "game_sessions" DROP CONSTRAINT "game_sessions_server_id_fkey";
ALTER TABLE "game_sessions" DROP COLUMN "server_id";
DROP TABLE "game_servers";
