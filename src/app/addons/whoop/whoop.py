#!/usr/bin/env python3
"""Reads your WHOOP data for the BaseLine dashboard.

  setup   connect your WHOOP account (once)
  setup paste   the same, if WHOOP only accepts an https redirect address
  sync    print recent days as JSON (the BaseLine Mac app runs this)
  remove  disconnect at WHOOP and forget the connection on this Mac

Your WHOOP client ID, secret and sign-in are kept in the macOS Keychain. They are sent only to WHOOP.
"""
import base64, fcntl, getpass, http.server, json, os, secrets, subprocess, sys, time
import urllib.error, urllib.parse, urllib.request, webbrowser
from datetime import datetime, timedelta, timezone

# Fixed on purpose: nothing outside this file can point the keys at another address.
HOST = "https://api.prod.whoop.com"
SERVICE = "BaseLine WHOOP"
FOLDER = os.path.expanduser("~/Library/Application Support/BaseLine")
BIGGEST = 8_000_000
REDIRECT = "http://localhost:8765/callback"
PASTE_REDIRECT = "https://localhost:8765/callback"
SCOPES = "offline read:recovery read:sleep read:workout"
AGENT = "BaseLine/1.0"


class Problem(Exception):
    pass


class NoRedirect(urllib.request.HTTPRedirectHandler):
    """A redirect would carry the WHOOP key along to wherever it points, so none is followed."""
    def redirect_request(self, *a):
        return None


WEB = urllib.request.build_opener(NoRedirect)


def save(data):
    text = base64.b64encode(json.dumps(data).encode()).decode()
    # Sent on standard input, so it never shows in the list of running programs.
    subprocess.run(["/usr/bin/security", "-i"], input=f'add-generic-password -U -s "{SERVICE}" -a baseline -w {text}\n',
                   text=True, capture_output=True)
    if load() != data:
        raise Problem("The Mac's Keychain didn't save the WHOOP connection. Unlock your Mac and try again.")


def load():
    r = subprocess.run(["/usr/bin/security", "find-generic-password", "-s", SERVICE, "-a", "baseline", "-w"],
                       capture_output=True, text=True)
    if r.returncode:
        return None
    try:
        return json.loads(base64.b64decode(r.stdout.strip()))
    except ValueError:
        return None


def call(url, form=None, token=None, method=None):
    headers = {"User-Agent": AGENT, "Accept": "application/json"}
    if token:
        headers["Authorization"] = "Bearer " + token
    body = urllib.parse.urlencode(form).encode() if form else None
    with WEB.open(urllib.request.Request(url, data=body, headers=headers, method=method), timeout=20) as r:
        text = r.read(BIGGEST + 1)
    if len(text) > BIGGEST:
        raise ValueError
    return json.loads(text) if text.strip() else {}


def keep(data, answer):
    data.update(access=answer["access_token"], refresh=answer.get("refresh_token") or data.get("refresh"),
                until=time.time() + int(answer.get("expires_in", 3600)) - 120)
    save(data)


def fresh(data, force=False):
    if not force and time.time() < data.get("until", 0):
        return
    try:
        answer = call(HOST + "/oauth/oauth2/token", {"grant_type": "refresh_token", "refresh_token": data["refresh"],
                      "client_id": data["id"], "client_secret": data["secret"], "scope": "offline"})
    except urllib.error.HTTPError as e:
        if e.code in (400, 401, 403):
            raise Problem("WHOOP needs you to connect again. Run the setup command once more.")
        raise
    keep(data, answer)


def records(data, path, start, end=None):
    out, page = [], None
    for _ in range(20):
        q = {"limit": 25, "start": start}
        if end:
            q["end"] = end
        if page:
            q["nextToken"] = page
        url = f"{HOST}/developer{path}?{urllib.parse.urlencode(q)}"
        try:
            r = call(url, token=data["access"])
        except urllib.error.HTTPError as e:
            if e.code != 401:
                raise
            fresh(data, True)
            r = call(url, token=data["access"])
        out += r.get("records") or []
        page = r.get("next_token")
        if not page:
            return out
    raise Problem("WHOOP sent more than expected, so nothing was changed.")  # never a list with a part missing


def local(when, offset):
    t = datetime.fromisoformat(when.replace("Z", "+00:00").split(".")[0].replace("+00:00", "") + "+00:00")
    if offset in (None, "", "Z"):
        return t
    sign = -1 if offset[0] == "-" else 1
    h, m = offset.lstrip("+-").split(":")
    return t.astimezone(timezone(sign * timedelta(hours=int(h), minutes=int(m))))


