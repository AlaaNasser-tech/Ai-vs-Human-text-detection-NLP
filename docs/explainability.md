# Explainability and Error Analysis (Best Model: MiniLM)

**Author:** Member 4 (Ehdaa Mohamed)

| Item | Link / path |
|---|---|
| Notebook | `notebooks/Explainability_Error_Analysis.ipynb` |
| LIME figures | `results/lime_text_0.png`, `results/lime_text_1.png`, `results/lime_text_2.png`, `results/lime_text_3.png`, `results/lime_text_88.png`, `results/lime_baseline_text_159.png`, `results/lime_baseline_text_165.png` |
| Results files | `results/minilm_test_predictions.csv`, `results/lime_word_weights.csv`, `results/lime_top_ai_words.csv`, `results/error_analysis_table.csv` |
| Explained model | MiniLM (best model from the comparison notebook, fine-tuned by Member 6) |

## 1. Summary

We used **LIME** to explain the predictions of the best model, MiniLM, on the same 381 test texts used by all models. First we checked that the loaded model gives the same score as in the comparison table (100%, 0 errors). Because MiniLM made no errors, the error analysis studies the real mistakes of the other models on the same test set (baseline: 2, BERT-base: 1, ELECTRA-small: 1) and what MiniLM predicted for these texts.

## 2. LIME on correct predictions

LIME removes random words from a text many times, watches how the probability changes, and gives every word a weight. A positive weight pushes towards AI, a negative weight pushes towards Human. We used 500 random versions per example, and 300 per text for the 20-text summary.

| Finding | Evidence |
|---|---|
| ChatGPT's phrasing drives the AI decision | *important* is in the top 10 words of all 10 AI texts (mean weight 0.33), followed by *it* and *is* ("it is important to consult a healthcare provider") |
| The model is very sure about Human texts | The average absolute weight is about 0.000005 in Human texts against 0.15 in AI texts. Removing words does not change the decision, because the Human style (greetings such as *Hi dear*, personal advice, the doctor's sign-off) appears all over the text |

## 3. Error analysis

| Text | True | Wrong models | MiniLM | Main reason |
|---|---|---|---|---|
| 88 | Human | BERT-base, ELECTRA-small | Human (correct) | Formal doctor answer with no greeting, looks like ChatGPT |
| 159 | AI | Baseline | AI (correct) | The AI answer starts with the patient's copied question (email, "Hello doctor"); *Hello*, *query* and *HIV* push the baseline towards Human |
| 165 | AI | Baseline | AI (correct) | Topic words common in the doctors' answers (*test*, *take*, *might*) cancel the AI words (*important*, *healthcare*, *provider*) |

- All errors come from texts that do not follow the usual pattern of their class.
- The baseline gave both AI texts a probability of about 0.44, so it was unsure. It only counts words and has no context.
- MiniLM was right on all three texts with a very high probability.

## 4. Limitation

The `medicine` subset of HC3 is easy and the test set is small (one error = 0.26%), so these results may not hold on harder data from other domains.

## 5. How to run

1. Open `notebooks/Explainability_Error_Analysis.ipynb` in Google Colab with a T4 GPU.
2. Put the MiniLM model folder (`config.json`, `model.safetensors`, `tokenizer.json`, `tokenizer_config.json`) in `MyDrive/AI2_Project/MiniLM_best_model`.
3. Put `bert_base_test_predictions.csv` (Member 3) and `Test_Predictions.csv` (Member 5) in `MyDrive/AI2_Project`.
4. Run all cells from top to bottom. Extra library: `lime`.
