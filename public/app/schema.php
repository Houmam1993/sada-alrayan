<?php
/** What can be edited: the kind and size of every field, and how the editing screens are arranged. */
declare(strict_types=1);

const ICONS = [
    'joinery' => ['Joinery', '<path d="M7 8h34v32H7zM24 8v32M7 24h17M20 15v3M28 22v5"/>'],
    'stone' => ['Marble and stone', '<path d="M7 9h34v30H7zM7 30c9-2 10-12 18-13s8-5 16-8M22 39c2-7 9-8 19-11"/>'],
    'ceiling' => ['Ceiling', '<path d="M5 9h38M9 9v7h30V9M14 16v6h20v-6M24 22v6M19 34l5-6 5 6M24 32v8"/>'],
    'cladding' => ['Wall panels', '<path d="M8 8h32v32H8zM14 8v32M20 8v32M26 8v32M32 8v32"/>'],
    'lamp' => ['Lighting', '<path d="M24 5v12M13 28a11 11 0 0 1 22 0zM24 33v5M15 33l-3 4M33 33l3 4"/>'],
    'sofa' => ['Furniture', '<path d="M11 24v-8a5 5 0 0 1 5-5h16a5 5 0 0 1 5 5v8M6 25a4 4 0 0 1 8 0v4h20v-4a4 4 0 0 1 8 0v10H6zM11 35v4M37 35v4"/>'],
    'garden' => ['Garden and pool', '<path d="M24 26V10M24 17c-6 0-8-3-8-8 6 0 8 3 8 8zM24 21c6 0 8-3 8-8-6 0-8 3-8 8zM6 32c4-3 8-3 12 0s8 3 12 0 8-3 12 0M6 39c4-3 8-3 12 0s8 3 12 0 8-3 12 0"/>'],
    'document' => ['Drawings and approvals', '<path d="M12 6h18l7 7v29H12zM30 6v7h7M18 27l5 5 8-10"/>'],
];

function f(string $kind, string $label, array $more = []): array
{
    return ['kind' => $kind, 'label' => $label] + $more;
}
function text(string $label, int $max = 120, array $more = []): array { return f('text', $label, ['max' => $max] + $more); }
function need(string $label, int $max = 120, array $more = []): array { return text($label, $max, ['need' => true] + $more); }
function area(string $label, int $max = 1500, array $more = []): array { return f('area', $label, ['max' => $max] + $more); }
function group(array $fields, array $more = []): array { return ['kind' => 'group', 'fields' => $fields] + $more; }
function rows_of(string $label, string $one, string $name, int $min, int $max, array $fields, array $more = []): array
{
    return ['kind' => 'list', 'label' => $label, 'one' => $one, 'name' => $name, 'min' => $min, 'max' => $max, 'fields' => $fields] + $more;
}

