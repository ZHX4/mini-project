<?php

class SettingsModel
{
    public function __construct(private PDO $db)
    {
    }

    public function getAll(): array
    {
        $stmt = $this->db->query('SELECT `key`, `value` FROM settings ORDER BY `key` ASC');
        $rows = $stmt->fetchAll();

        $settings = [];
        foreach ($rows as $row) {
            $settings[$row['key']] = $row['value'];
        }

        return $settings;
    }

    public function updateMany(array $settings): void
    {
        $stmt = $this->db->prepare(
            'INSERT INTO settings (`key`, `value`) VALUES (:key, :value)
             ON DUPLICATE KEY UPDATE `value` = VALUES(`value`), updated_at = CURRENT_TIMESTAMP'
        );

        foreach ($settings as $key => $value) {
            $stmt->execute([
                'key' => $key,
                'value' => (string) $value,
            ]);
        }
    }
}
