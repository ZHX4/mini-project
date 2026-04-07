<?php

class Request
{
    private array $body;
    private array $query;
    private array $headers;
    private array $attributes = [];

    public function __construct()
    {
        $rawBody = file_get_contents('php://input');
        $jsonBody = json_decode($rawBody ?: '{}', true);

        $this->body = is_array($jsonBody) ? $jsonBody : $_POST;
        $this->query = $_GET;
        $this->headers = function_exists('getallheaders') ? getallheaders() : [];
    }

    public function method(): string
    {
        return strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
    }

    public function path(): string
    {
        $uri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
        return rtrim($uri ?: '/', '/') ?: '/';
    }

    public function body(): array
    {
        return $this->body;
    }

    public function query(?string $key = null, mixed $default = null): mixed
    {
        if ($key === null) {
            return $this->query;
        }
        return $this->query[$key] ?? $default;
    }

    public function header(string $key): ?string
    {
        foreach ($this->headers as $headerKey => $value) {
            if (strcasecmp($headerKey, $key) === 0) {
                return $value;
            }
        }
        return null;
    }

    public function setAttribute(string $key, mixed $value): void
    {
        $this->attributes[$key] = $value;
    }

    public function getAttribute(string $key, mixed $default = null): mixed
    {
        return $this->attributes[$key] ?? $default;
    }
}
