<?php
/** Builds every page of the website from the content. The look is in assets/css/site.css, the movement in assets/js/site.js. */
declare(strict_types=1);
require_once __DIR__ . '/lib.php';
require_once __DIR__ . '/schema.php';

const CH = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M4.500 2.500 8 6 4.500 9.500" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
const WAI = '<svg class="wai" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a9.9 9.9 0 0 0-8.5 15L2 22l5.200-1.400A9.900 9.900 0 1 0 12 2zm0 1.800a8.100 8.100 0 1 1-4.300 15l-.3-.2-3 .8.8-2.900-.2-.3A8.100 8.100 0 0 1 12 3.800zM8.500 7.300c-.2 0-.5.1-.7.300-.3.300-.9.900-.9 2.100s.9 2.400 1 2.600c.1.200 1.800 2.800 4.400 3.800 2.100.8 2.600.7 3 .6.500 0 1.500-.6 1.700-1.200.2-.6.2-1.100.1-1.200 0-.1-.2-.2-.5-.300l-1.700-.8c-.2-.1-.4-.1-.6.100l-.8 1c-.1.200-.3.200-.5.100-.300-.1-1.100-.4-2-1.200-.8-.7-1.300-1.500-1.400-1.800-.1-.2 0-.4.100-.5l.4-.5c.1-.1.200-.300.300-.4v-.4l-.8-1.900c-.2-.5-.4-.4-.6-.4h-.5z"/></svg>';
const FULL = '(max-aspect-ratio:1/1) 190vw, 100vw';
const TILE = '(max-width:700px) 100vw, (max-width:1100px) 50vw, 33vw';
/** The real coastline of Dubai and Sharjah (Natural Earth, public domain), drawn on a 640 by 590 map. */
const LAND = '-25.3,632.8 -2.5,621.6 38.0,597.8 32.9,569.8 74.7,560.0 78.5,564.2 174.8,453.6 302.8,285.6 311.6,264.6 306.6,245.0 334.4,224.0 352.2,226.8 371.2,252.0 380.0,273.0 371.2,289.8 357.2,316.4 388.9,306.6 397.8,281.4 388.9,250.6 362.3,203.0 357.2,190.4 366.1,179.2 402.8,138.6 416.8,134.4 434.5,134.4 430.7,117.6 430.7,100.8 439.6,86.8 453.5,77.0 466.2,86.8 489.0,65.8 530.8,11.2 539.6,11.2 544.7,28.0 553.6,28.0 562.4,0.0 571.3,11.2 590.3,-40.6 603.0,-64.4 700,-60 700,660 -60,660';

final class Site
{
    private string $r = '';          // the way back to the main folder from the current page
    private array $projects = [];    // the visible ones, by id
    private array $photos;

    public function __construct(private array $c)
    {
        $this->photos = photos();
        foreach ($c['projects'] as $p) {
            $p['photos'] = array_values(array_filter($p['photos'], fn ($n): bool => isset($this->photos[$n])));
            if ($p['show'] && $p['photos']) {
                $this->projects[$p['id']] = $p;
            }
        }
    }

    /** All addresses of the website, for the search engines. */
    public function paths(): array
    {
        return ['', 'about.html', 'services.html', 'projects/', ...array_map(fn ($i): string => "projects/$i.html", array_keys($this->projects)), 'contact.html', 'privacy.html'];
    }

    /** The page at this address, or null when there is none. */
    public function page(string $path): ?string
    {
        $this->r = str_starts_with($path, 'projects/') ? '../' : '';
        $c = $this->c;
        switch ($path) {
            case '':
                return $this->shell($path, $c['home']['seo'], $this->home(), 'home', [$this->business()]);
            case 'about.html':
                return $this->shell($path, $c['about']['seo'], $this->about(), 'about', [$this->crumbs([$c['common']['menu']['about'], $path])]);
            case 'services.html':
                return $this->shell($path, $c['services_page']['seo'], $this->services(), 'services', [$this->crumbs([$c['common']['menu']['services'], $path])]);
            case 'projects/':
                return $this->shell($path, $c['projects_page']['seo'], $this->projects(), 'projects', [$this->crumbs([$c['common']['menu']['projects'], $path])]);
            case 'contact.html':
                return $this->shell($path, $c['contact']['seo'], '<div class="strip"></div>' . $this->form('h1'), 'contact', [$this->crumbs([$c['common']['menu']['contact'], $path])], end: false);
            case 'privacy.html':
                return $this->shell($path, $c['privacy']['seo'], $this->privacy(), '', end: false);
            case 'thank-you.html':
                $t = $c['thanks'];
                return $this->shell($path, ['title' => $t['title'] . ' | ' . $c['company']['name'], 'text' => $t['text']], $this->band($t, '<div class="acts">' . $this->wapill() . $this->pill($this->r . 'projects/', $c['common']['view_projects']) . '</div>'), '', end: false, listed: false);
        }
        if (preg_match('#^projects/([a-z0-9-]+)\.html$#', $path, $m) && isset($this->projects[$m[1]])) {
            return $this->project($this->projects[$m[1]]);
        }
        return null;
    }

