# Sada Alrayan website

The website of Sada Alrayan Technical Works LLC, live at **https://sadadecor.com**, with an admin panel at **/admin**.
Plain PHP 8.1 or newer, no database and nothing to install. The hosting needs PHP's usual `gd` and `mbstring` extensions.

| Path | What it is |
|---|---|
| `public/` | **The website. Its contents go into `public_html` on Hostinger.** |
| `public/index.php` | Starts every page. |
| `public/app/` | The code: `render.php` draws the pages, `schema.php` lists what can be edited, `content.json` holds the first version of all texts. Closed to visitors. |
| `public/admin/` | The admin panel. |
| `public/uploads/` | Photos added in the admin panel (on the server only). |
| `public/send.php` | Emails the consultation form. |
| `assets/signature/` | Pictures of the company's email signature. Emails already sent load them from GitHub Pages, so never rename or delete them, and keep GitHub Pages on. |
| `index.html`, `studio/` | Forward old preview links to the live website. |

## Where the client's changes are kept

In the folder `sada-data`, beside `public_html` on the server: the published content, 60 earlier versions, the leads from the form, the accounts and the list of uploaded photos.
It is made by itself on the first visit. Visitors cannot reach it, and uploading a new version of the website does not touch it.
**For a backup, download `sada-data` and `public_html/uploads`.** Never put either of them in this repository.

Once something has been published in the panel, changes to `content.json` no longer show on the website. Edit texts in the panel.

## Put a new version online

GitHub deployment is switched off in Hostinger while managing a client's account, so upload a ZIP:

1. Make a ZIP of everything inside `public/` (the files, not the folder), including the hidden `.htaccess` files.
2. In hPanel open **Websites > Manage > File Manager > public_html** and upload it.
3. Right-click it, choose **Extract to > Here, replacing existing files**, then **Extract and replace**.
4. Delete the ZIP.

## Set up the admin panel (once)

1. Open sadadecor.com/admin. This writes a setup code to `sada-data/setup-code.txt`.
2. Open that file in the File Manager, and type the code in the form with your name, email and a password.
3. Add the client under **People**.

If the owner forgets the password: rename `sada-data/users.json` in the File Manager, and set up the panel again. The content stays.

## Email

Requests go to the address under **Company details** in the panel. They are sent from `MAIL_FROM` in `public/app/lib.php`, which must be a real mailbox on sadadecor.com.

## Earlier designs

The designs made before this one are kept in the branch `earlier-designs`.
