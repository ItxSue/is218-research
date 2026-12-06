"""Flash Tap account and private result slice."""
import os
import secrets
import sqlite3
from datetime import timedelta
from pathlib import Path
from flask import Flask, abort, flash, redirect, render_template, request, session, url_for
from werkzeug.security import check_password_hash, generate_password_hash


def create_app(database=None):
    app = Flask(__name__)
    app.secret_key = os.environ.get("SECRET_KEY") or secrets.token_hex(32)
    app.config.update(DATABASE=str(database or Path(app.instance_path)/"flash.sqlite3"),
                      SESSION_COOKIE_HTTPONLY=True, SESSION_COOKIE_SAMESITE="Lax",
                      PERMANENT_SESSION_LIFETIME=timedelta(minutes=30))
    Path(app.config["DATABASE"]).parent.mkdir(parents=True, exist_ok=True)
    with sqlite3.connect(app.config["DATABASE"]) as db:
        db.executescript("""
        CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, username TEXT UNIQUE NOT NULL, password TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS results(id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL, milliseconds INTEGER NOT NULL, round_id TEXT UNIQUE NOT NULL);
        """)
        if "display_name" not in {row[1] for row in db.execute("PRAGMA table_info(users)")}:
            db.execute("ALTER TABLE users ADD COLUMN display_name TEXT NOT NULL DEFAULT ''")
            db.execute("UPDATE users SET display_name=username")

    @app.before_request
    def csrf():
        if "user_id" in session:
            with sqlite3.connect(app.config["DATABASE"]) as db:
                if not db.execute("SELECT id FROM users WHERE id=?", (session["user_id"],)).fetchone():
                    session.clear()
        session.setdefault("csrf", secrets.token_hex(32))
        if request.method == "POST" and request.path in {"/result", "/settings"} and "user_id" not in session:
            abort(401, "Your session ended. Sign in again before saving or changing your account.")
        if request.method == "POST" and not secrets.compare_digest(request.form.get("csrf", ""), session["csrf"]):
            abort(400, "Reload and try again.")

    @app.after_request
    def private_response(response):
        response.headers["Cache-Control"] = "no-store"
        return response

    def recovery_error(error):
        messages = {
            400: ("Reload this form", "The form token is no longer valid. Open the page again before trying to save."),
            401: ("Sign in again", "Your session ended. This request did not save a result or change your account. Sign in to see your saved history, then start a new round."),
            409: ("This round cannot be saved again", "It may already be saved, or another page replaced the round. Check your history before starting a new round."),
            422: ("Result was not saved", "A result must be a whole number from 1 to 60000 milliseconds. Return to practice and try another round."),
        }
        title, explanation = messages[error.code]
        return render_template("recovery.html", title=title, explanation=explanation), error.code

    for code in (400, 401, 409, 422):
        app.register_error_handler(code, recovery_error)

    @app.route("/<action>", methods=["GET", "POST"])
    def account(action):
        if action not in {"signup", "signin"}:
            abort(404)
        error = None
        if request.method == "POST":
            username = request.form.get("username", "").strip().lower()
            password = request.form.get("password", "")
            if not 3 <= len(username) <= 40 or not 10 <= len(password) <= 128:
                error = "Use a username of 3–40 characters and a password of 10–128 characters."
            else:
                with sqlite3.connect(app.config["DATABASE"]) as db:
                    if action == "signup":
                        try:
                            db.execute("INSERT INTO users(username,password,display_name) VALUES (?,?,?)", (username, generate_password_hash(password), username))
                        except sqlite3.IntegrityError:
                            error = "Choose another username."
                    user = db.execute("SELECT id,password FROM users WHERE username=?", (username,)).fetchone()
                if not error and user and check_password_hash(user[1], password):
                    session.clear()
                    session.update(user_id=user[0], csrf=secrets.token_hex(32))
                    session.permanent = True
                    return redirect(url_for("game"))
                error = error or "Check your username and password."
        return render_template("account.html", action=action, error=error), 400 if error else 200

    @app.get("/")
    def game():
        if "user_id" not in session:
            return redirect(url_for("account", action="signin"))
        session["round_id"] = secrets.token_hex(24)
        with sqlite3.connect(app.config["DATABASE"]) as db:
            results = db.execute("SELECT milliseconds FROM results WHERE user_id=? ORDER BY id DESC LIMIT 20", (session["user_id"],)).fetchall()
            display_name = db.execute("SELECT display_name FROM users WHERE id=?", (session["user_id"],)).fetchone()[0]
        return render_template("game.html", results=results, display_name=display_name)

    @app.route("/settings", methods=["GET", "POST"])
    def settings():
        if "user_id" not in session:
            return redirect(url_for("account", action="signin"))
        error = message = None
        with sqlite3.connect(app.config["DATABASE"]) as db:
            user = db.execute("SELECT display_name,password FROM users WHERE id=?", (session["user_id"],)).fetchone()
            if request.method == "POST":
                display_name = request.form.get("display_name", "").strip()
                password = request.form.get("new_password", "")
                if not check_password_hash(user[1], request.form.get("current_password", "")):
                    error = "Current password is incorrect. No changes were saved."
                elif not 1 <= len(display_name) <= 60:
                    error = "Use a display name of 1–60 characters."
                elif password and not 10 <= len(password) <= 128:
                    error = "Use a new password of 10–128 characters, or leave it blank."
                else:
                    db.execute("UPDATE users SET display_name=?,password=? WHERE id=?", (
                        display_name, generate_password_hash(password) if password else user[1], session["user_id"]))
                    # Rotate form and round tokens after sensitive account changes.
                    user_id = session["user_id"]
                    session.clear()
                    session.update(user_id=user_id, csrf=secrets.token_hex(32))
                    session.permanent = True
                    user = (display_name, None)
                    message = "Account updated. Your username and saved history are unchanged."
        return render_template("settings.html", display_name=user[0], error=error, message=message), 400 if error else 200

    @app.post("/result")
    def save_result():
        if "user_id" not in session:
            abort(401)
        try:
            milliseconds = int(request.form.get("milliseconds", ""))
        except ValueError:
            abort(422)
        if not 1 <= milliseconds <= 60000:
            abort(422)
        round_id = request.form.get("round_id", "")
        if not secrets.compare_digest(round_id, session.get("round_id", "")) or not round_id:
            abort(409)
        with sqlite3.connect(app.config["DATABASE"]) as db:
            try:
                db.execute("INSERT INTO results(user_id,milliseconds,round_id) VALUES (?,?,?)", (session["user_id"], milliseconds, round_id))
            except sqlite3.IntegrityError:
                abort(409)
        session.pop("round_id", None)
        flash("Result saved. Find your latest attempt at the top of your private history.")
        return redirect(url_for("game", _anchor="history"))

    @app.post("/signout")
    def signout():
        session.clear()
        return redirect(url_for("account", action="signin"))

    return app


if __name__ == "__main__":
    create_app().run(host="127.0.0.1", port=int(os.environ.get("PORT", "5053")))
