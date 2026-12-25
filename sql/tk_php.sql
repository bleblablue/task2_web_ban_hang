CREATE USER 'chomay_app'@'127.0.0.1'
IDENTIFIED BY 'trang15042007';

GRANT SELECT, INSERT, UPDATE, DELETE
ON chomay.*
TO 'chomay_app'@'127.0.0.1';

SHOW GRANTS FOR 'chomay_app'@'127.0.0.1';
-- tạo tài khoản php cho backend, không dùng chung với root , nếu be có bị kiểm soát thì cũng giảm thiểu thiệt hại