def day(t):
    return (t - timedelta(hours=4)).strftime("%Y-%m-%d")  # BaseLine's day runs until 4 am


def needed(score):
    """Hours of sleep WHOOP says the night needed: the base plus sleep debt and strain, minus naps. None if it isn't there."""
    n = score.get("sleep_needed")
    parts = [n.get(k) for k in ("baseline_milli", "need_from_sleep_debt_milli", "need_from_recent_strain_milli",
                                "need_from_recent_nap_milli")] if isinstance(n, dict) else [None]
    if not isinstance(parts[0], (int, float)) or parts[0] <= 0:
        return None
    hours = sum(p for p in parts if isinstance(p, (int, float))) / 3.6e6
    return round(hours, 4) if 0 < hours <= 24 else None


def collect(data, days, back=0):
    """The given number of days, ending today or `back` days ago."""
    now, stamp = datetime.now(timezone.utc) - timedelta(days=back), "%Y-%m-%dT%H:%M:%S.000Z"
    start, end = (now - timedelta(days=days)).strftime(stamp), now.strftime(stamp) if back else None
    out, nights, where = {}, {}, {}
    for s in records(data, "/v2/activity/sleep", start, end):
        if s.get("nap") or s.get("score_state") != "SCORED" or not s.get("score"):
            continue
        g = s["score"]["stage_summary"]
        hours = (g["total_in_bed_time_milli"] - g["total_awake_time_milli"]) / 3.6e6
        d = day(local(s["end"], s.get("timezone_offset")))
        if d not in nights or hours > nights[d][0]:  # the longest sleep of the day is the night
            nights[d] = (hours, s["id"], needed(s["score"]))
    for d, (hours, sid, need) in nights.items():
        out[d] = {"s": round(hours, 4)}
        if need is not None:
            out[d]["nd"] = need
        where[sid] = d
    for r in records(data, "/v2/recovery", start, end):
        d = where.get(r.get("sleep_id"))
        if d and r.get("score_state") == "SCORED" and r.get("score"):
            c = r["score"]
            out[d].update(r=round(c["recovery_score"]), h=round(c["hrv_rmssd_milli"]), b=round(c["resting_heart_rate"]))
    for w in records(data, "/v2/activity/workout", start, end):
        name = str(w.get("sport_name") or "").lower().replace("_", " ").replace("-", " ")
        if "weightlifting" not in name.replace(" ", "") and "strengthtrain" not in name.replace(" ", ""):
            continue  # only weightlifting is passed on to BaseLine
        a, b = local(w["start"], w.get("timezone_offset")), local(w["end"], w.get("timezone_offset"))
        out.setdefault(day(a), {}).setdefault("w", []).append(
            {"n": "weightlifting", "m": round((b - a).total_seconds() / 60),
             "st": a.strftime("%I:%M %p").lstrip("0").lower(), "id": str(w["id"])})
    for x in out.values():
        x.get("w", []).sort(key=lambda w: w["id"])
    # Days at the edges of the time window may be cut off, so leave them out. The next window covers them.
    first = (now - timedelta(days=days - 2)).strftime("%Y-%m-%d")
    last = (now - timedelta(days=2)).strftime("%Y-%m-%d") if back else "9999"
    return {d: x for d, x in out.items() if first <= d <= last}


def only_one():
    path = os.path.join(FOLDER, ".lock")
    lock = os.fdopen(os.open(path, os.O_WRONLY | os.O_CREAT | os.O_NOFOLLOW, 0o600), "w")
    fcntl.flock(lock, fcntl.LOCK_EX)
    return lock


def remove():
    """Ask WHOOP to cancel the access too. The keys on this Mac are deleted whatever WHOOP answers."""
    with only_one():
        data, done = load(), False
        try:
            if data and "refresh" in data:
                fresh(data)
                call(HOST + "/developer/v2/user/access", token=data["access"], method="DELETE")
                done = True
        except (Problem, urllib.error.URLError, OSError, KeyError, ValueError, TypeError):
            pass
        finally:
            subprocess.run(["/usr/bin/security", "delete-generic-password", "-s", SERVICE], capture_output=True)
    print("Disconnected at WHOOP and removed from this Mac." if done else
          "Removed from this Mac. WHOOP couldn't be told, so also delete the BaseLine app on developer-dashboard.whoop.com."
          if data else "There was no WHOOP connection on this Mac.")


def sync(days, back=0):
    # One at a time: WHOOP's sign-in key changes on every renewal, so two runs must not overlap.
    with only_one():
        data = load()
        if not data or "refresh" not in data:
            raise Problem("WHOOP isn't connected on this Mac yet. Run the setup command first.")
        fresh(data)
        return collect(data, days, back)


