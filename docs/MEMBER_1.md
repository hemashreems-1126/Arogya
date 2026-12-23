# Member 1: predict BMI

Your job in one line: **the computer guesses a person's BMI from 7 easy answers.**

BMI is a number that compares weight with height. Predicting a number is called **regression**.

## 1. What the hackathon PDF asks from you

| The PDF asks for | Where you have it |
| --- | --- |
| Predict a continuous health measurement | BMI |
| Your own notebook or script | `ml/member1_bmi.py` |
| Compare suitable models | Step 3 in the terminal |
| MAE, RMSE and R² | Step 4 in the terminal |
| Test on unseen data | Step 4 uses 50,740 people the model never saw |
| Predictions | Step 6, and `reports/member1_predictions.csv` |
| Trained model | `artifacts/bmi_model.joblib` |
| Visualization | `reports/figures/03_bmi_actual_vs_predicted.png` |

## 2. Run your code

1. Open the `ArogyaAI` folder in VS Code.
2. Open the file `ml/member1_bmi.py`.
3. In the top menu, choose **Terminal > New Terminal**.
4. Type this and press Enter:

```
.venv\Scripts\python ml\member1_bmi.py
```

If typing is hard, choose **Terminal > Run Task > Member 1: BMI**. It does the same thing.

If it says `.venv` is not found, start the app once with `start_windows.bat`. That installs everything.

## 3. What you will see, and what it means

**Step 1: check the data**

```
People: 253,680   Missing values: 0
BMI: average 28.4, lowest 12, highest 98
```

The file is complete. Nobody's answer is missing.

**Step 2: inputs and split**

```
Inputs (7): Age, Sex, HighBP, HighChol, GenHlth, PhysActivity, DiffWalk
Target: BMI
Training 152,125   Validation 50,815   Test 50,740
```

- **Inputs** are the answers we give the model. **Target** is what it must guess.
- **Training** is for learning, **validation** is for choosing the best model, and **test** is the final exam.

**Step 3: compare models**

```
Baseline (always the average)    MAE 4.76   RMSE 6.64   R2 0.00
Ridge regression                 MAE 4.41   RMSE 6.25   R2 0.11
Gradient boosting                MAE 4.30   RMSE 6.14   R2 0.14
```

Gradient boosting has the smallest error, so it wins.

**Step 4: final score**

```
Gradient boosting                MAE 4.27   RMSE 6.04   R2 0.15
Baseline (always the average)    MAE 4.72   RMSE 6.55   R2 0.00
```

| Score | Simple meaning | Better when |
| --- | --- | --- |
| MAE 4.27 | On average, our guess is wrong by about 4 BMI points | Lower |
| RMSE 6.04 | Also the error, but big mistakes count more | Lower |
| R² 0.15 | We explain about 15% of why BMI differs between people | Closer to 1 |

**Step 5: the range**

```
The real BMI was inside the range for 80% of test people
```

One number is often wrong, so we give a range. It is right for 8 out of 10 people.

**Step 6: five real predictions**

```
 real_bmi  predicted_bmi  range_low  range_high inside_range
       35           36.1       29.9        43.1          yes
       22           28.7       22.5        35.7           no
```

The first person's real BMI is 35 and we guessed 36.1, which is close. For the second, we guessed 28.7 but it was 22, so we were wrong. Show both to the judges. It proves you are honest.

**Step 7: save** the model, scores, predictions and chart. The app uses the saved model.

## 4. Your code in 5 small parts

| Part of the code | What it does |
| --- | --- |
| `load_data()` and `split_data()` | Open the file, check it, and split it into three groups. They are in `ml/common.py`, which all members share |
| `models = {...}` | The three methods we compare |
| `model.fit(x_train, y_train)` | The model **learns** |
| `model.predict(x_test)` | The model **guesses** |
| `joblib.dump(...)` | Saves the model so the app can use it |

**The three methods**

- **Baseline:** always says the average BMI. It is the simplest guess, so a real model must beat it.
- **Ridge regression:** gives each answer a weight and adds them up. It works best when things change in a straight line.
- **Gradient boosting:** makes many small decision trees. Each new tree corrects the mistakes of the earlier ones.

**Why did gradient boosting win?** BMI does not follow a straight line with age. The average is 26 in the youngest group, 29 around age 45, and 26 again at 80.

## 5. Say this to the judges (1 minute)

> "I am Member 1. My part is health indicator prediction. I predict BMI using regression.
>
> I used 253,680 people from a 2015 US health survey. My inputs are 7 answers, such as age, blood pressure and physical activity.
>
> I compared three methods: a simple average, ridge regression and gradient boosting. Gradient boosting was the best.
>
> On people the model had never seen, the average error is 4.27 BMI points. The simple average gives 4.72. So my model is better, but only a little, because food, muscle and family history are not in the data.
>
> That is why I show a range and not only one number. The real BMI was inside my range for 80% of people.
>
> In the app, a person sees their real BMI next to the range that is common for similar people."

Then run the code, and point to **Step 4** and **Step 6**.

## 6. Questions judges may ask you

**Why did you choose BMI?**
The PDF says to predict a continuous measurement from the supplied data. BMI is the only body measurement in our file.

**Why is R² so low?**
BMI depends on food, muscle and family history, and the survey file does not have these. We tried all 20 questions too, and R² was only 0.16.

**Then is your model useless?**
It is weak for one person, so we show a range. It still beats the simple guess, and we say the limits openly.

**Is diabetes one of your inputs?**
No. The app does not ask people if they have diabetes, so I did not use it.

**What is overfitting?**
When a model remembers the training people and does badly on new people. My test score is close to my validation score, so I do not see a sign of it.

**How did you avoid data leakage?**
BMI is not an input. People with exactly the same answers stay in one group, and I used the test people only for the final score.

**How did you handle outliers?**
Some BMI values are very high, up to 98. I kept them because they may be real people. RMSE shows their effect, because it counts big errors more.

**What does the chart show?**
Each dot is a person. On the black line, the guess is perfect. My model rarely guesses very low or very high values, so it is weaker for people with a very low or very high BMI.

**Can we use it in India?**
Not yet. It learned from people in the USA. It needs Indian data first.

**Did you use AI?**
"Yes, AI helped us write the code. I studied it, I can run and explain it, and I did my own experiment." Then show your own task below.

## 7. Your own task (do this yourself)

The PDF says every member must make their own contribution, so this part is important. Work in a copy of the project folder.

1. In `ml/member1_bmi.py`, find this line near the top:

```
from sklearn.ensemble import HistGradientBoostingRegressor
```

Change it to:

```
from sklearn.ensemble import HistGradientBoostingRegressor, RandomForestRegressor
```

2. Find `"Gradient boosting": gradient_boosting(),` and add this line below it:

```
        "Random forest": RandomForestRegressor(n_estimators=100, min_samples_leaf=20, n_jobs=-1, random_state=RANDOM_STATE),
```

3. Run the code again. It takes a little longer.
4. Look at Step 3. Is random forest better or worse than gradient boosting?
5. Write your result in `docs/CONTRIBUTIONS.md`.

Now you can say: "I also tested random forest, and this is what I found."

## 8. Are you ready?

- [ ] I can run my code without help.
- [ ] I can say what MAE, RMSE and R² mean.
- [ ] I can say why gradient boosting won.
- [ ] I can say why my R² is low.
- [ ] I did my own task and wrote down the result.
- [ ] I can speak for 1 minute without reading.
