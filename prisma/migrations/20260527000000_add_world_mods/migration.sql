CREATE TABLE "world_mods" (
    "id" TEXT NOT NULL,
    "game_id" TEXT NOT NULL,
    "name" VARCHAR(64) NOT NULL,
    "display_name" VARCHAR(100) NOT NULL,
    "file_path" TEXT NOT NULL,
    "file_size" INTEGER NOT NULL,
    "is_enabled" BOOLEAN NOT NULL DEFAULT true,
    "uploaded_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "world_mods_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "world_mods_game_id_name_key" ON "world_mods"("game_id", "name");

ALTER TABLE "world_mods" ADD CONSTRAINT "world_mods_game_id_fkey" FOREIGN KEY ("game_id") REFERENCES "games"("id") ON DELETE CASCADE ON UPDATE CASCADE;
