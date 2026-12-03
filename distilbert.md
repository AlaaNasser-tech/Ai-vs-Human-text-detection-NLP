# DistilBERT: AI vs Human Text Detection

**Author:** Member 1 (Alaa Nasser)

| Item | Link / path |
|---|---|
| Notebook | `notebooks/DistilBERT.ipynb` |
| Results files | `results/results_distilbert.json`, `results/history_distilbert.csv` |
| Saved model (Google Drive) | https://drive.google.com/drive/folders/1FTPbE_zSBT4bmjf3ckIk6Qbw5pKZOM4Z?usp=sharing |
| Data | `data/processed/` (`train.csv`, `val.csv`, `test.csv`), see the Data section of the main README |

## 1. Summary

We fine-tuned `distilbert-base-uncased` to classify a text as human-written (label 0) or AI-generated (label 1, ChatGPT) on the `medicine` subset of HC3. The best run (learning rate 5e-5) reached **100% on the test set** (381 texts, no errors), trained in about 50 seconds, and takes about 9.5 ms per text at inference. The model is 256 MB.

The perfect score was treated as suspicious and checked before being trusted (Section 7). The conclusion is that the `medicine` subset is easy to separate, not that the pipeline has a bug.

## 2. Data used

The data was prepared in the Shared Notebook and is shared with all team members (see the Data section of the main README).

| Set | Rows | Questions | Human | AI |
|---|---|---|---|---|
| Train | 1782 | 873 | 869 | 913 |
| Validation | 382 | 187 | 187 | 195 |
| Test | 381 | 188 | 188 | 193 |

