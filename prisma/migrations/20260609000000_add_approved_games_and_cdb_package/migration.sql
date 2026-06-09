-- CreateTable
CREATE TABLE "approved_games" (
    "id" TEXT NOT NULL,
    "cdb_package" VARCHAR(100) NOT NULL,
    "display_name" VARCHAR(100) NOT NULL,
    "description" TEXT NOT NULL,
    "thumbnail_url" TEXT,
    "content_warnings" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "is_enabled" BOOLEAN NOT NULL DEFAULT true,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "approved_games_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "approved_games_cdb_package_key" ON "approved_games"("cdb_package");

-- AlterTable
ALTER TABLE "games" ADD COLUMN "cdb_package" VARCHAR(100);
