"""ArogyaAI web server: loads the saved models and answers the website.

Run from the project folder:  python -m uvicorn backend.main:app
Then open http://127.0.0.1:8000
"""
import json
from pathlib import Path

import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles

from backend.schemas import Answers

PROJECT_DIR = Path(__file__).resolve().parent.parent
ARTIFACT_DIR = PROJECT_DIR / "artifacts"
WEBSITE_DIR = PROJECT_DIR / "frontend" / "dist"

NOTICE = (
    "Student research prototype based on a 2015 United States survey. "
    "This is not a diagnosis or medical advice. Please speak to a qualified health professional."
)

app = FastAPI(title="ArogyaAI", description=NOTICE)


def load_file(filename):
    """Load a saved model or results file. Return None if it cannot be loaded."""
    path = ARTIFACT_DIR / filename
    try:
        if path.suffix == ".json":
            return json.loads(path.read_text(encoding="utf-8"))
        return joblib.load(path)
    except Exception as error:  # the app should still start and report the problem
        print(f"Could not load {filename}: {error}")
        return None


# Loaded once, when the server starts, so each answer is fast.
MODELS = {
    "bmi": load_file("bmi_model.joblib"),
    "diabetes": load_file("diabetes_model.joblib"),
    "groups": load_file("cluster_model.joblib"),
}
RESULTS = {
    "data": load_file("data_summary.json"),
    "bmi": load_file("bmi_metrics.json"),
    "diabetes": load_file("diabetes_metrics.json"),
    "groups": load_file("clusters.json"),
}


def require(files):
    """Stop with a clear 503 error if any file is missing."""
    missing = [name for name, content in files.items() if content is None]
    if missing:
        raise HTTPException(503, f"Not available: {', '.join(missing)}. Run: python ml/train_all.py")


def usual_bmi(person):
    """Member 1's model: the BMI range that is common for similar people."""
    saved = MODELS["bmi"]
    estimate = float(saved["model"].predict(person[saved["features"]])[0])
    return {
        "estimate": round(estimate, 1),
        "low": round(estimate + saved["error_low"], 1),
        "high": round(estimate + saved["error_high"], 1),
    }


def diabetes_indicator(person):
    """Member 2's model: how many similar people out of 100 reported diabetes."""
    saved = MODELS["diabetes"]
    model, features = saved["model"], saved["features"]
    person = person[features].astype(float)
    probability = float(model.predict_proba(person)[0, 1])

    # Which answers changed the number? Replace one answer at a time with the
    # typical answer, and see how much the number moves.
    copies = pd.concat([person] * len(features), ignore_index=True)
    for row, feature in enumerate(features):
        copies.loc[row, feature] = saved["typical_answers"][feature]
    new_probabilities = model.predict_proba(copies)[:, 1]
    reasons = [
        {"feature": feature, "points": round((probability - float(new)) * 100, 1)}
        for feature, new in zip(features, new_probabilities)
    ]
    reasons = sorted((r for r in reasons if abs(r["points"]) >= 0.5), key=lambda r: -abs(r["points"]))

    return {
        "percent": round(probability * 100, 1),
        "ask_doctor": probability >= saved["threshold"],
        "reasons": reasons[:4],
    }


def closest_group(person):
    """Member 3's model: the most similar group of people."""
    saved = MODELS["groups"]
    label = int(saved["model"].predict(person[saved["features"]])[0])
    profile = next(p for p in RESULTS["groups"]["profiles"] if p["cluster"] == label)
    return {"number": profile["number"], "name": profile["name"]}


@app.get("/api/health")
def health():
    """Shows whether every model and results file has loaded."""
    loaded = {f"{name} model": m is not None for name, m in MODELS.items()}
    loaded |= {f"{name} results": r is not None for name, r in RESULTS.items()}
    return {"status": "ok" if all(loaded.values()) else "incomplete", "loaded": loaded}


@app.get("/api/results")
def results():
    """All saved scores and summaries, used by the charts."""
    require(RESULTS)
    return RESULTS


@app.post("/api/check")
def check(answers: Answers):
    """Runs all three models on one person's 8 answers."""
    require(MODELS)
    require(RESULTS)
    person = pd.DataFrame([answers.model_dump()])
    return {
        "diabetes": diabetes_indicator(person),
        "bmi": usual_bmi(person),
        "group": closest_group(person),
        "notice": NOTICE,
    }


# This must stay last. It serves the finished website for every other address.
if WEBSITE_DIR.exists():
    app.mount("/", StaticFiles(directory=WEBSITE_DIR, html=True), name="website")
