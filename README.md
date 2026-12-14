# Profile Card Generator

A small Flask app: type a name, a short bio and an image URL, and get a profile card. The server validates the input and the page shows it safely. Built as Task 2 of the VirtualWorks Full Stack Development internship.

| Valid card | Error message |
|---|---|
| ![Valid card](screenshots/valid.png) | ![Error message](screenshots/error.png) |

## Built with
Python, Flask, HTML, CSS, JavaScript (fetch)

## Run it on your computer
Requirements: Python 3.10 or newer.

Windows (PowerShell):
```
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python app.py
```
macOS / Linux:
```
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python app.py
```
Open http://127.0.0.1:5000

## API
| Method | Path | What it does |
|---|---|---|
| POST | `/profile` | Validate a profile and return it as JSON |

Limits: name 1-60 characters, bio 1-280, image URL up to 500 and starting with `https://`. Invalid input gets status 400 with `{"errors": {...}}`.

## How I tested it
Start the server, then run `python check_profile.py` in another terminal.

```
23 passed, 0 failed
```
I also typed `<b>hi</b>` into the bio: the card shows the tags as text.

## Project structure
```
app.py             Flask server and API route
static/            index.html, app.js, style.css
check_profile.py   sends every case in test_inputs.json to the server
screenshots/       images used in this README
```

## What I learned
- The server must validate input, because the browser checks can be skipped.
- `textContent` shows user text as typed, which prevents cross-site scripting (XSS).
- A `400` reply with a message per field lets the page show each error in the right place.

## Credits
Starter files, test cases and practice avatars by VirtualWorks.
