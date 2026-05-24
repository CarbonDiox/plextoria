-- Delete all inventory records for items with old categories
DELETE FROM "UserInventory" WHERE "itemId" IN (
  SELECT id FROM "ShopItem" WHERE category != 'FACE'
);

-- Delete all shop items with old categories
DELETE FROM "ShopItem" WHERE category != 'FACE';

-- Add SKIN to the enum
ALTER TYPE "ShopItemCategory" ADD VALUE 'SKIN';
