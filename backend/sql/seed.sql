USE quiz_platform;

INSERT INTO admins (username, password_hash, full_name)
VALUES ('admin', '$2y$12$EcEEaz2PuWXXGqS830kTk..XMLKFeBwkGk2mzWVg2.zlEPJoBdmDK', 'Platform Administrator')
ON DUPLICATE KEY UPDATE full_name = VALUES(full_name);

INSERT INTO categories (name)
VALUES
('Programming Basics'),
('Database Systems'),
('Web Development'),
('Computer Networks')
ON DUPLICATE KEY UPDATE name = VALUES(name);

INSERT INTO settings (`key`, `value`) VALUES
('questions_per_quiz', '15'),
('timer_enabled', '1'),
('timer_minutes', '20'),
('allow_category_filter', '1'),
('platform_title', 'Online Quiz Platform')
ON DUPLICATE KEY UPDATE `value` = VALUES(`value`);

INSERT INTO questions (category_id, question_text, question_type, difficulty_level, is_active) VALUES
((SELECT id FROM categories WHERE name = 'Programming Basics'), 'Which keyword declares a constant in JavaScript?', 'SCQ', 'easy', 1),
((SELECT id FROM categories WHERE name = 'Programming Basics'), 'Which of the following are primitive data types in JavaScript?', 'MCQ', 'easy', 1),
((SELECT id FROM categories WHERE name = 'Database Systems'), 'Which SQL command is used to remove a table and its data permanently?', 'SCQ', 'medium', 1),
((SELECT id FROM categories WHERE name = 'Database Systems'), 'Which are valid SQL JOIN types?', 'MCQ', 'medium', 1),
((SELECT id FROM categories WHERE name = 'Web Development'), 'Which HTTP status code means Not Found?', 'SCQ', 'easy', 1),
((SELECT id FROM categories WHERE name = 'Web Development'), 'Which tags are semantic HTML elements?', 'MCQ', 'medium', 1),
((SELECT id FROM categories WHERE name = 'Computer Networks'), 'What device forwards packets between networks?', 'SCQ', 'easy', 1),
((SELECT id FROM categories WHERE name = 'Computer Networks'), 'Which are transport layer protocols?', 'MCQ', 'easy', 1),
((SELECT id FROM categories WHERE name = 'Programming Basics'), 'What is the time complexity of binary search in a sorted array?', 'SCQ', 'medium', 1),
((SELECT id FROM categories WHERE name = 'Programming Basics'), 'Which statements about object-oriented programming are true?', 'MCQ', 'hard', 1),
((SELECT id FROM categories WHERE name = 'Database Systems'), 'Normalization reduces what in relational databases?', 'SCQ', 'medium', 1),
((SELECT id FROM categories WHERE name = 'Database Systems'), 'Which normal forms are commonly used in database design?', 'MCQ', 'medium', 1),
((SELECT id FROM categories WHERE name = 'Web Development'), 'Which CSS property controls the stacking order?', 'SCQ', 'easy', 1),
((SELECT id FROM categories WHERE name = 'Web Development'), 'Which of the following are modern frontend frameworks/libraries?', 'MCQ', 'easy', 1),
((SELECT id FROM categories WHERE name = 'Computer Networks'), 'What does DNS primarily do?', 'SCQ', 'easy', 1),
((SELECT id FROM categories WHERE name = 'Computer Networks'), 'Which are private IPv4 address ranges?', 'MCQ', 'hard', 1),
((SELECT id FROM categories WHERE name = 'Programming Basics'), 'In PHP, which symbol starts a variable name?', 'SCQ', 'easy', 1),
((SELECT id FROM categories WHERE name = 'Programming Basics'), 'Which of the following are valid loop constructs in many programming languages?', 'MCQ', 'easy', 1),
((SELECT id FROM categories WHERE name = 'Database Systems'), 'Which key uniquely identifies a row in a table?', 'SCQ', 'easy', 1),
((SELECT id FROM categories WHERE name = 'Database Systems'), 'Which are ACID properties?', 'MCQ', 'medium', 1);

