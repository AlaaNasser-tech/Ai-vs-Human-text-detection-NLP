# RoBERTa – AI-Generated vs Human Text Detection

## 1. Model Overview

- **Model:** RoBERTa-base
- **Pretrained checkpoint:** FacebookAI/roberta-base
- **Task:** Binary Text Classification
- **Training approach:** Full Fine-tuning
- **Total parameters:** 124,647,170
- **Classes:**
  - 0: Human-written
  - 1: AI-generated

## 2. Dataset

The model was trained and evaluated on the processed HC3 Medicine dataset using the original shared dataset splits.

| Dataset | Samples |
|---|---:|
| Training | 1,782 |
| Validation | 382 |
| Test | 381 |
| Total | 2,545 |

The `text` column was used for RoBERTa training to preserve contextual information.

The original question-based split was maintained to reduce data leakage and ensure consistency across team models.

## 3. Training Configuration

| Parameter | Value |
|---|---|
| Random Seed | 42 |
| Maximum Sequence Length | 384 |
| Training Epochs | 3 |
| Training Batch Size | 16 |
| Evaluation Batch Size | 32 |
| Optimizer | AdamW |
| Weight Decay | 0.01 |
| Warmup Ratio | 0.1 |
| Learning Rate Scheduler | Linear |
| Training Precision | FP16 |
| Padding | Dynamic Padding |
| Training Device | Tesla T4 GPU |
| Model Selection Metric | Validation F1-score |

## 4. Hyperparameter Tuning

Two independent training experiments were conducted using different learning rates.

| Metric | Experiment 1 | Experiment 2 |
|---|---:|---:|
| Learning Rate | 2e-5 | 5e-5 |
| Validation Accuracy | 99.74% | 100% |
| Validation Precision | 99.49% | 100% |
| Validation Recall | 100% | 100% |
| Validation F1-score | 99.74% | 100% |
| Validation Loss | 0.020293 | 0.001080 |
| Training Time | 243.91 s | 315.67 s |
| Best Epoch | 2 | 1 |

**Selected learning rate:** 5e-5

**Selected checkpoint:** checkpoint-112

Experiment 2 was selected based on the highest validation F1-score without using the test dataset during model selection.

## 5. Final Test Results

| Metric | Result |
|---|---:|
| Accuracy | 100% |
| Precision | 100% |
| Recall | 100% |
| F1-score | 100% |
| Correct Predictions | 381 |
| Incorrect Predictions | 0 |

Precision, recall, and F1-score are calculated using AI-generated text as the positive class.

### Confusion Matrix

![RoBERTa Confusion Matrix](roberta_confusion_matrix.png)

The model correctly classified all 188 human-written texts and 193 AI-generated texts in the test dataset.

## 6. Computational Efficiency

| Metric | Result |
|---|---:|
| Training Time | 315.67 seconds |
| Total Inference Time | 1.957268 seconds |
| Average Batch Inference Time per Sample | 5.137187 ms |
| Model and Tokenizer Size | 478.909444 MiB |
| Total Parameters | 124,647,170 |
| Inference Device | Tesla T4 GPU |
| Inference Precision | FP32 |

Inference measurements include tokenization and classification, averaged over five runs on the 381 test samples.

Training time includes all three epochs of the selected experiment, periodic validation, and checkpoint saving.

Hardware, precision, and measurement protocol differences should be considered when comparing models.

## 7. Training Curves

### Experiment 1 – Learning Rate 2e-5

![Experiment 1 Training Curves](roberta_training_curves_lr_2e-05.png)

### Experiment 2 – Learning Rate 5e-5

![Experiment 2 Training Curves](roberta_training_curves_lr_5e-05.png)

## 8. Trained Model Download

The fine-tuned RoBERTa model, tokenizer, configuration files, evaluation results, and training curves are available through the following link:

[Download Trained RoBERTa Model – Google Drive](https://drive.google.com/file/d/1knTWnKzbLB2zaMuP5ARoQrYhPpHnav7y/view?usp=sharing)

Download and extract the ZIP archive before loading the model.

The saved model was successfully reloaded and verified on a batch of 16 samples.

## 9. Model Usage

Install the required libraries and load the extracted model directory.

```python
import torch
from transformers import AutoTokenizer
from transformers import AutoModelForSequenceClassification

MODEL_PATH = "roberta_final_model"

device = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)

tokenizer = AutoTokenizer.from_pretrained(MODEL_PATH)

model = AutoModelForSequenceClassification.from_pretrained(
    MODEL_PATH
).to(device)

model.eval()

def predict_text(text):
    inputs = tokenizer(
        text,
        truncation=True,
        padding=True,
        max_length=384,
        return_tensors="pt"
    ).to(device)

    with torch.inference_mode():
        outputs = model(**inputs)
        prediction = outputs.logits.argmax(dim=-1).item()

    return model.config.id2label[prediction]
```

Inputs should follow the same text preprocessing used during training.

## 10. Project Files

- `RoBERTa.ipynb` — Complete model implementation.
- `roberta_results.csv` — Final evaluation and efficiency metrics.
- `roberta_tuning_results.csv` — Hyperparameter comparison.
- `roberta_confusion_matrix.csv` — Confusion matrix values.
- `roberta_confusion_matrix.png` — Confusion matrix visualization.
- `roberta_training_history.json` — Training logs.
- `roberta_training_curves_lr_2e-05.png` — Experiment 1 curves.
- `roberta_training_curves_lr_5e-05.png` — Experiment 2 curves.

## 11. Environment

- Python
- PyTorch: 2.14.1+cu130
- Transformers: 5.24.0
- Datasets: 4.8.5
- Accelerate: 1.16.0
- Scikit-learn: 1.6.1
- Safetensors: 0.8.0
- Google Colab

## 12. Limitations

Although RoBERTa achieved perfect classification performance on the held-out test set, the dataset is limited to the medical domain.

Differences in text length, vocabulary, and writing style between human-written and AI-generated texts may contribute to the high classification performance.

The reported results do not guarantee equivalent performance on texts from other domains or different AI generation systems.

## 13. Conclusion

RoBERTa was successfully fine-tuned, evaluated, saved, and verified.

The selected model achieved 100% accuracy and F1-score on the HC3 Medicine test dataset, outperforming the traditional TF-IDF and Logistic Regression baseline, which achieved 99.48% accuracy.

The results will be used in the final comparison of the team models.
