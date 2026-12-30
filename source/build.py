#!/usr/bin/env python3
"""Builds the Sada Alrayan website into ../public:  python3 source/build.py
Text and projects: content.py. Look: public/assets/css/site.css. Movement: public/assets/js/site.js.
Structure and mood follow the client's reference (idea-art.com); the text, photos, map and code are Sada Alrayan's own."""
import os, re, json, html, math, hashlib
from urllib.parse import quote
from content import PROJECTS, P, SHARP, SERVICES, TRADES, STEPS, SECTORS

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.environ.get("SITE_OUT") or os.path.join(os.path.dirname(HERE), "public")
SIZES = json.load(open(os.path.join(HERE, "photo-sizes.json")))
BASE = "https://sadadecor.com/"   # the public address, used for search engines and link previews
SITE, LEGAL = "Sada Alrayan", "Sada Alrayan Technical Works LLC"
PHONE, PHONE_TEL = "04 357 9987", "+97143579987"
WA, WA_NUM = "055 504 8423", "971555048423"
EMAIL = "moayad@sadadecor.com"   # shown on the website; the form's own address is in public/send.php
ADDR = "Sultan Business Center, Office 406, Oud Metha, Dubai, UAE"
MAP = "https://www.google.com/maps/search/?api=1&query=" + quote("Sultan Business Center, Oud Metha, Dubai")
IG = "https://www.instagram.com/sadaalrayan_decor/"
CTA = "Request a consultation"
HELLO = "Hello Sada Alrayan, I would like to ask about a project."
NAV = [("index.html", "Home"), ("projects/index.html", "Projects"), ("services.html", "Services"), ("about.html", "About"), ("contact.html", "Contact")]
XL = {"038", "042", "045", "065", "074"}   # photos that also exist 2400 pixels wide, for full-screen use
FULL = "(max-aspect-ratio:1/1) 190vw, 100vw"

e = html.escape
def ver(p): return p + "?v=" + hashlib.md5(open(os.path.join(OUT, p), "rb").read()).hexdigest()[:8]
def wa(text=HELLO): return e(f"https://wa.me/{WA_NUM}?text={quote(text)}")
WAI = '<svg class="wai" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a9.9 9.9 0 0 0-8.5 15L2 22l5.200-1.400A9.900 9.900 0 1 0 12 2zm0 1.800a8.100 8.100 0 1 1-4.300 15l-.3-.2-3 .8.8-2.900-.2-.3A8.100 8.100 0 0 1 12 3.800zM8.500 7.300c-.2 0-.5.1-.7.300-.3.300-.9.900-.9 2.100s.9 2.400 1 2.600c.1.200 1.800 2.800 4.400 3.800 2.100.8 2.600.7 3 .6.500 0 1.500-.6 1.700-1.200.2-.6.2-1.100.1-1.200 0-.1-.2-.2-.5-.300l-1.700-.8c-.2-.1-.4-.1-.6.100l-.8 1c-.1.200-.3.200-.5.100-.300-.1-1.100-.4-2-1.200-.8-.7-1.300-1.500-1.400-1.800-.1-.2 0-.4.100-.5l.4-.5c.1-.1.200-.300.300-.4v-.4l-.8-1.900c-.2-.5-.4-.4-.6-.4h-.5z"/></svg>'
CH = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M4.500 2.500 8 6 4.500 9.500" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'

def im(r, n, alt="", sizes=FULL, eager=False, pos=""):
    w, h = SIZES[n]
    big = f', {r}assets/img/{n}-xl.webp 2400w' if n in XL else ""
    return (f'<img src="{r}assets/img/{n}.webp" srcset="{r}assets/img/{n}-s.webp 720w, {r}assets/img/{n}.webp {w}w{big}" sizes="{sizes}" width="{w}" height="{h}" alt="{e(alt)}"'
            + (f' style="object-position:{pos}"' if pos else "") + (' fetchpriority="high"' if eager else ' loading="lazy"') + ' decoding="async">')

def pill(href, text, cls="", ext=False):
    """The outlined button with a small round arrow, used across the site."""
    return f'<a class="pill {cls}" href="{href}"{" target=_blank rel=noopener" if ext else ""}><i>{CH}</i>{text}</a>'