function schema(): array
{
    static $s = null;
    if ($s) {
        return $s;
    }
    $show = f('toggle', 'Show this section');
    $lines = ['help' => 'Start a new line for a new paragraph.'];
    $seo = group([
        'title' => need('Title in Google', 90, ['help' => 'The blue line people click in the search results. About 60 letters show.']),
        'text' => area('Description in Google', 320, ['help' => 'The short text below it. About 160 letters show.']),
    ]);
    $step = ['title' => need('Title', 60), 'text' => area('Text', 300)];
    $wide = group(['show' => $show, 'photo' => f('photo', 'Photo', ['help' => 'A wide photo works best.'])]);
    $focus = f('focus', 'Important part of the photo', ['of' => 'photo', 'help' => 'Click the part that must stay visible when the photo is cut to fit a phone.']);

    return $s = group([
        'company' => group([
            'name' => need('Short name', 60),
            'legal' => need('Full company name', 100),
            'phone' => need('Phone', 30),
            'whatsapp' => need('WhatsApp number', 30, ['help' => 'All WhatsApp buttons open a chat with this number.']),
            'email' => f('email', 'Email shown on the website', ['need' => true]),
            'form_to' => f('email', 'Email that receives the requests', ['need' => true, 'help' => 'Requests from the consultation form go here. Visitors do not see it.']),
            'address' => area('Office address', 200),
            'map_search' => text('Place on Google Maps', 150, ['help' => 'What Google Maps should search for when a visitor clicks the address.']),
            'instagram' => f('url', 'Instagram link'),
        ]),
        'common' => group([
            'cta' => need('Main button', 40),
            'wa_label' => need('WhatsApp button', 30),
            'wa_message' => area('Message a visitor starts with on WhatsApp', 300),
            'wa_project' => area('The same, from a project page', 300, ['help' => '{project} becomes the name of the project.']),
            'menu' => group(['home' => need('Home', 24), 'projects' => need('Projects', 24), 'services' => need('Services', 24), 'about' => need('About', 24), 'contact' => need('Contact', 24)], ['label' => 'Menu']),
            'project_ask' => need('Small title above the project text', 60),
            'next_project' => need('"Next project" link', 40),
            'view_project' => need('Button that opens one project', 40),
            'view_projects' => need('Button that opens several projects', 40),
            'figures' => rows_of('Figures', 'figure', 'value', 0, 3, ['value' => need('Figure', 12, ['help' => 'For example 550+']), 'label' => need('What it counts', 50)], ['label' => 'Figures']),
            'map_caption' => text('Line below the map', 90),
        ]),
        'form' => group([
            'label' => text('Small title', 60), 'title' => need('Title', 80), 'text' => area('Text', 400),
            'types' => f('lines', 'Kinds of project to choose from', ['max' => 60, 'min' => 1, 'count' => 15, 'help' => 'One on each line.']),
            'button' => need('Send button', 40), 'note' => text('Small line below the button', 160),
            'thanks_title' => need('Title after sending', 80, ['help' => '{name} becomes the name of the visitor.']), 'thanks_text' => area('Text after sending', 300),
        ]),
        'trades' => group([
            'label' => text('Small title', 60), 'title' => need('Title', 80), 'text' => area('Text', 300),
            'items' => rows_of('Trades', 'trade', 'title', 1, 12, ['icon' => f('choice', 'Drawing', ['options' => array_map(fn ($i) => $i[0], ICONS)]), 'title' => need('Title', 60), 'text' => area('Text', 200)]),
        ]),
        'steps' => group(['label' => text('Small title', 60), 'title' => need('Title', 80), 'items' => rows_of('Steps', 'step', 'title', 1, 8, $step)]),
        'home' => group([
            'seo' => $seo,
            'slides' => rows_of('Photos', 'photo', 'title', 1, 6, [
                'photo' => f('photo', 'Photo', ['need' => true, 'help' => 'It fills the whole screen, so use a sharp and wide photo.']), 'focus' => $focus,
                'label' => text('Small title', 40), 'title' => need('Title', 50), 'alt' => text('Describe the photo', 160, ['help' => 'For Google and for people who cannot see the photo.']),
                'project' => f('project', 'Button opens this project'),
            ]),
            'about' => group(['show' => $show, 'label' => need('Small title', 90), 'title' => need('Title', 90), 'text' => area('Text', 2000, $lines), 'button' => need('Button', 40)]),
            'services' => group(['show' => $show, 'title' => need('Title', 80), 'link' => need('Link on each service', 30)]),
            'wide' => $wide,
            'trades' => group(['show' => $show, 'button' => need('Button', 40)]),
            'panels' => group(['show' => $show, 'items' => rows_of('Photos', 'photo', 'title', 1, 4, [
                'photo' => f('photo', 'Photo', ['need' => true]), 'focus' => $focus, 'title' => need('Title', 40), 'text' => text('Text', 80), 'link' => f('link', 'Opens'),
            ])]),
            'recent' => group(['show' => $show, 'label' => text('Small title', 60), 'title' => need('Title', 80), 'button' => need('Button', 40),
                'items' => rows_of('Projects', 'project', 'project', 1, 15, ['project' => f('project', 'Project', ['need' => true]), 'photo' => f('photo', 'Photo', ['help' => 'Without a photo here, the first photo of the project is used.'])])]),
        ]),
        'projects_page' => group(['seo' => $seo, 'label' => text('Small title', 60), 'title' => need('Title', 90), 'text' => area('Text', 400), 'all' => need('Filter that shows everything', 24)]),
        'services_page' => group(['seo' => $seo, 'label' => text('Small title', 60), 'title' => need('Title', 90), 'text' => area('Text', 400),
            'show_trades' => f('toggle', 'Show the trades on this page'), 'show_steps' => f('toggle', 'Show the steps on this page')]),
        'about' => group(['seo' => $seo, 'label' => text('Small title', 60), 'title' => need('Title', 90),
            'story' => group(['title' => need('Title', 90), 'text' => area('Text', 3000, $lines)]), 'wide' => $wide, 'show_steps' => f('toggle', 'Show the steps on this page'),
            'map' => group(['show' => $show, 'label' => text('Small title', 60), 'title' => need('Title', 90), 'text' => area('Text', 400), 'button' => need('Button', 40)])]),
        'contact' => group(['seo' => $seo]),
        'privacy' => group(['seo' => $seo, 'label' => text('Small title', 60), 'title' => need('Title', 90), 'text' => area('Text', 400),
            'items' => rows_of('Parts', 'part', 'title', 1, 15, ['title' => need('Title', 80), 'text' => area('Text', 2500, $lines)])]),
        'thanks' => group(['label' => text('Small title', 60), 'title' => need('Title', 90), 'text' => area('Text', 300)]),
        'notfound' => group(['label' => text('Small title', 60), 'title' => need('Title', 90), 'text' => area('Text', 300)]),
        'services' => rows_of('Services', 'service', 'title', 1, 8, [
            'id' => f('id', ''), 'title' => need('Title', 70), 'one' => area('Short text on the home page', 160), 'text' => area('Text on the services page', 1200), 'photo' => f('photo', 'Photo', ['need' => true])]),
        'projects' => rows_of('Projects', 'project', 'title', 1, 80, [
            'id' => f('id', ''), 'show' => f('toggle', 'Show on the website'), 'title' => need('Name', 70), 'location' => need('Place', 70, ['help' => 'For example: Dubai Hills, Dubai']),
            'category' => f('choice', 'Kind', ['options' => ['Residential' => 'Residential', 'Commercial' => 'Commercial']]), 'year' => text('Year', 20), 'work' => text('Work done', 120), 'credits' => text('Credits', 160),
            'summary' => area('One line about the project', 200), 'text' => area('Full text', 3000, $lines),
            'photos' => f('photos', 'Photos', ['min' => 1, 'count' => 40, 'help' => 'The first photo is the cover. Use the arrows to change the order.']),
            'big' => f('toggle', 'Show the cover across the whole screen', ['help' => 'Only for sharp, wide photos (at least 1600 pixels).']),
            'map' => f('map', 'Place on the map'),
        ]),
    ]);
}

