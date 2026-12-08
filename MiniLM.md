# MiniLM Model

## Overview

This notebook fine-tunes Microsoft's **MiniLM-L12-H384-Uncased** model for the task of distinguishing AI-generated text from human-written text.

The model was trained using the processed HC3 dataset prepared in the shared notebook.

---

## Model Information

- **Model:** microsoft/MiniLM-L12-H384-uncased
- **Task:** Binary Text Classification
- **Classes:**
  - 0 → Human
  - 1 → AI

---

## Dataset

The processed dataset consists of three splits:

| Split | Samples |
|------|---------:|
| Train | 1782 |
| Validation | 382 |
| Test | 381 |

The model was trained using the **text_baseline** column produced during the preprocessing stage.

---

## Training Configuration

| Parameter | Value |
|-----------|-------|
| Epochs | 3 |
| Batch Size | 16 |
| Learning Rate | 2e-5 |
| Weight Decay | 0.01 |
| Max Sequence Length | 256 |

---

## Test Performance

| Metric | Score |
|---------|-------:|
| Accuracy | 99.48% |
| Precision | 98.97% |
| Recall | 100.00% |
| F1-score | 99.48% |

---

## Evaluation

The model was evaluated using:

- Accuracy
- Precision
- Recall
- F1-score
- Classification Report
- Confusion Matrix

---

## Files

- `MiniLM.ipynb` — Training and evaluation notebook.
- `Shared_Notebook.ipynb` — Data preprocessing pipeline.
