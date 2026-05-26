/*
  Warnings:

  - The values [HAT,SHIRT,PANTS,SHOES,CAPE,GEAR,BUNDLE] on the enum `ShopItemCategory` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "ShopItemCategory_new" AS ENUM ('SKIN', 'FACE');
ALTER TABLE "shop_items" ALTER COLUMN "category" TYPE "ShopItemCategory_new" USING ("category"::text::"ShopItemCategory_new");
ALTER TYPE "ShopItemCategory" RENAME TO "ShopItemCategory_old";
ALTER TYPE "ShopItemCategory_new" RENAME TO "ShopItemCategory";
DROP TYPE "public"."ShopItemCategory_old";
COMMIT;

-- AlterTable
ALTER TABLE "shop_items" ADD COLUMN     "preview_image" TEXT;
