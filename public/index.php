<?php
/** Every page of the website starts here. The texts and photos come from the admin panel. */
declare(strict_types=1);
require __DIR__ . '/app/render.php';

$path = ltrim(rawurldecode((string) parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH)), '/');
$path = $path === 'index.php' ? '' : $path;
if ($path === 'projects') {
    header('Location: /projects/', true, 301);
    exit;
}
header('Cache-Control: no-cache');
header('X-LiteSpeed-Cache-Control: no-cache');

try {
    $preview = isset($_GET['preview']) && ($me = current_user());
    $content = content();
    if ($preview) {
        $content = read_json(data_dir() . '/preview-' . $me['id'] . '.json') ?? $content;
        session_write_close();
    }
    $site = new Site($content);
    if ($path === 'robots.txt') {
        header('Content-Type: text/plain; charset=utf-8');
        exit("User-agent: *\nDisallow: /admin/\n\nSitemap: " . BASE . "sitemap.xml\n");
    }
    if ($path === 'sitemap.xml') {
        header('Content-Type: application/xml; charset=utf-8');
        exit('<?xml version="1.0" encoding="UTF-8"?>' . "\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n" . implode('', array_map(fn ($p): string => '<url><loc>' . BASE . "$p</loc></url>\n", $site->paths())) . "</urlset>\n");
    }
    $html = $site->page($path);
    if ($html === null) {
        http_response_code(404);
        $html = $site->notFound();
    }
    if ($preview) {
        // stay inside the preview while clicking around, and never send a real request from it
        header('Cache-Control: no-store');
        header('X-Robots-Tag: noindex');
        $html = preg_replace_callback('/<a ([^>]*?)href="([^":]*)"/', function (array $m): string {
            [$to, $hash] = explode('#', $m[2] . '#');
            return "<a $m[1]href=\"" . ($to === '' ? '' : $to . (str_contains($to, '?') ? '&amp;' : '?') . 'preview=1') . ($hash === '' ? '' : "#$hash") . '"';
        }, $html);
        $html = str_replace('send.php"', 'preview-only"', $html);
    }
    header('Content-Type: text/html; charset=utf-8');
    echo $html;
} catch (Throwable $x) {
    error_log('Website: ' . $x);
    http_response_code(503);
    header('Retry-After: 300');
    header('Content-Type: text/html; charset=utf-8');
    echo '<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Sada Alrayan</title><body style="font:18px/1.6 sans-serif;max-width:32em;margin:15vh auto;padding:0 24px"><h1>Sada Alrayan</h1><p>The website is being updated. Please try again in a few minutes, or call 04 357 9987.</p>';
}