    /** Shown at any wrong address, so its links start from the root of the domain. */
    public function notFound(): string
    {
        $this->r = '/';
        $t = $this->c['notfound'];
        return $this->shell('404.html', ['title' => $t['title'] . ' | ' . $this->c['company']['name'], 'text' => $t['text']],
            $this->band($t, '<div class="acts">' . $this->pill('/projects/', $this->c['common']['view_projects'], 'fill') . $this->pill('/', $this->c['common']['menu']['home']) . '</div>'), '', end: false, listed: false);
    }

    // ---------- small parts ----------

    private function t(string $s, array $more = []): string
    {
        return strtr($s, $more + ['{phone}' => $this->c['company']['phone'], '{whatsapp}' => $this->c['company']['whatsapp'], '{email}' => $this->c['company']['email']]);
    }

    private function paras(string $s): string
    {
        $out = '';
        foreach (preg_split('/\n+/', $s) as $line) {
            $out .= trim($line) === '' ? '' : '<p>' . strtr(e(trim($line)), [
                '{email}' => '<a href="mailto:' . e($this->c['company']['email']) . '">' . e($this->c['company']['email']) . '</a>',
                '{phone}' => '<a href="tel:' . $this->tel() . '">' . e($this->c['company']['phone']) . '</a>',
            ]) . '</p>';
        }
        return $out;
    }

    private function tel(): string { return '+' . intl($this->c['company']['phone']); }
    private function wa(?string $text = null): string { return e('https://wa.me/' . intl($this->c['company']['whatsapp']) . '?text=' . rawurlencode($text ?? $this->t($this->c['common']['wa_message']))); }

    private function img(string $n, string $alt = '', string $sizes = FULL, bool $eager = false, string $pos = ''): string
    {
        if (!isset($this->photos[$n])) {
            return '';
        }
        $p = $this->photos[$n];
        $f = $this->r . $p['dir'] . '/' . $n;
        return "<img src=\"$f.webp\" srcset=\"$f-s.webp 720w, $f.webp {$p['w']}w" . (empty($p['xl']) ? '' : ", $f-xl.webp 2400w") . "\" sizes=\"$sizes\" width=\"{$p['w']}\" height=\"{$p['h']}\" alt=\"" . e($alt) . '"'
            . ($pos ? " style=\"object-position:$pos\"" : '') . ($eager ? ' fetchpriority="high"' : ' loading="lazy"') . ' decoding="async">';
    }

    private function pill(string $href, string $text, string $cls = ''): string { return "<a class=\"pill $cls\" href=\"" . e($href) . '"><i>' . CH . '</i>' . e($text) . '</a>'; }
    private function wapill(?string $text = null): string { return '<a class="pill " href="' . $this->wa($text) . '" target="_blank" rel="noopener"><i>' . WAI . '</i>' . e($this->c['common']['wa_label']) . '</a>'; }
    private function label(string $t, string $tag = 'p'): string { return $t === '' ? '' : "<$tag class=\"label \">" . e($t) . "</$tag>"; }
    private function para(string $t): string { return $t === '' ? '' : '<p>' . nl2br(e($t), false) . '</p>'; }

    /** Opening of the inner pages: room for the header, then a label and the page title. */
    private function band(array $t, string $extra = ''): string
    {
        return '<div class="strip"></div><section class="open wrap">' . $this->label($t['label']) . '<h1>' . e($t['title']) . '</h1>' . $this->para($t['text'] ?? '') . "$extra</section>";
    }

