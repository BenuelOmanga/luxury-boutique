-- =====================================================================
-- DEMO CATALOGUE for the portfolio prototype: 63 imaginary products
-- (54 women, 9 men) with invented brand names and built-in demo photos.
-- Run in Supabase SQL Editor after 0001, 0002 and 0003. Safe to re-run.
--
-- To remove all demo products later, run:
--   delete from public.products
--    where id in (select product_id from public.product_images where path like 'demo/%');
-- =====================================================================

begin;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('f8e4ca3d-5d05-4ba0-a75f-801f59a42a7c', 'sable-saffron-midnight-wool-palazzo-pants', 'Midnight Wool Palazzo Pants', 'Sable & Saffron', 'Midnight Wool Palazzo Pants by Sable & Saffron. A red-carpet favourite that moves beautifully. Pairs perfectly with statement jewellery.

Colour: Midnight. Dry clean only.', 3500, 'active', 'women', 'Trousers & Jumpsuits', now() - interval '0 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('f8e4ca3d-5d05-4ba0-a75f-801f59a42a7c', '8', 8, 0),
  ('f8e4ca3d-5d05-4ba0-a75f-801f59a42a7c', '10', 4, 1),
  ('f8e4ca3d-5d05-4ba0-a75f-801f59a42a7c', '12', 4, 2),
  ('f8e4ca3d-5d05-4ba0-a75f-801f59a42a7c', '14', 1, 3),
  ('f8e4ca3d-5d05-4ba0-a75f-801f59a42a7c', '16', 1, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('f8e4ca3d-5d05-4ba0-a75f-801f59a42a7c', 'demo/sable-saffron-midnight-wool-palazzo-pants.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('d21d376f-81fb-4810-a533-ebbb4dce886d', 'obsidian-row-scarlet-wool-double-breasted-suit', 'Scarlet Wool Double-Breasted Suit', 'Obsidian Row', 'Scarlet Wool Double-Breasted Suit by Obsidian Row. Hand-finished in our bespoke atelier. Hand-finished in our bespoke atelier.

Colour: Scarlet. Dry clean only.', 24000, 'active', 'men', 'Suits', now() - interval '3 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('d21d376f-81fb-4810-a533-ebbb4dce886d', '48', 1, 0),
  ('d21d376f-81fb-4810-a533-ebbb4dce886d', '50', 0, 1),
  ('d21d376f-81fb-4810-a533-ebbb4dce886d', '52', 1, 2),
  ('d21d376f-81fb-4810-a533-ebbb4dce886d', '54', 1, 3)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('d21d376f-81fb-4810-a533-ebbb4dce886d', 'demo/obsidian-row-scarlet-wool-double-breasted-suit.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('93041909-c624-401a-abd6-e0c8d16877b9', 'obsidian-row-emerald-velvet-shawl-collar-blazer', 'Emerald Velvet Shawl-Collar Blazer', 'Obsidian Row', 'Emerald Velvet Shawl-Collar Blazer by Obsidian Row. The choice for premieres, weddings and award nights. The choice for premieres, weddings and award nights.

Colour: Emerald. Store on a padded hanger.', 21000, 'active', 'men', 'Blazers', now() - interval '6 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('93041909-c624-401a-abd6-e0c8d16877b9', '48', 5, 0),
  ('93041909-c624-401a-abd6-e0c8d16877b9', '50', 0, 1),
  ('93041909-c624-401a-abd6-e0c8d16877b9', '52', 8, 2),
  ('93041909-c624-401a-abd6-e0c8d16877b9', '54', 8, 3)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('93041909-c624-401a-abd6-e0c8d16877b9', 'demo/obsidian-row-emerald-velvet-shawl-collar-blazer.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('86e518a4-e54a-4d48-a154-9a9f6d889209', 'mara-lumiere-scarlet-chiffon-wrap-dress', 'Scarlet Chiffon Wrap Dress', 'Mara Lumière', 'Scarlet Chiffon Wrap Dress by Mara Lumière. Cut to flatter and finished by hand. Made in small numbers, so each piece feels personal.

Colour: Scarlet. Gentle hand wash in cool water.', 6500, 'active', 'women', 'Dresses', now() - interval '9 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('86e518a4-e54a-4d48-a154-9a9f6d889209', '8', 4, 0),
  ('86e518a4-e54a-4d48-a154-9a9f6d889209', '10', 8, 1),
  ('86e518a4-e54a-4d48-a154-9a9f6d889209', '12', 1, 2),
  ('86e518a4-e54a-4d48-a154-9a9f6d889209', '14', 0, 3),
  ('86e518a4-e54a-4d48-a154-9a9f6d889209', '16', 6, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('86e518a4-e54a-4d48-a154-9a9f6d889209', 'demo/mara-lumiere-scarlet-chiffon-wrap-dress.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('470aac76-5638-4531-a125-71c50aab117d', 'ivory-acacia-gold-organza-camisole', 'Gold Organza Camisole', 'Ivory Acacia', 'Gold Organza Camisole by Ivory Acacia. Made in small numbers, so each piece feels personal. Made in small numbers, so each piece feels personal.

Colour: Gold. Dry clean only.', 4500, 'active', 'women', 'Tops & Blouses', now() - interval '12 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('470aac76-5638-4531-a125-71c50aab117d', 'XS', 2, 0),
  ('470aac76-5638-4531-a125-71c50aab117d', 'S', 2, 1),
  ('470aac76-5638-4531-a125-71c50aab117d', 'M', 3, 2),
  ('470aac76-5638-4531-a125-71c50aab117d', 'L', 7, 3),
  ('470aac76-5638-4531-a125-71c50aab117d', 'XL', 8, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('470aac76-5638-4531-a125-71c50aab117d', 'demo/ivory-acacia-gold-organza-camisole.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('210b952b-69e0-427e-aa17-4bcc110fbf6d', 'velvet-baobab-cobalt-beaded-shoulder-bag', 'Cobalt Beaded Shoulder Bag', 'Velvet Baobab', 'Cobalt Beaded Shoulder Bag by Velvet Baobab. Cut to flatter and finished by hand. Cut to flatter and finished by hand.

Colour: Cobalt. Store on a padded hanger.', 21000, 'active', 'women', 'Handbags', now() - interval '15 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('210b952b-69e0-427e-aa17-4bcc110fbf6d', 'One Size', 0, 0)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('210b952b-69e0-427e-aa17-4bcc110fbf6d', 'demo/velvet-baobab-cobalt-beaded-shoulder-bag.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('b79ac744-6ae5-4cb3-ac01-837aab92f3f3', 'ivory-acacia-burgundy-patent-stiletto-pumps', 'Burgundy Patent Stiletto Pumps', 'Ivory Acacia', 'Burgundy Patent Stiletto Pumps by Ivory Acacia. Effortless from a Nairobi lunch to an evening gala. Pairs perfectly with statement jewellery.

Colour: Burgundy. Comes with a dust bag.', 13500, 'active', 'women', 'Shoes', now() - interval '18 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('b79ac744-6ae5-4cb3-ac01-837aab92f3f3', '36', 0, 0),
  ('b79ac744-6ae5-4cb3-ac01-837aab92f3f3', '37', 4, 1),
  ('b79ac744-6ae5-4cb3-ac01-837aab92f3f3', '38', 7, 2),
  ('b79ac744-6ae5-4cb3-ac01-837aab92f3f3', '39', 0, 3),
  ('b79ac744-6ae5-4cb3-ac01-837aab92f3f3', '40', 5, 4),
  ('b79ac744-6ae5-4cb3-ac01-837aab92f3f3', '41', 8, 5)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('b79ac744-6ae5-4cb3-ac01-837aab92f3f3', 'demo/ivory-acacia-burgundy-patent-stiletto-pumps.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('6bd72b82-76ba-4cf8-a080-080f1c4119ed', 'coral-savanna-emerald-tulle-evening-gown', 'Emerald Tulle Evening Gown', 'Coral Savanna', 'Emerald Tulle Evening Gown by Coral Savanna. Effortless from a Nairobi lunch to an evening gala. A red-carpet favourite that moves beautifully.

Colour: Emerald. Dry clean only.', 21000, 'active', 'women', 'Evening Gowns', now() - interval '21 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('6bd72b82-76ba-4cf8-a080-080f1c4119ed', '8', 0, 0),
  ('6bd72b82-76ba-4cf8-a080-080f1c4119ed', '10', 0, 1),
  ('6bd72b82-76ba-4cf8-a080-080f1c4119ed', '12', 0, 2),
  ('6bd72b82-76ba-4cf8-a080-080f1c4119ed', '14', 0, 3),
  ('6bd72b82-76ba-4cf8-a080-080f1c4119ed', '16', 0, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('6bd72b82-76ba-4cf8-a080-080f1c4119ed', 'demo/coral-savanna-emerald-tulle-evening-gown.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('fdd46a43-e616-4545-a14f-74d53a3970e7', 'coral-savanna-ivory-organza-corset-top', 'Ivory Organza Corset Top', 'Coral Savanna', 'Ivory Organza Corset Top by Coral Savanna. Made in small numbers, so each piece feels personal. Effortless from a Nairobi lunch to an evening gala.

Colour: Ivory. Gentle hand wash in cool water.', 6500, 'active', 'women', 'Tops & Blouses', now() - interval '24 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('fdd46a43-e616-4545-a14f-74d53a3970e7', 'XS', 5, 0),
  ('fdd46a43-e616-4545-a14f-74d53a3970e7', 'S', 1, 1),
  ('fdd46a43-e616-4545-a14f-74d53a3970e7', 'M', 3, 2),
  ('fdd46a43-e616-4545-a14f-74d53a3970e7', 'L', 0, 3),
  ('fdd46a43-e616-4545-a14f-74d53a3970e7', 'XL', 8, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('fdd46a43-e616-4545-a14f-74d53a3970e7', 'demo/coral-savanna-ivory-organza-corset-top.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('8cca1c8e-deea-48bf-aeac-0e944a6cca18', 'rouge-kilima-cobalt-leather-midi-skirt', 'Cobalt Leather Midi Skirt', 'Rouge Kilima', 'Cobalt Leather Midi Skirt by Rouge Kilima. A red-carpet favourite that moves beautifully. Made in small numbers, so each piece feels personal.

Colour: Cobalt. Comes with a dust bag.', 6500, 'active', 'women', 'Skirts', now() - interval '27 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('8cca1c8e-deea-48bf-aeac-0e944a6cca18', '8', 1, 0),
  ('8cca1c8e-deea-48bf-aeac-0e944a6cca18', '10', 5, 1),
  ('8cca1c8e-deea-48bf-aeac-0e944a6cca18', '12', 3, 2),
  ('8cca1c8e-deea-48bf-aeac-0e944a6cca18', '14', 1, 3),
  ('8cca1c8e-deea-48bf-aeac-0e944a6cca18', '16', 8, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('8cca1c8e-deea-48bf-aeac-0e944a6cca18', 'demo/rouge-kilima-cobalt-leather-midi-skirt.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('daca33a0-6ae9-44b2-a757-9508fd608dc1', 'sable-saffron-noir-silk-sequin-gown', 'Noir Silk Sequin Gown', 'Sable & Saffron', 'Noir Silk Sequin Gown by Sable & Saffron. A red-carpet favourite that moves beautifully. Made in small numbers, so each piece feels personal.

Colour: Noir. Gentle hand wash in cool water.', 20000, 'active', 'women', 'Evening Gowns', now() - interval '30 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('daca33a0-6ae9-44b2-a757-9508fd608dc1', '8', 0, 0),
  ('daca33a0-6ae9-44b2-a757-9508fd608dc1', '10', 7, 1),
  ('daca33a0-6ae9-44b2-a757-9508fd608dc1', '12', 8, 2),
  ('daca33a0-6ae9-44b2-a757-9508fd608dc1', '14', 1, 3),
  ('daca33a0-6ae9-44b2-a757-9508fd608dc1', '16', 5, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('daca33a0-6ae9-44b2-a757-9508fd608dc1', 'demo/sable-saffron-noir-silk-sequin-gown.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('58dd4bc1-2a5d-4285-a901-118fdb53d7aa', 'sable-saffron-ivory-silk-mermaid-gown', 'Ivory Silk Mermaid Gown', 'Sable & Saffron', 'Ivory Silk Mermaid Gown by Sable & Saffron. Effortless from a Nairobi lunch to an evening gala. Cut to flatter and finished by hand.

Colour: Ivory. Gentle hand wash in cool water.', 22000, 'active', 'women', 'Evening Gowns', now() - interval '33 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('58dd4bc1-2a5d-4285-a901-118fdb53d7aa', '8', 1, 0),
  ('58dd4bc1-2a5d-4285-a901-118fdb53d7aa', '10', 3, 1),
  ('58dd4bc1-2a5d-4285-a901-118fdb53d7aa', '12', 4, 2),
  ('58dd4bc1-2a5d-4285-a901-118fdb53d7aa', '14', 2, 3),
  ('58dd4bc1-2a5d-4285-a901-118fdb53d7aa', '16', 8, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('58dd4bc1-2a5d-4285-a901-118fdb53d7aa', 'demo/sable-saffron-ivory-silk-mermaid-gown.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('4acdb3c9-eb4c-4305-adaa-f232daf34240', 'sable-saffron-blush-cashmere-blend-trench-coat', 'Blush Cashmere-Blend Trench Coat', 'Sable & Saffron', 'Blush Cashmere-Blend Trench Coat by Sable & Saffron. Cut to flatter and finished by hand. Cut to flatter and finished by hand.

Colour: Blush. Store on a padded hanger.', 12000, 'active', 'women', 'Jackets & Coats', now() - interval '36 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('4acdb3c9-eb4c-4305-adaa-f232daf34240', 'XS', 8, 0),
  ('4acdb3c9-eb4c-4305-adaa-f232daf34240', 'S', 6, 1),
  ('4acdb3c9-eb4c-4305-adaa-f232daf34240', 'M', 1, 2),
  ('4acdb3c9-eb4c-4305-adaa-f232daf34240', 'L', 7, 3),
  ('4acdb3c9-eb4c-4305-adaa-f232daf34240', 'XL', 5, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('4acdb3c9-eb4c-4305-adaa-f232daf34240', 'demo/sable-saffron-blush-cashmere-blend-trench-coat.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('dadc433f-f004-4495-a8d1-a4704ca9acc8', 'mara-lumiere-blush-leather-slingback-heels', 'Blush Leather Slingback Heels', 'Mara Lumière', 'Blush Leather Slingback Heels by Mara Lumière. Made in small numbers, so each piece feels personal. A red-carpet favourite that moves beautifully.

Colour: Blush. Dry clean only.', 14500, 'active', 'women', 'Shoes', now() - interval '39 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('dadc433f-f004-4495-a8d1-a4704ca9acc8', '36', 0, 0),
  ('dadc433f-f004-4495-a8d1-a4704ca9acc8', '37', 0, 1),
  ('dadc433f-f004-4495-a8d1-a4704ca9acc8', '38', 0, 2),
  ('dadc433f-f004-4495-a8d1-a4704ca9acc8', '39', 1, 3),
  ('dadc433f-f004-4495-a8d1-a4704ca9acc8', '40', 2, 4),
  ('dadc433f-f004-4495-a8d1-a4704ca9acc8', '41', 0, 5)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('dadc433f-f004-4495-a8d1-a4704ca9acc8', 'demo/mara-lumiere-blush-leather-slingback-heels.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('d74d5670-cd12-46fa-a696-979af3eab204', 'mara-lumiere-noir-chiffon-tiered-dress', 'Noir Chiffon Tiered Dress', 'Mara Lumière', 'Noir Chiffon Tiered Dress by Mara Lumière. Effortless from a Nairobi lunch to an evening gala. Effortless from a Nairobi lunch to an evening gala.

Colour: Noir. Dry clean only.', 14000, 'active', 'women', 'Dresses', now() - interval '42 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('d74d5670-cd12-46fa-a696-979af3eab204', '8', 7, 0),
  ('d74d5670-cd12-46fa-a696-979af3eab204', '10', 0, 1),
  ('d74d5670-cd12-46fa-a696-979af3eab204', '12', 5, 2),
  ('d74d5670-cd12-46fa-a696-979af3eab204', '14', 7, 3),
  ('d74d5670-cd12-46fa-a696-979af3eab204', '16', 3, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('d74d5670-cd12-46fa-a696-979af3eab204', 'demo/mara-lumiere-noir-chiffon-tiered-dress.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('22a2de04-cd69-497c-a014-85397f3428a4', 'nyota-lane-sand-suede-evening-bag', 'Sand Suede Evening Bag', 'Nyota Lane', 'Sand Suede Evening Bag by Nyota Lane. A red-carpet favourite that moves beautifully. Pairs perfectly with statement jewellery.

Colour: Sand. Gentle hand wash in cool water.', 8500, 'active', 'women', 'Handbags', now() - interval '45 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('22a2de04-cd69-497c-a014-85397f3428a4', 'One Size', 6, 0)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('22a2de04-cd69-497c-a014-85397f3428a4', 'demo/nyota-lane-sand-suede-evening-bag.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('e2ffd7f0-c298-44a2-ae73-92957747902d', 'amber-jacaranda-noir-linen-wide-leg-trousers', 'Noir Linen Wide-Leg Trousers', 'Amber Jacaranda', 'Noir Linen Wide-Leg Trousers by Amber Jacaranda. Pairs perfectly with statement jewellery. Effortless from a Nairobi lunch to an evening gala.

Colour: Noir. Gentle hand wash in cool water.', 3500, 'active', 'women', 'Trousers & Jumpsuits', now() - interval '48 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('e2ffd7f0-c298-44a2-ae73-92957747902d', '8', 0, 0),
  ('e2ffd7f0-c298-44a2-ae73-92957747902d', '10', 0, 1),
  ('e2ffd7f0-c298-44a2-ae73-92957747902d', '12', 8, 2),
  ('e2ffd7f0-c298-44a2-ae73-92957747902d', '14', 7, 3),
  ('e2ffd7f0-c298-44a2-ae73-92957747902d', '16', 0, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('e2ffd7f0-c298-44a2-ae73-92957747902d', 'demo/amber-jacaranda-noir-linen-wide-leg-trousers.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('3a2b0302-fa45-4375-a1f2-32ff1e1212ef', 'rouge-kilima-midnight-organza-corset-top', 'Midnight Organza Corset Top', 'Rouge Kilima', 'Midnight Organza Corset Top by Rouge Kilima. Made in small numbers, so each piece feels personal. A red-carpet favourite that moves beautifully.

Colour: Midnight. Gentle hand wash in cool water.', 3500, 'active', 'women', 'Tops & Blouses', now() - interval '51 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('3a2b0302-fa45-4375-a1f2-32ff1e1212ef', 'XS', 7, 0),
  ('3a2b0302-fa45-4375-a1f2-32ff1e1212ef', 'S', 0, 1),
  ('3a2b0302-fa45-4375-a1f2-32ff1e1212ef', 'M', 6, 2),
  ('3a2b0302-fa45-4375-a1f2-32ff1e1212ef', 'L', 6, 3),
  ('3a2b0302-fa45-4375-a1f2-32ff1e1212ef', 'XL', 1, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('3a2b0302-fa45-4375-a1f2-32ff1e1212ef', 'demo/rouge-kilima-midnight-organza-corset-top.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('b02da466-3233-4368-adca-e2b2e4ce953f', 'nyota-lane-burgundy-leather-pleated-skirt', 'Burgundy Leather Pleated Skirt', 'Nyota Lane', 'Burgundy Leather Pleated Skirt by Nyota Lane. Effortless from a Nairobi lunch to an evening gala. Pairs perfectly with statement jewellery.

Colour: Burgundy. Store on a padded hanger.', 5000, 'active', 'women', 'Skirts', now() - interval '54 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('b02da466-3233-4368-adca-e2b2e4ce953f', '8', 4, 0),
  ('b02da466-3233-4368-adca-e2b2e4ce953f', '10', 3, 1),
  ('b02da466-3233-4368-adca-e2b2e4ce953f', '12', 1, 2),
  ('b02da466-3233-4368-adca-e2b2e4ce953f', '14', 8, 3),
  ('b02da466-3233-4368-adca-e2b2e4ce953f', '16', 4, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('b02da466-3233-4368-adca-e2b2e4ce953f', 'demo/nyota-lane-burgundy-leather-pleated-skirt.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('b5b3a5c0-7a20-45e4-a72c-6ad81b8eaca1', 'mara-lumiere-sand-satin-wide-leg-trousers', 'Sand Satin Wide-Leg Trousers', 'Mara Lumière', 'Sand Satin Wide-Leg Trousers by Mara Lumière. Effortless from a Nairobi lunch to an evening gala. Made in small numbers, so each piece feels personal.

Colour: Sand. Store on a padded hanger.', 4000, 'active', 'women', 'Trousers & Jumpsuits', now() - interval '57 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('b5b3a5c0-7a20-45e4-a72c-6ad81b8eaca1', '8', 0, 0),
  ('b5b3a5c0-7a20-45e4-a72c-6ad81b8eaca1', '10', 0, 1),
  ('b5b3a5c0-7a20-45e4-a72c-6ad81b8eaca1', '12', 0, 2),
  ('b5b3a5c0-7a20-45e4-a72c-6ad81b8eaca1', '14', 1, 3),
  ('b5b3a5c0-7a20-45e4-a72c-6ad81b8eaca1', '16', 0, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('b5b3a5c0-7a20-45e4-a72c-6ad81b8eaca1', 'demo/mara-lumiere-sand-satin-wide-leg-trousers.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('f55ba684-802a-40ec-a8a1-7c2dd0324a09', 'mara-lumiere-champagne-silk-pleated-skirt', 'Champagne Silk Pleated Skirt', 'Mara Lumière', 'Champagne Silk Pleated Skirt by Mara Lumière. Pairs perfectly with statement jewellery. Effortless from a Nairobi lunch to an evening gala.

Colour: Champagne. Dry clean only.', 7500, 'active', 'women', 'Skirts', now() - interval '60 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('f55ba684-802a-40ec-a8a1-7c2dd0324a09', '8', 7, 0),
  ('f55ba684-802a-40ec-a8a1-7c2dd0324a09', '10', 0, 1),
  ('f55ba684-802a-40ec-a8a1-7c2dd0324a09', '12', 2, 2),
  ('f55ba684-802a-40ec-a8a1-7c2dd0324a09', '14', 7, 3),
  ('f55ba684-802a-40ec-a8a1-7c2dd0324a09', '16', 8, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('f55ba684-802a-40ec-a8a1-7c2dd0324a09', 'demo/mara-lumiere-champagne-silk-pleated-skirt.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('e0885359-ef88-454f-a8ae-64423dde60e9', 'nyota-lane-burgundy-silk-off-shoulder-gown', 'Burgundy Silk Off-Shoulder Gown', 'Nyota Lane', 'Burgundy Silk Off-Shoulder Gown by Nyota Lane. Made in small numbers, so each piece feels personal. Effortless from a Nairobi lunch to an evening gala.

Colour: Burgundy. Comes with a dust bag.', 16500, 'active', 'women', 'Evening Gowns', now() - interval '63 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('e0885359-ef88-454f-a8ae-64423dde60e9', '8', 3, 0),
  ('e0885359-ef88-454f-a8ae-64423dde60e9', '10', 8, 1),
  ('e0885359-ef88-454f-a8ae-64423dde60e9', '12', 5, 2),
  ('e0885359-ef88-454f-a8ae-64423dde60e9', '14', 8, 3),
  ('e0885359-ef88-454f-a8ae-64423dde60e9', '16', 6, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('e0885359-ef88-454f-a8ae-64423dde60e9', 'demo/nyota-lane-burgundy-silk-off-shoulder-gown.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('d08156ae-c1da-41b8-aa99-4684934c9869', 'amber-jacaranda-burgundy-sequin-column-gown', 'Burgundy Sequin Column Gown', 'Amber Jacaranda', 'Burgundy Sequin Column Gown by Amber Jacaranda. Pairs perfectly with statement jewellery. Pairs perfectly with statement jewellery.

Colour: Burgundy. Dry clean only.', 12000, 'active', 'women', 'Evening Gowns', now() - interval '66 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('d08156ae-c1da-41b8-aa99-4684934c9869', '8', 4, 0),
  ('d08156ae-c1da-41b8-aa99-4684934c9869', '10', 3, 1),
  ('d08156ae-c1da-41b8-aa99-4684934c9869', '12', 7, 2),
  ('d08156ae-c1da-41b8-aa99-4684934c9869', '14', 5, 3),
  ('d08156ae-c1da-41b8-aa99-4684934c9869', '16', 0, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('d08156ae-c1da-41b8-aa99-4684934c9869', 'demo/amber-jacaranda-burgundy-sequin-column-gown.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('f140373f-880c-44ef-ad82-408fa7dd2d00', 'sable-saffron-sand-leather-trench-coat', 'Sand Leather Trench Coat', 'Sable & Saffron', 'Sand Leather Trench Coat by Sable & Saffron. A red-carpet favourite that moves beautifully. Effortless from a Nairobi lunch to an evening gala.

Colour: Sand. Dry clean only.', 13000, 'active', 'women', 'Jackets & Coats', now() - interval '69 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('f140373f-880c-44ef-ad82-408fa7dd2d00', 'XS', 0, 0),
  ('f140373f-880c-44ef-ad82-408fa7dd2d00', 'S', 3, 1),
  ('f140373f-880c-44ef-ad82-408fa7dd2d00', 'M', 5, 2),
  ('f140373f-880c-44ef-ad82-408fa7dd2d00', 'L', 2, 3),
  ('f140373f-880c-44ef-ad82-408fa7dd2d00', 'XL', 2, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('f140373f-880c-44ef-ad82-408fa7dd2d00', 'demo/sable-saffron-sand-leather-trench-coat.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('95a8bf31-e765-4c85-a036-e6339a767366', 'sable-saffron-gold-wool-wide-leg-trousers', 'Gold Wool Wide-Leg Trousers', 'Sable & Saffron', 'Gold Wool Wide-Leg Trousers by Sable & Saffron. Pairs perfectly with statement jewellery. Effortless from a Nairobi lunch to an evening gala.

Colour: Gold. Dry clean only.', 9500, 'active', 'women', 'Trousers & Jumpsuits', now() - interval '72 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('95a8bf31-e765-4c85-a036-e6339a767366', '8', 7, 0),
  ('95a8bf31-e765-4c85-a036-e6339a767366', '10', 3, 1),
  ('95a8bf31-e765-4c85-a036-e6339a767366', '12', 5, 2),
  ('95a8bf31-e765-4c85-a036-e6339a767366', '14', 0, 3),
  ('95a8bf31-e765-4c85-a036-e6339a767366', '16', 3, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('95a8bf31-e765-4c85-a036-e6339a767366', 'demo/sable-saffron-gold-wool-wide-leg-trousers.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('0b7c0c82-9ce3-45a3-a31a-ac5d34e765c6', 'nyota-lane-cobalt-linen-pleated-dress', 'Cobalt Linen Pleated Dress', 'Nyota Lane', 'Cobalt Linen Pleated Dress by Nyota Lane. A red-carpet favourite that moves beautifully. Pairs perfectly with statement jewellery.

Colour: Cobalt. Store on a padded hanger.', 5000, 'active', 'women', 'Dresses', now() - interval '75 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('0b7c0c82-9ce3-45a3-a31a-ac5d34e765c6', '8', 0, 0),
  ('0b7c0c82-9ce3-45a3-a31a-ac5d34e765c6', '10', 0, 1),
  ('0b7c0c82-9ce3-45a3-a31a-ac5d34e765c6', '12', 1, 2),
  ('0b7c0c82-9ce3-45a3-a31a-ac5d34e765c6', '14', 0, 3),
  ('0b7c0c82-9ce3-45a3-a31a-ac5d34e765c6', '16', 1, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('0b7c0c82-9ce3-45a3-a31a-ac5d34e765c6', 'demo/nyota-lane-cobalt-linen-pleated-dress.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('bd7d63c1-6d28-4279-a9ab-c9e648cf96ee', 'mara-lumiere-cobalt-silk-midi-dress', 'Cobalt Silk Midi Dress', 'Mara Lumière', 'Cobalt Silk Midi Dress by Mara Lumière. Cut to flatter and finished by hand. Made in small numbers, so each piece feels personal.

Colour: Cobalt. Comes with a dust bag.', 10500, 'active', 'women', 'Dresses', now() - interval '78 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('bd7d63c1-6d28-4279-a9ab-c9e648cf96ee', '8', 6, 0),
  ('bd7d63c1-6d28-4279-a9ab-c9e648cf96ee', '10', 8, 1),
  ('bd7d63c1-6d28-4279-a9ab-c9e648cf96ee', '12', 1, 2),
  ('bd7d63c1-6d28-4279-a9ab-c9e648cf96ee', '14', 5, 3),
  ('bd7d63c1-6d28-4279-a9ab-c9e648cf96ee', '16', 1, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('bd7d63c1-6d28-4279-a9ab-c9e648cf96ee', 'demo/mara-lumiere-cobalt-silk-midi-dress.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('e57a0223-c1a3-48d8-a9f4-935e54c6a8b4', 'amber-jacaranda-blush-linen-jumpsuit', 'Blush Linen Jumpsuit', 'Amber Jacaranda', 'Blush Linen Jumpsuit by Amber Jacaranda. A red-carpet favourite that moves beautifully. Effortless from a Nairobi lunch to an evening gala.

Colour: Blush. Dry clean only.', 4500, 'active', 'women', 'Trousers & Jumpsuits', now() - interval '81 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('e57a0223-c1a3-48d8-a9f4-935e54c6a8b4', '8', 7, 0),
  ('e57a0223-c1a3-48d8-a9f4-935e54c6a8b4', '10', 7, 1),
  ('e57a0223-c1a3-48d8-a9f4-935e54c6a8b4', '12', 7, 2),
  ('e57a0223-c1a3-48d8-a9f4-935e54c6a8b4', '14', 3, 3),
  ('e57a0223-c1a3-48d8-a9f4-935e54c6a8b4', '16', 1, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('e57a0223-c1a3-48d8-a9f4-935e54c6a8b4', 'demo/amber-jacaranda-blush-linen-jumpsuit.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('03fa5523-4c32-4747-a846-684c2901d039', 'rouge-kilima-ivory-sequin-evening-gown', 'Ivory Sequin Evening Gown', 'Rouge Kilima', 'Ivory Sequin Evening Gown by Rouge Kilima. Made in small numbers, so each piece feels personal. Made in small numbers, so each piece feels personal.

Colour: Ivory. Comes with a dust bag.', 17000, 'active', 'women', 'Evening Gowns', now() - interval '84 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('03fa5523-4c32-4747-a846-684c2901d039', '8', 4, 0),
  ('03fa5523-4c32-4747-a846-684c2901d039', '10', 1, 1),
  ('03fa5523-4c32-4747-a846-684c2901d039', '12', 6, 2),
  ('03fa5523-4c32-4747-a846-684c2901d039', '14', 0, 3),
  ('03fa5523-4c32-4747-a846-684c2901d039', '16', 5, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('03fa5523-4c32-4747-a846-684c2901d039', 'demo/rouge-kilima-ivory-sequin-evening-gown.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('3e90bed9-a0d5-47f8-aeb5-b865912cab09', 'coral-savanna-burgundy-linen-palazzo-pants', 'Burgundy Linen Palazzo Pants', 'Coral Savanna', 'Burgundy Linen Palazzo Pants by Coral Savanna. Effortless from a Nairobi lunch to an evening gala. Made in small numbers, so each piece feels personal.

Colour: Burgundy. Comes with a dust bag.', 9000, 'active', 'women', 'Trousers & Jumpsuits', now() - interval '87 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('3e90bed9-a0d5-47f8-aeb5-b865912cab09', '8', 0, 0),
  ('3e90bed9-a0d5-47f8-aeb5-b865912cab09', '10', 6, 1),
  ('3e90bed9-a0d5-47f8-aeb5-b865912cab09', '12', 4, 2),
  ('3e90bed9-a0d5-47f8-aeb5-b865912cab09', '14', 0, 3),
  ('3e90bed9-a0d5-47f8-aeb5-b865912cab09', '16', 3, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('3e90bed9-a0d5-47f8-aeb5-b865912cab09', 'demo/coral-savanna-burgundy-linen-palazzo-pants.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('cb45e798-d21a-4217-a45d-624bb10c6cc7', 'kifaru-bespoke-ruby-calf-leather-oxford-shoes', 'Ruby Calf Leather Oxford Shoes', 'Kifaru Bespoke', 'Ruby Calf Leather Oxford Shoes by Kifaru Bespoke. Hand-finished in our bespoke atelier. Tailored for a sharp, confident line.

Colour: Ruby. Gentle hand wash in cool water.', 23000, 'active', 'men', 'Shoes', now() - interval '90 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('cb45e798-d21a-4217-a45d-624bb10c6cc7', '41', 6, 0),
  ('cb45e798-d21a-4217-a45d-624bb10c6cc7', '42', 8, 1),
  ('cb45e798-d21a-4217-a45d-624bb10c6cc7', '43', 1, 2),
  ('cb45e798-d21a-4217-a45d-624bb10c6cc7', '44', 7, 3),
  ('cb45e798-d21a-4217-a45d-624bb10c6cc7', '45', 0, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('cb45e798-d21a-4217-a45d-624bb10c6cc7', 'demo/kifaru-bespoke-ruby-calf-leather-oxford-shoes.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('cbd6e807-5b62-4d1e-a35e-1db8e011b9ee', 'ivory-acacia-scarlet-beaded-evening-bag', 'Scarlet Beaded Evening Bag', 'Ivory Acacia', 'Scarlet Beaded Evening Bag by Ivory Acacia. Pairs perfectly with statement jewellery. Effortless from a Nairobi lunch to an evening gala.

Colour: Scarlet. Comes with a dust bag.', 10500, 'active', 'women', 'Handbags', now() - interval '93 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('cbd6e807-5b62-4d1e-a35e-1db8e011b9ee', 'One Size', 2, 0)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('cbd6e807-5b62-4d1e-a35e-1db8e011b9ee', 'demo/ivory-acacia-scarlet-beaded-evening-bag.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('5e5d205e-f928-4ac3-ae70-b65ceda53c53', 'ivory-acacia-ruby-satin-bow-blouse', 'Ruby Satin Bow Blouse', 'Ivory Acacia', 'Ruby Satin Bow Blouse by Ivory Acacia. Made in small numbers, so each piece feels personal. Cut to flatter and finished by hand.

Colour: Ruby. Comes with a dust bag.', 5500, 'active', 'women', 'Tops & Blouses', now() - interval '96 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('5e5d205e-f928-4ac3-ae70-b65ceda53c53', 'XS', 1, 0),
  ('5e5d205e-f928-4ac3-ae70-b65ceda53c53', 'S', 4, 1),
  ('5e5d205e-f928-4ac3-ae70-b65ceda53c53', 'M', 6, 2),
  ('5e5d205e-f928-4ac3-ae70-b65ceda53c53', 'L', 1, 3),
  ('5e5d205e-f928-4ac3-ae70-b65ceda53c53', 'XL', 4, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('5e5d205e-f928-4ac3-ae70-b65ceda53c53', 'demo/ivory-acacia-ruby-satin-bow-blouse.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('7be62995-678c-48d7-aec8-8eefb2c13738', 'velvet-baobab-champagne-cashmere-blend-cape-coat', 'Champagne Cashmere-Blend Cape Coat', 'Velvet Baobab', 'Champagne Cashmere-Blend Cape Coat by Velvet Baobab. A red-carpet favourite that moves beautifully. Made in small numbers, so each piece feels personal.

Colour: Champagne. Gentle hand wash in cool water.', 12000, 'active', 'women', 'Jackets & Coats', now() - interval '99 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('7be62995-678c-48d7-aec8-8eefb2c13738', 'XS', 5, 0),
  ('7be62995-678c-48d7-aec8-8eefb2c13738', 'S', 0, 1),
  ('7be62995-678c-48d7-aec8-8eefb2c13738', 'M', 5, 2),
  ('7be62995-678c-48d7-aec8-8eefb2c13738', 'L', 7, 3),
  ('7be62995-678c-48d7-aec8-8eefb2c13738', 'XL', 1, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('7be62995-678c-48d7-aec8-8eefb2c13738', 'demo/velvet-baobab-champagne-cashmere-blend-cape-coat.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('da8cb818-c75b-4c4a-a450-a2a738cbee54', 'kifaru-bespoke-burgundy-wool-three-piece-suit', 'Burgundy Wool Three-Piece Suit', 'Kifaru Bespoke', 'Burgundy Wool Three-Piece Suit by Kifaru Bespoke. The choice for premieres, weddings and award nights. Tailored for a sharp, confident line.

Colour: Burgundy. Gentle hand wash in cool water.', 22500, 'active', 'men', 'Suits', now() - interval '102 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('da8cb818-c75b-4c4a-a450-a2a738cbee54', '48', 3, 0),
  ('da8cb818-c75b-4c4a-a450-a2a738cbee54', '50', 6, 1),
  ('da8cb818-c75b-4c4a-a450-a2a738cbee54', '52', 0, 2),
  ('da8cb818-c75b-4c4a-a450-a2a738cbee54', '54', 0, 3)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('da8cb818-c75b-4c4a-a450-a2a738cbee54', 'demo/kifaru-bespoke-burgundy-wool-three-piece-suit.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('4fac1805-4772-4143-afa7-0ed679b5600c', 'sable-saffron-blush-leather-mini-tote', 'Blush Leather Mini Tote', 'Sable & Saffron', 'Blush Leather Mini Tote by Sable & Saffron. Pairs perfectly with statement jewellery. Effortless from a Nairobi lunch to an evening gala.

Colour: Blush. Gentle hand wash in cool water.', 12000, 'active', 'women', 'Handbags', now() - interval '105 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('4fac1805-4772-4143-afa7-0ed679b5600c', 'One Size', 3, 0)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('4fac1805-4772-4143-afa7-0ed679b5600c', 'demo/sable-saffron-blush-leather-mini-tote.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('4f21a420-5704-4ba5-afa8-724424d8864d', 'nyota-lane-midnight-suede-slingback-heels', 'Midnight Suede Slingback Heels', 'Nyota Lane', 'Midnight Suede Slingback Heels by Nyota Lane. Cut to flatter and finished by hand. Effortless from a Nairobi lunch to an evening gala.

Colour: Midnight. Dry clean only.', 13500, 'active', 'women', 'Shoes', now() - interval '108 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('4f21a420-5704-4ba5-afa8-724424d8864d', '36', 6, 0),
  ('4f21a420-5704-4ba5-afa8-724424d8864d', '37', 3, 1),
  ('4f21a420-5704-4ba5-afa8-724424d8864d', '38', 7, 2),
  ('4f21a420-5704-4ba5-afa8-724424d8864d', '39', 0, 3),
  ('4f21a420-5704-4ba5-afa8-724424d8864d', '40', 5, 4),
  ('4f21a420-5704-4ba5-afa8-724424d8864d', '41', 6, 5)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('4f21a420-5704-4ba5-afa8-724424d8864d', 'demo/nyota-lane-midnight-suede-slingback-heels.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('75fafc0a-5c9a-47ae-a9d7-ee857aeb7bd4', 'rouge-kilima-ivory-silk-draped-gown', 'Ivory Silk Draped Gown', 'Rouge Kilima', 'Ivory Silk Draped Gown by Rouge Kilima. Cut to flatter and finished by hand. Pairs perfectly with statement jewellery.

Colour: Ivory. Gentle hand wash in cool water.', 20000, 'active', 'women', 'Evening Gowns', now() - interval '111 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('75fafc0a-5c9a-47ae-a9d7-ee857aeb7bd4', '8', 1, 0),
  ('75fafc0a-5c9a-47ae-a9d7-ee857aeb7bd4', '10', 0, 1),
  ('75fafc0a-5c9a-47ae-a9d7-ee857aeb7bd4', '12', 1, 2),
  ('75fafc0a-5c9a-47ae-a9d7-ee857aeb7bd4', '14', 0, 3),
  ('75fafc0a-5c9a-47ae-a9d7-ee857aeb7bd4', '16', 0, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('75fafc0a-5c9a-47ae-a9d7-ee857aeb7bd4', 'demo/rouge-kilima-ivory-silk-draped-gown.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('952c2b4a-95cc-4e6c-aaca-90972ca523fa', 'velvet-baobab-gold-satin-bow-blouse', 'Gold Satin Bow Blouse', 'Velvet Baobab', 'Gold Satin Bow Blouse by Velvet Baobab. Effortless from a Nairobi lunch to an evening gala. A red-carpet favourite that moves beautifully.

Colour: Gold. Dry clean only.', 7000, 'active', 'women', 'Tops & Blouses', now() - interval '114 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('952c2b4a-95cc-4e6c-aaca-90972ca523fa', 'XS', 2, 0),
  ('952c2b4a-95cc-4e6c-aaca-90972ca523fa', 'S', 6, 1),
  ('952c2b4a-95cc-4e6c-aaca-90972ca523fa', 'M', 0, 2),
  ('952c2b4a-95cc-4e6c-aaca-90972ca523fa', 'L', 1, 3),
  ('952c2b4a-95cc-4e6c-aaca-90972ca523fa', 'XL', 3, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('952c2b4a-95cc-4e6c-aaca-90972ca523fa', 'demo/velvet-baobab-gold-satin-bow-blouse.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('fdc9439e-726d-4ed7-aee0-0a51a3dfb409', 'nyota-lane-ivory-wool-midi-skirt', 'Ivory Wool Midi Skirt', 'Nyota Lane', 'Ivory Wool Midi Skirt by Nyota Lane. Cut to flatter and finished by hand. Pairs perfectly with statement jewellery.

Colour: Ivory. Comes with a dust bag.', 7000, 'active', 'women', 'Skirts', now() - interval '117 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('fdc9439e-726d-4ed7-aee0-0a51a3dfb409', '8', 4, 0),
  ('fdc9439e-726d-4ed7-aee0-0a51a3dfb409', '10', 5, 1),
  ('fdc9439e-726d-4ed7-aee0-0a51a3dfb409', '12', 1, 2),
  ('fdc9439e-726d-4ed7-aee0-0a51a3dfb409', '14', 1, 3),
  ('fdc9439e-726d-4ed7-aee0-0a51a3dfb409', '16', 5, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('fdc9439e-726d-4ed7-aee0-0a51a3dfb409', 'demo/nyota-lane-ivory-wool-midi-skirt.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('e7927fc8-06b0-4004-a341-cae691016169', 'mara-lumiere-ruby-leather-slingback-heels', 'Ruby Leather Slingback Heels', 'Mara Lumière', 'Ruby Leather Slingback Heels by Mara Lumière. Cut to flatter and finished by hand. A red-carpet favourite that moves beautifully.

Colour: Ruby. Store on a padded hanger.', 12000, 'active', 'women', 'Shoes', now() - interval '120 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('e7927fc8-06b0-4004-a341-cae691016169', '36', 1, 0),
  ('e7927fc8-06b0-4004-a341-cae691016169', '37', 8, 1),
  ('e7927fc8-06b0-4004-a341-cae691016169', '38', 0, 2),
  ('e7927fc8-06b0-4004-a341-cae691016169', '39', 2, 3),
  ('e7927fc8-06b0-4004-a341-cae691016169', '40', 4, 4),
  ('e7927fc8-06b0-4004-a341-cae691016169', '41', 6, 5)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('e7927fc8-06b0-4004-a341-cae691016169', 'demo/mara-lumiere-ruby-leather-slingback-heels.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('1d1b0d26-15cb-42f7-ac6f-a8d31d950e28', 'obsidian-row-blush-silk-dress-shirt', 'Blush Silk Dress Shirt', 'Obsidian Row', 'Blush Silk Dress Shirt by Obsidian Row. Tailored for a sharp, confident line. Tailored for a sharp, confident line.

Colour: Blush. Store on a padded hanger.', 20500, 'active', 'men', 'Shirts', now() - interval '123 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('1d1b0d26-15cb-42f7-ac6f-a8d31d950e28', 'S', 3, 0),
  ('1d1b0d26-15cb-42f7-ac6f-a8d31d950e28', 'M', 4, 1),
  ('1d1b0d26-15cb-42f7-ac6f-a8d31d950e28', 'L', 0, 2),
  ('1d1b0d26-15cb-42f7-ac6f-a8d31d950e28', 'XL', 8, 3)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('1d1b0d26-15cb-42f7-ac6f-a8d31d950e28', 'demo/obsidian-row-blush-silk-dress-shirt.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('d0df7c82-a613-44a0-a1e0-e175a9cec836', 'amber-jacaranda-noir-satin-tiered-dress', 'Noir Satin Tiered Dress', 'Amber Jacaranda', 'Noir Satin Tiered Dress by Amber Jacaranda. Made in small numbers, so each piece feels personal. Cut to flatter and finished by hand.

Colour: Noir. Dry clean only.', 14500, 'active', 'women', 'Dresses', now() - interval '126 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('d0df7c82-a613-44a0-a1e0-e175a9cec836', '8', 4, 0),
  ('d0df7c82-a613-44a0-a1e0-e175a9cec836', '10', 3, 1),
  ('d0df7c82-a613-44a0-a1e0-e175a9cec836', '12', 8, 2),
  ('d0df7c82-a613-44a0-a1e0-e175a9cec836', '14', 3, 3),
  ('d0df7c82-a613-44a0-a1e0-e175a9cec836', '16', 3, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('d0df7c82-a613-44a0-a1e0-e175a9cec836', 'demo/amber-jacaranda-noir-satin-tiered-dress.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('ae6f6297-5a84-4535-aa71-7177f0ff8018', 'nyota-lane-sand-silk-slip-dress', 'Sand Silk Slip Dress', 'Nyota Lane', 'Sand Silk Slip Dress by Nyota Lane. Made in small numbers, so each piece feels personal. Cut to flatter and finished by hand.

Colour: Sand. Store on a padded hanger.', 5000, 'active', 'women', 'Dresses', now() - interval '129 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('ae6f6297-5a84-4535-aa71-7177f0ff8018', '8', 0, 0),
  ('ae6f6297-5a84-4535-aa71-7177f0ff8018', '10', 0, 1),
  ('ae6f6297-5a84-4535-aa71-7177f0ff8018', '12', 2, 2),
  ('ae6f6297-5a84-4535-aa71-7177f0ff8018', '14', 0, 3),
  ('ae6f6297-5a84-4535-aa71-7177f0ff8018', '16', 0, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('ae6f6297-5a84-4535-aa71-7177f0ff8018', 'demo/nyota-lane-sand-silk-slip-dress.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('06c6eece-1da9-4605-a222-954bd38de7e8', 'obsidian-row-sand-velvet-oxford-shoes', 'Sand Velvet Oxford Shoes', 'Obsidian Row', 'Sand Velvet Oxford Shoes by Obsidian Row. Tailored for a sharp, confident line. The choice for premieres, weddings and award nights.

Colour: Sand. Gentle hand wash in cool water.', 25000, 'active', 'men', 'Shoes', now() - interval '132 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('06c6eece-1da9-4605-a222-954bd38de7e8', '41', 2, 0),
  ('06c6eece-1da9-4605-a222-954bd38de7e8', '42', 3, 1),
  ('06c6eece-1da9-4605-a222-954bd38de7e8', '43', 6, 2),
  ('06c6eece-1da9-4605-a222-954bd38de7e8', '44', 8, 3),
  ('06c6eece-1da9-4605-a222-954bd38de7e8', '45', 5, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('06c6eece-1da9-4605-a222-954bd38de7e8', 'demo/obsidian-row-sand-velvet-oxford-shoes.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('81aa876a-e033-453a-a507-5f6b516c99fc', 'ivory-acacia-sand-leather-mini-tote', 'Sand Leather Mini Tote', 'Ivory Acacia', 'Sand Leather Mini Tote by Ivory Acacia. Cut to flatter and finished by hand. Pairs perfectly with statement jewellery.

Colour: Sand. Dry clean only.', 22000, 'active', 'women', 'Handbags', now() - interval '135 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('81aa876a-e033-453a-a507-5f6b516c99fc', 'One Size', 5, 0)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('81aa876a-e033-453a-a507-5f6b516c99fc', 'demo/ivory-acacia-sand-leather-mini-tote.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('cf97abb3-0587-4579-acee-40d946bb6ef5', 'sable-saffron-blush-crepe-wrap-dress', 'Blush Crepe Wrap Dress', 'Sable & Saffron', 'Blush Crepe Wrap Dress by Sable & Saffron. Cut to flatter and finished by hand. Made in small numbers, so each piece feels personal.

Colour: Blush. Gentle hand wash in cool water.', 8000, 'active', 'women', 'Dresses', now() - interval '138 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('cf97abb3-0587-4579-acee-40d946bb6ef5', '8', 5, 0),
  ('cf97abb3-0587-4579-acee-40d946bb6ef5', '10', 8, 1),
  ('cf97abb3-0587-4579-acee-40d946bb6ef5', '12', 0, 2),
  ('cf97abb3-0587-4579-acee-40d946bb6ef5', '14', 7, 3),
  ('cf97abb3-0587-4579-acee-40d946bb6ef5', '16', 4, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('cf97abb3-0587-4579-acee-40d946bb6ef5', 'demo/sable-saffron-blush-crepe-wrap-dress.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('ee796903-7377-4f49-a368-d5698d9d61dc', 'velvet-baobab-champagne-chiffon-midi-dress', 'Champagne Chiffon Midi Dress', 'Velvet Baobab', 'Champagne Chiffon Midi Dress by Velvet Baobab. Pairs perfectly with statement jewellery. Pairs perfectly with statement jewellery.

Colour: Champagne. Dry clean only.', 14000, 'active', 'women', 'Dresses', now() - interval '141 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('ee796903-7377-4f49-a368-d5698d9d61dc', '8', 0, 0),
  ('ee796903-7377-4f49-a368-d5698d9d61dc', '10', 8, 1),
  ('ee796903-7377-4f49-a368-d5698d9d61dc', '12', 3, 2),
  ('ee796903-7377-4f49-a368-d5698d9d61dc', '14', 1, 3),
  ('ee796903-7377-4f49-a368-d5698d9d61dc', '16', 2, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('ee796903-7377-4f49-a368-d5698d9d61dc', 'demo/velvet-baobab-champagne-chiffon-midi-dress.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('77454368-ec99-4d7e-a06b-d449e5cce576', 'kifaru-bespoke-cobalt-sea-island-cotton-dress-shirt', 'Cobalt Sea Island Cotton Dress Shirt', 'Kifaru Bespoke', 'Cobalt Sea Island Cotton Dress Shirt by Kifaru Bespoke. Tailored for a sharp, confident line. Tailored for a sharp, confident line.

Colour: Cobalt. Gentle hand wash in cool water.', 22000, 'active', 'men', 'Shirts', now() - interval '144 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('77454368-ec99-4d7e-a06b-d449e5cce576', 'S', 4, 0),
  ('77454368-ec99-4d7e-a06b-d449e5cce576', 'M', 6, 1),
  ('77454368-ec99-4d7e-a06b-d449e5cce576', 'L', 1, 2),
  ('77454368-ec99-4d7e-a06b-d449e5cce576', 'XL', 3, 3)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('77454368-ec99-4d7e-a06b-d449e5cce576', 'demo/kifaru-bespoke-cobalt-sea-island-cotton-dress-shirt.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('05f695b8-eb83-46b3-ac82-56ee8ff0896b', 'sable-saffron-scarlet-satin-wrap-dress', 'Scarlet Satin Wrap Dress', 'Sable & Saffron', 'Scarlet Satin Wrap Dress by Sable & Saffron. Effortless from a Nairobi lunch to an evening gala. Made in small numbers, so each piece feels personal.

Colour: Scarlet. Comes with a dust bag.', 12000, 'active', 'women', 'Dresses', now() - interval '147 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('05f695b8-eb83-46b3-ac82-56ee8ff0896b', '8', 0, 0),
  ('05f695b8-eb83-46b3-ac82-56ee8ff0896b', '10', 3, 1),
  ('05f695b8-eb83-46b3-ac82-56ee8ff0896b', '12', 0, 2),
  ('05f695b8-eb83-46b3-ac82-56ee8ff0896b', '14', 1, 3),
  ('05f695b8-eb83-46b3-ac82-56ee8ff0896b', '16', 1, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('05f695b8-eb83-46b3-ac82-56ee8ff0896b', 'demo/sable-saffron-scarlet-satin-wrap-dress.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('30799e40-93b6-45dc-a1d0-45461d236cb8', 'ebony-crest-blush-mohair-three-piece-suit', 'Blush Mohair Three-Piece Suit', 'Ebony Crest', 'Blush Mohair Three-Piece Suit by Ebony Crest. Tailored for a sharp, confident line. The choice for premieres, weddings and award nights.

Colour: Blush. Comes with a dust bag.', 23500, 'active', 'men', 'Suits', now() - interval '150 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('30799e40-93b6-45dc-a1d0-45461d236cb8', '48', 2, 0),
  ('30799e40-93b6-45dc-a1d0-45461d236cb8', '50', 0, 1),
  ('30799e40-93b6-45dc-a1d0-45461d236cb8', '52', 7, 2),
  ('30799e40-93b6-45dc-a1d0-45461d236cb8', '54', 8, 3)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('30799e40-93b6-45dc-a1d0-45461d236cb8', 'demo/ebony-crest-blush-mohair-three-piece-suit.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('131ca082-d452-4187-ab37-7cc54f25fb2a', 'mara-lumiere-ivory-wool-cropped-blazer', 'Ivory Wool Cropped Blazer', 'Mara Lumière', 'Ivory Wool Cropped Blazer by Mara Lumière. A red-carpet favourite that moves beautifully. Made in small numbers, so each piece feels personal.

Colour: Ivory. Gentle hand wash in cool water.', 16000, 'active', 'women', 'Jackets & Coats', now() - interval '153 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('131ca082-d452-4187-ab37-7cc54f25fb2a', 'XS', 1, 0),
  ('131ca082-d452-4187-ab37-7cc54f25fb2a', 'S', 4, 1),
  ('131ca082-d452-4187-ab37-7cc54f25fb2a', 'M', 3, 2),
  ('131ca082-d452-4187-ab37-7cc54f25fb2a', 'L', 8, 3),
  ('131ca082-d452-4187-ab37-7cc54f25fb2a', 'XL', 2, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('131ca082-d452-4187-ab37-7cc54f25fb2a', 'demo/mara-lumiere-ivory-wool-cropped-blazer.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('dd0b6563-662c-417d-adcf-e894c4b6a1a7', 'coral-savanna-ivory-satin-slingback-heels', 'Ivory Satin Slingback Heels', 'Coral Savanna', 'Ivory Satin Slingback Heels by Coral Savanna. Cut to flatter and finished by hand. A red-carpet favourite that moves beautifully.

Colour: Ivory. Comes with a dust bag.', 11500, 'active', 'women', 'Shoes', now() - interval '156 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('dd0b6563-662c-417d-adcf-e894c4b6a1a7', '36', 4, 0),
  ('dd0b6563-662c-417d-adcf-e894c4b6a1a7', '37', 6, 1),
  ('dd0b6563-662c-417d-adcf-e894c4b6a1a7', '38', 4, 2),
  ('dd0b6563-662c-417d-adcf-e894c4b6a1a7', '39', 4, 3),
  ('dd0b6563-662c-417d-adcf-e894c4b6a1a7', '40', 1, 4),
  ('dd0b6563-662c-417d-adcf-e894c4b6a1a7', '41', 7, 5)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('dd0b6563-662c-417d-adcf-e894c4b6a1a7', 'demo/coral-savanna-ivory-satin-slingback-heels.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('52d21b15-8d0b-4dd8-a8d4-a14d0011addc', 'ivory-acacia-emerald-satin-slit-skirt', 'Emerald Satin Slit Skirt', 'Ivory Acacia', 'Emerald Satin Slit Skirt by Ivory Acacia. Pairs perfectly with statement jewellery. Effortless from a Nairobi lunch to an evening gala.

Colour: Emerald. Dry clean only.', 5000, 'active', 'women', 'Skirts', now() - interval '159 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('52d21b15-8d0b-4dd8-a8d4-a14d0011addc', '8', 1, 0),
  ('52d21b15-8d0b-4dd8-a8d4-a14d0011addc', '10', 0, 1),
  ('52d21b15-8d0b-4dd8-a8d4-a14d0011addc', '12', 0, 2),
  ('52d21b15-8d0b-4dd8-a8d4-a14d0011addc', '14', 0, 3),
  ('52d21b15-8d0b-4dd8-a8d4-a14d0011addc', '16', 8, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('52d21b15-8d0b-4dd8-a8d4-a14d0011addc', 'demo/ivory-acacia-emerald-satin-slit-skirt.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('8924df62-f9fe-4def-aa20-e30748034d28', 'ivory-acacia-cobalt-satin-wrap-dress', 'Cobalt Satin Wrap Dress', 'Ivory Acacia', 'Cobalt Satin Wrap Dress by Ivory Acacia. A red-carpet favourite that moves beautifully. Made in small numbers, so each piece feels personal.

Colour: Cobalt. Comes with a dust bag.', 14000, 'active', 'women', 'Dresses', now() - interval '162 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('8924df62-f9fe-4def-aa20-e30748034d28', '8', 2, 0),
  ('8924df62-f9fe-4def-aa20-e30748034d28', '10', 8, 1),
  ('8924df62-f9fe-4def-aa20-e30748034d28', '12', 0, 2),
  ('8924df62-f9fe-4def-aa20-e30748034d28', '14', 2, 3),
  ('8924df62-f9fe-4def-aa20-e30748034d28', '16', 1, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('8924df62-f9fe-4def-aa20-e30748034d28', 'demo/ivory-acacia-cobalt-satin-wrap-dress.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('d1f94c7d-770c-45a1-a075-4397be3c9f74', 'rouge-kilima-cobalt-silk-blouse', 'Cobalt Silk Blouse', 'Rouge Kilima', 'Cobalt Silk Blouse by Rouge Kilima. Made in small numbers, so each piece feels personal. Pairs perfectly with statement jewellery.

Colour: Cobalt. Comes with a dust bag.', 4500, 'active', 'women', 'Tops & Blouses', now() - interval '165 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('d1f94c7d-770c-45a1-a075-4397be3c9f74', 'XS', 0, 0),
  ('d1f94c7d-770c-45a1-a075-4397be3c9f74', 'S', 3, 1),
  ('d1f94c7d-770c-45a1-a075-4397be3c9f74', 'M', 0, 2),
  ('d1f94c7d-770c-45a1-a075-4397be3c9f74', 'L', 0, 3),
  ('d1f94c7d-770c-45a1-a075-4397be3c9f74', 'XL', 0, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('d1f94c7d-770c-45a1-a075-4397be3c9f74', 'demo/rouge-kilima-cobalt-silk-blouse.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('f9b5a847-1a38-4c2d-a3d3-bde98c040e0f', 'kifaru-bespoke-scarlet-wool-dinner-jacket', 'Scarlet Wool Dinner Jacket', 'Kifaru Bespoke', 'Scarlet Wool Dinner Jacket by Kifaru Bespoke. Hand-finished in our bespoke atelier. Hand-finished in our bespoke atelier.

Colour: Scarlet. Store on a padded hanger.', 20500, 'active', 'men', 'Blazers', now() - interval '168 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('f9b5a847-1a38-4c2d-a3d3-bde98c040e0f', '48', 0, 0),
  ('f9b5a847-1a38-4c2d-a3d3-bde98c040e0f', '50', 2, 1),
  ('f9b5a847-1a38-4c2d-a3d3-bde98c040e0f', '52', 4, 2),
  ('f9b5a847-1a38-4c2d-a3d3-bde98c040e0f', '54', 1, 3)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('f9b5a847-1a38-4c2d-a3d3-bde98c040e0f', 'demo/kifaru-bespoke-scarlet-wool-dinner-jacket.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('a7841af2-8452-4c0f-a7b5-5f22a334013a', 'mara-lumiere-ruby-suede-mini-tote', 'Ruby Suede Mini Tote', 'Mara Lumière', 'Ruby Suede Mini Tote by Mara Lumière. A red-carpet favourite that moves beautifully. Made in small numbers, so each piece feels personal.

Colour: Ruby. Dry clean only.', 15000, 'active', 'women', 'Handbags', now() - interval '171 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('a7841af2-8452-4c0f-a7b5-5f22a334013a', 'One Size', 3, 0)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('a7841af2-8452-4c0f-a7b5-5f22a334013a', 'demo/mara-lumiere-ruby-suede-mini-tote.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('cc5a4cfc-7453-4bf5-a958-61375007356d', 'amber-jacaranda-cobalt-satin-camisole', 'Cobalt Satin Camisole', 'Amber Jacaranda', 'Cobalt Satin Camisole by Amber Jacaranda. Cut to flatter and finished by hand. Pairs perfectly with statement jewellery.

Colour: Cobalt. Comes with a dust bag.', 6500, 'active', 'women', 'Tops & Blouses', now() - interval '174 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('cc5a4cfc-7453-4bf5-a958-61375007356d', 'XS', 8, 0),
  ('cc5a4cfc-7453-4bf5-a958-61375007356d', 'S', 7, 1),
  ('cc5a4cfc-7453-4bf5-a958-61375007356d', 'M', 6, 2),
  ('cc5a4cfc-7453-4bf5-a958-61375007356d', 'L', 7, 3),
  ('cc5a4cfc-7453-4bf5-a958-61375007356d', 'XL', 8, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('cc5a4cfc-7453-4bf5-a958-61375007356d', 'demo/amber-jacaranda-cobalt-satin-camisole.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('17a7fc1a-a880-40f4-adf9-d1dab51833fc', 'velvet-baobab-gold-wool-tweed-jacket', 'Gold Wool Tweed Jacket', 'Velvet Baobab', 'Gold Wool Tweed Jacket by Velvet Baobab. Cut to flatter and finished by hand. Cut to flatter and finished by hand.

Colour: Gold. Gentle hand wash in cool water.', 9000, 'active', 'women', 'Jackets & Coats', now() - interval '177 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('17a7fc1a-a880-40f4-adf9-d1dab51833fc', 'XS', 7, 0),
  ('17a7fc1a-a880-40f4-adf9-d1dab51833fc', 'S', 5, 1),
  ('17a7fc1a-a880-40f4-adf9-d1dab51833fc', 'M', 4, 2),
  ('17a7fc1a-a880-40f4-adf9-d1dab51833fc', 'L', 6, 3),
  ('17a7fc1a-a880-40f4-adf9-d1dab51833fc', 'XL', 0, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('17a7fc1a-a880-40f4-adf9-d1dab51833fc', 'demo/velvet-baobab-gold-wool-tweed-jacket.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('2c850a3d-93a4-48f4-a3c4-848d35b65648', 'nyota-lane-champagne-velvet-mermaid-gown', 'Champagne Velvet Mermaid Gown', 'Nyota Lane', 'Champagne Velvet Mermaid Gown by Nyota Lane. A red-carpet favourite that moves beautifully. Pairs perfectly with statement jewellery.

Colour: Champagne. Store on a padded hanger.', 15000, 'active', 'women', 'Evening Gowns', now() - interval '180 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('2c850a3d-93a4-48f4-a3c4-848d35b65648', '8', 7, 0),
  ('2c850a3d-93a4-48f4-a3c4-848d35b65648', '10', 0, 1),
  ('2c850a3d-93a4-48f4-a3c4-848d35b65648', '12', 1, 2),
  ('2c850a3d-93a4-48f4-a3c4-848d35b65648', '14', 8, 3),
  ('2c850a3d-93a4-48f4-a3c4-848d35b65648', '16', 0, 4)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('2c850a3d-93a4-48f4-a3c4-848d35b65648', 'demo/nyota-lane-champagne-velvet-mermaid-gown.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('020f1ddb-2de2-4977-a340-ef19797109ce', 'rouge-kilima-ivory-leather-evening-bag', 'Ivory Leather Evening Bag', 'Rouge Kilima', 'Ivory Leather Evening Bag by Rouge Kilima. Cut to flatter and finished by hand. Effortless from a Nairobi lunch to an evening gala.

Colour: Ivory. Store on a padded hanger.', 12500, 'active', 'women', 'Handbags', now() - interval '183 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('020f1ddb-2de2-4977-a340-ef19797109ce', 'One Size', 5, 0)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('020f1ddb-2de2-4977-a340-ef19797109ce', 'demo/rouge-kilima-ivory-leather-evening-bag.jpg', 0)
on conflict (path) do nothing;

insert into public.products (id, slug, name, brand, description, price_kes, status, department, category, created_at)
values ('a84bb619-520c-4244-a19a-0ef47f4e7ffc', 'velvet-baobab-champagne-suede-strappy-sandals', 'Champagne Suede Strappy Sandals', 'Velvet Baobab', 'Champagne Suede Strappy Sandals by Velvet Baobab. A red-carpet favourite that moves beautifully. Made in small numbers, so each piece feels personal.

Colour: Champagne. Comes with a dust bag.', 5000, 'active', 'women', 'Shoes', now() - interval '186 hours')
on conflict (id) do nothing;
insert into public.product_sizes (product_id, label, stock, sort_order) values
  ('a84bb619-520c-4244-a19a-0ef47f4e7ffc', '36', 3, 0),
  ('a84bb619-520c-4244-a19a-0ef47f4e7ffc', '37', 1, 1),
  ('a84bb619-520c-4244-a19a-0ef47f4e7ffc', '38', 8, 2),
  ('a84bb619-520c-4244-a19a-0ef47f4e7ffc', '39', 0, 3),
  ('a84bb619-520c-4244-a19a-0ef47f4e7ffc', '40', 4, 4),
  ('a84bb619-520c-4244-a19a-0ef47f4e7ffc', '41', 0, 5)
on conflict (product_id, label) do nothing;
insert into public.product_images (product_id, path, sort_order) values ('a84bb619-520c-4244-a19a-0ef47f4e7ffc', 'demo/velvet-baobab-champagne-suede-strappy-sandals.jpg', 0)
on conflict (path) do nothing;

commit;
