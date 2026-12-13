"""HTTP server for mdview: serves the viewer UI from package resources and the
Markdown files of one root directory, read-write, restricted to that root."""

from __future__ import annotations

import json
import os
import threading
import time
from collections import deque
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, quote, unquote, urlsplit

from . import __version__

STATIC_DIR = Path(__file__).parent / "static"
MD_EXTENSIONS = {".md", ".markdown", ".mdown", ".mkd"}
DEFAULT_IGNORE = {
    ".git", ".hg", ".svn", "node_modules", ".venv", "venv", "env", "__pycache__",
    ".tox", ".nox", ".mypy_cache", ".pytest_cache", ".ruff_cache", ".idea",
    "dist", "build", "site-packages", ".tmp", ".workbench",
}
# Skipped even with --show-hidden: version-control internals and virtualenvs,
# whose bundled package READMEs would only clutter the tree.
ALWAYS_IGNORE = {".git", ".hg", ".svn", ".venv", ".tox", ".nox"}

# Set explicitly: on Windows the registry can map .js to text/plain, which
# browsers refuse to execute.
CONTENT_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".gif": "image/gif",
    ".webp": "image/webp",
    ".avif": "image/avif",
    ".ico": "image/x-icon",
    ".pdf": "application/pdf",
    ".txt": "text/plain; charset=utf-8",
    ".mp4": "video/mp4",
    ".webm": "video/webm",
}

APP_CSP = (
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; "
    "img-src * data: blob:; media-src *; frame-src 'none'; object-src 'none'; base-uri 'none'"
)

MAX_SEARCH_FILES = 50
MAX_MATCHES_PER_FILE = 5


def is_markdown(path: str | Path) -> bool:
    return Path(path).suffix.lower() in MD_EXTENSIONS


def mtime_token(path: Path) -> str:
    # A string: nanosecond timestamps exceed JavaScript's exact integer range.
    return str(path.stat().st_mtime_ns)


class Forbidden(Exception):
    pass


class Workspace:
    """The served directory: path checks, tree listing, read/write, search."""

    def __init__(self, root: Path, ignore: set[str], readonly: bool, show_hidden: bool = False):
        self.root = root.resolve()
        self.ignore = ignore
        self.show_hidden = show_hidden
        self.readonly = readonly

    def resolve(self, rel: str) -> Path:
        rel = rel.replace("\\", "/").lstrip("/")
        path = (self.root / rel).resolve()
        # resolve() follows symlinks, so links pointing outside the root fail here too.
        if path != self.root and self.root not in path.parents:
            raise Forbidden(rel)
        parts = path.relative_to(self.root).parts
        if any(p in self.ignore for p in parts):
            raise Forbidden(rel)
        return path

    def rel(self, path: Path) -> str:
        return path.relative_to(self.root).as_posix()

    def iter_markdown(self):
        for dirpath, dirnames, filenames in os.walk(self.root):
            dirnames[:] = [
                d for d in dirnames
                if d not in self.ignore and (self.show_hidden or not d.startswith("."))
            ]
            for name in filenames:
                if is_markdown(name):
                    yield Path(dirpath) / name

    def snapshot(self) -> dict[str, str]:
        snap = {}
        for p in self.iter_markdown():
            try:
                snap[self.rel(p)] = mtime_token(p)
            except OSError:
                pass
        return snap

    def tree(self) -> list[dict]:
        root: dict = {"children": {}}
        for p in self.iter_markdown():
            node = root
            parts = self.rel(p).split("/")
            for i, part in enumerate(parts[:-1]):
                node = node["children"].setdefault(
                    part, {"name": part, "path": "/".join(parts[: i + 1]),
                           "type": "dir", "children": {}},
                )
            node["children"][parts[-1]] = {
                "name": parts[-1], "path": "/".join(parts), "type": "file",
            }

        def finish(node: dict) -> list[dict]:
            items = sorted(
                node["children"].values(),
                key=lambda n: (n["type"] != "dir", n["name"].lower()),
            )
            for item in items:
                if item["type"] == "dir":
                    item["children"] = finish(item)
            return items

        return finish(root)

    def read(self, rel: str) -> dict:
        path = self.resolve(rel)
        if not path.is_file():
            raise FileNotFoundError(rel)
        data = path.read_bytes()
        return {
            "path": self.rel(path),
            "content": data.decode("utf-8", errors="replace").replace("\r\n", "\n"),
            "mtime": mtime_token(path),
        }

    def write(self, rel: str, content: str, base_mtime: str | None, create: bool) -> dict:
        path = self.resolve(rel)
        if not is_markdown(path):
            raise Forbidden(rel)
        exists = path.exists()
        if create and exists:
            return {"conflict": "exists"}
        if not create:
            if not exists:
                raise FileNotFoundError(rel)
            current = mtime_token(path)
            if base_mtime is not None and current != str(base_mtime):
                return {"conflict": "modified", "mtime": current}

        # Keep the file's existing line-ending style; the browser always sends \n.
        if exists and b"\r\n" in path.read_bytes():
            content = content.replace("\r\n", "\n").replace("\n", "\r\n")

        path.parent.mkdir(parents=True, exist_ok=True)
        tmp = path.with_name(f".{path.name}.mdview-tmp")
        tmp.write_bytes(content.encode("utf-8"))
        os.replace(tmp, path)
        return {"path": self.rel(path), "mtime": mtime_token(path)}

    def search(self, query: str) -> list[dict]:
        q = query.lower()
        results = []
        for p in self.iter_markdown():
            rel = self.rel(p)
            try:
                lines = p.read_text("utf-8", errors="replace").splitlines()
            except OSError:
                continue
            matches = []
            for no, line in enumerate(lines, 1):
                if q in line.lower():
                    matches.append({"line": no, "text": line.strip()[:200]})
                    if len(matches) >= MAX_MATCHES_PER_FILE:
                        break
            if matches or q in rel.lower():
                results.append({"path": rel, "matches": matches})
                if len(results) >= MAX_SEARCH_FILES:
                    break
        results.sort(key=lambda r: (q not in r["path"].lower(), r["path"].lower()))
        return results