    private function wide(array $w): string { return $w['show'] && $w['photo'] !== '' ? '<section class="wide" aria-hidden="true">' . $this->img($w['photo']) . '</section>' : ''; }

    private function tile(array $p, string $photo = '', string $h = 'h3', bool $eager = false): string
    {
        $photo = isset($this->photos[$photo]) ? $photo : $p['photos'][0];
        return "<a class=\"tile\" href=\"{$this->r}projects/{$p['id']}.html\" data-c=\"{$p['category']}\">" . $this->img($photo, $p['title'] . ', ' . $p['location'], TILE, $eager) . "<span class=\"cap\"><$h>" . e($p['title']) . "</$h><i>" . e($p['location']) . '</i></span></a>';
    }

    private function figures(): string
    {
        $out = '';
        foreach ($this->c['common']['figures'] as $x) {
            $n = preg_match('/^(\d{1,6})\+$/', $x['value'], $m) ? " data-n=\"$m[1]\"" : '';
            $out .= '<div><dt>' . e($x['label']) . "</dt><dd$n>" . e($x['value']) . '</dd></div>';
        }
        return $out ? "<dl class=\"figs\">$out</dl>" : '';
    }

    private function link(string $to): string
    {
        [$kind, $what] = explode(':', $to . ':');
        return $this->r . match ($kind) {
            'project' => isset($this->projects[$what]) ? "projects/$what.html" : 'projects/',
            'projects' => 'projects/' . ($what ? "#$what" : ''),
            default => "$kind.html",
        };
    }

    /** A full-screen photo with a title. With several it becomes the slider of the home page. */
    private function scene(array $items, string $h = 'h2'): string
    {
        $items = array_values(array_filter($items, fn ($x): bool => isset($this->photos[$x['photo']])));
        $many = count($items) > 1;
        $out = '';
        foreach ($items as $k => $x) {
            $words = implode(' ', array_map(fn ($w): string => '<span class="w">' . implode('', array_map(fn ($l): string => '<span>' . e($l) . '</span>', mb_str_split($w))) . '</span>', explode(' ', $x['title'])));
            $link = isset($this->projects[$x['project'] ?? '']) ? $this->pill("{$this->r}projects/{$x['project']}.html", $this->c['common']['view_project'], 'light') : '';
            $out .= '<div class="slide' . ($k ? '' : ' on') . '"' . ($many ? ' role="group" aria-label="' . ($k + 1) . ' of ' . count($items) . '" ' : '') . ($k ? ' inert' : '') . '><div class="pic">' . $this->img($x['photo'], $x['alt'], FULL, $k === 0, $x['focus'])
                . '</div><div class="copy">' . ($x['label'] === '' ? '' : '<p class="kind">' . e($x['label']) . '</p>') . "<$h aria-label=\"" . e($x['title']) . "\"><span aria-hidden=\"true\">$words</span></$h>$link</div></div>";
        }
        if ($many) {
            $out .= '<div class="strip-th">';
            foreach ($items as $k => $x) {
                $out .= '<button type="button" class="th' . ($k ? '' : ' on') . '" aria-label="Show ' . e($x['title']) . '"><span>' . $this->img($x['photo'], '', '120px', $k === 0) . '</span><b>' . sprintf('%02d', $k + 1) . '</b></button>';
            }
            $out .= '</div><div class="big" aria-hidden="true">01</div><div class="ctrl"><button type="button" class="prev" aria-label="Previous project">' . CH . '</button><button type="button" class="hold" aria-label="Pause the slides"><i></i><i></i></button><button type="button" class="next" aria-label="Next project">' . CH . '</button></div>';
        }
        return '<section class="scene' . ($many ? ' many' : '') . '"' . ($many ? ' aria-roledescription="carousel" aria-label="Finished projects" ' : '') . ">$out<a class=\"chat\" href=\"" . $this->wa() . '" target="_blank" rel="noopener" aria-label="WhatsApp">' . WAI . '</a></section>';
    }

