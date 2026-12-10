"""Command-line entry point: `mdview [PATH] [options]`."""

from __future__ import annotations

import argparse
import errno
import sys
import webbrowser
from pathlib import Path

from . import __version__
from .server import ALWAYS_IGNORE, DEFAULT_IGNORE, MDViewServer, Workspace, is_markdown

PORT_ATTEMPTS = 20


def parse_args(argv=None):
    p = argparse.ArgumentParser(
        prog="mdview",
        description="Serve the Markdown files of a directory in the browser, with viewer and editor.",
    )
    p.add_argument("path", nargs="?", default=".",
                   help="directory to serve, or a Markdown file to open (default: current directory)")
    p.add_argument("-p", "--port", type=int, default=8000,
                   help="port to listen on; the next free one is used if taken (default: 8000)")
    p.add_argument("--host", default="127.0.0.1",
                   help="interface to bind (default: 127.0.0.1, only this machine)")
    p.add_argument("--no-browser", action="store_true", help="do not open a browser window")
    p.add_argument("-r", "--read-only", action="store_true", help="disable editing")
    p.add_argument("--no-watch", action="store_true", help="disable live reload on file changes")
    p.add_argument("--ignore", default="",
                   help="extra comma-separated directory names to skip (e.g. 'out,tmp')")
    p.add_argument("--show-hidden", action="store_true",
                   help="also show directories starting with a dot, e.g. .github or .tmp "
                        "(.git, .venv and similar stay hidden)")
    p.add_argument("-v", "--verbose", action="store_true", help="log every request")
    p.add_argument("--version", action="version", version=f"mdview {__version__}")
    return p.parse_args(argv)


def bind(args, workspace: Workspace, start_path: str) -> MDViewServer:
    last_error = None
    for port in range(args.port, args.port + PORT_ATTEMPTS):
        try:
            return MDViewServer(
                (args.host, port), workspace, start_path,
                watch=not args.no_watch, verbose=args.verbose,
                check_host=args.host in {"127.0.0.1", "localhost", "::1"},
            )
        except OSError as e:
            if e.errno not in (errno.EADDRINUSE, errno.EACCES, 10048, 10013):
                raise
            last_error = e
    sys.exit(f"mdview: no free port in {args.port}-{args.port + PORT_ATTEMPTS - 1} ({last_error})")


def main(argv=None):
    args = parse_args(argv)
    target = Path(args.path).expanduser()
    if not target.exists():
        sys.exit(f"mdview: {target} does not exist")

    if target.is_file():
        if not is_markdown(target):
            sys.exit(f"mdview: {target} is not a Markdown file")
        root, start_path = target.resolve().parent, target.name
    else:
        root, start_path = target.resolve(), ""

    ignore = DEFAULT_IGNORE
    if args.show_hidden:
        ignore = {d for d in ignore if not d.startswith(".")} | ALWAYS_IGNORE
    ignore = ignore | {s.strip() for s in args.ignore.split(",") if s.strip()}
    workspace = Workspace(root, ignore, readonly=args.read_only, show_hidden=args.show_hidden)
    server = bind(args, workspace, start_path)

    host = "127.0.0.1" if args.host in ("0.0.0.0", "::") else args.host
    url = f"http://{host}:{server.server_address[1]}/"
    mode = "read-only" if args.read_only else "editable"
    print(f"mdview {__version__}  serving {root}  ({mode})")
    print(f"  -> {url}    (Ctrl+C to stop)", flush=True)
    if args.host not in ("127.0.0.1", "localhost", "::1"):
        print("  ! bound to a non-local interface: other machines can read"
              + ("" if args.read_only else " AND EDIT") + " these files")

    if not args.no_browser:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nmdview stopped.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
