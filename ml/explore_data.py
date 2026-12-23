"""Step 1: check and summarise the dataset before any modelling.

Run:  python ml/explore_data.py
"""
import matplotlib.pyplot as plt

from common import BMI, DIABETES, FEATURES, load_data, save_figure, save_json, split_data


def rate_by(data, column):
    """Percentage of people reporting diabetes for each value of a column."""
    table = data.groupby(column)[DIABETES].agg(["mean", "size"])
    return [
        {"value": int(value), "diabetes_percent": round(row["mean"] * 100, 1), "people": int(row["size"])}
        for value, row in table.iterrows()
    ]


def main():
    data = load_data()
    train, validation, test = split_data(data)

    bmi_counts = data[BMI].clip(upper=60).value_counts().sort_index()
    summary = {
        "rows": len(data),
        "features": len(FEATURES),
        "missing_values": int(data.isna().sum().sum()),
        "duplicate_rows": int(data.duplicated().sum()),
        "with_diabetes": int(data[DIABETES].sum()),
        "without_diabetes": int((data[DIABETES] == 0).sum()),
        "diabetes_percent": round(data[DIABETES].mean() * 100, 2),
        "bmi": {
            "mean": round(data[BMI].mean(), 2),
            "median": float(data[BMI].median()),
            "min": int(data[BMI].min()),
            "max": int(data[BMI].max()),
        },
        "split": {"train": len(train), "validation": len(validation), "test": len(test)},
        "diabetes_by_age": rate_by(data, "Age"),
        "diabetes_by_general_health": rate_by(data, "GenHlth"),
        "diabetes_by_income": rate_by(data, "Income"),
        "bmi_distribution": [{"bmi": int(b), "people": int(n)} for b, n in bmi_counts.items()],
        "correlation_with_bmi": data.corr()[BMI].drop(BMI).round(3).to_dict(),
        "correlation_with_diabetes": data.corr()[DIABETES].drop(DIABETES).round(3).to_dict(),
    }

    print(f"Rows: {summary['rows']:,}   Missing values: {summary['missing_values']}")
    print(f"Duplicate rows: {summary['duplicate_rows']:,}")
    print(f"People reporting diabetes: {summary['diabetes_percent']}%")
    print(f"Split: {summary['split']}")
    save_json(summary, "data_summary.json")

    figure, (left, right) = plt.subplots(1, 2, figsize=(11, 4))
    left.bar(["No diabetes", "Diabetes"], [summary["without_diabetes"], summary["with_diabetes"]], color="#c2500f")
    left.set(title="The two classes are not balanced", ylabel="People")
    right.bar(bmi_counts.index, bmi_counts.values, color="#c2500f")
    right.set(title="BMI distribution (values above 60 grouped at 60)", xlabel="BMI", ylabel="People")
    save_figure(figure, "01_dataset.png")

    correlations = data.corr()[DIABETES].drop(DIABETES).sort_values()
    figure, axis = plt.subplots(figsize=(8, 6))
    axis.barh(correlations.index, correlations.values, color="#c2500f")
    axis.set(title="Correlation of each feature with diabetes", xlabel="Correlation")
    save_figure(figure, "02_correlation_with_diabetes.png")


if __name__ == "__main__":
    main()