    private function map(): string
    {
        $dots = '';
        $spots = array_filter($this->projects, fn ($p): bool => $p['map']['show']);
        uasort($spots, fn ($a, $b): int => $a['map']['y'] <=> $b['map']['y']);   // read from the top of the map down
        foreach ($spots as $p) {
            $m = $p['map'];
            $right = $m['side'] === 'right';
            [$x, $y, $tx, $ty] = [$m['x'], $m['y'], $m['x'] + ($right ? 15 : -15), $m['y'] + 5];
            $dots .= "<a href=\"{$this->r}projects/{$p['id']}.html\" aria-label=\"" . e($p['title'] . ', ' . $m['label']) . "\"><circle class=\"hit\" cx=\"$x\" cy=\"$y\" r=\"22\"/><circle class=\"ring\" cx=\"$x\" cy=\"$y\" r=\"6\"/><circle class=\"dot\" cx=\"$x\" cy=\"$y\" r=\"5\"/><text x=\"$tx\" y=\"$ty\"" . ($right ? '' : ' text-anchor=end') . '>' . e($m['label']) . '</text></a>';
        }
        $cap = $this->c['common']['map_caption'];
        return '<figure class="map"><svg viewBox="0 0 640 590" role="group" aria-label="Map of finished projects in Dubai and Sharjah"><defs><linearGradient id="fx"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".12" stop-color="#fff"/><stop offset=".8" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><linearGradient id="fy" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset=".1" stop-color="#000" stop-opacity="0"/><stop offset=".84" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="fade"><rect width="640" height="590" fill="url(#fx)"/><rect width="640" height="590" fill="url(#fy)"/></mask></defs><polygon class="land" points="'
            . LAND . '" mask="url(#fade)"/>' . $dots . '</svg>' . ($cap === '' ? '' : '<figcaption>' . e($cap) . '</figcaption>') . '</figure>';
    }

    private function trades(string $button = ''): string
    {
        $t = $this->c['trades'];
        $out = '';
        foreach ($t['items'] as $x) {
            $out .= '<article><svg viewBox="0 0 48 48" aria-hidden="true">' . ICONS[$x['icon']][1] . '</svg><h3>' . e($x['title']) . "</h3><p>" . e($x['text']) . '</p></article>';
        }
        return '<section class="craft wrap">' . $this->label($t['label']) . '<h2>' . e($t['title']) . '</h2>' . $this->para($t['text']) . "<div class=\"cards\">$out</div>$button</section>";
    }

    private function steps(): string
    {
        $t = $this->c['steps'];
        $out = '';
        foreach ($t['items'] as $k => $x) {
            $out .= '<li><b>' . sprintf('%02d', $k + 1) . '</b><h3>' . e($x['title']) . '</h3><p>' . e($x['text']) . '</p></li>';
        }
        return '<section class="two rowsec wrap"><div>' . $this->label($t['label']) . '<h2>' . e($t['title']) . "</h2></div><ol class=\"lines\">$out</ol></section>";
    }

    /** The consultation form in its framed panel. */
    private function form(string $h = 'h2'): string
    {
        [$co, $f, $r] = [$this->c['company'], $this->c['form'], $this->r];
        $types = implode('', array_map(fn ($t): string => '<option>' . e($t) . '</option>', $f['types']));
        $names = array_map(fn ($p): string => $p['title'] . ', ' . $p['location'], $this->projects);
        $address = $co['address'] === '' ? '' : '<div><dt>Office</dt><dd>' . ($co['map_search'] === '' ? e($co['address']) : '<a href="' . e('https://www.google.com/maps/search/?api=1&query=' . rawurlencode($co['map_search'])) . '" target="_blank" rel="noopener">' . e($co['address']) . '</a>') . '</dd></div>';
        return '<section class="touch" id="consultation"><div class="frame">
  <div class="say">' . $this->label($f['label']) . "<$h>" . e($f['title']) . "</$h>" . $this->para($f['text']) . '
    <dl><div><dt>Phone</dt><dd><a href="tel:' . $this->tel() . '">' . e($co['phone']) . '</a></dd></div><div><dt>WhatsApp</dt><dd><a href="' . $this->wa() . '" target="_blank" rel="noopener">' . e($co['whatsapp']) . '</a></dd></div><div><dt>Email</dt><dd><a href="mailto:' . e($co['email']) . '">' . e($co['email']) . "</a></dd></div>$address</dl></div>
  <form id=\"enquiry\" action=\"{$r}send.php\" method=\"post\" data-wa=\"" . intl($co['whatsapp']) . '" data-mail="' . e($co['email']) . '" data-ok="' . e($f['thanks_title']) . '" data-next="' . e($f['thanks_text']) . '">
    <p class="like" hidden></p><input type="hidden" name="liked"><p class="trap" aria-hidden="true"><label>Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label></p>
    <div class="f"><label for="name">Name</label><input id="name" name="name" required maxlength="100" autocomplete="name" placeholder="Your full name"></div>
    <div class="f"><label for="phone">Phone</label><input id="phone" name="phone" type="tel" required autocomplete="tel" placeholder="A number we can call" pattern="[^0-9]*([0-9][^0-9]*){7,}" maxlength="40"></div>
    <div class="f"><label for="type">Project</label><select id="type" name="type">' . $types . '</select></div>
    <div class="f"><label for="msg">Message</label><textarea id="msg" name="msg" rows="1" maxlength="3000" placeholder="Area, size, rooms, timing (optional)"></textarea></div>
    <p class="err" role="alert" hidden>Please add your name and a phone number we can call.</p>
    <div class="acts"><button class="pill fill" type="submit"><i>' . CH . '</i>' . e($f['button']) . '</button>' . $this->wapill() . '</div>
    <p class="fine">' . e($f['note']) . " <a href=\"{$r}privacy.html\">Privacy</a></p>
    <div id=\"done\" role=\"status\" tabindex=\"-1\" hidden></div>
  </form>
</div></section>
<script type=\"application/json\" id=\"projects\">" . self::json((object) $names) . '</script>';
    }

