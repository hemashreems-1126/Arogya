"""Member 2: classify reported diabetes (classification).

Run:  python ml/member2_diabetes.py
"""
import joblib
import matplotlib.pyplot as plt
import numpy as np
from sklearn.calibration import CalibratedClassifierCV, calibration_curve
from sklearn.dummy import DummyClassifier
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.frozen import FrozenEstimator
from sklearn.inspection import permutation_importance
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score, average_precision_score, brier_score_loss, confusion_matrix,
    f1_score, precision_score, recall_score, roc_auc_score,
)
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

from common import (
    ARTIFACT_DIR, DIABETES, FEATURES, QUESTIONS, RANDOM_STATE,
    load_data, save_figure, save_json, split_data,
)

TARGET_RECALL = 0.75  # we want to find at least 75% of people who report diabetes


def probability_scores(actual, probability):
    """Scores that judge the probabilities, before choosing any cut-off."""
    return {
        "pr_auc": round(average_precision_score(actual, probability), 3),
        "roc_auc": round(roc_auc_score(actual, probability), 3),
        "brier": round(brier_score_loss(actual, probability), 4),
    }


def decision_scores(actual, probability, threshold):
    """Scores for the final yes/no answer at one cut-off."""
    predicted = (probability >= threshold).astype(int)
    tn, fp, fn, tp = confusion_matrix(actual, predicted, labels=[0, 1]).ravel()
    return {
        "threshold": round(float(threshold), 3),
        "precision": round(precision_score(actual, predicted, zero_division=0), 3),
        "recall": round(recall_score(actual, predicted, zero_division=0), 3),
        "f1": round(f1_score(actual, predicted, zero_division=0), 3),
        "accuracy": round(accuracy_score(actual, predicted), 3),
        "true_negative": int(tn), "false_positive": int(fp),
        "false_negative": int(fn), "true_positive": int(tp),
    }


def fairness_check(test, probability, threshold):
    """Does the model work equally well for different groups of people?"""
    groups = {
        "Sex": {"Female": test["Sex"] == 0, "Male": test["Sex"] == 1},
        "Age": {
            "18 to 44": test["Age"] <= 5,
            "45 to 64": test["Age"].between(6, 9),
            "65 and over": test["Age"] >= 10,
        },
        "Income": {
            "Under $25,000": test["Income"] <= 4,
            "$25,000 to $74,999": test["Income"].between(5, 7),
            "$75,000 or more": test["Income"] == 8,
        },
    }
    results = []
    for category, options in groups.items():
        for name, rows in options.items():
            rows = rows.to_numpy()
            scores = decision_scores(test[DIABETES][rows], probability[rows], threshold)
            false_alarm_rate = scores["false_positive"] / (scores["false_positive"] + scores["true_negative"])
            results.append({
                "category": category,
                "group": name,
                "people": int(rows.sum()),
                "reported_percent": round(test[DIABETES][rows].mean() * 100, 1),
                "average_estimate_percent": round(probability[rows].mean() * 100, 1),
                "recall": scores["recall"],
                "precision": scores["precision"],
                "false_alarm_rate": round(false_alarm_rate, 3),
            })
    return results


def outreach_plan(actual, probability):
    """If a health worker can test only some people, how many cases are found?

    We test the people with the highest estimates first, and compare that with
    choosing people by chance.
    """
    actual = actual.to_numpy()[np.argsort(-probability, kind="stable")]
    plan = []
    for tested in range(5, 101, 5):
        first_people = actual[: round(len(actual) * tested / 100)]
        plan.append({"tested_percent": tested, "found_percent": round(first_people.sum() / actual.sum() * 100, 1)})
    return plan


