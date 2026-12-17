#!/usr/bin/env python3
import getpass, json, os, tempfile, urllib.request, urllib.error
from pathlib import Path

folder = Path.home()/'.config'/'seasons-beatings'
location = folder/'elevenlabs.key'

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None

def diagnosis(error):
    hints = {
        "invalid_api_key": "Copy the full secret key again or create a new one.",
        "missing_permissions": "Enable Voices Read on this key and retry.",
        "insufficient_permissions": "Check Voices Read and workspace access.",
        "detected_unusual_activity": "Check account restrictions with ElevenLabs support.",
        "quota_exceeded": "Check your ElevenLabs API quota.",
        "ip_not_allowed": "Check the key's IP restrictions.",
    }
    try:
        body = json.loads(error.read(16384))
        detail = body.get("detail", body.get("error", body))
        code = detail.get("status") or detail.get("code")
        if code in hints:
            return f"{code} — {hints[code]}"
    except (OSError, ValueError, AttributeError, TypeError):
        pass
    return "Unknown reason. Check the key and Voices Read access."

def main():
    if not os.isatty(0):
        raise SystemExit("Open this file in Terminal.")
    key = getpass.getpass("Paste ElevenLabs key (hidden), then press Return > ").strip()
    if not key or not key.isascii() or not key.isprintable():
        raise SystemExit("No valid input. Nothing saved.")
    request = urllib.request.Request('https://api.elevenlabs.io/v2/voices?page_size=1',headers={'xi-api-key':key})
    try:
        with urllib.request.build_opener(NoRedirect).open(request,timeout=15) as result:
            if 'voices' not in json.load(result):
                raise ValueError()
    except urllib.error.HTTPError as error:
        raise SystemExit(f"HTTP {error.code}. {diagnosis(error)} Nothing saved.")
    except (OSError,ValueError):
        raise SystemExit("Could not verify ElevenLabs connection. Nothing saved.")
    folder.mkdir(mode=0o700,parents=True,exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=folder,delete=False) as f:
        f.write(key.encode())
    os.replace(f.name,location)
    print("Connected. Voice list access verified. Key saved privately for local generation.")

if __name__ == '__main__':
    main()