def wapill(text=HELLO, label="WhatsApp", cls=""): return f'<a class="pill {cls}" href="{wa(text)}" target="_blank" rel="noopener"><i>{WAI}</i>{label}</a>'
def label(t, tag="p", cls=""): return f'<{tag} class="label {cls}">{t}</{tag}>'

TYPES = ["Villa", "Apartment", "Office", "Retail or showroom", "Hospitality", "Other"]
def form(r, head="h2"):
    """Get in touch: the consultation form in its framed panel, at the end of every page."""
    return f'''<section class="touch" id="consultation"><div class="frame">
  <div class="say">{label("Contact")}<{head}>Request a consultation</{head}><p>Leave your number and we will call you to arrange a visit. If it is easier, message us.</p>
    <dl><div><dt>Phone</dt><dd><a href="tel:{PHONE_TEL}">{PHONE}</a></dd></div><div><dt>WhatsApp</dt><dd><a href="{wa()}" target="_blank" rel="noopener">{WA}</a></dd></div><div><dt>Email</dt><dd><a href="mailto:{EMAIL}">{EMAIL}</a></dd></div><div><dt>Office</dt><dd><a href="{e(MAP)}" target="_blank" rel="noopener">{ADDR}</a></dd></div></dl></div>
  <form id="enquiry" action="{r}send.php" method="post" data-wa="{WA_NUM}" data-mail="{EMAIL}">
    <p class="like" hidden></p><input type="hidden" name="liked"><p class="trap" aria-hidden="true"><label>Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label></p>
    <div class="f"><label for="name">Name</label><input id="name" name="name" required maxlength="100" autocomplete="name" placeholder="Your full name"></div>
    <div class="f"><label for="phone">Phone</label><input id="phone" name="phone" type="tel" required autocomplete="tel" placeholder="A number we can call" pattern="[^0-9]*([0-9][^0-9]*){{7,}}" maxlength="40"></div>
    <div class="f"><label for="type">Project</label><select id="type" name="type">{"".join(f"<option>{t}</option>" for t in TYPES)}</select></div>
    <div class="f"><label for="msg">Message</label><textarea id="msg" name="msg" rows="1" maxlength="3000" placeholder="Area, size, rooms, timing (optional)"></textarea></div>
    <p class="err" role="alert" hidden>Please add your name and a phone number we can call.</p>
    <div class="acts"><button class="pill fill" type="submit"><i>{CH}</i>Send request</button>{wapill()}</div>
    <p class="fine">We use your details only to answer you. <a href="{r}privacy.html">Privacy</a></p>
    <div id="done" role="status" tabindex="-1" hidden></div>
  </form>
</div></section>
<script type="application/json" id="projects">{json.dumps({p["id"]: p["t"] + ", " + p["l"] for p in PROJECTS})}</script>'''

def band(lab, h1, text="", extra=""):
    """Opening of the inner pages: room for the header, then a label and the page title."""
    return f'<div class="strip"></div><section class="open wrap">{label(lab)}<h1>{h1}</h1>{f"<p>{text}</p>" if text else ""}{extra}</section>'

KIND = {"Residential": "Residential", "Commercial": "Commercial"}
def tile(r, p, n, h="h3", eager=False, sizes="(max-width:700px) 100vw, (max-width:1100px) 50vw, 33vw"):
    return f'<a class="tile" href="{r}projects/{p["id"]}.html" data-c="{p["cat"]}">{im(r, n, p["t"]+", "+p["l"], sizes, eager)}<span class="cap"><{h}>{e(p["t"])}</{h}><i>{e(p["l"])}</i></span></a>'

