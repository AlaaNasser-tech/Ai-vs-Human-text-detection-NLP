# DeBERTa-v3-small: AI vs Human Text Detection

**Author:** Member 4 (Ehdaa Mohamed)

| Item | Link / path |
|---|---|
| Notebook | `notebooks/DeBERTa.ipynb` |
| Results files | `results/results_deberta.json`, `results/history_deberta.csv`, `results/tuning_deberta.csv`, `results/confusion_matrix_deberta.csv` |
| Figures | `results/deberta_training_curves.png`, `results/deberta_confusion_matrix.png` |
| Saved model (Google Drive) | https://drive.google.com/drive/folders/19h88p4L7PJuIzAHQHqfoDolxyQMbRsSt?usp=sharing |
| Data | `data/processed/` (`train.csv`, `val.csv`, `test.csv`), see the Data section of the main README |

## 1. Summary

We fine-tuned `microsoft/deberta-v3-small` to classify a text as human-written (label 0) or AI-generated (label 1, ChatGPT) on the `medicine` subset of HC3. The best run (learning rate 5e-5) reached **100% on the test set** (381 texts, no errors), trained in about 97 seconds, and takes about 16 ms per text at inference. The model has 141.9 million parameters and its folder is 549.3 MiB.

As explained in the DistilBERT document, the `medicine` subset is easy to separate, so a perfect score is consistent with the data and does not show a bug.

## 2. Data used

The data was prepared in the Shared Notebook and is shared with all team members.

| Set | Rows | Human | AI |
|---|---|---|---|
| Train | 1782 | 869 | 913 |
| Validation | 382 | 187 | 195 |
| Test | 381 | 188 | 193 |

- Source: HC3, subset `medicine`. The split is done by question (no leakage), seed 42.
- The notebook reads the three CSV files directly from the team's GitHub repository.
- The `text` column is used (case and punctuation are kept).

## 3. Checking `max_length` with the DeBERTa tokenizer

Tokenizers split text differently, so we measured the token lengths again with the DeBERTa tokenizer (train set).

| Label | Mean tokens | Median | Max |
|---|---|---|---|
| Human | 108.8 | 97 | 441 |
| AI | 224.0 | 218 | 481 |

| Limit | Share of texts longer than the limit |
|---|---|
| 128 | 63.4% |
| 256 | 14.6% |
| **384** | **1.2%** |
| 512 | 0.0% |

At 384, only 0.5% of human texts and 2.0% of AI texts are truncated. We kept the team value **`max_length = 384`**.

## 4. Model and training settings

These settings are shared by all six models of the team.

| Setting | Value |
|---|---|
| Model | `microsoft/deberta-v3-small`, 2 labels (0 = Human, 1 = AI) |
| Seed | 42 |
| max_length | 384 (dynamic padding) |
| Epochs | 3 (336 steps) |
| Batch size | 16 (evaluation: 32) |
| Optimizer | AdamW, weight decay 0.01 |
| Warmup | 10% of the total steps (33 steps, `warmup_steps`) |
| Training precision | fp16 mixed precision (weights loaded in float32) |
| Model selection | the model after the last epoch (no checkpoint selection) |
| Hardware | Google Colab, Tesla T4 |
| Libraries | transformers 5.24.0, torch 2.14.1+cu130, sentencepiece 0.2.3 |

Notes for reproducing:
- The DeBERTa tokenizer needs `sentencepiece` and a recent `protobuf`. In Colab we installed them with `pip install -U "protobuf>=7.36.1" sentencepiece` and restarted the session.
- The model is loaded with `dtype=torch.float32`. Without it, fp16 training stopped with the error "Attempting to unscale FP16 gradients".
- `token_type_ids` are not used.

## 5. Hyperparameter tuning (validation set only)

Two learning rates were compared with the same budget (3 epochs each). The best one is chosen by the highest validation F1; ties are broken by the lower validation loss. The test set was not used during tuning; after final evaluation, model save/reload verification should use validation samples only.