class Watcher(threading.Thread):
    """Polls Markdown mtimes and wakes up event-stream clients on changes."""

    def __init__(self, workspace: Workspace, interval: float = 1.0):
        super().__init__(daemon=True)
        self.ws = workspace
        self.interval = interval
        self.cond = threading.Condition()
        self.generation = 0
        self.history: deque = deque(maxlen=100)
        self.snap = workspace.snapshot()

    def run(self):
        while True:
            time.sleep(self.interval)
            try:
                new = self.ws.snapshot()
            except OSError:
                continue
            if new == self.snap:
                continue
            changed = {p: m for p, m in new.items() if self.snap.get(p) != m}
            tree_changed = new.keys() != self.snap.keys()
            self.snap = new
            with self.cond:
                self.generation += 1
                self.history.append((self.generation, changed, tree_changed))
                self.cond.notify_all()

    def changes_since(self, gen: int) -> dict:
        changed: dict = {}
        tree = False
        for g, c, t in list(self.history):
            if g > gen:
                changed.update(c)
                tree = tree or t
        return {"changed": changed, "tree": tree}


class Handler(BaseHTTPRequestHandler):
    server: "MDViewServer"
    server_version = f"mdview/{__version__}"
    protocol_version = "HTTP/1.1"

    # --- helpers -----------------------------------------------------------

    def log_message(self, fmt, *args):
        if self.server.verbose:
            super().log_message(fmt, *args)

    def send_bytes(self, body: bytes, ctype: str, status=HTTPStatus.OK,
                   cache="no-cache", csp: str | None = None):
        self.send_response(status)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", cache)
        self.send_header("X-Content-Type-Options", "nosniff")
        if csp:
            self.send_header("Content-Security-Policy", csp)
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def send_json(self, obj, status=HTTPStatus.OK):
        self.send_bytes(json.dumps(obj).encode("utf-8"), "application/json", status, "no-store")

    def send_error_json(self, status: HTTPStatus, message: str):
        self.send_json({"error": message}, status)

    def send_file(self, path: Path, csp: str | None = None):
        ctype = CONTENT_TYPES.get(path.suffix.lower(), "application/octet-stream")
        self.send_bytes(path.read_bytes(), ctype, csp=csp)

    def host_ok(self) -> bool:
        """Reject foreign Host headers so DNS-rebinding pages cannot reach the API."""
        if not self.server.check_host:
            return True
        host = (self.headers.get("Host") or "").rsplit(":", 1)[0].strip("[]").lower()
        return host in {"127.0.0.1", "localhost", "::1"}

    def write_allowed(self) -> bool:
        # A custom header forces a CORS preflight, which this server never
        # answers, so other web pages cannot issue writes.
        if self.headers.get("X-MDView") != "1":
            return False
        origin = self.headers.get("Origin")
        if origin and urlsplit(origin).netloc != self.headers.get("Host"):
            return False
        return True

    def read_json_body(self) -> dict:
        length = int(self.headers.get("Content-Length") or 0)
        if length > 20 * 1024 * 1024:
            raise ValueError("body too large")
        return json.loads(self.rfile.read(length) or b"{}")

    # --- routing -----------------------------------------------------------

    def do_HEAD(self):
        self.do_GET()

    def do_GET(self):
        if not self.host_ok():
            return self.send_error_json(HTTPStatus.FORBIDDEN, "invalid host")
        url = urlsplit(self.path)
        path = unquote(url.path)
        query = {k: v[0] for k, v in parse_qs(url.query).items()}
        ws = self.server.workspace
        try:
            if path == "/":
                self.send_response(HTTPStatus.FOUND)
                self.send_header("Location", "/view/" + quote(self.server.start_path))
                self.send_header("Content-Length", "0")
                self.end_headers()
            elif path == "/api/info":
                self.send_json({
                    "root": ws.root.name or str(ws.root),
                    "rootPath": str(ws.root),
                    "rootRel": self.server.root_rel,
                    "sep": os.sep,
                    "readonly": ws.readonly,
                    "version": __version__,
                    "watch": self.server.watcher is not None,
                })
            elif path == "/api/tree":
                self.send_json(ws.tree())
            elif path == "/api/file":
                self.send_json(ws.read(query.get("path", "")))
            elif path == "/api/search":
                q = query.get("q", "").strip()
                self.send_json(ws.search(q) if len(q) >= 2 else [])
            elif path == "/api/events":
                self.stream_events()
            elif path.startswith("/static/"):
                self.serve_static(path[len("/static/"):])
            elif path.startswith("/view/") or path == "/view":
                self.serve_view(path[len("/view/"):])
            else:
                self.send_error_json(HTTPStatus.NOT_FOUND, "not found")
        except Forbidden:
            self.send_error_json(HTTPStatus.FORBIDDEN, "forbidden")
        except (FileNotFoundError, IsADirectoryError):
            self.send_error_json(HTTPStatus.NOT_FOUND, "not found")
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            pass

    def do_PUT(self):
        if not self.host_ok() or not self.write_allowed():
            return self.send_error_json(HTTPStatus.FORBIDDEN, "forbidden")
        ws = self.server.workspace
        if ws.readonly:
            return self.send_error_json(HTTPStatus.FORBIDDEN, "read-only mode")
        if urlsplit(self.path).path != "/api/file":
            return self.send_error_json(HTTPStatus.NOT_FOUND, "not found")
        try:
            body = self.read_json_body()
            result = ws.write(
                str(body["path"]), str(body["content"]),
                body.get("mtime"), bool(body.get("create")),
            )
        except Forbidden:
            return self.send_error_json(HTTPStatus.FORBIDDEN, "forbidden (only Markdown files inside the root)")
        except FileNotFoundError:
            return self.send_error_json(HTTPStatus.NOT_FOUND, "not found")
        except (ValueError, KeyError, TypeError) as e:
            return self.send_error_json(HTTPStatus.BAD_REQUEST, f"bad request: {e}")
        except OSError as e:
            return self.send_error_json(HTTPStatus.INTERNAL_SERVER_ERROR, str(e))
        status = HTTPStatus.CONFLICT if "conflict" in result else HTTPStatus.OK
        self.send_json(result, status)

    # --- endpoints ---------------------------------------------------------

    def serve_static(self, rel: str):
        path = (STATIC_DIR / rel).resolve()
        if STATIC_DIR.resolve() not in path.parents or not path.is_file():
            raise FileNotFoundError(rel)
        self.send_file(path)

    def serve_view(self, rel: str):
        """/view/<dir or .md> is the app shell; any other file is served raw,
        so relative image links inside documents resolve naturally."""
        target = self.server.workspace.resolve(rel)
        if rel == "" or is_markdown(rel) or target.is_dir():
            self.send_file(STATIC_DIR / "index.html", csp=APP_CSP)
        elif target.is_file():
            # Project files (HTML, SVG, ...) share this origin; the sandbox keeps
            # their scripts from calling the write API.
            self.send_file(target, csp="sandbox")
        else:
            raise FileNotFoundError(rel)

    def stream_events(self):
        watcher = self.server.watcher
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", "text/event-stream")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Connection", "keep-alive")
        self.end_headers()
        self.close_connection = True
        if watcher is None:
            self.wfile.write(b"retry: 86400000\n\n")
            return
        gen = watcher.generation
        while True:
            with watcher.cond:
                watcher.cond.wait_for(lambda: watcher.generation != gen, timeout=15)
                current = watcher.generation
            if current == gen:
                self.wfile.write(b": ping\n\n")
            else:
                payload = json.dumps(watcher.changes_since(gen))
                gen = current
                self.wfile.write(f"data: {payload}\n\n".encode("utf-8"))
            self.wfile.flush()


class MDViewServer(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = False

    def __init__(self, addr, workspace: Workspace, start_path: str,
                 watch: bool, verbose: bool, check_host: bool, launch_dir: Path | None = None):
        super().__init__(addr, Handler)
        self.workspace = workspace
        self.start_path = start_path
        # The root as seen from where mdview was started, for "Copy relative path".
        # None when no relative path exists (another drive on Windows).
        try:
            self.root_rel = os.path.relpath(workspace.root, launch_dir or Path.cwd())
        except ValueError:
            self.root_rel = None
        self.verbose = verbose
        self.check_host = check_host
        self.watcher = Watcher(workspace) if watch else None
        if self.watcher:
            self.watcher.start()
