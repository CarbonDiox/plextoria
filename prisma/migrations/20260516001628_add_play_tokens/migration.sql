CREATE TABLE "play_tokens" (
    "id" TEXT NOT NULL,
    "token" VARCHAR(132) NOT NULL,
    "user_id" TEXT NOT NULL,
    "game_id" TEXT NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "used_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "play_tokens_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "play_tokens_token_key" ON "play_tokens"("token");

ALTER TABLE "play_tokens" ADD CONSTRAINT "play_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "play_tokens" ADD CONSTRAINT "play_tokens_game_id_fkey" FOREIGN KEY ("game_id") REFERENCES "games"("id") ON DELETE RESTRICT ON UPDATE CASCADE;