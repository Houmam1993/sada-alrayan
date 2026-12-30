# Sada Alrayan website

The website of Sada Alrayan Technical Works LLC, Dubai, for **sadadecor.com**.
Plain HTML, CSS and JavaScript, plus one small PHP file that emails the consultation form. No database, and nothing to install on the server.

| Folder | What it is |
|---|---|
| `public/` | **The finished website. This is the only folder Hostinger needs.** |
| `source/` | The texts, project list and page templates that build `public/`. |
| `assets/signature/` | Pictures used by the company's email signature. Emails already sent load them from GitHub Pages, so never rename or delete them, and keep GitHub Pages on. |
| `index.html`, `studio/` | Forward the GitHub preview address to `public/`. |

## Put it online with Hostinger

1. In hPanel open **Websites**, then **Manage** next to sadadecor.com.
2. If that website already has files you want to keep, download a backup first. A deployment replaces what is in the folder.
3. Open **Advanced > Git**, choose **Connect with GitHub**, and allow access to `sada-alrayan`.
4. Use these settings and press **Deploy**:
   - Branch: `main`
   - Source directory: `public`
   - Root directory: `public_html`
5. In **Security > SSL**, check that the certificate for sadadecor.com is active.
6. In **Advanced > PHP Configuration**, choose PHP 8.1 or newer.
7. Open the website, send one test request with the form, and check that the email arrives (look in spam as well).

After that, every push to `main` updates the website by itself.

### Without Git (needed while you manage a client's account, where Hostinger turns GitHub off)

1. Make a ZIP of everything inside `public/` (the files, not the folder), including the hidden file `.htaccess`.
2. In hPanel open **Websites > Manage > File Manager > public_html** and upload the ZIP there.
3. Right-click the ZIP, choose **Extract to > Here, replacing existing files**, then **Extract and replace**.
4. Delete the ZIP.

If the website does not exist yet: **Add website > PHP/HTML** (not "Web app"), choose the domain, then **Upload website files**.
Repeat steps 1 to 4 for every update.

## The consultation form

`public/send.php` emails each request. The first lines hold the two addresses:

- `MAIL_TO`: who receives the requests.
- `MAIL_FROM`: must be a real mailbox on sadadecor.com, or the emails may be refused or marked as spam.

If an email cannot be sent, the visitor is offered WhatsApp and email with the request already written, so it is not lost.

## Change a text, a project or a photo

1. Edit `source/content.py` (projects, services) or `source/build.py` (page texts, phone, email, address, domain).
2. Photos live in `public/assets/img/` as `name.webp`, with a 720 pixel wide copy `name-s.webp`. Add the size of a new photo to `source/photo-sizes.json`.
3. Run `python3 source/build.py`. It needs Python 3 only.
4. Commit and push.

The look is in `public/assets/css/site.css`, the movement in `public/assets/js/site.js`. Do not edit the HTML files in `public/` by hand: the next build replaces them.

## See it on your computer

`php -S localhost:8000 -t public`, then open http://localhost:8000. Emails are only sent on the real server.

## Earlier designs

The designs made before this one are kept in the branch `earlier-designs`.
