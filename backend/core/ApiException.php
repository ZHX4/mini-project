<?php

class ApiException extends Exception
{
    private int $status;
    private array $details;

    public function __construct(string $message, int $status = 400, array $details = [])
    {
        parent::__construct($message);
        $this->status = $status;
        $this->details = $details;
    }

    public function getStatus(): int
    {
        return $this->status;
    }

    public function getDetails(): array
    {
        return $this->details;
    }
}
