/*
  Warnings:

  - The values [ACCESSORY] on the enum `ShopItemCategory` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "ShopItemCategory_new" AS ENUM ('HAT', 'SHIRT', 'PANTS', 'SHOES', 'FACE', 'CAPE', 'GEAR', 'BUNDLE');
ALTER TABLE "shop_items" ALTER COLUMN "category" TYPE "ShopItemCategory_new" USING ("category"::text::"ShopItemCategory_new");
ALTER TYPE "ShopItemCategory" RENAME TO "ShopItemCategory_old";
ALTER TYPE "ShopItemCategory_new" RENAME TO "ShopItemCategory";
DROP TYPE "public"."ShopItemCategory_old";
COMMIT;

-- AlterTable
ALTER TABLE "user_inventory" ADD COLUMN     "is_equipped" BOOLEAN NOT NULL DEFAULT false;