    private static function json(mixed $x): string { return json_encode($x, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP | JSON_THROW_ON_ERROR); }

    // ---------- the pages ----------

    private function home(): string
    {
        [$h, $co] = [$this->c['home'], $this->c['common']];
        $out = $this->scene($h['slides']) . "\n";
        if (($a = $h['about'])['show']) {
            $out .= '<section class="about wrap"><div>' . $this->label($a['label'], 'h1') . '<h2>' . e($a['title']) . "</h2>\n" . $this->paras($a['text']) . $this->figures() . $this->pill('about.html', $a['button']) . '</div>' . $this->map() . "</section>\n\n";
        } else {
            $out .= '<h1 class="gone">' . e($a['label']) . "</h1>\n";
        }
        if (($s = $h['services'])['show']) {
            $boxes = '';
            foreach ($this->c['services'] as $k => $x) {
                $boxes .= "<a href=\"services.html#{$x['id']}\"><b>" . sprintf('%02d', $k + 1) . '</b><h3>' . e($x['title']) . '</h3><p>' . e($x['one']) . '</p><span>' . e($s['link']) . ' <i aria-hidden="true">→</i></span></a>';
            }
            $n = count($this->c['services']);
            $out .= '<section class="disc wrap"><h2>' . e($s['title']) . '</h2><div class="nums"' . ($n === 4 || $n > 6 ? '' : ' style="--n:' . min(3, $n) . '"') . ">$boxes</div></section>\n\n";
        }
        $out .= $this->wide($h['wide']) . "\n\n";
        if ($h['trades']['show']) {
            $out .= $this->trades($this->pill('services.html', $h['trades']['button'])) . "\n\n";
        }
        if ($h['panels']['show']) {
            $x = '';
            foreach ($h['panels']['items'] as $p) {
                $x .= '<a href="' . e($this->link($p['link'])) . '">' . $this->img($p['photo'], '', '(max-width:700px) 100vw, 34vw', false, $p['focus']) . '<span><h3>' . e($p['title']) . '</h3><i>' . e($p['text']) . '</i><b>' . e(match (true) { str_starts_with($p['link'], 'project:') => $co['view_project'], str_starts_with($p['link'], 'projects') => $co['view_projects'], default => $co['menu'][$p['link']] }) . '</b></span></a>';
            }
            $n = count($h['panels']['items']);
            $out .= '<section class="panels"' . ($n === 3 ? '' : " style=\"--n:$n\"") . ">$x</section>\n\n";
        }
        if (($q = $h['recent'])['show']) {
            $x = '';
            foreach ($q['items'] as $i) {
                $x .= isset($this->projects[$i['project']]) ? $this->tile($this->projects[$i['project']], $i['photo']) : '';
            }
            $out .= '<section class="recent"><div class="wrap">' . $this->label($q['label']) . '<h2>' . e($q['title']) . '</h2>' . $this->pill('projects/', $q['button']) . "</div>\n<div class=\"grid\">$x</div></section>\n";
        }
        return $out;
    }

