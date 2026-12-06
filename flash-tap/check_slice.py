"""Check accounts, result ownership, replay protection and persistence."""
import re
import sqlite3
import tempfile
import time
from unittest.mock import patch
from pathlib import Path
from app import create_app


def token(page, name):
    return re.search(('name="' + name + '" value="([^"]+)"').encode(), page.data)[1].decode()


with tempfile.TemporaryDirectory() as directory:
    database = Path(directory)/"flash.sqlite3"
    app = create_app(database)
    client = app.test_client()
    page = client.get("/signup")
    assert client.post("/signup", data=dict(csrf=token(page, "csrf"), username="alice", password="a-long-password"), follow_redirects=True).status_code == 200
    page = client.get("/")
    result = dict(csrf=token(page,"csrf"), round_id=token(page,"round_id"), milliseconds="245", user_id="999")
    assert client.post("/result", data=result | dict(milliseconds="-1")).status_code == 422
    saved = client.post("/result", data=result)
    assert saved.status_code == 302 and saved.headers["Location"].endswith("/#history")
    duplicate = client.post("/result", data=result)
    assert duplicate.status_code == 409 and b"Check your history" in duplicate.data
    history = client.get("/")
    assert b"245 ms" in history.data and b"Result saved." in history.data
    page = client.get("/")
    assert client.post("/signout", data=dict(csrf=token(page,"csrf"))).status_code == 302
    assert client.get("/").status_code == 302
    other = app.test_client()
    page = other.get("/signup")
    other.post("/signup", data=dict(csrf=token(page,"csrf"), username="bobby", password="another-password"))
    assert b"245 ms" not in other.get("/").data
    # A forged owner field cannot write into Alice's account.
    page = other.get("/")
    other.post("/result", data=dict(csrf=token(page,"csrf"), round_id=token(page,"round_id"), milliseconds="580", user_id="1"))
    assert b"580 ms" in other.get("/").data
    restarted = create_app(database).test_client()
    page = restarted.get("/signin")
    signed = restarted.post("/signin", data=dict(csrf=token(page,"csrf"), username="alice", password="a-long-password"), follow_redirects=True)
    assert b"245 ms" in signed.data
    assert b"580 ms" not in signed.data
    page = restarted.get("/settings")
    settings = dict(csrf=token(page,"csrf"), display_name="Alice Practice", current_password="wrong-password", new_password="a-new-password")
    assert restarted.post("/settings", data=settings).status_code == 400
    assert b"Welcome, alice" in restarted.get("/").data
    assert restarted.post("/settings", data=settings | dict(current_password="a-long-password", display_name="")).status_code == 400
    assert restarted.post("/settings", data=settings | dict(current_password="a-long-password", new_password="short")).status_code == 400
    assert restarted.post("/settings", data=settings | dict(current_password="a-long-password")).status_code == 200
    assert b"Welcome, Alice Practice" in restarted.get("/").data
    page = restarted.get("/")
    restarted.post("/signout", data=dict(csrf=token(page,"csrf")))
    page = restarted.get("/signin")
    assert restarted.post("/signin", data=dict(csrf=token(page,"csrf"), username="alice", password="a-long-password")).status_code == 400
    page = restarted.get("/signin")
    assert restarted.post("/signin", data=dict(csrf=token(page,"csrf"), username="alice", password="a-new-password"), follow_redirects=True).status_code == 200
    page = restarted.get("/")
    expired_save = dict(csrf=token(page,"csrf"), round_id=token(page,"round_id"), milliseconds="350")
    with patch("itsdangerous.timed.time.time", return_value=time.time()+1900):
        expired = restarted.post("/result", data=expired_save)
        assert expired.status_code == 401
        assert b"This request did not save a result" in expired.data and b"Sign in" in expired.data
        assert restarted.get("/").status_code == 302
        assert restarted.get("/settings").status_code == 302
    with sqlite3.connect(database) as db:
        assert db.execute("SELECT user_id,milliseconds FROM results ORDER BY id").fetchall() == [(1,245),(2,580)]
        assert db.execute("SELECT password FROM users WHERE id=1").fetchone()[0] != "a-long-password"
    print("PASS — signup/signin/signout, wrong passwords, settings validation, display-name/password update, old-password rejection, expired-session rejection, private ownership, forged owner, duplicate saves, hashing and restart persistence")