def scene(r, items, h="h2"):
    """A full-screen photo with a title. With several items it becomes the slider of the home page."""
    many = len(items) > 1; out = ""
    for k, (n, kind, title, alt, pos, link) in enumerate(items):
        words = " ".join(f'<span class="w">{"".join(f"<span>{e(c)}</span>" for c in w)}</span>' for w in title.split(" "))
        out += (f'<div class="slide{" on" if k == 0 else ""}"{f""" role="group" aria-label="{k+1} of {len(items)}" """ if many else ""}{" inert" if k else ""}><div class="pic">{im(r, n, alt, FULL, k == 0, pos)}</div>'
                f'<div class="copy"><p class="kind">{kind}</p><{h} aria-label="{e(title)}"><span aria-hidden="true">{words}</span></{h}>{link}</div></div>')
    if many:
        out += ('<div class="strip-th">' + "".join(f'<button type="button" class="th{" on" if k == 0 else ""}" aria-label="Show {e(x[2])}"><span>{im(r, x[0], "", "120px", k == 0)}</span><b>{k+1:02d}</b></button>' for k, x in enumerate(items)) + "</div>"
                f'<div class="big" aria-hidden="true">01</div><div class="ctrl"><button type="button" class="prev" aria-label="Previous project">{CH}</button><button type="button" class="hold" aria-label="Pause the slides"><i></i><i></i></button><button type="button" class="next" aria-label="Next project">{CH}</button></div>')
    return f'<section class="scene{" many" if many else ""}"{""" aria-roledescription="carousel" aria-label="Finished projects" """ if many else ""}>{out}<a class="chat" href="{wa()}" target="_blank" rel="noopener" aria-label="WhatsApp">{WAI}</a></section>'

# ---------- the map: real coastline (Natural Earth, public domain) and the area of each project ----------
COAST = [(55.0,24.968),(55.018,24.976),(55.05,24.993),(55.046,25.013),(55.079,25.02),(55.082,25.017),(55.158,25.096),(55.259,25.216),(55.266,25.231),(55.262,25.245),(55.284,25.26),(55.298,25.258),(55.313,25.24),(55.32,25.225),(55.313,25.213),(55.302,25.194),(55.327,25.201),(55.334,25.219),(55.327,25.241),(55.306,25.275),(55.302,25.284),(55.309,25.292),(55.338,25.321),(55.349,25.324),(55.363,25.324),(55.36,25.336),(55.36,25.348),(55.367,25.358),(55.378,25.365),(55.388,25.358),(55.406,25.373),(55.439,25.412),(55.446,25.412),(55.45,25.4),(55.457,25.4),(55.464,25.42),(55.471,25.412),(55.486,25.449),(55.496,25.466)]
SPOTS = [("al-jasmi-residence", 25.346, 55.421, "Sharjah", "r"), ("beauty-base-salon", 25.216, 55.337, "Al Jaddaf", "r"), ("tango-media", 25.222, 55.281, "City Tower 2", "l"), ("acc-fountain-views", 25.192, 55.276, "Dubai Boulevard", "r"),
         ("luxury-plus-motor-works", 25.140, 55.232, "Al Quoz", "l"), ("villa-208-dubai-hills", 25.109, 55.252, "Dubai Hills", "l"), ("villa-2308-jumeirah-islands", 25.057, 55.153, "Jumeirah Islands", "l"), ("the-nest-al-barari", 25.098, 55.330, "Al Barari", "r")]
def xy(lon, lat): return round((lon - 55.02) * math.cos(math.radians(25.2)) * 1400, 1), round((25.42 - lat) * 1400, 1)
def the_map(r):
    pts = " ".join("%s,%s" % xy(*c) for c in COAST)
    dots = ""
    for i, lat, lon, name, side in SPOTS:
        x, y = xy(lon, lat); tx = x + 15 if side == "r" else x - 15
        dots += f'<a href="{r}projects/{i}.html" aria-label="{e(P[i]["t"])}, {name}"><circle class="hit" cx="{x}" cy="{y}" r="22"/><circle class="ring" cx="{x}" cy="{y}" r="6"/><circle class="dot" cx="{x}" cy="{y}" r="5"/><text x="{tx}" y="{y+5}"{"" if side == "r" else " text-anchor=end"}>{name}</text></a>'
    return f'<figure class="map"><svg viewBox="0 0 640 590" role="group" aria-label="Map of finished projects in Dubai and Sharjah"><defs><linearGradient id="fx"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".12" stop-color="#fff"/><stop offset=".8" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><linearGradient id="fy" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset=".1" stop-color="#000" stop-opacity="0"/><stop offset=".84" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="fade"><rect width="640" height="590" fill="url(#fx)"/><rect width="640" height="590" fill="url(#fy)"/></mask></defs><polygon class="land" points="{pts} 700,-60 700,660 -60,660" mask="url(#fade)"/>{dots}</svg><figcaption>Selected projects in Dubai and Sharjah</figcaption></figure>'

