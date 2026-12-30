<?php
/**
 * Receives the consultation form and emails it to the team.
 * The page calls it in the background; without JavaScript it answers with a normal page.
 */
declare(strict_types=1);

const MAIL_TO   = 'moayad@sadadecor.com';   // who receives the requests (several: 'a@x.com, b@x.com')
const MAIL_FROM = 'moayad@sadadecor.com';   // must be a real mailbox of this domain on Hostinger
const SITE_NAME = 'Sada Alrayan website';
const MAX_PER_HOUR = 20;                    // from one visitor address

$wantsJson = str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json');

function answer(int $status, bool $ok, string $message): never
{
    global $wantsJson;
    if ($wantsJson) {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        echo json_encode(['ok' => $ok, 'message' => $message]);
    } elseif ($ok) {
        header('Location: thank-you.html', true, 303);
    } else {
        http_response_code($status);
        header('Content-Type: text/html; charset=utf-8');
        echo '<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Request not sent</title>'
            . '<body style="font:18px/1.6 sans-serif;max-width:32em;margin:15vh auto;padding:0 24px"><p>' . htmlspecialchars($message) . '</p><p><a href="contact.html">Back to the form</a></p>';
    }
    exit;
}

/** One line of text: no line breaks (they could add mail headers), limited length. */
function line(string $key, int $max): string
{
    $value = $_POST[$key] ?? '';
    $value = is_string($value) ? mb_scrub($value, 'UTF-8') : '';
    return mb_substr(trim((string) preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $value)), 0, $max);
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    answer(405, false, 'Please use the form to send a request.');
}
// only our own pages may post here
$origin = parse_url($_SERVER['HTTP_ORIGIN'] ?? '', PHP_URL_HOST);
$host = explode(':', $_SERVER['HTTP_HOST'] ?? '')[0];
if ($origin && strcasecmp($origin, $host) !== 0) {
    answer(403, false, 'Please use the form on our website.');
}
// a field people cannot see: only robots fill it. They are told it worked, and nothing is sent.
if (line('website', 200) !== '') {
    answer(200, true, 'Thank you.');
}

$name = line('name', 100);
$phone = line('phone', 40);
$type = line('type', 60);
$liked = line('liked', 160);
$message = is_string($_POST['msg'] ?? null) ? mb_scrub($_POST['msg'], 'UTF-8') : '';
$message = mb_substr(trim((string) preg_replace('/[^\P{C}\n]+/u', '', str_replace("\r\n", "\n", $message))), 0, 3000);

if ($name === '' || strlen((string) preg_replace('/\D/', '', $phone)) < 7) {
    answer(422, false, 'Please add your name and a phone number we can call.');
}

// a simple brake on repeated sending; it keeps only a scrambled form of the address, in the server's temporary folder
$file = sys_get_temp_dir() . '/sada-form-' . hash('sha256', __FILE__ . ($_SERVER['REMOTE_ADDR'] ?? ''));
$times = array_filter(array_map('intval', @file($file) ?: []), fn (int $t): bool => $t > time() - 3600);
if (count($times) >= MAX_PER_HOUR) {
    answer(429, false, 'We received several requests from you already. Please call us or send a WhatsApp message.');
}
@file_put_contents($file, implode("\n", [...$times, time()]), LOCK_EX);

$lines = ["Name: $name", "Phone: $phone", "Project: $type"];
if ($liked !== '') {
    $lines[] = "Liked: $liked";
}
$body = "A new consultation request from the website.\n\n" . implode("\n", $lines) . ($message !== '' ? "\n\nMessage:\n$message" : '')
    . "\n\nSent " . (new DateTimeImmutable('now', new DateTimeZone('Asia/Dubai')))->format('j F Y, g:i A') . ' (Dubai time)';
$subject = "Consultation request: $name" . ($type !== '' ? " ($type)" : '');

$sent = mail(
    MAIL_TO,
    mb_encode_mimeheader($subject, 'UTF-8', 'B', "\r\n"),
    chunk_split(base64_encode($body)),
    [
        'From' => SITE_NAME . ' <' . MAIL_FROM . '>',
        'MIME-Version' => '1.0',
        'Content-Type' => 'text/plain; charset=UTF-8',
        'Content-Transfer-Encoding' => 'base64',
    ],
    '-f' . MAIL_FROM
);

if (!$sent) {
    error_log('Consultation form: the server did not accept the email.');
    answer(502, false, 'We could not send your request just now.');
}
answer(200, true, 'Thank you. We will call you soon.');
