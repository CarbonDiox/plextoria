-- Delete shop orders for items with old categories
DELETE FROM "shop_orders" WHERE "item_id" IN (
  SELECT id FROM "shop_items" WHERE category != 'FACE'
);

-- Delete all inventory records for items with old categories
DELETE FROM "user_inventory" WHERE "item_id" IN (
  SELECT id FROM "shop_items" WHERE category != 'FACE'
);

-- Delete all shop items with old categories
DELETE FROM "shop_items" WHERE category != 'FACE';

-- Add SKIN to the enum
ALTER TYPE "ShopItemCategory" ADD VALUE 'SKIN';