ICONS = ['<path d="M7 8h34v32H7zM24 8v32M7 24h17M20 15v3M28 22v5"/>', '<path d="M7 9h34v30H7zM7 30c9-2 10-12 18-13s8-5 16-8M22 39c2-7 9-8 19-11"/>', '<path d="M5 9h38M9 9v7h30V9M14 16v6h20v-6M24 22v6M19 34l5-6 5 6M24 32v8"/>', '<path d="M8 8h32v32H8zM14 8v32M20 8v32M26 8v32M32 8v32"/>',
         '<path d="M24 5v12M13 28a11 11 0 0 1 22 0zM24 33v5M15 33l-3 4M33 33l3 4"/>', '<path d="M11 24v-8a5 5 0 0 1 5-5h16a5 5 0 0 1 5 5v8M6 25a4 4 0 0 1 8 0v4h20v-4a4 4 0 0 1 8 0v10H6zM11 35v4M37 35v4"/>', '<path d="M24 26V10M24 17c-6 0-8-3-8-8 6 0 8 3 8 8zM24 21c6 0 8-3 8-8-6 0-8 3-8 8zM6 32c4-3 8-3 12 0s8 3 12 0 8-3 12 0M6 39c4-3 8-3 12 0s8 3 12 0 8-3 12 0"/>', '<path d="M12 6h18l7 7v29H12zM30 6v7h7M18 27l5 5 8-10"/>']
def cards(): return '<div class="cards">' + "".join(f'<article><svg viewBox="0 0 48 48" aria-hidden="true">{ICONS[k]}</svg><h3>{t}</h3><p>{d}</p></article>' for k, (t, d) in enumerate(TRADES)) + "</div>"
FIGS = '<dl class="figs"><div><dt>projects delivered</dt><dd data-n="550">550+</dd></div><div><dt>specialists on the team</dt><dd data-n="40">40+</dd></div><div><dt>working in the UAE since</dt><dd>2014</dd></div></dl>'

PAGES = []
def page(path, title, desc, body, active="", jsonld=None, end=True, listed=True, r=None):
    r = "../" * path.count("/") if r is None else r; url = BASE + path.replace("index.html", "")
    if listed: PAGES.append(path)
    navh = "".join(f'<a href="{r}{h}"{" aria-current=page" if active == n else ""}>{n}</a>' for h, n in NAV)
    ld = "".join(f'<script type="application/ld+json">{json.dumps(j, ensure_ascii=False)}</script>\n' for j in (jsonld or []))
    doc = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<script>document.documentElement.className="js"</script>
<meta name="description" content="{e(desc)}">
{f'<link rel="canonical" href="{url}">' if listed else '<meta name="robots" content="noindex">'}
<meta property="og:type" content="website">
<meta property="og:site_name" content="{SITE}">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}assets/img/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="{r}favicon.ico" sizes="32x32">
<link rel="icon" href="{r}assets/img/mark.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="{r}assets/img/apple-touch-icon.png">
<link rel="preload" href="{r}assets/fonts/jost-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="{r}assets/fonts/raleway-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{r}{ver("assets/css/site.css")}">
{ld}</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <a class="brand" href="{r}index.html" aria-label="{SITE} home"><img src="{r}assets/img/logo-wide.svg" alt="{LEGAL}" width="177" height="46"></a>
  <nav aria-label="Main">{navh}</nav>
  <a class="wa" href="{wa()}" target="_blank" rel="noopener">{WAI}WhatsApp</a><a class="cta" href="{r}contact.html">{CTA}</a>
  <button class="burger" aria-expanded="false" aria-controls="menu"><span><i></i><i></i><i></i></span>Menu</button>
