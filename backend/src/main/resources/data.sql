INSERT IGNORE INTO users (name, email, password, role, created_at)
VALUES (
    'Sameer Alam',
    'sameeralam@gmail.com',
    '$2b$10$XKPz9ahANUPONlJXCUcNOunJ6W6cc.8NQmOS6R6jvhSynUhcBDlCC',
    'ADMIN',
    NOW()
);
