# ArogyaAI

**Who should get a diabetes test first?** A health worker often cannot test everyone. ArogyaAI asks 8 easy questions, in English, Kannada or Hindi, and shows who may need a test first.

**It is a student research prototype. It does not diagnose anyone.** It has not been clinically validated, and it uses a 2015 US survey, which does not represent India.

## Start the app

You need Python 3.10, 3.11, 3.12 or 3.13.

- **Windows:** double-click `start_windows.bat`
- **VS Code:** open this folder, then choose Terminal > Run Build Task
- **Mac or Linux:** run `bash start_mac_linux.sh`

Open http://127.0.0.1:8000. The first start needs the internet. After that, the app works offline.

## Results on unseen test data

| Part | Our result | Simple guess |
| --- | --- | --- |
| Testing 20 of every 100 people | Finds 56% of diabetes cases (about 8 of 14) | 20% (about 3 of 14) |
| Diabetes model | Recall 75%, precision 32%, F1 0.45, accuracy 74% | Accuracy 86%, but finds nobody |
| BMI model | MAE 4.27, RMSE 6.04, R² 0.15 | MAE 4.72, RMSE 6.55, R² 0 |
| Groups (K-Means) | 4 groups, silhouette 0.31, stability 1.00 | Not applicable |

## Folders

| Folder | What is inside |
| --- | --- |
| `data/` | The survey file |
| `ml/` | One Python file for each model, plus shared code |
| `artifacts/` | Saved models and scores |
| `reports/figures/` | Charts for your slides |
| `backend/` | The server |
| `frontend/` | The website. All its sentences are in `src/text.js` |
| `tests/` | Automatic checks |
| `docs/` | Team guide, demo and slides, contribution record |

## Useful commands (Windows)

| Job | Command |
| --- | --- |
| Train all models again | `.venv\Scripts\python ml/train_all.py` |
| Run the automatic checks | `.venv\Scripts\python -m pytest` |
| Build the website after changing it (needs Node.js 22 or newer) | `cd frontend`, `npm ci`, `npm run build` |

On Mac or Linux, use `.venv/bin/python`. Restart the app after training.

## Known limits

- It finds only 35% of cases in people under 45.
- About 2 in 3 people it sends to a doctor did not report diabetes.
- The BMI model is only a little better than a simple guess.
- In this file, 1 means diabetes only. Prediabetes is counted as 0, although the public description says otherwise.
- A native speaker must check the Kannada and Hindi before real use.
- "Listen" buttons appear only if the device has a voice for that language.

## Data and disclosure

- **Data:** `diabetes_binary_health_indicators_BRFSS2015.csv`, a cleaned version of the CDC's 2015 BRFSS survey, published on Kaggle as the Diabetes Health Indicators Dataset. Related page: https://archive.ics.uci.edu/dataset/891/cdc+diabetes+health+indicators. Check the licence on Kaggle before you submit.
- **Packages:** `requirements.txt` and `frontend/package.json`. **Fonts:** Caprasimo, Space Grotesk and Noto Sans, through Fontsource.
- **AI assistance:** Claude, an AI assistant, was used to write the code, documents and translations.
