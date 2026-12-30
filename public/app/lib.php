<?php
/** Shared by the website and the admin panel: where things are stored, and small helpers. */
declare(strict_types=1);

const APP = __DIR__;
const ROOT = __DIR__ . '/..';
const BASE = 'https://sadadecor.com/';          // the public address, for search engines and link previews
const MAIL_FROM = 'moayad@sadadecor.com';       // must be a real mailbox of this domain on Hostinger

/**
 * The client's own content, accounts and history. It sits beside public_html, where no visitor can reach it
 * and no website update can overwrite it. If the server does not allow that, a closed folder inside app/ is used.
 */
function data_dir(): string
{
    static $dir = null;
    if ($dir !== null) {
        return $dir;
    }
    foreach ([getenv('SADA_DATA') ?: dirname(APP, 2) . '/sada-data', APP . '/data'] as $try) {
        if (@is_dir($try) ? @is_writable($try) : @mkdir($try, 0700, true)) {
            return $dir = $try;
        }
    }
    throw new RuntimeException('The website cannot write to its data folder.');
}

function read_json(string $file): ?array
{
    $raw = @file_get_contents($file);
    $data = $raw === false ? null : json_decode($raw, true);
    return is_array($data) ? $data : null;
}

/** Writes in one step, so a visitor never meets half a file. */
function write_json(string $file, array $data): void
{
    $json = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT | JSON_THROW_ON_ERROR);
    $tmp = $file . '.' . bin2hex(random_bytes(4)) . '.tmp';
    if (@file_put_contents($tmp, $json) !== strlen($json) || !@rename($tmp, $file)) {
        @unlink($tmp);
        throw new RuntimeException('The website could not save. The hosting storage may be full.');
    }
    @chmod($file, 0600);
}

/** Runs one change at a time, so two people saving together cannot damage a file. */
function locked(string $name, callable $work): mixed
{
    $h = fopen(data_dir() . "/$name.lock", 'c');
    flock($h, LOCK_EX);
    try {
        return $work();
    } finally {
        flock($h, LOCK_UN);
        fclose($h);
    }
}

/** Texts added by a later version of the website get their standard value; everything the client saved wins. */
function with_defaults(array $default, array $saved): array
{
    if (array_is_list($default)) {
        return $saved;
    }
    foreach ($default as $k => $v) {
        if (!array_key_exists($k, $saved)) {
            $saved[$k] = $v;
        } elseif (is_array($v) && is_array($saved[$k])) {
            $saved[$k] = with_defaults($v, $saved[$k]);
        }
    }
    return $saved;
}

function content(): array
{
    $default = read_json(APP . '/content.json') ?? throw new RuntimeException('The website content is missing.');
    try {
        $saved = read_json(data_dir() . '/content.json');
    } catch (RuntimeException) {
        $saved = null;
    }
    if (!$saved) {
        return $default;
    }
    // the privacy page must say where requests are kept, also when the client published before the list of leads existed
    foreach ($saved['privacy']['items'] ?? [] as $k => $x) {
        $saved['privacy']['items'][$k]['text'] = str_replace('The form sends them to our team by email.', 'The form sends them to our team by email and keeps them in the private admin area of this website.', $x['text']);
    }
    return with_defaults($default, $saved);
}

const LEAD_STATES = ['new', 'contacted', 'won', 'closed'];

/** The requests sent with the form, newest first. */
function leads(): array
{
    return read_json(data_dir() . '/leads.json') ?? [];
}

/** Changes the list of leads safely. A damaged file is set aside, never overwritten. */
function change_leads(callable $work): array
{
    return locked('leads', function () use ($work): array {
        $file = data_dir() . '/leads.json';
        $all = read_json($file);
        if ($all === null && is_file($file)) {
            rename($file, data_dir() . '/leads-damaged-' . time() . '.json');
        }
        $all = array_values($work($all ?? []));
        write_json($file, $all);
        return $all;
    });
}

/** Every photo by name: the ones that came with the website and the uploaded ones. */
function photos(): array
{
    static $all = null;
    if ($all === null) {
        $all = [];
        foreach (read_json(APP . '/photos.json') ?? [] as $id => $p) {
            $all[(string) $id] = $p + ['dir' => 'assets/img'];
        }
        foreach (read_json(data_dir() . '/photos.json') ?? [] as $id => $p) {
            $all[(string) $id] = $p + ['dir' => 'uploads', 'own' => true];
        }
    }
    return $all;
}

function e(?string $s): string
{
    return htmlspecialchars((string) $s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/** 04 357 9987 becomes 97143579987; numbers written with + or 00 keep their own country. */
function intl(string $phone): string
{
    $d = (string) preg_replace('/\D/', '', $phone);
    if (str_starts_with(trim($phone), '+')) {
        return $d;
    }
    return str_starts_with($d, '00') ? substr($d, 2) : (str_starts_with($d, '0') ? '971' . substr($d, 1) : $d);
}

/** A brake on repeated attempts: true when this key has been used up. Keeps only a scrambled form of the key. */
function too_many(string $what, string $key, int $max, int $seconds, bool $count = true): bool
{
    return locked('limits', function () use ($what, $key, $max, $seconds, $count): bool {
        $file = data_dir() . '/limits.json';
        $all = array_filter(read_json($file) ?? [], fn ($x): bool => ($x['until'] ?? 0) > time());
        $id = hash('sha256', data_dir() . $what . '|' . $key);
        $n = $all[$id]['n'] ?? 0;
        if ($n >= $max) {
            return true;
        }
        if ($count) {
            $all[$id] = ['n' => $n + 1, 'until' => $all[$id]['until'] ?? time() + $seconds];
            write_json($file, $all);
        }
        return false;
    });
}

function start_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    $dir = data_dir() . '/sessions';
    is_dir($dir) || mkdir($dir, 0700);
    session_save_path($dir);
    ini_set('session.use_strict_mode', '1');
    ini_set('session.gc_maxlifetime', '43200');
    ini_set('session.gc_probability', '1');
    ini_set('session.gc_divisor', '50');
    $https = ($_SERVER['HTTPS'] ?? '') === 'on' || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
    session_name('sada_admin');
    session_set_cookie_params(['path' => '/', 'secure' => $https, 'httponly' => true, 'samesite' => 'Strict']);
    session_start();
}

/** The signed-in person, or null. A changed password or a removed account ends every open session of it. */
function current_user(): ?array
{
    if (empty($_COOKIE['sada_admin'])) {
        return null;
    }
    start_session();
    $s = $_SESSION['user'] ?? null;
    if (!$s || time() - ($_SESSION['seen'] ?? 0) > 43200) {
        return null;
    }
    foreach (read_json(data_dir() . '/users.json') ?? [] as $u) {
        if ($u['id'] === $s && $u['stamp'] === ($_SESSION['stamp'] ?? '')) {
            $_SESSION['seen'] = time();
            return $u;
        }
    }
    return null;
}