    private function about(): string
    {
        [$a, $m] = [$this->c['about'], $this->c['about']['map']];
        return $this->band($a) . "\n" . '<section class="two wrap"><h2>' . e($a['story']['title']) . '</h2><div>' . $this->paras($a['story']['text']) . $this->figures() . "</div></section>\n" . $this->wide($a['wide']) . "\n" . ($a['show_steps'] ? $this->steps() . "\n" : '')
            . ($m['show'] ? '<section class="about mapsec wrap"><div>' . $this->label($m['label']) . '<h2>' . e($m['title']) . '</h2>' . $this->para($m['text']) . $this->pill('projects/', $m['button']) . '</div>' . $this->map() . "</section>\n" : '');
    }

    private function services(): string
    {
        $p = $this->c['services_page'];
        $x = '';
        foreach ($this->c['services'] as $k => $s) {
            $x .= "<article id=\"{$s['id']}\"><figure>" . $this->img($s['photo'], $s['title'], '(max-width:800px) 94vw, 46vw', $k === 0) . '</figure><div><b>' . ($k + 1) . '</b><h2>' . e($s['title']) . '</h2><p>' . nl2br(e($s['text']), false) . '</p>' . $this->pill('contact.html', $this->c['common']['cta']) . '</div></article>';
        }
        return $this->band($p) . "\n<section class=\"svcs wrap\">$x</section>\n" . ($p['show_trades'] ? $this->trades() . "\n" : '') . ($p['show_steps'] ? $this->steps() . "\n" : '');
    }

    private function projects(): string
    {
        $p = $this->c['projects_page'];
        $filters = $grid = '';
        foreach (['' => $p['all'], 'Residential' => 'Residential', 'Commercial' => 'Commercial'] as $f => $t) {
            $filters .= '<button type="button" aria-pressed="' . ($f === '' ? 'true' : 'false') . "\" data-f=\"$f\">" . e($t) . '</button>';
        }
        foreach (array_values($this->projects) as $k => $x) {
            $grid .= $this->tile($x, '', 'h2', $k < 3);
        }
        return $this->band($p) . "\n<div class=\"filters\" role=\"group\" aria-label=\"Filter projects\">$filters</div>\n<div class=\"grid\">$grid</div>\n";
    }

    private function project(array $p): string
    {
        $co = $this->c['common'];
        $all = array_values($this->projects);
        $next = $all[(array_search($p['id'], array_column($all, 'id'), true) + 1) % count($all)];
        $lead = $p['photos'][0];
        $name = $p['title'] . ', ' . $p['location'];
        $facts = $gal = '';
        foreach (['Location' => $p['location'], 'Year' => $p['year'], 'Work' => $p['work'], 'Credits' => $p['credits']] as $a => $b) {
            $facts .= $b === '' ? '' : "<div><dt>$a</dt><dd>" . e($b) . '</dd></div>';
        }
        foreach ($this->rows(array_slice($p['photos'], 1), $p['big'] ? 2.1 : 2.7) as $row) {
            // one or two upright photos alone in a row would grow taller than the screen
            $wide = array_sum(array_map($this->ratio(...), $row));
            $gal .= '<div class="row"' . ($wide < 1.2 ? sprintf(' style="max-width:%dvh"', $wide * 85) : '') . '>';
            foreach ($row as $n) {
                $gal .= '<button type="button" style="--a:' . sprintf('%.4F', $this->ratio($n)) . '" aria-label="Enlarge photo">' . $this->img($n, $p['title'] . ' interior', '(max-width:800px) 92vw, ' . round(86 / count($row)) . 'vw') . '</button>';
            }
            $gal .= '</div>';
        }
        // only sharp photos fill the whole screen; the others are shown at a size that keeps them crisp
        $top = $p['big'] ? $this->scene([['photo' => $lead, 'label' => $p['category'], 'title' => $p['title'], 'alt' => $name, 'focus' => '50% 50%']], 'h1')
            : $this->band(['label' => $p['category'], 'title' => $p['title']]) . '<figure class="lead wrap">' . $this->img($lead, $name, '(max-width:800px) 92vw, 70vw', true) . '</figure>';
        $text = $this->paras($p['text']);
        $body = "$top\n<section class=\"facts\"><dl class=\"wrap\">$facts</dl></section>\n" . '<section class="two wrap"><div>' . $this->label($co['project_ask']) . ($p['summary'] === '' ? '' : '<h2>' . e(rtrim($p['summary'], '.')) . '</h2>') . "</div><div>$text<div class=\"acts\">" . $this->pill("../contact.html?about={$p['id']}", $co['cta'], 'fill') . $this->wapill($this->t($co['wa_project'], ['{project}' => "{$p['title']} ({$p['location']})"])) . "</div></div></section>\n"
            . ($gal ? '<section class="gal wrap' . ($p['big'] ? '' : ' small') . "\">$gal</section>\n" : '')
            . ($next['id'] === $p['id'] ? '' : "<section class=\"after\"><a href=\"{$next['id']}.html\"><span>" . e($co['next_project']) . '</span><h2>' . e($next['title']) . '</h2><i>' . e($next['location']) . "</i></a></section>\n");
        $site = $this->c['company']['name'];
        $seo = ['title' => "$name | $site Projects", 'text' => trim("{$p['title']} in {$p['location']}: " . ($p['work'] === '' ? 'finished' : mb_strtolower($p['work'])) . " by $site. {$p['summary']}")];
        return $this->shell("projects/{$p['id']}.html", $seo, $body, 'projects', [$this->crumbs([$co['menu']['projects'], 'projects/'], [$p['title'], "projects/{$p['id']}.html"])], end: false);
    }

