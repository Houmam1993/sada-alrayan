<?php
/** The admin panel: sign in, edit, preview, publish. */
declare(strict_types=1);
require __DIR__ . '/../app/render.php';

const KEEP = 60;             // published versions kept in the history
const PASS_MIN = 10;

header('Cache-Control: no-store');
header('X-Robots-Tag: noindex, nofollow');
header("Content-Security-Policy: default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'self'");

// ---------- accounts ----------

function users(): array { return read_json(data_dir() . '/users.json') ?? []; }
function save_users(array $u): void { write_json(data_dir() . '/users.json', array_values($u)); }
function ip(): string { return $_SERVER['REMOTE_ADDR'] ?? ''; }
function csrf(): string { return $_SESSION['csrf'] ??= bin2hex(random_bytes(24)); }
function field(string $k): string { return is_string($_POST[$k] ?? null) ? $_POST[$k] : ''; }

/** Returns what is wrong with a new account, or an empty string. */
function account_problem(string $name, string $email, string $pass): string
{
    return match (true) {
        trim($name) === '' => 'Please write a name.',
        !filter_var($email, FILTER_VALIDATE_EMAIL) => 'Please write a full email address.',
        default => password_problem($pass, $email),
    };
}
function password_problem(string $pass, string $email): string
{
    return match (true) {
        mb_strlen($pass) < PASS_MIN => 'The password needs at least ' . PASS_MIN . ' characters.',
        strlen($pass) > 72 => 'The password is too long. Please use 72 characters or fewer.',
        strcasecmp($pass, $email) === 0 || preg_match('/^(.)\1*$/u', $pass) || preg_match('/^(0?123456789\d*|password\d*|qwertyuiop.*|sadaalrayan\d*)$/i', $pass) => 'This password is too easy to guess.',
        default => '',
    };
}
function new_user(string $name, string $email, string $pass, string $role): array
{
    return ['id' => bin2hex(random_bytes(6)), 'name' => mb_substr(trim($name), 0, 60), 'email' => mb_strtolower(trim($email)), 'hash' => password_hash($pass, PASSWORD_DEFAULT), 'role' => $role, 'stamp' => bin2hex(random_bytes(6))];
}
function sign_in(array $u): never
{
    session_regenerate_id(true);
    $_SESSION = ['user' => $u['id'], 'stamp' => $u['stamp'], 'seen' => time()];
    csrf();
    header('Location: ./', true, 303);
    exit;
}

/** The code proves that the first person to set up the panel can open the hosting files. */
function setup_code(): string
{
    $file = data_dir() . '/setup-code.txt';
    $code = trim((string) @file_get_contents($file));
    if (strlen($code) < 8) {
        $abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        for ($code = '', $i = 0; $i < 10; $i++) {
            $code .= $abc[random_int(0, 31)];
        }
        file_put_contents($file, $code . "\n");
        chmod($file, 0600);
    }
    return $code;
}

function screen(string $title, string $inner, string $problem = ''): never
{
    $css = 'admin.css?v=' . substr(md5_file(__DIR__ . '/admin.css'), 0, 8);
    $problem = $problem === '' ? '' : '<p class="problem" role="alert">' . e($problem) . '</p>';
    echo '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' . e($title) . ' | Sada Alrayan</title><meta name="robots" content="noindex"><link rel="icon" href="../favicon.ico"><link rel="stylesheet" href="' . $css . '"></head><body class="door"><main><img src="../assets/img/logo-wide.svg" alt="Sada Alrayan" width="200" height="52"><h1>' . e($title) . "</h1>$problem$inner</main></body></html>";
    exit;
}
function input(string $label, string $name, string $type, string $auto, string $value = '', string $help = ''): string
{
    return '<label><span>' . e($label) . "</span><input name=\"$name\" type=\"$type\" autocomplete=\"$auto\" required value=\"" . e($value) . '">' . ($help === '' ? '' : '<small>' . e($help) . '</small>') . '</label>';
}

