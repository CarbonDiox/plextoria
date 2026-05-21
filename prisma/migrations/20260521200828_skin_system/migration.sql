/*
  Warnings:

  - You are about to drop the column `color` on the `shop_items` table. All the data in the column will be lost.
  - You are about to drop the column `icon` on the `shop_items` table. All the data in the column will be lost.
  - You are about to drop the column `avatar_data` on the `users` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "shop_items" DROP COLUMN "color",
DROP COLUMN "icon",
ADD COLUMN     "skin_overlay" TEXT;

-- AlterTable
ALTER TABLE "users" DROP COLUMN "avatar_data",
ADD COLUMN     "skin_data" TEXT;