    private function privacy(): string
    {
        $out = $this->band($this->c['privacy']) . "\n";
        foreach ($this->c['privacy']['items'] as $x) {
            $out .= '<section class="two wrap prose"><h2>' . e($x['title']) . '</h2><div>' . $this->paras($x['text']) . "</div></section>\n";
        }
        return $out;
    }

    private function ratio(string $n): float { return $this->photos[$n]['w'] / $this->photos[$n]['h']; }

    /** Splits photos into rows of near-equal height without cropping any of them. */
    private function rows(array $imgs, float $target): array
    {
        $a = array_map($this->ratio(...), $imgs);
        $count = count($a);
        $best = [0.0] + array_fill(0, $count + 1, 1e9);
        $cut = array_fill(0, $count + 1, 0);
        for ($j = 1; $j <= $count; $j++) {
            for ($i = max(0, $j - 4); $i < $j; $i++) {
                $c = $best[$i] + (array_sum(array_slice($a, $i, $j - $i)) - $target) ** 2;
                if ($c < $best[$j]) {
                    [$best[$j], $cut[$j]] = [$c, $i];
                }
            }
        }
        for ($out = [], $j = $count; $j > 0; $j = $cut[$j]) {
            array_unshift($out, array_slice($imgs, $cut[$j], $j - $cut[$j]));
        }
        return $out;
    }

    // ---------- for the search engines ----------

    private function business(): array
    {
        $co = $this->c['company'];
        return ['@context' => 'https://schema.org', '@type' => 'GeneralContractor', 'name' => $co['legal'], 'alternateName' => $co['name'], 'url' => BASE, 'logo' => BASE . 'assets/img/mark.svg', 'image' => BASE . 'assets/img/og.jpg', 'description' => 'Interior fit-out and turnkey contractor for villas, apartments, offices and commercial spaces in Dubai since 2014.', 'foundingDate' => '2014', 'telephone' => $this->tel(), 'email' => $co['email'],
            'address' => ['@type' => 'PostalAddress', 'streetAddress' => $co['address'], 'addressLocality' => 'Dubai', 'addressCountry' => 'AE'], 'areaServed' => 'United Arab Emirates'] + ($co['instagram'] === '' ? [] : ['sameAs' => [$co['instagram']]]);
    }

    private function crumbs(array ...$items): array
    {
        array_unshift($items, [$this->c['common']['menu']['home'], '']);
        return ['@context' => 'https://schema.org', '@type' => 'BreadcrumbList', 'itemListElement' => array_map(fn ($k, $x): array => ['@type' => 'ListItem', 'position' => $k + 1, 'name' => $x[0], 'item' => BASE . $x[1]], array_keys($items), $items)];
    }

    // ---------- the frame around every page ----------

    private static function ver(string $p): string { return $p . '?v=' . substr(md5_file(ROOT . "/$p"), 0, 8); }

