"""Test session setup.

Windows workaround: the gltest direct loader duplicates a temp file's handle
onto stdin (os.dup2(fd, 0)) and then immediately calls os.unlink(path). Windows
refuses to delete a file that still has an open handle, raising
PermissionError (WinError 32). The unlink is only cleanup, so we make it
best-effort for temp files on Windows. Non-temp deletions are untouched.
"""

import os
import sys
import tempfile

if sys.platform.startswith("win"):
    _real_unlink = os.unlink
    _tmp = os.path.realpath(tempfile.gettempdir()).lower()

    def _safe_unlink(path, *args, **kwargs):
        try:
            return _real_unlink(path, *args, **kwargs)
        except PermissionError:
            try:
                in_tmp = os.path.realpath(str(path)).lower().startswith(_tmp)
            except Exception:
                in_tmp = False
            if in_tmp:
                return None  # leaked temp file; OS cleans it up later
            raise

    os.unlink = _safe_unlink
