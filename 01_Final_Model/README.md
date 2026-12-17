# BERT-base: AI vs Human Text Detection

## Model Overview

This package contains the fine-tuned BERT-base model
developed for binary text classification.

## Architecture

- Pretrained model: bert-base-uncased
- Architecture: BertForSequenceClassification
- Number of labels: 2
- Maximum sequence length: 384
- Random seed: 42

## Label Mapping

- 0: Human-written
- 1: AI-generated

## Selected Training Configuration

- Learning rate: 2e-5
- Epochs: 3
- Training batch size: 16
- Evaluation batch size: 32
- Weight decay: 0.01
- Warm-up ratio: 0.1

## Dataset

HC3 Medicine processed dataset.

- Training samples: 1782
- Validation samples: 382
- Test samples: 381

## Package Contents

- config.json
- model.safetensors
- tokenizer.json
- tokenizer_config.json
- model_metadata.json

## Loading the Model

Use Hugging Face Transformers:

```python
from transformers import AutoTokenizer, AutoModelForSequenceClassification

model_path = "/path/to/bert_base_final_model"

tokenizer = AutoTokenizer.from_pretrained(model_path)
model = AutoModelForSequenceClassification.from_pretrained(model_path)

model.eval()
```

## Notes

The model was evaluated on a held-out test set.
Refer to model_metadata.json for the recorded
evaluation metrics and inference benchmark.

The inference benchmark depends on the hardware
and execution environment.
