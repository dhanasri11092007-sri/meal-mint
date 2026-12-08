-- ============================================================================
-- MealMint Database Setup Script
-- Creates the database, tables, and sample 7-day menu data.
-- Run this script in MySQL Workbench or the MySQL command-line client.
-- ============================================================================

CREATE DATABASE IF NOT EXISTS mealmint_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE mealmint_db;

-- Drop existing tables in reverse dependency order for clean re-runs
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS daily_menu;
DROP TABLE IF EXISTS menu_items;

-- ----------------------------------------------------------------------------
-- 1. menu_items: Master catalog of all food items served at the counter
-- ----------------------------------------------------------------------------
CREATE TABLE menu_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    category VARCHAR(50) NOT NULL,
    original_price DECIMAL(10, 2) NOT NULL CHECK (original_price >= 0),
    discount_percent DECIMAL(5, 2) NOT NULL DEFAULT 0.00 CHECK (discount_percent >= 0 AND discount_percent <= 100),
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ----------------------------------------------------------------------------
-- 2. daily_menu: Maps which food items appear on each day of the week
-- ----------------------------------------------------------------------------
CREATE TABLE daily_menu (
    id INT AUTO_INCREMENT PRIMARY KEY,
    day_of_week ENUM('MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY') NOT NULL,
    menu_item_id INT NOT NULL,
    UNIQUE KEY uq_day_item (day_of_week, menu_item_id),
    CONSTRAINT fk_daily_menu_item
        FOREIGN KEY (menu_item_id) REFERENCES menu_items(id)
        ON DELETE CASCADE
);

-- ----------------------------------------------------------------------------
-- 3. orders: Customer orders identified by a unique token number
-- ----------------------------------------------------------------------------
CREATE TABLE orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    token_number VARCHAR(30) NOT NULL UNIQUE,
    day_of_week ENUM('MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY') NOT NULL,
    subtotal_amount DECIMAL(10, 2) NOT NULL,
    discount_amount DECIMAL(10, 2) NOT NULL,
    final_total DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ----------------------------------------------------------------------------
-- 4. order_items: Line-item breakdown stored for every order & receipt
-- ----------------------------------------------------------------------------
CREATE TABLE order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    menu_item_id INT NOT NULL,
    item_name VARCHAR(100) NOT NULL,
    quantity INT NOT NULL CHECK (quantity > 0),
    unit_original_price DECIMAL(10, 2) NOT NULL,
    unit_discount_percent DECIMAL(5, 2) NOT NULL,
    unit_discount_amount DECIMAL(10, 2) NOT NULL,
    unit_final_price DECIMAL(10, 2) NOT NULL,
    line_subtotal DECIMAL(10, 2) NOT NULL,
    line_discount DECIMAL(10, 2) NOT NULL,
    line_total DECIMAL(10, 2) NOT NULL,
    CONSTRAINT fk_order_items_order
        FOREIGN KEY (order_id) REFERENCES orders(id)
        ON DELETE CASCADE,
    CONSTRAINT fk_order_items_menu
        FOREIGN KEY (menu_item_id) REFERENCES menu_items(id)
        ON DELETE RESTRICT
);