/** The editing screens. Each part is a path in the content, a title and a line that says where it appears. */
function screens(): array
{
    return [
        'home' => ['Home page', '', [
            ['home.slides', 'Large photos at the top', 'They change by themselves. Each one has a title and a button.'],
            ['home.about', 'Introduction', 'The text beside the map.'],
            ['common.figures', 'Figures', 'The three numbers. They also appear on the About page.'],
            ['home.services', 'What we do', 'The numbered boxes. Edit their texts under Services.'],
            ['home.wide', 'Wide photo', 'The photo across the page.'],
            ['home.trades', 'Our trades', 'Edit the trades themselves under Services.'],
            ['home.panels', 'Tall photos', 'The three photos that open the projects.'],
            ['home.recent', 'Recent projects', 'Choose the projects and their order.'],
            ['home.seo', 'Google', 'How this page looks in the search results.'],
        ]],
        'projects' => ['Projects', 'projects/', [['projects', 'All projects', 'The order here is the order on the website.'], ['projects_page', 'Texts of the projects page', 'The title at the top, the filter and Google.']]],
        'services' => ['Services', 'services.html', [
            ['services', 'Services', 'They appear here and on the home page.'], ['trades', 'Our trades', 'The boxes with small drawings. Also on the home page.'],
            ['steps', 'How it works', 'The numbered steps. Also on the About page.'], ['services_page', 'Texts of the services page', 'The title at the top, what is shown, and Google.'],
        ]],
        'about' => ['About', 'about.html', [['about', 'About page', 'Title, story, wide photo and the map.']]],
        'contact' => ['Contact and form', 'contact.html', [['form', 'Consultation form', 'It appears at the end of most pages.'], ['contact', 'Google', 'How the contact page looks in the search results.']]],
        'company' => ['Company details', '', [['company', 'Company details', 'Changed once here, updated on every page.'], ['common', 'Menu, buttons and small texts', 'Words that repeat on every page.']]],
        'other' => ['Other pages', 'privacy.html', [['privacy', 'Privacy page', '{email} and {phone} show your current details.'], ['thanks', 'Thank-you page', 'Shown after sending the form in very old browsers.'], ['notfound', 'Page not found', 'Shown when an address does not exist.']]],
    ];
}

