"""Member 3: find population patterns (clustering).

Run:  python ml/member3_clusters.py
"""
import joblib
import matplotlib.pyplot as plt
import numpy as np
from sklearn.cluster import KMeans
from sklearn.metrics import adjusted_rand_score, silhouette_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

from common import (
    ARTIFACT_DIR, DIABETES, GROUP_QUESTIONS, RANDOM_STATE,
    load_data, save_figure, save_json, split_data,
)

MIN_STABILITY = 0.90
GROUP_CHOICES = range(3, 6)  # a health worker can plan with 3 to 5 groups, not more
SMALL_DIFFERENCE = 0.01  # scores this close count as equal


def compare_cluster_counts(scaled, rows):
    """Try 2 to 8 groups and measure separation and stability."""
    results = []
    for k in range(2, 9):
        first = KMeans(n_clusters=k, n_init=5, random_state=RANDOM_STATE).fit_predict(scaled)
        second = KMeans(n_clusters=k, n_init=5, random_state=7).fit_predict(scaled)
        results.append({
            "k": k,
            "silhouette": round(float(silhouette_score(scaled[rows], first[rows])), 3),
            "stability": round(float(adjusted_rand_score(first, second)), 2),
        })
        print(results[-1])
    return results


def add_names(profiles):
    """Name each group after its strongest difference, for example DiffWalk_high.

    The website turns this short name into words and a picture in each language.
    Every group gets a different name.
    """
    used = set()
    # Groups that differ most from the average choose their name first.
    for profile in sorted(profiles, key=lambda p: -abs(p["features"][0]["difference"])):
        for item in profile["features"]:
            name = f"{item['feature']}_{'high' if item['difference'] > 0 else 'low'}"
            if name not in used:
                used.add(name)
                profile["name"] = name
                break


def main():
    data = load_data()
    train, _, _ = split_data(data)

    scaler = StandardScaler()
    scaled = scaler.fit_transform(train[GROUP_QUESTIONS])
    rows = np.random.default_rng(RANDOM_STATE).choice(len(scaled), 10_000, replace=False)

    # Keep only stable choices (nearly the same groups when we start again).
    # Take the best separation. If scores are almost equal, use fewer groups.
    comparison = compare_cluster_counts(scaled, rows)
    allowed = [row for row in comparison if row["k"] in GROUP_CHOICES and row["stability"] >= MIN_STABILITY]
    if not allowed:
        raise RuntimeError("No stable group count found. Review GROUP_QUESTIONS.")
    best_score = max(row["silhouette"] for row in allowed)
    best_k = min(row["k"] for row in allowed if row["silhouette"] >= best_score - SMALL_DIFFERENCE)
    print(f"\nSelected {best_k} groups")

    model = make_pipeline(StandardScaler(), KMeans(n_clusters=best_k, n_init=5, random_state=RANDOM_STATE))
    model.fit(train[GROUP_QUESTIONS])

    # Describe the groups using every person in the dataset.
    labels = model.predict(data[GROUP_QUESTIONS])
    overall = data.mean()
    order = data.groupby(labels)[DIABETES].mean().sort_values().index  # show in this fixed order
    profiles = []
    for number, label in enumerate(order, start=1):
        group = data[labels == label]
        centre = model[-1].cluster_centers_[label]  # distance from average, in standard deviations
        strongest = np.argsort(-np.abs(centre))
        features = [
            {
                "feature": GROUP_QUESTIONS[i],
                "group_average": round(float(group[GROUP_QUESTIONS[i]].mean()), 3),
                "overall_average": round(float(overall[GROUP_QUESTIONS[i]]), 3),
                "difference": round(float(centre[i]), 2),
            }
            for i in strongest
        ]
        profiles.append({
            "cluster": int(label),
            "number": number,
            "people": len(group),
            "share_percent": round(len(group) / len(data) * 100, 1),
            "features": features,
            # Added AFTER grouping, only to describe the group
            "diabetes_percent": round(group[DIABETES].mean() * 100, 1),
            "share_of_diabetes_percent": round(group[DIABETES].sum() / data[DIABETES].sum() * 100, 1),
            "aged_65_plus_percent": round((group["Age"] >= 10).mean() * 100, 1),
        })

    add_names(profiles)
    for profile in profiles:
        print(f"{profile['number']}. {profile['name']}: {profile['share_percent']}% of people")

    ARTIFACT_DIR.mkdir(parents=True, exist_ok=True)
    joblib.dump({"model": model, "features": GROUP_QUESTIONS}, ARTIFACT_DIR / "cluster_model.joblib")
    save_json({"selected_k": best_k, "comparison": comparison, "profiles": profiles}, "clusters.json")

    differences = np.array([[next(f["difference"] for f in p["features"] if f["feature"] == name)
                             for name in GROUP_QUESTIONS] for p in profiles])
    figure, axis = plt.subplots(figsize=(9, 4))
    picture = axis.imshow(differences, cmap="RdBu_r", vmin=-2, vmax=2, aspect="auto")
    axis.set(title="How each group differs from the average", xticks=range(len(GROUP_QUESTIONS)),
             yticks=range(best_k), yticklabels=[p["name"] for p in profiles])
    axis.set_xticklabels(GROUP_QUESTIONS, rotation=35, ha="right")
    for row in range(best_k):
        for column in range(len(GROUP_QUESTIONS)):
            value = differences[row, column]
            axis.text(column, row, f"{value:.1f}", ha="center", va="center", color="white" if abs(value) > 1.3 else "black")
    figure.colorbar(picture, label="Standard deviations from average")
    save_figure(figure, "05_group_profiles.png")


if __name__ == "__main__":
    main()
