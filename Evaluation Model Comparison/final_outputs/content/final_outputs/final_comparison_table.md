| Model | Accuracy | Precision | Recall | F1-score | Errors /381 | Training Time (s) | Inference Time (s) | Inference (ms/text) | Model Size (MiB) | Device |
|---|---|---|---|---|---|---|---|---|---|---|
| TF-IDF + LogReg (Baseline) | 0.9948 | 1.0000 | 0.9896 | 0.9948 | 2 | 0.0 | 0.04 | 0.10 | 0.4 | CPU |
| DistilBERT | 1.0000 | 1.0000 | 1.0000 | 1.0000 | 0 | 49.6 | 3.61 | 9.49 | 256.1 | Tesla T4 |
| RoBERTa | 1.0000 | 1.0000 | 1.0000 | 1.0000 | 0 | 315.7 | 1.96 | 5.14 | 478.9 | Tesla T4 (FP32) |
| BERT-base | 0.9974 | 0.9948 | 1.0000 | 0.9974 | 1 | 163.4 | 8.58 | 22.52 | 418.4 | CUDA GPU (type not recorded) |
| DeBERTa-v3-small | 1.0000 | 1.0000 | 1.0000 | 1.0000 | 0 | 97.6 | 5.65 | 14.82 | 549.3 | Tesla T4 (FP32) |
| ELECTRA-small | 0.9974 | 0.9948 | 1.0000 | 0.9974 | 1 | 50.3 | 1.11 | 2.90 | 52.6 | not recorded |
| MiniLM | 1.0000 | 1.0000 | 1.0000 | 1.0000 | 0 | 75.7 | 0.93 | 2.44 | 128.0 | CUDA GPU (type not recorded) |
