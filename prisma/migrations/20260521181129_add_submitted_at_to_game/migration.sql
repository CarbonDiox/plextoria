-- DropForeignKey
ALTER TABLE "game_sessions" DROP CONSTRAINT "game_sessions_user_id_fkey";

-- AlterTable
ALTER TABLE "games" ADD COLUMN     "submitted_at" TIMESTAMP(3);

-- AddForeignKey
ALTER TABLE "game_sessions" ADD CONSTRAINT "game_sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
