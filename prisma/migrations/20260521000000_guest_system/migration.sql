ALTER TABLE "game_sessions" ALTER COLUMN "user_id" DROP NOT NULL;

CREATE TABLE "guest_play_tokens" (
    "id" TEXT NOT NULL,
    "token" VARCHAR(132) NOT NULL,
    "guest_username" VARCHAR(32) NOT NULL,
    "game_id" TEXT NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "used_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "guest_play_tokens_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "guest_play_tokens_token_key" ON "guest_play_tokens"("token");

ALTER TABLE "guest_play_tokens" ADD CONSTRAINT "guest_play_tokens_game_id_fkey" FOREIGN KEY ("game_id") REFERENCES "games"("id") ON UPDATE CASCADE ON DELETE RESTRICT;