-- ============================================================================
-- Sample Menu Items (mix of categories, discounts, and unavailable items)
-- ============================================================================
INSERT INTO menu_items (id, name, category, original_price, discount_percent, is_available) VALUES
(1,  'Aloo Tikki Burger',     'Snacks',    90.00,  10.00, TRUE),
(2,  'Berry Mint Cooler',     'Beverages', 75.00,  0.00,  TRUE),
(3,  'Butter Chicken Bowl',   'Mains',     210.00, 15.00, TRUE),
(4,  'Cheese Garlic Bread',   'Snacks',    110.00, 0.00,  TRUE),
(5,  'Chocolate Lava Cake',   'Desserts',  120.00, 20.00, TRUE),
(6,  'Classic Cold Coffee',   'Beverages', 95.00,  10.00, TRUE),
(7,  'Crispy Paneer Wrap',    'Mains',     150.00, 10.00, TRUE),
(8,  'Dal Makhani Combo',     'Combos',    195.00, 12.00, TRUE),
(9,  'Filter Coffee',         'Beverages', 50.00,  0.00,  TRUE),
(10, 'French Fries',          'Snacks',    85.00,  0.00,  TRUE),
(11, 'Grilled Veg Sandwich',  'Snacks',    115.00, 15.00, TRUE),
(12, 'Gulab Jamun (2 pcs)',   'Desserts',  65.00,  0.00,  FALSE),
(13, 'Hakka Noodles',         'Mains',     145.00, 10.00, TRUE),
(14, 'Lemon Iced Tea',        'Beverages', 70.00,  5.00,  TRUE),
(15, 'Mango Smoothie',        'Beverages', 105.00, 0.00,  FALSE),
(16, 'Masala Chai',           'Beverages', 40.00,  0.00,  TRUE),
(17, 'Masala Dosa',           'Mains',     125.00, 10.00, TRUE),
(18, 'Mint Mojito',           'Beverages', 85.00,  15.00, TRUE),
(19, 'Paneer Tikka Rice Bowl','Mains',     185.00, 10.00, TRUE),
(20, 'Pav Bhaji',             'Mains',     130.00, 0.00,  TRUE),
(21, 'Samosa Platter',        'Snacks',    60.00,  10.00, TRUE),
(22, 'Special Thali',         'Combos',    240.00, 15.00, TRUE),
(23, 'Strawberry Sundae',     'Desserts',  110.00, 10.00, FALSE),
(24, 'Veg Biryani',           'Mains',     170.00, 10.00, TRUE),
(25, 'Veg Momos (6 pcs)',     'Snacks',    95.00,  0.00,  TRUE);

-- ============================================================================
-- Daily Menu Assignments (Distinct menu for each day of the week)
-- ============================================================================

-- MONDAY (Fresh Start Menu)
INSERT INTO daily_menu (day_of_week, menu_item_id) VALUES
('MONDAY', 1), ('MONDAY', 6), ('MONDAY', 7), ('MONDAY', 10),
('MONDAY', 14), ('MONDAY', 16), ('MONDAY', 17), ('MONDAY', 21), ('MONDAY', 12);

-- TUESDAY (Street & Snack Favorites)
INSERT INTO daily_menu (day_of_week, menu_item_id) VALUES
('TUESDAY', 2), ('TUESDAY', 4), ('TUESDAY', 10), ('TUESDAY', 11),
('TUESDAY', 16), ('TUESDAY', 20), ('TUESDAY', 21), ('TUESDAY', 25), ('TUESDAY', 15);

-- WEDNESDAY (Midweek Bowls & Combos)
INSERT INTO daily_menu (day_of_week, menu_item_id) VALUES
('WEDNESDAY', 3), ('WEDNESDAY', 5), ('WEDNESDAY', 6), ('WEDNESDAY', 8),
('WEDNESDAY', 13), ('WEDNESDAY', 18), ('WEDNESDAY', 19), ('WEDNESDAY', 24), ('WEDNESDAY', 23);

-- THURSDAY (Comfort Classics)
INSERT INTO daily_menu (day_of_week, menu_item_id) VALUES
('THURSDAY', 1), ('THURSDAY', 4), ('THURSDAY', 7), ('THURSDAY', 9),
('THURSDAY', 14), ('THURSDAY', 17), ('THURSDAY', 22), ('THURSDAY', 25), ('THURSDAY', 12);

-- FRIDAY (Chef's Special Feast)
INSERT INTO daily_menu (day_of_week, menu_item_id) VALUES
('FRIDAY', 3), ('FRIDAY', 5), ('FRIDAY', 8), ('FRIDAY', 11),
('FRIDAY', 13), ('FRIDAY', 18), ('FRIDAY', 20), ('FRIDAY', 24), ('FRIDAY', 15);

-- SATURDAY (Weekend Hangout)
INSERT INTO daily_menu (day_of_week, menu_item_id) VALUES
('SATURDAY', 1), ('SATURDAY', 2), ('SATURDAY', 4), ('SATURDAY', 5),
('SATURDAY', 6), ('SATURDAY', 10), ('SATURDAY', 19), ('SATURDAY', 22), ('SATURDAY', 23);

-- SUNDAY (Sunday Family Counter)
INSERT INTO daily_menu (day_of_week, menu_item_id) VALUES
('SUNDAY', 3), ('SUNDAY', 7), ('SUNDAY', 8), ('SUNDAY', 9),
('SUNDAY', 16), ('SUNDAY', 17), ('SUNDAY', 21), ('SUNDAY', 22), ('SUNDAY', 24), ('SUNDAY', 12);
