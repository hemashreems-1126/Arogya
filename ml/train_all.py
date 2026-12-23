"""Run the full machine learning pipeline in the correct order.

Run:  python ml/train_all.py
"""
import explore_data
import member1_bmi
import member2_diabetes
import member3_clusters

if __name__ == "__main__":
    for title, step in [
        ("1/4  Check and summarise the data", explore_data.main),
        ("2/4  Member 1: BMI regression", member1_bmi.main),
        ("3/4  Member 2: diabetes classification", member2_diabetes.main),
        ("4/4  Member 3: population groups", member3_clusters.main),
    ]:
        print(f"\n===== {title} =====")
        step()
    print("\nAll models are trained and saved in the artifacts folder.")
