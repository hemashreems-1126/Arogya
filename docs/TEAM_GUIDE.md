# Team guide

## The story (everyone must know this)

A health worker has 100 people and only 20 tests. In our survey, 14 of every 100 people have diabetes.

- If she chooses **by chance**, she finds about **3** of the 14.
- If she chooses **with ArogyaAI**, she finds about **8** of the 14.

**Say this:** "Our app helps a health worker decide who to test first. It asks 8 easy questions in three languages. It does not diagnose anyone."

## How it works

1. **Survey:** 253,680 people in the USA answered health questions in 2015.
2. **Models:** the computer learned patterns from those answers.
3. **Server:** checks a person's 8 answers and runs the 3 models.
4. **App:** shows a short result with pictures.

## Five words to learn

| Word | Meaning |
| --- | --- |
| Model | A program that learned from examples |
| Training data | The 60% of people the model learned from |
| Validation data | The 20% we used to choose the best model |
| Test data | The last 20%, used only for the final score |
| Baseline | A simple guess that our model must beat |

`ml/common.py` holds the code all models share: checking the file, the 8 questions and the split.

---

## Member 1: BMI (`ml/member1_bmi.py`)

**Job:** predict a number, the BMI, from 7 answers. This is called **regression**.

1. Try three methods: always say the average, ridge regression, gradient boosting.
2. Keep the best one. Gradient boosting won.
3. Measure how wrong it usually is, and show a range.

| Score | Ours | Simple guess |
| --- | --- | --- |
| MAE (average error) | 4.27 | 4.72 |
| RMSE (big errors count more) | 6.04 | 6.55 |
| R² (1 is perfect) | 0.15 | 0 |

**Gradient boosting** means many small decision trees, where each one corrects the mistakes of the ones before it.

**Say this:** "BMI is hard to predict from 7 questions. We are only a little better than a guess, so we show a range. The real BMI was inside that range for 80% of test people."

**Your own task:** add `RandomForestRegressor(n_estimators=100, min_samples_leaf=20, n_jobs=-1, random_state=RANDOM_STATE)` to `models`, and import it from `sklearn.ensemble`. Does it win?

---

## Member 2: Diabetes (`ml/member2_diabetes.py`)

**Job:** estimate how many similar people out of 100 reported diabetes. This is called **classification**.

1. Compare three methods. Gradient boosting won.
2. Check that the number is honest: when it says 20, is it really about 20 in 100? Yes. This is called **calibration**.
3. Choose the line. At 16% or more, the app says "ask a doctor". This finds at least 75% of cases.
4. Check if it is fair for different ages, sexes and incomes.
5. Compare with choosing people by chance.

| Test data | Not sent to doctor | Sent to doctor |
| --- | --- | --- |
| No diabetes | 32,286 correct | 11,392 false alarms |
| Diabetes | 1,752 missed | 5,310 found |

- **Recall 75%:** we found 75% of people with diabetes.
- **Precision 32%:** about 1 in 3 people we sent really reported diabetes.
- **F1 0.45:** one score that balances both.
- **Accuracy 74%:** always saying "no" gives 86%, but finds nobody. So accuracy alone is misleading.

**Say this:** "Missing a sick person is worse than an extra test, so we accept false alarms. Our weakest point is people under 45, where we find only 35%. The app says this openly."

**Your own task:** change `TARGET_RECALL` to 0.80. How do the line, the missed people and the false alarms change?

---

## Member 3: Groups (`ml/member3_clusters.py`)

**Job:** put similar people together, without telling the computer who has diabetes. This is called **clustering**.

1. Use 6 health answers. Scale them so that BMI does not overpower the yes/no answers.
2. K-Means places 4 centres, puts each person with the nearest centre, moves the centres and repeats.
3. Afterwards, look at how common diabetes is in each group.

| Group | People | Reported diabetes |
| --- | --- | --- |
| Hard to walk | 16.5% | 31.3% |
| High BP | 24.4% | 18.4% |
| Not active | 16.2% | 14.8% |
| No high BP | 42.9% | 4.4% |

**Why 4?** A health worker can plan with 3 to 5 groups. All three were stable. 4 and 5 had the same best score (0.306), so we chose the simpler one. More groups scored higher, but are too many to plan with.

**Say this:** "The 'hard to walk' group is 16.5% of people but has 37% of all diabetes. A home visit may help them. These are patterns, not diagnoses."

**Be honest if asked:** the groups mostly follow the yes/no answers, because K-Means separates those easily.

**Your own task:** change `GROUP_CHOICES` to `range(3, 9)`. How many groups do you get? Would a health worker find them useful?

---

## Member 4: App (`backend/`, `frontend/`)

**Job:** join everything into one app.

- `backend/schemas.py`: the 8 allowed answers. A BMI of 500 is rejected.
- `backend/main.py`: loads the 3 models once. `/api/check` runs all three on one person.
- `frontend/src/text.js`: every sentence in 3 languages.
- `frontend/src/pages/`: one file for each page.
- `tests/test_api.py`: automatic checks.

**Say this:** "Wrong or missing answers are rejected before they reach a model. We store nothing, and we do not ask for a name."

**Your own task:** open http://127.0.0.1:8000/docs and try `/api/check` with `"Age": 14`. Then add one more wrong answer to `test_wrong_answers_are_rejected` and run the tests.

---

## Questions judges may ask

**Does it say who will get diabetes?** No. It shows how many similar people already reported it.

**Can we use it in India now?** No. It learned from US people in 2015. It needs Indian data and health experts first.

**Why only 8 questions?** We tested it. With 8 questions the score is 0.41. With all 21 it is 0.42. So 13 questions added almost nothing.

**How did you stop cheating by the model (data leakage)?** Repeated rows stay on one side of the split, and the test data was not used to make choices.

**Does 1 include prediabetes in your data?** No. We compared two files and found 4,631 prediabetes people marked 0.

**Why not deep learning?** The data is a simple table. Tree models work well, train in seconds and are easier to explain.

**Is it fair?** Not fully. It works less well for people under 45. We measured it and show it.

**Did you use AI?** Yes, as the event allows. "It helped us write the code. We studied it, tested it and can explain it." Then show your own task.

## Before you change anything

Copy the whole project folder and practise in the copy. Training again replaces the saved models.