    private function shell(string $path, array $seo, string $body, string $active, array $ld = [], bool $end = true, bool $listed = true): string
    {
        [$r, $c, $co, $k] = [$this->r, $this->c, $this->c['company'], $this->c['common']];
        [$title, $desc] = [e($this->t($seo['title'])), e($this->t($seo['text']))];
        $url = BASE . $path;
        $to = ['home' => $r === '' ? './' : $r, 'projects' => "{$r}projects/", 'services' => "{$r}services.html", 'about' => "{$r}about.html", 'contact' => "{$r}contact.html"];
        $nav = $foot = '';
        foreach ($to as $id => $href) {
            $nav .= "<a href=\"$href\"" . ($id === $active ? ' aria-current=page' : '') . '>' . e($k['menu'][$id]) . '</a>';
            $foot .= $id === 'home' ? '' : "<li><a href=\"$href\">" . e($k['menu'][$id]) . '</a></li>';
        }
        $robots = $listed ? "<link rel=\"canonical\" href=\"$url\">" : '<meta name="robots" content="noindex">';
        $data = implode('', array_map(fn ($x): string => '<script type="application/ld+json">' . self::json($x) . "</script>\n", $ld));
        [$css, $js] = [self::ver('assets/css/site.css'), self::ver('assets/js/site.js')];
        [$site, $legal, $phone, $email, $cta, $wa, $wal, $tel] = [e($co['name']), e($co['legal']), e($co['phone']), e($co['email']), e($k['cta']), $this->wa(), e($k['wa_label']), $this->tel()];
        [$form, $wai, $base, $year] = [$end ? $this->form() : '', WAI, BASE, date('Y')];
        $insta = $co['instagram'] === '' ? '' : '<li><a href="' . e($co['instagram']) . '" target="_blank" rel="noopener">Instagram</a></li>';
        $doc = <<<HTML
        <!DOCTYPE html>
        <html lang="en">
        <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>$title</title>
        <script>document.documentElement.className="js"</script>
        <meta name="description" content="$desc">
        $robots
        <meta property="og:type" content="website">
        <meta property="og:site_name" content="$site">
        <meta property="og:title" content="$title">
        <meta property="og:description" content="$desc">
        <meta property="og:url" content="$url">
        <meta property="og:image" content="{$base}assets/img/og.jpg">
        <meta name="twitter:card" content="summary_large_image">
        <meta name="theme-color" content="#ffffff">
        <link rel="icon" href="{$r}favicon.ico" sizes="32x32">
        <link rel="icon" href="{$r}assets/img/mark.svg" type="image/svg+xml">
        <link rel="apple-touch-icon" href="{$r}assets/img/apple-touch-icon.png">
        <link rel="preload" href="{$r}assets/fonts/jost-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
        <link rel="preload" href="{$r}assets/fonts/raleway-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
        <link rel="stylesheet" href="{$r}$css">
        $data</head>
        <body>
        <a class="skip" href="#main">Skip to content</a>
        <header class="top">
          <a class="brand" href="{$to['home']}" aria-label="$site home"><img src="{$r}assets/img/logo-wide.svg" alt="$legal" width="177" height="46"></a>
          <nav aria-label="Main">$nav</nav>
          <a class="wa" href="$wa" target="_blank" rel="noopener">$wai$wal</a><a class="cta" href="{$to['contact']}">$cta</a>
          <button class="burger" aria-expanded="false" aria-controls="menu"><span><i></i><i></i><i></i></span>Menu</button>
        </header>
        <div id="menu"><nav aria-label="Mobile">$nav</nav><p><a href="tel:$tel">$phone</a><a href="mailto:$email">$email</a></p></div>
        <main id="main">
        $body
        $form
        </main>
        <footer><div class="wrap"><p>© <span class="yr">$year</span> $legal. All rights reserved.</p><ul>$foot$insta<li><a href="{$r}privacy.html">Privacy</a></li></ul></div></footer>
        <div class="dock"><a href="$wa" target="_blank" rel="noopener">$wai$wal</a><a href="{$to['contact']}">$cta</a></div>
        <script src="{$r}assets/js/vendor/gsap.min.js"></script>
        <script src="{$r}assets/js/vendor/ScrollTrigger.min.js"></script>
        <script src="{$r}assets/js/vendor/lenis.min.js"></script>
        <script src="{$r}$js"></script>
        </body>
        </html>

        HTML;
        return (string) preg_replace('/(<h[123]>)([^<]*)fit-out/', '$1$2<em class="nb">fit-out</em>', $doc);   // never break "fit-out" in a heading
    }
}