</header>
<div id="menu"><nav aria-label="Mobile">{navh}</nav><p><a href="tel:{PHONE_TEL}">{PHONE}</a><a href="mailto:{EMAIL}">{EMAIL}</a></p></div>
<main id="main">
{body}
{form(r) if end else ""}
</main>
<footer><div class="wrap"><p>© <span class="yr">2026</span> {LEGAL}. All rights reserved.</p><ul>{"".join(f'<li><a href="{r}{h}">{n}</a></li>' for h, n in NAV[1:])}<li><a href="{IG}" target="_blank" rel="noopener">Instagram</a></li><li><a href="{r}privacy.html">Privacy</a></li></ul></div></footer>
<div class="dock"><a href="{wa()}" target="_blank" rel="noopener">{WAI}WhatsApp</a><a href="{r}contact.html">{CTA}</a></div>
<script src="{r}assets/js/vendor/gsap.min.js"></script>
<script src="{r}assets/js/vendor/ScrollTrigger.min.js"></script>
<script src="{r}assets/js/vendor/lenis.min.js"></script>
<script src="{r}{ver("assets/js/site.js")}"></script>
</body>
</html>
'''
    doc = re.sub(r'href="([^":]*?)index\.html(#[^"]*)?"', lambda m: f'href="{m[1] or "./"}{m[2] or ""}"', doc)   # folders are linked as folders, not as index.html
    f = os.path.join(OUT, path); os.makedirs(os.path.dirname(f), exist_ok=True)
    doc = re.sub(r"(<h[123]>)([^<]*)fit-out", r'\1\2<em class="nb">fit-out</em>', doc)   # never break "fit-out" in a heading
    open(f, "w").write(doc)

BUSINESS = {"@context": "https://schema.org", "@type": "GeneralContractor", "name": LEGAL, "alternateName": SITE, "url": BASE, "logo": BASE + "assets/img/mark.svg", "image": BASE + "assets/img/og.jpg", "description": "Interior fit-out and turnkey contractor for villas, apartments, offices and commercial spaces in Dubai since 2014.", "foundingDate": "2014", "telephone": PHONE_TEL, "email": EMAIL, "address": {"@type": "PostalAddress", "streetAddress": "Office 406, Sultan Business Center, Oud Metha", "addressLocality": "Dubai", "addressCountry": "AE"}, "areaServed": "United Arab Emirates", "sameAs": [IG]}
def crumbs(*items): return {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": i+1, "name": n, "item": BASE + u} for i, (n, u) in enumerate(items)]}
def sect(): return ", ".join(x[0].lower()+x[1:] for x in SECTORS[:-1]) + ", " + SECTORS[-1][0].lower() + SECTORS[-1][1:]

# ---------- HOME ----------
NEST, V23 = "the-nest-al-barari", "villa-2308-jumeirah-islands"
SLIDES = [(n, "Residential", t, a, pos, pill(f"projects/{i}.html", "View project", "light")) for n, t, a, pos, i in [
 ("038", "The Nest | Living Hall", "Double-height living hall at The Nest, Al Barari", "50% 50%", NEST),
 ("074", "Villa 2308 | Dining Room", "Dining room in Villa 2308, Jumeirah Islands", "58% 50%", V23),
 ("065", "Villa 2308 | Marble Kitchen", "Kitchen with a marble island in Villa 2308", "66% 50%", V23),
 ("045", "The Nest | Dining and Stair", "Dining area and lit staircase at The Nest", "38% 50%", NEST)]]
FEATURED = [(NEST, "045"), (V23, "075"), ("villa-208-dubai-hills", "087"), ("al-jasmi-residence", "151"), ("tango-media", "125"), ("acc-fountain-views", "136"), ("beauty-base-salon", "120"), ("luxury-plus-motor-works", "115"), ("custom-chandelier", "166")]
PANELS = [("projects/index.html#Residential", "Residential", "Villas and apartments", "049", "50% 50%"), ("projects/index.html#Commercial", "Commercial", "Offices, showrooms and salons", "134", "50% 50%"), ("projects/custom-chandelier.html", "Bespoke Pieces", "Lighting made for one room", "165", "50% 30%")]
home = f'''{scene("", SLIDES)}
<section class="about wrap"><div>{label("Interior fit-out company in Dubai · Since 2014", "h1")}<h2>What you approve is what we build</h2>
<p>Sada Alrayan designs and builds interiors for villas, apartments, offices and showrooms. You deal with one team, from the first drawing to the handover.</p>
<p>Our 3D designers and site engineers work side by side, so every design is realistic before work starts. The same team manages the approvals and every trade on site.</p>{FIGS}{pill("about.html", "More about us")}</div>{the_map("")}</section>