try {
    data_dir();
} catch (Throwable) {
    screen('The panel cannot start', '<p>The website is not allowed to save files on this hosting. Please ask the person who manages the hosting to allow writing beside the public_html folder.</p>');
}
start_session();
$post = $_SERVER['REQUEST_METHOD'] === 'POST';
$token = csrf();
if ($post && !hash_equals($token, (string) ($_SERVER['HTTP_X_CSRF'] ?? field('csrf')))) {
    if (isset($_GET['do'])) {
        reply(['error' => 'Your session has ended. Copy any text you want to keep, then sign in again.'], 401);
    }
    $expired = 'The page was open for too long. Please try again.';
}
$hidden = '<input type="hidden" name="csrf" value="' . $token . '">';

if (!users()) {
    if (isset($_GET['do'])) {
        reply(['error' => 'Please sign in again.'], 401);
    }
    $problem = $expired ?? '';
    $code = setup_code();
    if ($post && $problem === '') {
        if (too_many('setup', ip(), 10, 900)) {
            $problem = 'Too many attempts. Please wait 15 minutes.';
        } elseif (!hash_equals($code, strtoupper(trim(field('code'))))) {
            $problem = 'The setup code is not right.';
        } elseif (($problem = account_problem(field('name'), field('email'), field('password'))) === '') {
            $u = new_user(field('name'), field('email'), field('password'), 'owner');
            $made = locked('users', function () use ($u): bool {
                if (users()) {
                    return false;
                }
                save_users([$u]);
                return true;
            });
            @unlink(data_dir() . '/setup-code.txt');
            $made ? sign_in($u) : $problem = 'An account was just made. Reload the page to sign in.';
        }
    }
    $folder = data_dir() === APP . '/data' ? 'public_html/app/data' : basename(data_dir());
    screen('Set up the admin panel', '<p>This is done once. It makes the first account, which can add other people later.</p><form method="post">' . $hidden
        . input('Setup code', 'code', 'text', 'off', field('code'), "Open the File Manager in Hostinger. The code is in the folder \"$folder\", in the file setup-code.txt.")
        . input('Your name', 'name', 'text', 'name', field('name')) . input('Email', 'email', 'email', 'username', field('email')) . input('Choose a password', 'password', 'password', 'new-password', '', 'At least ' . PASS_MIN . ' characters. A short sentence is easy to remember and hard to guess.')
        . '<button class="main">Create my account</button></form>', $problem);
}

$me = current_user();
if (!$me) {
    if (isset($_GET['do'])) {
        reply(['error' => 'Your session has ended. Copy any text you want to keep, then sign in again.'], 401);
    }
    $problem = $expired ?? '';
    if ($post && $problem === '') {
        $mail = mb_strtolower(trim(field('email')));
        if (too_many('login', ip(), 10, 900) || too_many('account', $mail, 30, 3600)) {
            $problem = 'Too many attempts. Please wait 15 minutes and try again.';
        } else {
            $found = null;
            foreach (users() as $u) {
                $found = $u['email'] === $mail ? $u : $found;
            }
            // the check takes the same time for unknown addresses, so nobody can find out who has an account
            $ok = password_verify(field('password'), $found['hash'] ?? '$2y$10$nasqryTs84vPBKk6Q71R1.Zr9/hki7LD52uj/sS.zai5Uc5faS1eG');
            if ($found && $ok) {
                sign_in($found);
            }
            $problem = 'The email or the password is not right.';
        }
    }
    screen('Sign in', '<form method="post">' . $hidden . input('Email', 'email', 'email', 'username', field('email')) . input('Password', 'password', 'password', 'current-password')
        . '<button class="main">Sign in</button></form><p class="quiet">Forgot your password? The owner of the panel can set a new one for you under People.</p>', $problem);
}

// ---------- requests from the panel ----------

function reply(array $data, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}
function version(): string { return (string) @md5_file(data_dir() . '/content.json'); }
function people(): array { return array_map(fn ($u): array => array_intersect_key($u, ['id' => 1, 'name' => 1, 'email' => 1, 'role' => 1]), users()); }

