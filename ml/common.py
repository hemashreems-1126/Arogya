"""Shared code used by all three models.

Everything that must be IDENTICAL for every model lives here: the file paths,
the column names, the data checks and the train/validation/test split.
"""
import json
from pathlib import Path

import matplotlib

matplotlib.use("Agg")  # draw charts straight to files, no window needed
import numpy as np
import pandas as pd
from sklearn.model_selection import GroupShuffleSplit

RANDOM_STATE = 42  # fixed seed, so every run gives the same result

PROJECT_DIR = Path(__file__).resolve().parent.parent
DATA_FILE = PROJECT_DIR / "data" / "diabetes_binary_health_indicators_BRFSS2015.csv"
ARTIFACT_DIR = PROJECT_DIR / "artifacts"
FIGURE_DIR = PROJECT_DIR / "reports" / "figures"

DIABETES = "Diabetes_binary"
BMI = "BMI"

# The allowed (lowest, highest) value of each of the 21 input columns.
FEATURE_RANGES = {
    "HighBP": (0, 1),
    "HighChol": (0, 1),
    "CholCheck": (0, 1),
    "BMI": (12, 98),
    "Smoker": (0, 1),
    "Stroke": (0, 1),
    "HeartDiseaseorAttack": (0, 1),
    "PhysActivity": (0, 1),
    "Fruits": (0, 1),
    "Veggies": (0, 1),
    "HvyAlcoholConsump": (0, 1),
    "AnyHealthcare": (0, 1),
    "NoDocbcCost": (0, 1),
    "GenHlth": (1, 5),
    "MentHlth": (0, 30),
    "PhysHlth": (0, 30),
    "DiffWalk": (0, 1),
    "Sex": (0, 1),
    "Age": (1, 13),
    "Education": (1, 6),
    "Income": (1, 8),
}
FEATURES = list(FEATURE_RANGES)

# The app asks only these 8 easy questions (BMI comes from height and weight).
QUESTIONS = ["Age", "Sex", "BMI", "HighBP", "HighChol", "GenHlth", "PhysActivity", "DiffWalk"]
# Member 1 predicts BMI, so BMI cannot be one of its inputs.
BMI_QUESTIONS = [name for name in QUESTIONS if name != BMI]
# Member 3 groups people by health only. Age and sex are left out.
GROUP_QUESTIONS = ["BMI", "HighBP", "HighChol", "GenHlth", "PhysActivity", "DiffWalk"]


def load_data():
    """Read the CSV and stop with a clear message if anything looks wrong."""
    if not DATA_FILE.exists():
        raise FileNotFoundError(f"Dataset not found. Put the CSV file here: {DATA_FILE}")

    data = pd.read_csv(DATA_FILE)

    expected_columns = [DIABETES] + FEATURES
    if list(data.columns) != expected_columns:
        raise ValueError(f"Unexpected columns: {list(data.columns)}")
    if data.isna().any().any():
        raise ValueError("The dataset contains missing values.")
    if not data[DIABETES].isin([0, 1]).all():
        raise ValueError("Diabetes_binary must contain only 0 and 1.")
    for name, (low, high) in FEATURE_RANGES.items():
        if not data[name].between(low, high).all():
            raise ValueError(f"{name} has values outside {low} to {high}.")

    return data.astype(int)  # the file stores whole numbers as 0.0, 1.0, ...


def split_data(data):
    """Split the rows into 60% training, 20% validation and 20% test.

    Some rows have exactly the same 21 answers. If one copy went into training
    and another into testing, the test would be partly "seen" already. So all
    rows with the same answers form one group, and a group is never divided.
    """
    groups = pd.util.hash_pandas_object(data[FEATURES], index=False).to_numpy()

    first = GroupShuffleSplit(n_splits=1, test_size=0.20, random_state=RANDOM_STATE)
    rest_rows, test_rows = next(first.split(data, groups=groups))

    # 25% of the remaining 80% = 20% of the full data
    second = GroupShuffleSplit(n_splits=1, test_size=0.25, random_state=RANDOM_STATE)
    train_part, validation_part = next(second.split(rest_rows, groups=groups[rest_rows]))

    return (
        data.iloc[rest_rows[train_part]],
        data.iloc[rest_rows[validation_part]],
        data.iloc[test_rows],
    )


def save_json(content, filename):
    """Save results as a readable JSON file in the artifacts folder."""
    ARTIFACT_DIR.mkdir(parents=True, exist_ok=True)

    def to_plain_number(value):
        if isinstance(value, np.generic):
            return value.item()
        raise TypeError(f"Cannot save {type(value)}")

    path = ARTIFACT_DIR / filename
    path.write_text(json.dumps(content, indent=2, default=to_plain_number), encoding="utf-8")
    print(f"Saved {path.relative_to(PROJECT_DIR)}")


def save_figure(figure, filename):
    """Save a chart in reports/figures."""
    FIGURE_DIR.mkdir(parents=True, exist_ok=True)
    path = FIGURE_DIR / filename
    figure.tight_layout()
    figure.savefig(path, dpi=130)
    print(f"Saved {path.relative_to(PROJECT_DIR)}")
