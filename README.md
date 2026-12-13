# mdview

A lightweight local Markdown viewer and editor. Install it once, then start it in any
directory – like `jupyter notebook`, but for `.md` files. Nothing is written into the
project apart from the Markdown files you edit.

```
cd some/project
mdview              # serve the current directory and open the browser
mdview docs/        # serve a specific directory
mdview README.md    # open a specific file
```

## Features

- File tree of all Markdown files (recursive; dot-directories, `node_modules`, `venv`, … skipped;
  `--show-hidden` shows dot-directories)
- GitHub-flavoured Markdown: tables, task lists, code blocks with syntax highlighting,
  front matter, relative links between files, relative images
- Mermaid diagrams in ```` ```mermaid ```` code blocks (flowcharts, sequence, class,
  state, Gantt, pie, mindmap, …), loaded only when a document contains one
- Light and dark theme (follows the system, or toggle: auto → light → dark)
- Table of contents with scroll tracking, heading anchors, copy button on code blocks
- Search across file names and content (`/` or `Ctrl+K`)
- Live reload when files change on disk
- Editor with **Write / Preview / Split** modes, toolbar, `Ctrl+S` to save,
  list continuation on Enter, Tab/Shift+Tab indentation, conflict detection
  when the file changed on disk meanwhile
- Click task-list checkboxes in the rendered view to tick them off
- Create new files (`n` or the `+` button)
- Works fully offline: marked, DOMPurify, highlight.js and Mermaid are bundled

## Install

Requires Python ≥ 3.9. No runtime dependencies.

```
uv tool install /path/to/md_viewer           # or: pipx install /path/to/md_viewer
uv tool install -e /path/to/md_viewer        # editable: code changes apply immediately
```

Update after pulling changes (non-editable install): `uv tool install --reinstall /path/to/md_viewer`.
Uninstall: `uv tool uninstall mdview`.

## Options

| Option | Meaning |
| --- | --- |
| `-p, --port N` | Port (default 8000; the next free one is used if taken) |
| `--host H` | Interface to bind (default `127.0.0.1`) |
| `--no-browser` | Don't open a browser |
| `-r, --read-only` | Disable editing |
| `--no-watch` | Disable live reload |
| `--ignore a,b` | Additional directory names to skip |
| `--show-hidden` | Also show directories starting with a dot (e.g. `.github`, `.tmp`); `.git`, `.venv`, `.tox`, `.nox`, `.hg`, `.svn` stay hidden |
| `-v, --verbose` | Log requests |

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `/`, `Ctrl+K` | Search |
| `e` | Edit the current file |
| `n` | New file |
| `y` / `Shift+Y` | Copy the relative / absolute path of the current file |
| `Ctrl+S` | Save (in the editor) |
| `Esc` | Close the editor |
| `Ctrl+B` / `Ctrl+I` / `Ctrl+E` / `Ctrl+K` | Bold / italic / code / link (in the editor) |

## Security

- Binds to `127.0.0.1` only by default.
- Reads and writes are restricted to the served directory (no `..`, no symlinks
  pointing outside); only Markdown files can be written.
- Requests with a foreign `Host` header are rejected (DNS rebinding), and writes need a
  custom header that other websites cannot send without a CORS preflight.
- Rendered HTML is sanitised with DOMPurify, so scripts inside Markdown files don't run.

## Development

```
uv venv .venv
uv pip install -p .venv -e .
.venv/Scripts/mdview --no-browser      # Windows; .venv/bin/mdview elsewhere
```

## License

MIT – see [LICENSE](LICENSE). Bundled libraries keep their own licenses:
[marked](https://github.com/markedjs/marked) (MIT),
[DOMPurify](https://github.com/cure53/DOMPurify) (Apache-2.0 / MPL-2.0),
[highlight.js](https://github.com/highlightjs/highlight.js) (BSD-3-Clause),
[Mermaid](https://github.com/mermaid-js/mermaid) (MIT).