/** Keeps only what the schema knows, in the right form. Problems are collected as [path, message]. */
function clean(array $f, mixed $v, array &$bad, array $photos, string $at = ''): mixed
{
    $str = static function (mixed $v, int $max, bool $lines): string {
        $v = is_string($v) || is_int($v) ? mb_scrub((string) $v, 'UTF-8') : '';
        $v = str_replace(["\r\n", "\r"], "\n", $v);
        $v = (string) preg_replace($lines ? '/[^\P{C}\n]+/u' : '/\p{C}+/u', $lines ? '' : ' ', $v);
        return mb_substr(trim($v), 0, $max);
    };
    $miss = function (string $m) use (&$bad, $at): void { $bad[] = [$at, $m]; };
    $photo = fn (mixed $x): string => (is_string($x) || is_int($x)) && isset($photos[(string) $x]) ? (string) $x : '';
    switch ($f['kind']) {
        case 'group':
            $out = [];
            foreach ($f['fields'] as $k => $sub) {
                $out[$k] = clean($sub, is_array($v) ? ($v[$k] ?? null) : null, $bad, $photos, $at === '' ? $k : "$at.$k");
            }
            return $out;
        case 'list':
            $v = is_array($v) ? array_slice(array_values($v), 0, $f['max']) : [];
            if (count($v) < $f['min']) {
                $miss("Add at least one {$f['one']}.");
            }
            foreach ($v as $k => $row) {
                $v[$k] = clean(['kind' => 'group', 'fields' => $f['fields']], $row, $bad, $photos, "$at.$k");
            }
            return $v;
        case 'text':
        case 'area':
            $s = $str($v, $f['max'], $f['kind'] === 'area');
            if ($s === '' && !empty($f['need'])) {
                $miss('Please fill this in.');
            }
            return $s;
        case 'email':
            $s = $str($v, 120, false);
            filter_var($s, FILTER_VALIDATE_EMAIL) || $miss('Please write a full email address.');
            return $s;
        case 'url':
            $s = $str($v, 300, false);
            if ($s !== '' && !(preg_match('#^https://[^\s"<>]+$#i', $s) && filter_var($s, FILTER_VALIDATE_URL))) {
                $miss('Please paste the full link, starting with https://');
            }
            return $s;
        case 'lines':
            $v = is_array($v) ? array_values(array_filter(array_map(fn ($x) => $str($x, $f['max'], false), $v), fn ($x) => $x !== '')) : [];
            $v = array_slice($v, 0, $f['count']);
            count($v) >= $f['min'] || $miss('Add at least one.');
            return $v;
        case 'toggle':
            return $v === true;
        case 'choice':
            return is_string($v) && isset($f['options'][$v]) ? $v : (string) array_key_first($f['options']);
        case 'id':
            return is_string($v) && preg_match('/^[a-z0-9]+(-[a-z0-9]+)*$/', $v) && strlen($v) <= 80 && $v !== 'index' ? $v : '';
        case 'project':
            $s = is_string($v) && preg_match('/^[a-z0-9-]{1,80}$/', $v) ? $v : '';
            if ($s === '' && !empty($f['need'])) {
                $miss('Please choose a project.');
            }
            return $s;
        case 'link':
            return is_string($v) && preg_match('/^(projects|projects:(Residential|Commercial)|project:[a-z0-9-]{1,80}|services|about|contact)$/', $v) ? $v : 'projects';
        case 'focus':
            return is_string($v) && preg_match('/^(\d{1,2}|100)% (\d{1,2}|100)%$/', $v) ? $v : '50% 50%';
        case 'photo':
            $s = $photo($v);
            if ($s === '' && !empty($f['need'])) {
                $miss('Please choose a photo.');
            }
            return $s;
        case 'photos':
            $v = is_array($v) ? array_values(array_unique(array_filter(array_map($photo, $v), fn ($x) => $x !== ''))) : [];
            count($v) >= $f['min'] || $miss('Add at least one photo.');
            return array_slice($v, 0, $f['count']);
        case 'map':
            $n = fn (string $k, int $max): float => round(max(0, min($max, is_numeric($v[$k] ?? null) ? (float) $v[$k] : 0)), 1);
            $show = ($v['show'] ?? false) === true;
            $label = $str($v['label'] ?? '', 40, false);
            if ($show && $label === '') {
                $miss('Write the name of the place shown on the map.');
            }
            return ['show' => $show, 'x' => $n('x', 640), 'y' => $n('y', 590), 'label' => $label, 'side' => ($v['side'] ?? '') === 'left' ? 'left' : 'right'];
    }
    throw new LogicException('Unknown field ' . $f['kind']);
}

/** New projects and services get a readable address made from their name. It never changes afterwards, so links keep working. */
function with_ids(array $c): array
{
    foreach (['projects', 'services'] as $list) {
        $used = [];
        foreach ($c[$list] as $k => $x) {
            $id = $x['id'];
            if ($id === '' || isset($used[$id])) {
                $s = function_exists('iconv') ? (string) @iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $x['title']) : $x['title'];
                $s = trim((string) preg_replace('/[^a-z0-9]+/', '-', strtolower(str_replace("'", '', $s))), '-');
                $base = substr($s === '' || $s === 'index' ? rtrim($list, 's') : $s, 0, 70);
                $base = rtrim($base, '-');
                $taken = array_column($c[$list], 'id');
                for ($id = $base, $n = 2; isset($used[$id]) || in_array($id, $taken, true); $n++) {
                    $id = "$base-$n";
                }
            }
            $used[$id] = true;
            $c[$list][$k]['id'] = $id;
        }
    }
    return $c;
}