function publish(array $c, string $who, string $note): void
{
    $dir = data_dir() . '/history';
    is_dir($dir) || mkdir($dir, 0700);
    write_json($dir . '/' . gmdate('Ymd-His') . '-' . bin2hex(random_bytes(2)) . '.json', ['time' => time(), 'who' => $who, 'note' => $note, 'content' => $c]);
    write_json(data_dir() . '/content.json', $c);
    $old = glob($dir . '/*.json');
    sort($old);
    array_map('unlink', array_slice($old, 0, max(0, count($old) - KEEP)));
}
function history(): array
{
    $out = [];
    foreach (array_reverse(glob(data_dir() . '/history/*.json') ?: []) as $f) {
        $h = read_json($f);
        if ($h) {
            $out[] = ['id' => basename($f, '.json'), 'time' => $h['time'], 'who' => $h['who'], 'note' => $h['note']];
        }
    }
    return $out;
}

/** Saves a photo in the sizes the website uses. It is drawn again from its pixels, so nothing else in the file survives. */
function add_photo(): array
{
    $up = $_FILES['photo'] ?? null;
    if (!$up || $up['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($up['tmp_name'])) {
        throw new DomainException('The photo did not arrive. Please try again with a smaller one.');
    }
    $info = @getimagesize($up['tmp_name']);
    if (!$info || !in_array($info[2], [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP], true)) {
        throw new DomainException('Please choose a JPG, PNG or WebP photo.');
    }
    [$w, $h] = $info;
    if ($w * $h > 30_000_000 || max($w / $h, $h / $w) > 6) {
        throw new DomainException('This photo is too large or too narrow for the website.');
    }
    if (min($w, $h) < 200) {
        throw new DomainException('This photo is too small. It needs at least 200 pixels on each side.');
    }
    @ini_set('memory_limit', '512M');
    $src = @imagecreatefromstring((string) file_get_contents($up['tmp_name']));
    if (!$src) {
        throw new DomainException('This photo cannot be read. Please save it again as JPG.');
    }
    $dir = ROOT . '/uploads';
    is_dir($dir) || @mkdir($dir, 0755);
    $id = 'p' . gmdate('ymdHis') . bin2hex(random_bytes(3));
    $make = function (string $suffix, int $max) use ($src, $w, $h, $dir, $id): array {
        $k = min(1, $max / $w);
        [$nw, $nh] = [max(1, (int) round($w * $k)), max(1, (int) round($h * $k))];
        $im = imagecreatetruecolor($nw, $nh);
        imagefill($im, 0, 0, imagecolorallocate($im, 255, 255, 255));
        imagecopyresampled($im, $src, 0, 0, 0, 0, $nw, $nh, $w, $h);
        if (!@imagewebp($im, "$dir/$id$suffix.webp", 82)) {
            throw new RuntimeException('The photo could not be saved. The hosting storage may be full.');
        }
        return [$nw, $nh];
    };
    [$mw, $mh] = $make('', 1600);
    $make('-s', 720);
    $p = ['w' => $mw, 'h' => $mh];
    if ($w >= 2000) {
        $make('-xl', 2400);
        $p['xl'] = true;
    }
    $p['name'] = mb_substr(mb_scrub(pathinfo((string) $up['name'], PATHINFO_FILENAME), 'UTF-8'), 0, 60);
    locked('photos', function () use ($id, $p): void {
        $f = data_dir() . '/photos.json';
        write_json($f, (read_json($f) ?? []) + [$id => $p]);
    });
    return [$id => $p + ['dir' => 'uploads', 'own' => true]];
}

if (isset($_GET['do'])) {
    if (!$post) {
        reply(['error' => 'Not allowed.'], 405);
    }
    $me_owner = $me['role'] === 'owner';
    session_write_close();   // several photos can be uploaded side by side
    $in = $_GET['do'] === 'upload' ? [] : (json_decode((string) file_get_contents('php://input'), true) ?? []);
    $s = fn (string $k): string => is_string($in[$k] ?? null) ? $in[$k] : '';
    try {
        switch ($_GET['do']) {
            case 'publish':
            case 'preview':
                $bad = [];
                $c = with_ids(clean(schema(), $in['content'] ?? null, $bad, photos()));
                if ($_GET['do'] === 'preview') {
                    write_json(data_dir() . "/preview-{$me['id']}.json", $c);
                    reply(['ok' => true, 'ids' => array_column($c['projects'], 'id')]);
                }
                if ($bad) {
                    reply(['bad' => $bad], 422);
                }
                locked('content', function () use ($c, $in, $me): void {
                    if (($in['version'] ?? '') !== version()) {
                        reply(['error' => 'Someone else published a change while you were editing. Copy any text you want to keep, reload this page and make your change again.'], 409);
                    }
                    publish($c, $me['name'], '');
                });
                reply(['ok' => true, 'content' => $c, 'version' => version()]);
            case 'history':
                reply(['history' => history()]);
            case 'restore':
                if ($s('id') === 'first') {
                    $h = ['content' => read_json(APP . '/content.json'), 'time' => null];
                } else {
                    $h = preg_match('/^\d{8}-\d{6}-[0-9a-f]{4}$/', $s('id')) ? read_json(data_dir() . '/history/' . $s('id') . '.json') : null;
                }
                $h || throw new DomainException('This version is no longer there.');
                $bad = [];
                $c = with_ids(clean(schema(), with_defaults(read_json(APP . '/content.json'), $h['content']), $bad, photos()));
                locked('content', fn () => publish($c, $me['name'], $h['time'] ? 'restored:' . $h['time'] : 'restored:first'));
                reply(['ok' => true, 'content' => $c, 'version' => version()]);
            case 'leads':
                reply(['leads' => leads()]);
            case 'lead':
                in_array($s('state'), LEAD_STATES, true) || throw new DomainException('Unknown state.');
                $found = false;
                $all = change_leads(function (array $all) use ($s, &$found): array {
                    foreach ($all as $k => $x) {
                        if ($x['id'] === $s('id')) {
                            $found = true;
                            $all[$k]['state'] = $s('state');
                            $all[$k]['note'] = mb_substr(trim((string) preg_replace('/[^\P{C}\n]+/u', '', mb_scrub($s('note'), 'UTF-8'))), 0, 3000);
                        }
                    }
                    return $all;
                });
                $found || throw new DomainException('This lead is no longer in the list.');
                reply(['ok' => true, 'leads' => $all]);
            case 'delete-lead':
                reply(['ok' => true, 'leads' => change_leads(fn (array $all): array => array_filter($all, fn ($x): bool => $x['id'] !== $s('id')))]);
            case 'upload':
                reply(['ok' => true, 'photos' => add_photo()]);
            case 'delete-photo':
                $id = $s('id');
                locked('photos', function () use ($id): void {
                    $f = data_dir() . '/photos.json';
                    $all = read_json($f) ?? [];
                    isset($all[$id]) || throw new DomainException('This photo came with the website and cannot be deleted.');
                    !str_contains(json_encode(content()), "\"$id\"") || throw new DomainException('This photo is used on the website. Replace it there first, then publish.');
                    unset($all[$id]);
                    write_json($f, $all);
                    foreach (['', '-s', '-xl'] as $x) {
                        @unlink(ROOT . "/uploads/$id$x.webp");
                    }
                });
                reply(['ok' => true]);
            case 'password':
                $u = array_values(array_filter(users(), fn ($x) => $x['id'] === $me['id']))[0];
                !too_many('password', $me['id'], 10, 900) || throw new DomainException('Too many attempts. Please wait 15 minutes.');
                password_verify($s('old'), $u['hash']) || throw new DomainException('Your current password is not right.');
                // fall through to setting the new one
            case 'set-password':
                $id = $_GET['do'] === 'password' ? $me['id'] : $s('id');
                $id === $me['id'] ? ($_GET['do'] === 'password' || throw new DomainException('Use "Change my password".')) : ($me_owner || throw new DomainException('Only the owner can do this.'));
                $stamp = locked('users', function () use ($id, $s): string {
                    $all = users();
                    foreach ($all as $k => $u) {
                        if ($u['id'] === $id) {
                            $p = password_problem($s('new'), $u['email']);
                            $p === '' || throw new DomainException($p);
                            $all[$k]['hash'] = password_hash($s('new'), PASSWORD_DEFAULT);
                            $all[$k]['stamp'] = bin2hex(random_bytes(6));
                            save_users($all);
                            return $all[$k]['stamp'];
                        }
                    }
                    throw new DomainException('This account no longer exists.');
                });
                if ($id === $me['id']) {
                    start_session();
                    $_SESSION['stamp'] = $stamp;
                }
                reply(['ok' => true]);
            case 'add-person':
                $me_owner || throw new DomainException('Only the owner can do this.');
                $p = account_problem($s('name'), trim($s('email')), $s('new'));
                $p === '' || throw new DomainException($p);
                locked('users', function () use ($s): void {
                    $all = users();
                    $u = new_user($s('name'), $s('email'), $s('new'), 'editor');
                    !in_array($u['email'], array_column($all, 'email'), true) || throw new DomainException('This email already has an account.');
                    count($all) < 20 || throw new DomainException('There are already 20 accounts.');
                    save_users([...$all, $u]);
                });
                reply(['ok' => true, 'people' => people()]);
            case 'remove-person':
                $me_owner || throw new DomainException('Only the owner can do this.');
                $s('id') !== $me['id'] || throw new DomainException('You cannot remove yourself.');
                locked('users', fn () => save_users(array_filter(users(), fn ($u) => $u['id'] !== $s('id'))));
                reply(['ok' => true, 'people' => people()]);
            case 'sign-out':
                start_session();
                $_SESSION = [];
                session_destroy();
                reply(['ok' => true]);
        }
        reply(['error' => 'Unknown request.'], 404);
    } catch (DomainException $x) {
        reply(['error' => $x->getMessage()], 422);
    } catch (Throwable $x) {
        error_log('Admin panel: ' . $x);
        reply(['error' => 'Something went wrong on the server, and nothing was changed. Please try again.'], 500);
    }
}

$all = photos();
$data = ['content' => content(), 'schema' => schema(), 'screens' => screens(), 'photos' => $all, 'order' => array_map('strval', array_keys($all)), 'icons' => array_map(fn ($i) => $i[1], ICONS), 'land' => LAND, 'version' => version(), 'csrf' => $token, 'me' => ['id' => $me['id'], 'name' => $me['name'], 'role' => $me['role']], 'leads' => leads(), 'people' => $me['role'] === 'owner' ? people() : [], 'passMin' => PASS_MIN];
$v = fn (string $f): string => "$f?v=" . substr(md5_file(__DIR__ . "/$f"), 0, 8);
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Admin | Sada Alrayan</title>
<meta name="robots" content="noindex">
<link rel="icon" href="../favicon.ico">
<link rel="stylesheet" href="<?= $v('admin.css') ?>">
</head>
<body>
<header class="bar"><a href="#home" class="logo"><img src="../assets/img/logo-wide.svg" alt="Sada Alrayan" width="156" height="41"></a>
<p id="state" role="status"></p>
<div class="acts"><button type="button" id="preview">Preview</button><button type="button" id="publish" class="main" disabled>Publish</button></div></header>
<nav id="nav" aria-label="Parts of the website"></nav>
<main id="page" tabindex="-1"><noscript><p>Please switch on JavaScript to use the admin panel.</p></noscript></main>
<script type="application/json" id="data"><?= json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP | JSON_THROW_ON_ERROR) ?></script>
<script src="<?= $v('admin.js') ?>"></script>
</body>
</html>
