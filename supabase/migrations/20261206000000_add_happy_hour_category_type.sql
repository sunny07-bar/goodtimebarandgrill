-- =========================================================================
-- ADD 'happy-hour' CATEGORY TYPE TO menu_categories
-- PRODUCTION-SAFE: Idempotent, updates CHECK constraint & existing category
-- =========================================================================

DO $$
BEGIN
  IF to_regclass('public.menu_categories') IS NOT NULL THEN
    -- Drop the old food/drink only check constraint if it exists
    IF EXISTS (
      SELECT 1
      FROM pg_constraint
      WHERE conname = 'menu_categories_category_type_check'
        AND conrelid = 'public.menu_categories'::regclass
    ) THEN
      ALTER TABLE public.menu_categories
        DROP CONSTRAINT menu_categories_category_type_check;
    END IF;

    -- Recreate check constraint allowing food, drink, and happy-hour
    ALTER TABLE public.menu_categories
      ADD CONSTRAINT menu_categories_category_type_check
      CHECK (category_type IN ('food', 'drink', 'happy-hour'));

    -- Migrate existing Happy Hour category to 'happy-hour'
    UPDATE public.menu_categories
    SET category_type = 'happy-hour',
        updated_at = now()
    WHERE LOWER(slug) IN ('happy-hour', 'happy-hours')
       OR LOWER(name) LIKE '%happy hour%';
  END IF;
END $$;

-- Update Daily Happy Hour home feature link if present
DO $$
BEGIN
  IF to_regclass('public.home_features') IS NOT NULL THEN
    UPDATE public.home_features
    SET link = '/menu?type=happy-hour',
        updated_at = now()
    WHERE LOWER(title) LIKE '%happy hour%';
  END IF;
END $$;