- Source: HC3 (https://huggingface.co/datasets/Hello-SimpleAI/HC3), subset `medicine`.
- Cleaning: HTML entities decoded and whitespace collapsed; texts shorter than 5 words removed; 33 ChatGPT error messages removed; exact duplicates removed (2585 rows became 2545).
- The split is done **by question**, so all answers to one question stay in the same set (no leakage). Seed 42.
- The notebook reads the three CSV files directly from this GitHub repository, so it runs without access to our Drive.

## 3. Choosing `max_length`

Before training, we measured the token lengths (DistilBERT tokenizer, train set) instead of guessing.

| Label | Mean tokens | Median | Max |
|---|---|---|---|
| Human | 117.4 | 104 | 489 |
| AI | 238.9 | 234 | 533 |

| Limit | Share of texts longer than the limit |
|---|---|
| 128 | 66.2% |
| 256 | 20.1% |
| **384** | **2.1%** |
| 512 | 0.1% |

At 256, the cut would be unequal: 3.6% of human texts but 35.8% of AI texts would be truncated. We therefore chose **`max_length = 384`**, which truncates only 2.1% of the texts.

## 4. Model and training settings

These settings are shared by all six models of the team, so the comparison is fair.

| Setting | Value |
|---|---|
| Model | `distilbert-base-uncased`, 2 labels |
| Seed | 42 |
| max_length | 384 (dynamic padding) |
| Epochs | 3 |
| Batch size | 16 (evaluation: 32) |
| Optimizer | AdamW, weight decay 0.01 |
| Warmup | 10% of the total steps (`warmup_steps`) |
| Precision | fp16 |
| Hardware | Google Colab, Tesla T4 |
| Libraries | transformers 5.23.0, torch 2.14.1 |

Note: `token_type_ids` are not used (DistilBERT does not use them), and `warmup_steps` is used instead of `warmup_ratio` because the current transformers version does not accept `warmup_ratio`.

## 5. Hyperparameter tuning (validation set only)

Two learning rates were compared with the same budget (3 epochs each). The best one is chosen by the highest validation F1; ties are broken by the lower validation loss. The test set was not used here.

| Learning rate | Val accuracy | Val F1 | Val loss | Training time |
|---|---|---|---|---|
| 2e-5 | 1.0000 | 1.0000 | 0.00115 | 48.1 s |
| **5e-5** | 1.0000 | 1.0000 | **0.00037** | 49.6 s |

Both reached the same validation F1, so the tuning could not separate them by F1. The tie-break rule chose **5e-5**.

Training history of the best run (`results/history_distilbert.csv`):

| Epoch | Train loss | Val loss | Val accuracy | Val F1 |
|---|---|---|---|---|
| 1 | 0.1481 | 0.00153 | 1.0 | 1.0 |
| 2 | 0.00568 | 0.00054 | 1.0 | 1.0 |
| 3 | 0.00239 | 0.00037 | 1.0 | 1.0 |

## 6. Final results (test set, evaluated once)

The best model was evaluated on the test set a single time, after the learning rate was chosen on validation. Positive class = AI (label 1), `average="binary"`.

| Metric | Value |
|---|---|
| Accuracy | 1.0000 |
| Precision | 1.0000 |
| Recall | 1.0000 |
| F1 | 1.0000 |

Confusion matrix (rows = true label, columns = predicted):

| | Predicted Human | Predicted AI |
|---|---|---|
| **True Human** | 188 | 0 |
| **True AI** | 0 | 193 |

Efficiency:

| Measure | Value |
|---|---|
| Training time (best run) | 49.6 s |
| Inference time (whole test set, 381 texts) | 3.61 s (9.49 ms per text) |
| Model size | 256.1 MB |

Inference was measured with batch size 32, no gradients, after one warm-up pass, with GPU synchronization. The model size is the size of the saved model folder.

## 7. About the 100% score

A perfect test score is unusual, so we did not just accept it. We checked it with tests that use only the train and validation sets (the test set was never used for these checks).

| Check | Result |
|---|---|
| Question shared between train / val / test | None (checked in code in the Shared Notebook) |
| Text shared between train / val / test | None (checked in code) |
| Test set used for tuning or model selection | No, used once at the end |
| Text length alone (Logistic Regression), validation accuracy | 85.6% |
| TF-IDF + Logistic Regression, validation accuracy | **100%** |
| Human answers that start with a greeting ("Hi", "Hello", "Thanks...") | 84.6% (vs 0.3% of AI answers) |
| TF-IDF after removing greetings and signature-like sentences | still 100% |

Words that point to human answers include "hi", "query", "thanks", "dr", "regards". Words that point to AI answers include "healthcare provider", "such as", "it is important", "important to".

**Interpretation.** Human answers in this subset come from an online doctor forum (greetings, signatures, informal style) and ChatGPT answers are longer and more formal. A very simple model already separates the two classes perfectly, so a fine-tuned transformer reaching 100% is consistent with that. This is not data leakage and not a bug in the metrics: the leakage checks passed and the confusion matrix matches the classification report.

Published work on HC3 also reports very high detection scores. A survey reports F1 of about 99.8% (paragraph level) and 98.4% (sentence level) for a RoBERTa detector on the English part (https://arxiv.org/pdf/2303.07205).

The check that removes greetings and signatures is approximate (simple pattern matching, and it left 177 human train texts with fewer than 5 words), so it is supporting evidence, not proof.

## 8. Limitations and what they mean

- **Easy subset.** The `medicine` subset can be separated almost perfectly, so accuracy cannot show real differences between the six models. The comparison will mainly depend on training time, inference time, and model size.
- **Shortcuts.** The model may rely on surface signals (length, greetings, formal wording) instead of deeper differences in writing.
- **In-distribution only.** The result is measured on the same kind of text the model was trained on (ChatGPT answers from HC3). It should not be expected to hold for other domains, newer language models, or human-edited AI text.
- **Small test set.** The test set has 381 texts, so a single error would change accuracy by about 0.26 points.
- **Possible follow-up.** If needed, we can add another HC3 domain or run a cross-domain test (train on `medicine`, test on another domain) to show how much the score drops outside the training distribution.

## 9. How to reproduce

1. Open `notebooks/DistilBERT.ipynb` in Google Colab and select a **T4 GPU** (Runtime > Change runtime type).
2. Run all cells from the first to the last. The data is read from this repository, and the library versions are printed in the notebook.
3. Sections 13 and 14 save the results and the model to the team's Google Drive. They are not needed to reproduce the numbers above.

Training time and inference time can vary slightly between runs and GPUs; the other results are fixed by the seed.

## 10. Files

| File | Content |
|---|---|
| `notebooks/DistilBERT.ipynb` | Full notebook with explanations and outputs |
| `results/results_distilbert.json` | Final metrics, times, model size, confusion matrix |
| `results/history_distilbert.csv` | Loss and validation metrics per epoch (best run) |
| Google Drive link above | Saved model and tokenizer (too large for GitHub) |
