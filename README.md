# #135 Cloud File Storage Demo — Intermediate

"Nimbus Drive" — a drive-style file manager that is a **local demo only**. Despite the cloud look, nothing is uploaded anywhere: files are stored in this browser's `localStorage`.

## Features
- Upload small files via button or drag-and-drop; files are read locally and stored as data URLs
- Folders (built-in Documents/Images/Projects plus your own), per-folder file counts, "All Files" view
- Quota meter against a 4 MB demo quota, with per-file limit of 1.5 MB
- Validation with clear errors: empty files, oversize files, quota exceeded, duplicate names, duplicate/short folder names
- Search within the current folder, sorting (newest/name/size), rename, delete (with confirm), and download of your stored copy
- "Add sample note" to try it instantly; empty states for no files / no matches
- Everything persists in `localStorage` across reloads

## Run
Open `index.html` in any browser (works from `file://`, fully offline, no dependencies).

## Tech
Single self-contained HTML file: inline CSS + vanilla JavaScript, `FileReader`, inline SVG logo, `localStorage` only.

## Honest limits
- This is **not real cloud storage**: no server, no account, no sync, no sharing. Files never leave the device.
- Browser `localStorage` is small (hence the 4 MB demo quota) and clearing browser data deletes the files.
- Anyone with access to this browser profile can see the stored files — do not store secrets here.

Built by MITHAIGHAR TOUFIQ
