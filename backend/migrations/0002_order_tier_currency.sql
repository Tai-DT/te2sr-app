-- Thêm thông tin gói dịch vụ và loại tiền tệ cho đơn hàng.
ALTER TABLE orders ADD COLUMN package_tier TEXT;
ALTER TABLE orders ADD COLUMN currency TEXT NOT NULL DEFAULT 'USD';