def wait_for_code(state):
    got = {}

    class Page(http.server.BaseHTTPRequestHandler):
        def do_GET(self):
            u = urllib.parse.urlparse(self.path)
            if u.path != "/callback":
                self.send_error(404)
                return
            got.update({k: v[0] for k, v in urllib.parse.parse_qs(u.query).items()})
            good = "code" in got and secrets.compare_digest(got.get("state", ""), state)
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.end_headers()
            self.wfile.write(("<body style='font:18px system-ui;padding:60px'>" + (
                "Done. You can close this tab and go back to Terminal." if good else "That didn't work. Go back to Terminal.")).encode())

        def log_message(self, *a):
            pass

    try:
        server = http.server.HTTPServer(("127.0.0.1", 8765), Page)
    except OSError:
        raise Problem("Something else on this Mac is using port 8765. Restart the Mac and try again.")
    server.timeout = 5
    end = time.time() + 300
    while not got and time.time() < end:
        server.handle_request()
    server.server_close()
    if not got:
        raise Problem("Nobody pressed Allow within 5 minutes. Run the command again.")
    if "code" not in got:
        raise Problem("WHOOP said no: " + got.get("error_description", got.get("error", "unknown reason")))
    if not secrets.compare_digest(got.get("state", ""), state):
        raise Problem("The answer didn't match this request. Run the command again.")
    return got["code"]


def pasted_code(state):
    print("After you press Allow, the browser shows a page that can't open. That is expected.\n"
          "Copy the whole address from the top of that page and paste it here.\n")
    q = urllib.parse.parse_qs(urllib.parse.urlparse(input("Address: ").strip()).query)
    if q.get("state", [""])[0] != state or "code" not in q:
        raise Problem("That address isn't the one WHOOP sent back. Run the command again.")
    return q["code"][0]


def setup(paste=False):
    redirect = PASTE_REDIRECT if paste else REDIRECT
    print("\nConnect WHOOP to BaseLine\n\nPaste the two values from your app on developer-dashboard.whoop.com.\n")
    cid = input("Client ID: ").strip()
    secret = getpass.getpass("Client Secret (stays hidden while you paste): ").strip()
    if not cid or not secret:
        raise Problem("Both values are needed. Run the command again.")
    state = secrets.token_urlsafe(6)  # WHOOP wants exactly 8 characters
    url = HOST + "/oauth/oauth2/auth?" + urllib.parse.urlencode(
        {"response_type": "code", "client_id": cid, "redirect_uri": redirect, "scope": SCOPES, "state": state})
    print("\nYour browser is opening WHOOP. Sign in there and allow access.\nIf nothing opens, copy this address into your browser:\n" + url + "\n")
    webbrowser.open(url)
    code = pasted_code(state) if paste else wait_for_code(state)
    data = {"id": cid, "secret": secret}
    try:
        answer = call(HOST + "/oauth/oauth2/token", {"grant_type": "authorization_code", "code": code, "client_id": cid,
                      "client_secret": secret, "redirect_uri": redirect})
    except urllib.error.HTTPError as e:
        raise Problem(f"WHOOP didn't accept those values (error {e.code}). Check the Client ID and Secret, and run the command again.")
    keep(data, answer)
    found = sync(11)
    print(f"Connected. WHOOP has data for {len(found)} of the last 10 days.\nNow open the BaseLine app on this Mac, go to Settings, and press Sync now.\n")


def main():
    what = sys.argv[1] if len(sys.argv) > 1 else ""
    try:
        if what == "setup":
            setup("paste" in sys.argv[2:])
        elif what == "sync":
            days = int(sys.argv[2]) if len(sys.argv) > 2 else 10
            back = int(sys.argv[3]) if len(sys.argv) > 3 else 0  # older days: how many days ago to stop
            print(json.dumps({"days": sync(max(3, min(90, days)), max(0, min(1200, back)))}))
        elif what == "remove":
            remove()
        else:
            print(__doc__)
        return 0
    except Problem as e:
        text = str(e)
    except urllib.error.HTTPError as e:
        text = "WHOOP is busy. It will try again later." if e.code == 429 or e.code >= 500 else f"WHOOP answered with error {e.code}."
    except (urllib.error.URLError, OSError):
        text = "Couldn't reach WHOOP. Check the internet connection."
    except (KeyError, ValueError, TypeError) as e:
        text = f"WHOOP sent something unexpected ({type(e).__name__})."
    except KeyboardInterrupt:
        text = "Stopped."
    print(json.dumps({"error": text}) if what == "sync" else "\n" + text)
    return 1


if __name__ == "__main__":
    sys.exit(main())