<section class="disc wrap"><h2>What we do</h2><div class="nums">{"".join(f'<a href="services.html#{s["id"]}"><b>{k+1:02d}</b><h3>{e(s["t"])}</h3><p>{e(s["one"])}</p><span>Discover <i aria-hidden="true">→</i></span></a>' for k, s in enumerate(SERVICES))}</div></section>

<section class="wide" aria-hidden="true">{im("", "042", "", FULL)}</section>

<section class="craft wrap">{label("Our trades")}<h2>Every trade, one site team</h2><p>From the first joinery drawing to the last light fitting.</p>{cards()}{pill("services.html", "See all services")}</section>

<section class="panels">{"".join(f'<a href="{h}">{im("", n, "", "(max-width:700px) 100vw, 34vw", False, pos)}<span><h3>{t}</h3><i>{s}</i><b>{"View project" if "chandelier" in h else "View projects"}</b></span></a>' for h, t, s, n, pos in PANELS)}</section>

<section class="recent"><div class="wrap">{label("Recent projects")}<h2>Finished and handed over</h2>{pill("projects/index.html", "View all projects")}</div>
<div class="grid">{"".join(tile("", P[i], n) for i, n in FEATURED)}</div></section>
'''
page("index.html", "Sada Alrayan | Interior Fit-out and Turnkey Contractor in Dubai", "Sada Alrayan designs and builds interiors for villas, apartments, offices and showrooms in Dubai. One team from the first drawing to the handover, since 2014.", home, "Home", [BUSINESS])

# ---------- ABOUT ----------
about = f'''{band("About Sada Alrayan", "Interior fit-out in Dubai, since 2014")}
<section class="two wrap"><h2>Turning lines on paper into rooms</h2><div><p>The name Sada Alrayan comes from the idea of harmony: turning lines on paper into rooms you can walk through.</p><p>Our 3D designers and site engineers sit in the same team, so every design is realistic before work starts.</p><p>We work across the UAE for {sect()}.</p>{FIGS}</div></section>
<section class="wide" aria-hidden="true">{im("", "038", "", FULL)}</section>
<section class="two rowsec wrap"><div>{label("How it works")}<h2>Four steps, one team</h2></div><ol class="lines">{"".join(f"<li><b>{k+1:02d}</b><h3>{t}</h3><p>{p}</p></li>" for k, (t, p) in enumerate(STEPS))}</ol></section>
<section class="about mapsec wrap"><div>{label("Where we work")}<h2>Homes and businesses across Dubai and Sharjah</h2><p>Choose a place on the map to see the project we finished there.</p>{pill("projects/index.html", "View all projects")}</div>{the_map("")}</section>
'''
page("about.html", "About Sada Alrayan | Interior Fit-out Company in Dubai", "Founded in the UAE in 2014, Sada Alrayan is a fit-out company combining 3D design, engineering drawings and high-end execution for villas, offices and commercial spaces.", about, "About", [crumbs(("Home", ""), ("About", "about.html"))])

# ---------- SERVICES ----------
svc = f'''{band("Services", "Interior fit-out services in Dubai and the UAE", "From an empty shell to a finished interior, with one contract and one team.")}
<section class="svcs wrap">{"".join(f'<article id="{s["id"]}"><figure>{im("", s["img"], s["t"], "(max-width:800px) 94vw, 46vw", k == 0)}</figure><div><b>{k+1}</b><h2>{e(s["t"])}</h2><p>{e(s["p"])}</p>{pill("contact.html", CTA)}</div></article>' for k, s in enumerate(SERVICES))}</section>
<section class="craft wrap">{label("Our trades")}<h2>Every trade, one site team</h2><p>From the first joinery drawing to the last light fitting.</p>{cards()}</section>
<section class="two rowsec wrap"><div>{label("How it works")}<h2>Four steps, one team</h2></div><ol class="lines">{"".join(f"<li><b>{k+1:02d}</b><h3>{t}</h3><p>{p}</p></li>" for k, (t, p) in enumerate(STEPS))}</ol></section>
'''
page("services.html", "Fit-out Services in Dubai | Villas, Offices, Commercial | Sada Alrayan", "Interior fit-out and turnkey, office renovation, commercial interiors and special projects in Dubai. Joinery, marble, ceilings, lighting and furnishing by one team.", svc, "Services", [crumbs(("Home", ""), ("Services", "services.html"))])

# ---------- PROJECTS ----------
COVER = {NEST: "045"}
filters = '<div class="filters" role="group" aria-label="Filter projects">' + "".join(f'<button type="button" aria-pressed="{"false" if f else "true"}" data-f="{f}">{t}</button>' for f, t in [("", "All"), ("Residential", "Residential"), ("Commercial", "Commercial")]) + "</div>"
proj = f'''{band("Projects", "Finished interiors in Dubai and Sharjah", "Villas, bedroom suites, offices, showrooms and salons. Open a project to see the photos and what we did.")}
{filters}
<div class="grid">{"".join(tile("../", p, COVER.get(p["id"], p["img"][0]), "h2", k < 3) for k, p in enumerate(PROJECTS))}</div>
'''
page("projects/index.html", "Projects | Villa and Commercial Fit-outs in Dubai | Sada Alrayan", "Completed fit-out projects by Sada Alrayan: villas in Al Barari, Jumeirah Islands and Dubai Hills, showrooms, salons and offices across Dubai.", proj, "Projects", [crumbs(("Home", ""), ("Projects", "projects/"))])

def rows(imgs, target):
    """Splits photos into rows of near-equal height without cropping any of them."""
    a = [SIZES[n][0] / SIZES[n][1] for n in imgs]; N = len(a); best = [0] + [1e9] * N; cut = [0] * (N + 1)
    for j in range(1, N + 1):
        for i in range(max(0, j - 4), j):
            c = best[i] + (sum(a[i:j]) - target) ** 2
            if c < best[j]: best[j], cut[j] = c, i
    out, j = [], N
    while j: out.append(imgs[cut[j]:j]); j = cut[j]
    return out[::-1]

for k, p in enumerate(PROJECTS):
    n = PROJECTS[(k + 1) % len(PROJECTS)]; sharp = p["id"] in SHARP; lead = COVER.get(p["id"], p["img"][0])
    rest = [x for x in p["img"] if x != lead]; name = p["t"] + ", " + p["l"]
    facts = '<section class="facts"><dl class="wrap">' + "".join(f"<div><dt>{a}</dt><dd>{e(b)}</dd></div>" for a, b in [("Location", p["l"]), ("Year", p["y"]), ("Work", p["s"]), ("Credits", p["by"])] if b) + "</dl></section>"
    gal = "".join('<div class="row">' + "".join(f'<button type="button" style="--a:{SIZES[x][0]/SIZES[x][1]:.4f}" aria-label="Enlarge photo">{im("../", x, p["t"]+" interior", f"(max-width:800px) 92vw, {round(86/len(g))}vw")}</button>' for x in g) + '</div>' for g in rows(rest, 2.1 if sharp else 2.7))
    ask = f'Hello Sada Alrayan, I saw {p["t"]} ({p["l"]}) on your website and would like something similar.'
    # only the sharp photos fill the whole screen; the others are shown at a size that keeps them crisp
    top = (scene("../", [(lead, p["cat"], p["t"], name, "50% 50%", "")], "h1") if sharp else
           f'{band(p["cat"], e(p["t"]))}<figure class="lead wrap">{im("../", lead, name, "(max-width:800px) 92vw, 70vw", True)}</figure>')
    body = f'''{top}
{facts}
<section class="two wrap"><div>{label("About the project")}<h2>{e(p["short"].rstrip("."))}</h2></div><div><p>{e(p["d"])}</p><div class="acts">{pill(f"../contact.html?about={p['id']}", CTA, "fill")}{wapill(ask)}</div></div></section>
<section class="gal wrap{"" if sharp else " small"}">{gal}</section>
<section class="after"><a href="{n["id"]}.html"><span>Next project</span><h2>{e(n["t"])}</h2><i>{e(n["l"])}</i></a></section>
'''
    page(f'projects/{p["id"]}.html', f'{name} | Sada Alrayan Projects', f'{p["t"]} in {p["l"]}: {p["s"].lower()} by Sada Alrayan. {p["short"]}', body, "Projects", [crumbs(("Home", ""), ("Projects", "projects/"), (p["t"], f'projects/{p["id"]}.html'))], end=False)

# ---------- CONTACT ----------
page("contact.html", "Request a Consultation | Sada Alrayan, Dubai Fit-out Contractor", "Request a consultation and site visit with Sada Alrayan in Dubai. Call 04 357 9987, WhatsApp 055 504 8423, or send your project details.", '<div class="strip"></div>' + form("", "h1"), "Contact", [crumbs(("Home", ""), ("Contact", "contact.html"))], end=False)

# ---------- PRIVACY, THANK YOU, PAGE NOT FOUND ----------
privacy = f'''{band("Privacy", "How we use your details", "This page covers the website sadadecor.com, run by " + LEGAL + ".")}
<section class="two wrap prose"><h2>What we receive</h2><div><p>When you send the consultation form we receive your name, your phone number, the type of project and your message. The form sends them to our team by email.</p></div></section>
<section class="two wrap prose"><h2>What we do with it</h2><div><p>We use your details to call you, arrange a visit and prepare an offer. We do not sell them or use them for advertising.</p></div></section>
<section class="two wrap prose"><h2>What the website stores</h2><div><p>This website sets no cookies of its own and uses no visitor tracking. Our hosting company keeps normal technical records, such as the address of your device, to run the website and protect it.</p><p>To limit unwanted messages, the form notes for a short time, in a scrambled form, which device address sent a request.</p></div></section>
<section class="two wrap prose"><h2>Other services</h2><div><p>If you write to us on WhatsApp, open our Instagram page or open our office on Google Maps, the rules of those companies apply there.</p></div></section>
<section class="two wrap prose"><h2>Your choice</h2><div><p>You can ask us what we hold about you, or ask us to correct or delete it. Write to <a href="mailto:{EMAIL}">{EMAIL}</a> or call <a href="tel:{PHONE_TEL}">{PHONE}</a>.</p></div></section>
'''
page("privacy.html", "Privacy | Sada Alrayan", "How Sada Alrayan Technical Works LLC uses the details you send through this website.", privacy, end=False)
page("thank-you.html", "Thank You | Sada Alrayan", "Your consultation request was sent.", f'''{band("Request sent", "Thank you. We will call you soon.", "If you need a faster answer, send us a message on WhatsApp.", f'<div class="acts">{wapill()}{pill("projects/index.html", "View projects")}</div>')}''', end=False, listed=False)
# served at any address, so its links start from the root of the domain
page("404.html", "Page Not Found | Sada Alrayan", "This page does not exist.", f'''{band("Page not found", "This page is not here", "It may have moved. Try the projects, or go back to the home page.", f'<div class="acts">{pill("/projects/", "View projects", "fill")}{pill("/", "Home page")}</div>')}''', end=False, listed=False, r="/")

open(os.path.join(OUT, "robots.txt"), "w").write(f"User-agent: *\nAllow: /\n\nSitemap: {BASE}sitemap.xml\n")
open(os.path.join(OUT, "sitemap.xml"), "w").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"<url><loc>{BASE}{p.replace('index.html','')}</loc></url>\n" for p in PAGES) + "</urlset>\n")
print("built", len(PAGES), "pages into", OUT)
