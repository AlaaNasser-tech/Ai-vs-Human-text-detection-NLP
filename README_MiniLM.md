# MiniLM - AI vs Human Text Detection

## Overview

This notebook fine-tunes **MiniLM (microsoft/MiniLM-L12-H384-uncased)** for binary text classification to distinguish between:

- **Human-written** text (Label = 0)
- **AI-generated** text (Label = 1)

The model was trained on the cleaned HC3 Medicine dataset using the shared train/validation/test split prepared for the project.

---

## Model

- **Model:** microsoft/MiniLM-L12-H384-uncased
- **Task:** Binary Text Classification
- **Framework:** Hugging Face Transformers
- **Dataset:** HC3 Medicine (Cleaned)

---

## Dataset Split

The same split was used across all project models.

| Split | Texts | Questions |
|-------|------:|----------:|
| Train | 1782 | 873 |
| Validation | 382 | 187 |
| Test | 381 | 188 |

The split is based on **question_id** to prevent data leakage.

---

## Training Configuration

| Parameter | Value |
|----------|------|
| Random Seed | 42 |
| Max Length | 384 |
| Epochs | 3 |
| Train Batch Size | 16 |
| Evaluation Batch Size | 16 |
| Weight Decay | 0.01 |
| Mixed Precision | FP16 |

Two learning rates were evaluated:

- 2e-5
- 5e-5

The final model was selected using the highest **Validation F1-score**.

---

## Final Hyperparameters

| Parameter | Value |
|----------|------|
| Learning Rate | **5e-5** |
| Max Length | 384 |
| Epochs | 3 |

---

## Test Results

| Metric | Value |
|---------|------:|
| Accuracy | 1.0000 |
| Precision | 1.0000 |
| Recall | 1.0000 |
| F1-score | 1.0000 |
| Test Loss | 0.0087 |

---

## Additional Metrics

- Training Time: **93.26 s**
- Inference Time: **0.914 s**
- Inference Speed: **2.40 ms/sample**
- Model Size: **127.97 MB**

---

## Generated Files

This notebook generates:

- `MiniLM_results.csv`
- `MiniLM_tuning_results.csv`
- `MiniLM_confusion_matrix.png`
- `MiniLM_confusion_matrix.csv`
- `MiniLM_training_curves_lr_2e-05.png`
- `MiniLM_training_curves_lr_5e-05.png`
- `MiniLM_training_history_lr_2e-05.json`
- `MiniLM_training_history_lr_5e-05.json`

---

## Saved Model

The final fine-tuned model was exported using Hugging Face's `save_pretrained()` API.

The exported model includes:

- Model weights
- Configuration
- Tokenizer
- Label mapping

```
0 → Human-written
1 → AI-generated
```

---

## Author

**Rawan Mohamed**

Computer Science Student  
Helwan National University

