"""Automatic checks. Run from the project folder:  python -m pytest"""
import sys
from pathlib import Path

import pandas as pd
import pytest
from fastapi.testclient import TestClient

PROJECT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(PROJECT_DIR))
sys.path.insert(0, str(PROJECT_DIR / "ml"))

from backend import main  # noqa: E402
from backend.schemas import Answers  # noqa: E402
from common import DIABETES, FEATURES, QUESTIONS, load_data, split_data  # noqa: E402

client = TestClient(main.app)

YOUNG = {"Age": 3, "Sex": 0, "BMI": 22, "HighBP": 0, "HighChol": 0, "GenHlth": 2, "PhysActivity": 1, "DiffWalk": 0}
OLDER = {"Age": 10, "Sex": 1, "BMI": 34, "HighBP": 1, "HighChol": 1, "GenHlth": 4, "PhysActivity": 0, "DiffWalk": 1}


def check(answers):
    return client.post("/api/check", json=answers)


def test_everything_is_loaded():
    assert client.get("/api/health").json()["status"] == "ok"
    assert client.get("/api/results").status_code == 200


def test_models_use_the_right_inputs():
    assert set(Answers.model_fields) == set(QUESTIONS)
    for saved in main.MODELS.values():
        assert set(saved["features"]) <= set(QUESTIONS)
        assert DIABETES not in saved["features"]
    assert "BMI" not in main.MODELS["bmi"]["features"]


def test_all_three_models_answer():
    young, older = check(YOUNG).json(), check(OLDER).json()
    assert 0 <= young["diabetes"]["percent"] < older["diabetes"]["percent"] <= 100
    assert young["diabetes"]["ask_doctor"] is False
    assert older["diabetes"]["ask_doctor"] is True
    assert young["bmi"]["low"] < young["bmi"]["estimate"] < young["bmi"]["high"]
    assert young["group"]["name"] != older["group"]["name"]
    assert "not a diagnosis" in older["notice"]


@pytest.mark.parametrize("change", [
    {"BMI": 500}, {"BMI": "heavy"}, {"BMI": None}, {"Age": 0}, {"Age": 14},
    {"HighBP": 2}, {"GenHlth": 2.5}, {"GenHlth": 6}, {"name": "Asha"},
])
def test_wrong_answers_are_rejected(change):
    assert check({**YOUNG, **change}).status_code == 422


def test_empty_or_missing_answers_are_rejected():
    assert check({}).status_code == 422
    for name in QUESTIONS:
        assert check({k: v for k, v in YOUNG.items() if k != name}).status_code == 422


def test_missing_model_gives_a_clear_error(monkeypatch):
    monkeypatch.setitem(main.MODELS, "bmi", None)
    response = check(YOUNG)
    assert response.status_code == 503
    assert "train_all.py" in response.json()["detail"]


def test_split_has_no_shared_rows():
    data = load_data()
    parts = split_data(data)
    assert sum(len(part) for part in parts) == len(data)
    rows = [set(pd.util.hash_pandas_object(part[FEATURES], index=False)) for part in parts]
    assert not rows[0] & rows[1] and not rows[0] & rows[2] and not rows[1] & rows[2]