INSERT INTO answers (question_id, answer_text, is_correct, display_order)
SELECT q.id, a.answer_text, a.is_correct, a.display_order
FROM questions q
JOIN (
    SELECT 'Which keyword declares a constant in JavaScript?' AS question_text, 'const' AS answer_text, 1 AS is_correct, 1 AS display_order
    UNION ALL SELECT 'Which keyword declares a constant in JavaScript?', 'let', 0, 2
    UNION ALL SELECT 'Which keyword declares a constant in JavaScript?', 'var', 0, 3
    UNION ALL SELECT 'Which keyword declares a constant in JavaScript?', 'static', 0, 4

    UNION ALL SELECT 'Which of the following are primitive data types in JavaScript?', 'string', 1, 1
    UNION ALL SELECT 'Which of the following are primitive data types in JavaScript?', 'number', 1, 2
    UNION ALL SELECT 'Which of the following are primitive data types in JavaScript?', 'boolean', 1, 3
    UNION ALL SELECT 'Which of the following are primitive data types in JavaScript?', 'object', 0, 4

    UNION ALL SELECT 'Which SQL command is used to remove a table and its data permanently?', 'DROP TABLE', 1, 1
    UNION ALL SELECT 'Which SQL command is used to remove a table and its data permanently?', 'DELETE', 0, 2
    UNION ALL SELECT 'Which SQL command is used to remove a table and its data permanently?', 'TRUNCATE ROW', 0, 3
    UNION ALL SELECT 'Which SQL command is used to remove a table and its data permanently?', 'REMOVE TABLE', 0, 4

    UNION ALL SELECT 'Which are valid SQL JOIN types?', 'INNER JOIN', 1, 1
    UNION ALL SELECT 'Which are valid SQL JOIN types?', 'LEFT JOIN', 1, 2
    UNION ALL SELECT 'Which are valid SQL JOIN types?', 'RIGHT JOIN', 1, 3
    UNION ALL SELECT 'Which are valid SQL JOIN types?', 'VERTICAL JOIN', 0, 4

    UNION ALL SELECT 'Which HTTP status code means Not Found?', '404', 1, 1
    UNION ALL SELECT 'Which HTTP status code means Not Found?', '200', 0, 2
    UNION ALL SELECT 'Which HTTP status code means Not Found?', '500', 0, 3
    UNION ALL SELECT 'Which HTTP status code means Not Found?', '302', 0, 4

    UNION ALL SELECT 'Which tags are semantic HTML elements?', '<article>', 1, 1
    UNION ALL SELECT 'Which tags are semantic HTML elements?', '<section>', 1, 2
    UNION ALL SELECT 'Which tags are semantic HTML elements?', '<div>', 0, 3
    UNION ALL SELECT 'Which tags are semantic HTML elements?', '<main>', 1, 4

    UNION ALL SELECT 'What device forwards packets between networks?', 'Router', 1, 1
    UNION ALL SELECT 'What device forwards packets between networks?', 'Switch', 0, 2
    UNION ALL SELECT 'What device forwards packets between networks?', 'Hub', 0, 3
    UNION ALL SELECT 'What device forwards packets between networks?', 'Repeater', 0, 4

    UNION ALL SELECT 'Which are transport layer protocols?', 'TCP', 1, 1
    UNION ALL SELECT 'Which are transport layer protocols?', 'UDP', 1, 2
    UNION ALL SELECT 'Which are transport layer protocols?', 'IP', 0, 3
    UNION ALL SELECT 'Which are transport layer protocols?', 'HTTP', 0, 4

    UNION ALL SELECT 'What is the time complexity of binary search in a sorted array?', 'O(log n)', 1, 1
    UNION ALL SELECT 'What is the time complexity of binary search in a sorted array?', 'O(n)', 0, 2
    UNION ALL SELECT 'What is the time complexity of binary search in a sorted array?', 'O(n log n)', 0, 3
    UNION ALL SELECT 'What is the time complexity of binary search in a sorted array?', 'O(1)', 0, 4

    UNION ALL SELECT 'Which statements about object-oriented programming are true?', 'Encapsulation hides internal state', 1, 1
    UNION ALL SELECT 'Which statements about object-oriented programming are true?', 'Inheritance enables reuse', 1, 2
    UNION ALL SELECT 'Which statements about object-oriented programming are true?', 'Polymorphism allows one interface to represent many forms', 1, 3
    UNION ALL SELECT 'Which statements about object-oriented programming are true?', 'OOP forbids abstraction', 0, 4

    UNION ALL SELECT 'Normalization reduces what in relational databases?', 'Data redundancy', 1, 1
    UNION ALL SELECT 'Normalization reduces what in relational databases?', 'Index usage', 0, 2
    UNION ALL SELECT 'Normalization reduces what in relational databases?', 'Query language support', 0, 3
    UNION ALL SELECT 'Normalization reduces what in relational databases?', 'Primary key uniqueness', 0, 4

    UNION ALL SELECT 'Which normal forms are commonly used in database design?', '1NF', 1, 1
    UNION ALL SELECT 'Which normal forms are commonly used in database design?', '2NF', 1, 2
    UNION ALL SELECT 'Which normal forms are commonly used in database design?', '3NF', 1, 3
    UNION ALL SELECT 'Which normal forms are commonly used in database design?', '6NF', 0, 4

    UNION ALL SELECT 'Which CSS property controls the stacking order?', 'z-index', 1, 1
    UNION ALL SELECT 'Which CSS property controls the stacking order?', 'position-order', 0, 2
    UNION ALL SELECT 'Which CSS property controls the stacking order?', 'layer-index', 0, 3
    UNION ALL SELECT 'Which CSS property controls the stacking order?', 'stack', 0, 4

    UNION ALL SELECT 'Which of the following are modern frontend frameworks/libraries?', 'React', 1, 1
    UNION ALL SELECT 'Which of the following are modern frontend frameworks/libraries?', 'Vue', 1, 2
    UNION ALL SELECT 'Which of the following are modern frontend frameworks/libraries?', 'Angular', 1, 3
    UNION ALL SELECT 'Which of the following are modern frontend frameworks/libraries?', 'COBOL', 0, 4

    UNION ALL SELECT 'What does DNS primarily do?', 'Maps domain names to IP addresses', 1, 1
    UNION ALL SELECT 'What does DNS primarily do?', 'Encrypts HTTP traffic', 0, 2
    UNION ALL SELECT 'What does DNS primarily do?', 'Routes packets at layer 2', 0, 3
    UNION ALL SELECT 'What does DNS primarily do?', 'Stores browser cookies', 0, 4

    UNION ALL SELECT 'Which are private IPv4 address ranges?', '10.0.0.0/8', 1, 1
    UNION ALL SELECT 'Which are private IPv4 address ranges?', '172.16.0.0/12', 1, 2
    UNION ALL SELECT 'Which are private IPv4 address ranges?', '192.168.0.0/16', 1, 3
    UNION ALL SELECT 'Which are private IPv4 address ranges?', '8.8.8.0/24', 0, 4

    UNION ALL SELECT 'In PHP, which symbol starts a variable name?', '$', 1, 1
    UNION ALL SELECT 'In PHP, which symbol starts a variable name?', '#', 0, 2
    UNION ALL SELECT 'In PHP, which symbol starts a variable name?', '@', 0, 3
    UNION ALL SELECT 'In PHP, which symbol starts a variable name?', '&', 0, 4

    UNION ALL SELECT 'Which of the following are valid loop constructs in many programming languages?', 'for', 1, 1
    UNION ALL SELECT 'Which of the following are valid loop constructs in many programming languages?', 'while', 1, 2
    UNION ALL SELECT 'Which of the following are valid loop constructs in many programming languages?', 'do-while', 1, 3
    UNION ALL SELECT 'Which of the following are valid loop constructs in many programming languages?', 'repeat-unless', 0, 4

    UNION ALL SELECT 'Which key uniquely identifies a row in a table?', 'Primary key', 1, 1
    UNION ALL SELECT 'Which key uniquely identifies a row in a table?', 'Foreign key', 0, 2
    UNION ALL SELECT 'Which key uniquely identifies a row in a table?', 'Composite display key', 0, 3
    UNION ALL SELECT 'Which key uniquely identifies a row in a table?', 'Sort key', 0, 4

    UNION ALL SELECT 'Which are ACID properties?', 'Atomicity', 1, 1
    UNION ALL SELECT 'Which are ACID properties?', 'Consistency', 1, 2
    UNION ALL SELECT 'Which are ACID properties?', 'Isolation', 1, 3
    UNION ALL SELECT 'Which are ACID properties?', 'Distribution', 0, 4
) a ON q.question_text = a.question_text;