| Learning rate | Val accuracy | Val F1 | Val loss | Training time |
|---|---|---|---|---|
| 2e-5 | 1.0000 | 1.0000 | 0.000241 | 101.6 s |
| **5e-5** | 1.0000 | 1.0000 | **0.000183** | 96.8 s |

Both reached the same validation F1, so the tie-break rule chose **5e-5**.

Training history of the best run (`history_deberta.csv`):

| Epoch | Train loss | Val loss | Val accuracy | Val F1 |
|---|---|---|---|---|
| 1 | 0.192780 | 0.000674 | 1.0 | 1.0 |
| 2 | 0.015128 | 0.000271 | 1.0 | 1.0 |
| 3 | 0.002773 | 0.000183 | 1.0 | 1.0 |

![Training curves](../results/deberta_training_curves.png)

## 6. Final results (test set, evaluated once)

The best model was evaluated on the test set for final metrics after the learning rate was chosen on validation. Save/reload verification uses validation samples, not test samples. Positive class = AI (label 1).

| Metric | Value |
|---|---|
| Accuracy | 1.0000 |
| Precision | 1.0000 |
| Recall | 1.0000 |
| F1 | 1.0000 |
| Wrong predictions | 0 of 381 |

Confusion matrix (rows = true label, columns = predicted):

| | Predicted Human | Predicted AI |
|---|---|---|
| **True Human** | 188 | 0 |
| **True AI** | 0 | 193 |

![Confusion matrix](../results/deberta_confusion_matrix.png)

Efficiency:

| Measure | Value |
|---|---|
| Training time (best run) | 96.8 s |
| Inference time (whole test set, 381 texts) | 5.95 s (15.63 ms per text) |
| Model size (model + tokenizer folder) | 549.3 MiB |
| Total parameters | 141,896,450 |

Inference was measured with the team protocol: the whole test set, batch size 32, no gradients, after one warm-up pass, with GPU synchronization, in FP32 on a Tesla T4. Texts were tokenized before the timing, so tokenization is not included.

## 7. Limitations

- **Easy subset.** Accuracy is expected to be (near-)perfect for the team's models on `medicine`, so it may not rank them. Training time, inference time, and model size matter more.
- **In-distribution only.** The result is measured on the same kind of text the model was trained on (ChatGPT answers from HC3). It should not be expected to hold for other domains, newer language models, or human-edited AI text.
- **Small test set.** With 381 texts, a single error would change accuracy by about 0.26 points.
- **Timing depends on the GPU** and can vary slightly between runs.

## 8. How to reproduce

1. Open `notebooks/DeBERTa.ipynb` in Google Colab and select a **T4 GPU** (Runtime > Change runtime type).
2. Run all cells from the first to the last. The data is read from this repository.
3. The last sections save the results and the model to Google Drive. They are not needed to reproduce the numbers above.

## 9. Load the saved model

Download the `deberta` folder from the Drive link above, then:

```python
import torch
from transformers import AutoTokenizer, AutoModelForSequenceClassification

MODEL_PATH = "deberta"   # the downloaded folder
tokenizer = AutoTokenizer.from_pretrained(MODEL_PATH)
model = AutoModelForSequenceClassification.from_pretrained(MODEL_PATH).eval()

def predict(text):
    inputs = tokenizer(text, truncation=True, max_length=384,
                       return_tensors="pt", return_token_type_ids=False)
    with torch.no_grad():
        probs = model(**inputs).logits.softmax(-1)[0]
    label = model.config.id2label[int(probs.argmax())]
    return label, float(probs.max())
```

## 10. Files

| File | Content |
|---|---|
| `notebooks/DeBERTa.ipynb` | Full notebook with explanations and outputs |
| `results/results_deberta.json` | Final metrics, times, model size, parameters, confusion matrix |
| `results/history_deberta.csv` | Loss and validation metrics per epoch (best run) |
| `results/tuning_deberta.csv` | Both learning rates, validation results |
| `results/confusion_matrix_deberta.csv` | Confusion matrix values |
| `results/deberta_training_curves.png` | Loss curves for both learning rates |
| `results/deberta_confusion_matrix.png` | Confusion matrix figure |
| Google Drive link above | Saved model and tokenizer (too large for GitHub) |