def main():
    train, validation, test = split_data(load_data())
    x_train, y_train = train[QUESTIONS], train[DIABETES]
    x_test, y_test = test[QUESTIONS], test[DIABETES]

    # Validation data has two jobs, so it is cut in half:
    #   part A compares the models and fits the calibration
    #   part B checks the calibration and chooses the cut-off
    part_a = validation.sample(frac=0.5, random_state=RANDOM_STATE)
    part_b = validation.drop(part_a.index)

    # 1. Compare models. They train on the natural class balance, because
    #    artificial balancing would make the probabilities too high.
    models = {
        "Baseline (always 'no diabetes')": DummyClassifier(strategy="prior"),
        "Logistic regression": make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)),
        "Gradient boosting": HistGradientBoostingClassifier(
            learning_rate=0.06, max_iter=400, early_stopping=True, random_state=RANDOM_STATE
        ),
    }
    comparison = []
    for name, model in models.items():
        model.fit(x_train, y_train)
        scores = probability_scores(part_a[DIABETES], model.predict_proba(part_a[QUESTIONS])[:, 1])
        comparison.append({"model": name, **scores})
        print(f"{name:34} {scores}")

    # Extra check: how much do we lose by asking 8 questions and not all 21?
    big_model = HistGradientBoostingClassifier(
        learning_rate=0.06, max_iter=400, early_stopping=True, random_state=RANDOM_STATE
    ).fit(train[FEATURES], y_train)
    all_questions = probability_scores(part_a[DIABETES], big_model.predict_proba(part_a[FEATURES])[:, 1])
    print(f"{'(All 21 questions)':34} {all_questions}")

    # 2. Keep the model with the best precision-recall AUC.
    best_name = max(comparison, key=lambda row: row["pr_auc"])["model"]
    model = models[best_name]

    # 3. Calibration: is "20%" really about 20 in 100? Try a correction and
    #    keep it only if it lowers the Brier score (lower is better).
    calibrated = CalibratedClassifierCV(FrozenEstimator(model), method="isotonic")
    calibrated.fit(part_a[QUESTIONS], part_a[DIABETES])
    brier_before = brier_score_loss(part_b[DIABETES], model.predict_proba(part_b[QUESTIONS])[:, 1])
    brier_after = brier_score_loss(part_b[DIABETES], calibrated.predict_proba(part_b[QUESTIONS])[:, 1])
    use_calibrated = brier_after < brier_before
    final_model = calibrated if use_calibrated else model
    print(f"\nBrier score without correction {brier_before:.5f}, with correction {brier_after:.5f}")

    # 4. Choose the cut-off: the highest one that still reaches the target recall.
    probability_b = final_model.predict_proba(part_b[QUESTIONS])[:, 1]
    options = [decision_scores(part_b[DIABETES], probability_b, t) for t in np.arange(0.02, 0.61, 0.01)]
    threshold = max(row["threshold"] for row in options if row["recall"] >= TARGET_RECALL)

    # 5. Use the TEST data once, for the final scores.
    probability = final_model.predict_proba(x_test)[:, 1]
    test_scores = {**probability_scores(y_test, probability), **decision_scores(y_test, probability, threshold)}
    fairness = fairness_check(test, probability, threshold)
    observed, estimated = calibration_curve(y_test, probability, n_bins=10, strategy="quantile")
    print(f"Selected: {best_name}\nTest scores: {test_scores}")

    # 6. Which inputs matter most? Shuffle one column at a time and see how much
    #    the score drops. A big drop means the model relied on that column.
    sample = validation.sample(10_000, random_state=RANDOM_STATE)
    shuffled = permutation_importance(
        final_model, sample[QUESTIONS], sample[DIABETES],
        scoring="average_precision", n_repeats=5, random_state=RANDOM_STATE,
    )
    importance = sorted(
        ({"feature": f, "drop": round(float(v), 4)} for f, v in zip(QUESTIONS, shuffled.importances_mean)),
        key=lambda row: row["drop"], reverse=True,
    )

    ARTIFACT_DIR.mkdir(parents=True, exist_ok=True)
    joblib.dump(
        {
            "model": final_model,
            "features": QUESTIONS,
            "threshold": threshold,
            # "Typical" answers, used to explain which answers moved an estimate
            "typical_answers": x_train.median().astype(int).to_dict(),
        },
        ARTIFACT_DIR / "diabetes_model.joblib",
    )
    save_json(
        {
            "selected_model": best_name,
            "calibration_correction_used": bool(use_calibrated),
            "target_recall": TARGET_RECALL,
            "validation_comparison": comparison,
            "all_questions": all_questions,
            "outreach": outreach_plan(y_test, probability),
            "test": test_scores,
            "threshold_options": options,
            "calibration": [
                {"estimated_percent": round(e * 100, 1), "observed_percent": round(o * 100, 1)}
                for e, o in zip(estimated, observed)
            ],
            "fairness": fairness,
            "importance": importance,
        },
        "diabetes_metrics.json",
    )

    figure, (left, right) = plt.subplots(1, 2, figsize=(11, 4.6))
    table = [[test_scores["true_negative"], test_scores["false_positive"]],
             [test_scores["false_negative"], test_scores["true_positive"]]]
    left.imshow(table, cmap="Oranges")
    for row in range(2):
        for column in range(2):
            left.text(column, row, f"{table[row][column]:,}", ha="center", va="center", fontsize=14,
                      bbox={"facecolor": "white", "edgecolor": "none"})
    left.set(title="Confusion matrix (test data)", xticks=[0, 1], yticks=[0, 1],
             xticklabels=["Not flagged", "Flagged"], yticklabels=["No diabetes", "Diabetes"])
    right.plot([0, 0.6], [0, 0.6], color="black", linewidth=1, label="Perfect calibration")
    right.plot(estimated, observed, marker="o", color="#c2500f", label="Our model")
    right.set(title="Calibration (test data)", xlabel="Estimated chance", ylabel="Share who reported diabetes")
    right.legend()
    save_figure(figure, "04_diabetes_results.png")


if __name__ == "__main__":
    main()
