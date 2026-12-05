# Baseline Model – TF-IDF + Logistic Regression

## 1. Model Overview

The baseline model combines TF-IDF feature extraction with Logistic Regression for binary text classification.

It serves as a reference for comparing the performance and computational efficiency of the pretrained Transformer models.

- Class 0: Human-written text
- Class 1: AI-generated text

## 2. Dataset

The processed HC3 Medicine dataset was used with the original shared splits.

| Dataset | Samples |
|---|---:|
| Training | 1,782 |
| Validation | 382 |
| Test | 381 |
| Total | 2,545 |

The `text_baseline` column was used as the input feature, and the `label` column was used as the target variable.

## 3. Feature Extraction

TF-IDF was used to convert preprocessed texts into numerical feature vectors.

- Maximum features: 10,000
- Actual vocabulary size: 9,218
- Additional stopword removal: None

The vectorizer was fitted exclusively on the training dataset to prevent data leakage.

The validation and test datasets were transformed using the same fitted vectorizer.

## 4. Model Configuration

| Parameter | Value |
|---|---|
| Classifier | Logistic Regression |
| Random Seed | 42 |
| Maximum Iterations | 1,000 |
| Best C | 1.0 |
| Selection Metric | Validation F1-score |

## 5. Hyperparameter Tuning

Five values of the regularization parameter C were evaluated using the validation dataset.

| C | Accuracy | Precision | Recall | F1-score |
|---:|---:|---:|---:|---:|
| 0.01 | 0.9660 | 0.9375 | 1.0000 | 0.9677 |
| 0.1 | 0.9948 | 0.9949 | 0.9949 | 0.9949 |
| 1.0 | 0.9974 | 0.9949 | 1.0000 | 0.9974 |
| 10 | 0.9974 | 0.9949 | 1.0000 | 0.9974 |
| 100 | 0.9974 | 0.9949 | 1.0000 | 0.9974 |

C = 1.0 was selected because it achieved the highest validation F1-score while providing stronger regularization than the other equally performing configurations.

## 6. Final Test Results

| Metric | Result |
|---|---:|
| Accuracy | 99.48% |
| Precision | 100% |
| Recall | 98.96% |
| F1-score | 99.48% |
| Correct Predictions | 379 |
| Incorrect Predictions | 2 |

Precision, recall, and F1-score were calculated using AI-generated text as the positive class.

### Confusion Matrix

| Actual / Predicted | Human | AI |
|---|---:|---:|
| Human | 188 | 0 |
| AI | 2 | 191 |

All human-written texts were correctly classified, while two AI-generated texts were misclassified as human-written.

## 7. Computational Efficiency

| Metric | Result |
|---|---:|
| Classifier Training Time | 0.0154 seconds |
| Total Inference Time | 0.0364 seconds |
| Average Batch Inference Time per Sample | 0.0954 ms |
| Saved Pipeline Size | 0.4026 MiB |
| Inference Device | CPU |

Training time excludes TF-IDF fitting.

Inference time includes TF-IDF transformation and classification, averaged over five runs on the test dataset.

Hardware and measurement protocol differences should be considered when comparing models.

## 8. Saved Model

The fitted TF-IDF vectorizer and trained Logistic Regression classifier were combined into a single pipeline.

[Download Baseline Model](baseline_model.joblib)

The saved pipeline was reloaded and verified to produce identical predictions on all test samples.

## 9. Model Usage

Run the following code from the repository root:

```python
import joblib

model = joblib.load("Baseline/baseline_model.joblib")

def predict_text(preprocessed_text):
    prediction = model.predict([preprocessed_text])[0]
    return "AI" if prediction == 1 else "Human"
```

Input texts must follow the same preprocessing used to create the `text_baseline` column.

## 10. Project Files

- `baseline_model.joblib` — Trained classifier and fitted TF-IDF pipeline.
- `baseline_results.csv` — Final evaluation and efficiency metrics.
- `baseline_tuning_results.csv` — Hyperparameter tuning results.
- `baseline_confusion_matrix.csv` — Confusion matrix values.

The complete baseline implementation is available in Section 11 of the Shared Notebook.

## 11. Limitations

The dataset is limited to the medical domain.

Differences in vocabulary, text length, and writing style may contribute to the high classification performance.

The reported results do not guarantee equivalent performance on texts from other domains.

## 12. Conclusion

The TF-IDF and Logistic Regression baseline achieved 99.48% test accuracy and F1-score with low computational cost.

The trained pipeline was successfully saved and verified.

These results provide a reference for evaluating the pretrained Transformer models in the final project comparison.
