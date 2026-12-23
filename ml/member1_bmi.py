"""MEMBER 1: Health Indicator Prediction (predict BMI)

Input  : 7 answers (age, sex, blood pressure, cholesterol, health, activity, walking)
Output : BMI, which is a number. Predicting a number is called REGRESSION.

Run in the VS Code terminal:   .venv\\Scripts\\python ml\\member1_bmi.py
"""
import joblib
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from sklearn.dummy import DummyRegressor
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.linear_model import Ridge
from sklearn.metrics import mean_absolute_error, r2_score, root_mean_squared_error
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

from common import (
    ARTIFACT_DIR, BMI, BMI_QUESTIONS, FEATURES, PROJECT_DIR, RANDOM_STATE,
    load_data, save_figure, save_json, split_data,
)


def regression_scores(actual, predicted):
    """The three scores the hackathon asks for."""
    return {
        "mae": round(mean_absolute_error(actual, predicted), 3),
        "rmse": round(root_mean_squared_error(actual, predicted), 3),
        "r2": round(r2_score(actual, predicted), 3),
    }


def heading(text):
    print(f"\n----- {text} -----")


def show_scores(name, scores):
    print(f"{name:32} MAE {scores['mae']:.2f}   RMSE {scores['rmse']:.2f}   R2 {abs(scores['r2']):.2f}")


def gradient_boosting():
    """Many small decision trees. Each new tree corrects the earlier mistakes."""
    return HistGradientBoostingRegressor(
        learning_rate=0.06, max_iter=400, early_stopping=True, random_state=RANDOM_STATE
    )


def main():
    # ---------------------------------------------------------------- STEP 1
    heading("STEP 1: Load and check the data")
    data = load_data()
    print(f"People: {len(data):,}   Missing values: {data.isna().sum().sum()}")
    print(f"BMI: average {data[BMI].mean():.1f}, lowest {data[BMI].min()}, highest {data[BMI].max()}")

    # ---------------------------------------------------------------- STEP 2
    heading("STEP 2: Choose inputs and split the people")
    # BMI is the answer, so it is not an input. Diabetes is also left out,
    # because the app does not ask people whether they have it.
    train, validation, test = split_data(data)
    x_train, y_train = train[BMI_QUESTIONS], train[BMI]
    x_validation, y_validation = validation[BMI_QUESTIONS], validation[BMI]
    x_test, y_test = test[BMI_QUESTIONS], test[BMI]
    print(f"Inputs ({len(BMI_QUESTIONS)}): {', '.join(BMI_QUESTIONS)}")
    print(f"Target: {BMI}")
    print(f"Training {len(train):,}   Validation {len(validation):,}   Test {len(test):,}")

    # ---------------------------------------------------------------- STEP 3
    heading("STEP 3: Train and compare models (validation data)")
    models = {
        "Baseline (always the average)": DummyRegressor(strategy="mean"),
        "Ridge regression": make_pipeline(StandardScaler(), Ridge(alpha=1.0)),
        "Gradient boosting": gradient_boosting(),
    }
    comparison = []
    for name, model in models.items():
        model.fit(x_train, y_train)
        scores = regression_scores(y_validation, model.predict(x_validation))
        comparison.append({"model": name, **scores})
        show_scores(name, scores)

    # Extra check: how much do we lose by asking 7 questions and not all 20?
    all_inputs = [name for name in FEATURES if name != BMI]
    big_model = gradient_boosting().fit(train[all_inputs], y_train)
    all_questions = regression_scores(y_validation, big_model.predict(validation[all_inputs]))
    show_scores("(Extra check: all 20 questions)", all_questions)

    # Keep the model with the lowest RMSE.
    best_name = min(comparison, key=lambda row: row["rmse"])["model"]
    best_model = models[best_name]
    print(f"Best model: {best_name}")

    # ---------------------------------------------------------------- STEP 4
    heading("STEP 4: Final score (test data, never seen before)")
    test_predictions = best_model.predict(x_test)
    test_scores = regression_scores(y_test, test_predictions)
    test_baseline = regression_scores(y_test, models["Baseline (always the average)"].predict(x_test))
    show_scores(best_name, test_scores)
    show_scores("Baseline (always the average)", test_baseline)

    # ---------------------------------------------------------------- STEP 5
    heading("STEP 5: Give a range, because one number is often wrong")
    # On the validation data, the middle 80% of errors lie between these values.
    validation_errors = y_validation - best_model.predict(x_validation)
    error_low, error_high = np.quantile(validation_errors, [0.10, 0.90])
    range_low, range_high = test_predictions + error_low, test_predictions + error_high
    inside_range = (y_test >= range_low) & (y_test <= range_high)
    print(f"Range: {abs(error_low):.1f} below to {error_high:.1f} above the prediction")
    print(f"The real BMI was inside the range for {inside_range.mean():.0%} of test people")

    # ---------------------------------------------------------------- STEP 6
    heading("STEP 6: Predictions for 5 test people")
    predictions = pd.DataFrame({
        "real_bmi": y_test.to_numpy(),
        "predicted_bmi": test_predictions.round(1),
        "range_low": range_low.round(1),
        "range_high": range_high.round(1),
        "inside_range": np.where(inside_range, "yes", "no"),
    })
    print(predictions.sample(5, random_state=RANDOM_STATE).to_string(index=False))

    # ---------------------------------------------------------------- STEP 7
    heading("STEP 7: Save everything")
    ARTIFACT_DIR.mkdir(parents=True, exist_ok=True)
    joblib.dump(
        {
            "model": best_model,
            "features": BMI_QUESTIONS,
            "error_low": float(error_low),
            "error_high": float(error_high),
        },
        ARTIFACT_DIR / "bmi_model.joblib",
    )
    print("Saved artifacts/bmi_model.joblib")
    save_json(
        {
            "selected_model": best_name,
            "validation_comparison": comparison,
            "all_questions": all_questions,
            "test": test_scores,
            "test_baseline": test_baseline,
            "range_coverage_percent": round(inside_range.mean() * 100, 1),
            "error_low": round(float(error_low), 2),
            "error_high": round(float(error_high), 2),
        },
        "bmi_metrics.json",
    )
    predictions_file = PROJECT_DIR / "reports" / "member1_predictions.csv"
    predictions_file.parent.mkdir(parents=True, exist_ok=True)
    predictions.head(1000).to_csv(predictions_file, index=False)
    print("Saved reports/member1_predictions.csv (first 1,000 test people)")

    sample = np.random.default_rng(RANDOM_STATE).choice(len(y_test), 4000, replace=False)
    figure, axis = plt.subplots(figsize=(6.5, 5.5))
    axis.scatter(y_test.iloc[sample], test_predictions[sample], s=8, alpha=0.25, color="#c2500f")
    axis.plot([12, 60], [12, 60], color="black", linewidth=1, label="Perfect prediction")
    axis.set(title="BMI: real and predicted (4,000 test people)", xlabel="Real BMI",
             ylabel="Predicted BMI", xlim=(12, 60), ylim=(12, 60))
    axis.legend()
    save_figure(figure, "03_bmi_actual_vs_predicted.png")
    print("\nMember 1 is finished.")


if __name__ == "__main__":
    main()
