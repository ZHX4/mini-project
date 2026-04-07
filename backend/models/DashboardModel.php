<?php

class DashboardModel
{
    public function __construct(private PDO $db)
    {
    }

    public function getStats(): array
    {
        $totalQuestions = (int) $this->db->query('SELECT COUNT(*) FROM questions WHERE is_active = 1')->fetchColumn();
        $totalAttempts = (int) $this->db->query('SELECT COUNT(*) FROM attempts')->fetchColumn();
        $avgScore = (float) $this->db->query('SELECT COALESCE(AVG(score_percent), 0) FROM attempts WHERE score_percent IS NOT NULL')->fetchColumn();

        $recentStmt = $this->db->query(
            'SELECT username, score_percent, started_at
             FROM attempts
             WHERE score_percent IS NOT NULL
             ORDER BY started_at DESC
             LIMIT 5'
        );

        return [
            'total_questions' => $totalQuestions,
            'total_attempts' => $totalAttempts,
            'average_score_percent' => round($avgScore, 2),
            'recent_attempts' => $recentStmt->fetchAll(),
        ];
    }
}
