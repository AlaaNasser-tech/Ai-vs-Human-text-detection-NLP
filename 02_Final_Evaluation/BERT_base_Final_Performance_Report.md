# BERT-base Final Model Performance Report

## 1. Project Overview

This report documents the complete BERT-base experiment for Human-written versus AI-generated text detection using the HC3 Medicine dataset.

## 2. Model Configuration

- **Model:** BERT-base
- **Pretrained Model:** bert-base-uncased
- **Architecture:** BERT-base
- **Parameters:** 109483778
- **Learning Rate:** 2e-05
- **Epochs:** 3
- **Maximum Sequence Length:** 384
- **Random Seed:** 42
- **Training Batch Size:** 16
- **Evaluation Batch Size:** 32
- **Weight Decay:** 0.01
- **Warmup Ratio:** 0.1

## 3. Final Test Performance

- **Model:** BERT-base
- **Pretrained Model:** bert-base-uncased
- **Selected Learning Rate:** 0.000020
- **Epochs:** 3
- **Maximum Sequence Length:** 384
- **Test Samples:** 381
- **Accuracy:** 99.74%
- **Precision:** 99.48%
- **Recall:** 100.00%
- **F1-score:** 99.74%
- **Test Loss:** 0.003823
- **Evaluation Time (seconds):** 8.585174
- **Total Parameters:** 109483778

### Classification Report

| Unnamed: 0 | precision | recall | f1-score | support |
| --- | --- | --- | --- | --- |
| Human-written | 1.0 | 0.9946808510638298 | 0.9973333333333332 | 188.0 |
| AI-generated | 0.9948453608247424 | 1.0 | 0.9974160206718348 | 193.0 |
| accuracy | 0.9973753280839897 | 0.9973753280839897 | 0.9973753280839897 | 0.9973753280839897 |
| macro avg | 0.9974226804123713 | 0.9973404255319148 | 0.997374677002584 | 381.0 |
| weighted avg | 0.99738885732067 | 0.9973753280839897 | 0.9973752195704216 | 381.0 |

### Confusion Matrix

| Unnamed: 0 | Human-written | AI-generated |
| --- | --- | --- |
| Human-written | 187 | 1 |
| AI-generated | 0 | 193 |

## 4. Inference Benchmark

- **Device:** cuda
- **Benchmark Runs:** 5
- **Batch Size:** 32
- **Warmup Batches:** 3
- **Model Size (MB):** 417.675822
- **Tokenizer Size (MB):** 0.678868
- **Total Artifact Size (MB):** 418.354691
- **Mean Inference Time (seconds):** 8.578230
- **Median Inference Time (seconds):** 8.648083
- **Inference Time Std (seconds):** 0.360442
- **Mean Latency (ms/sample):** 22.515038
- **Mean Throughput (samples/second):** 44.477940

Note: Evaluation pipeline time and model inference benchmark time are separate measurements.

## 5. Learning-Rate Comparison

| Learning_Rate | Recorded_Epochs | Best_Validation_F1 | Best_F1_Epoch | Lowest_Validation_Loss | Lowest_Loss_Epoch | Final_Training_Loss | Final_Validation_Accuracy |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2e-05 | 3 | 1.0 | 3 | 0.0007611787877976 | 3 | 0.0018218428428683 | 1.0 |
| 5e-05 | 3 | 1.0 | 1 | 0.0002640451421029 | 3 | 0.0047814548015594 | 1.0 |

## 6. Training History

| learning_rate | epoch | training_loss | validation_loss | accuracy | precision | recall | f1 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2e-05 | 1.0 | 0.1678072095991254 | 0.0103511689230799 | 0.9973821989528796 | 0.9948979591836736 | 1.0 | 0.9974424552429668 |
| 2e-05 | 2.0 | 0.005134248307773 | 0.0033336770720779 | 0.9973821989528796 | 0.9948979591836736 | 1.0 | 0.9974424552429668 |
| 2e-05 | 3.0 | 0.0018218428428683 | 0.0007611787877976 | 1.0 | 1.0 | 1.0 | 1.0 |
| 5e-05 | 1.0 | 0.1275790446513408 | 0.0027283248491585 | 1.0 | 1.0 | 1.0 | 1.0 |
| 5e-05 | 2.0 | 0.0092531889677047 | 0.0003855353279504 | 1.0 | 1.0 | 1.0 | 1.0 |
| 5e-05 | 3.0 | 0.0047814548015594 | 0.0002640451421029 | 1.0 | 1.0 | 1.0 | 1.0 |

## 7. Training Curves

- `bert_base_training_loss.png`
- `bert_base_validation_loss.png`
- `bert_base_validation_accuracy.png`
- `bert_base_validation_precision.png`
- `bert_base_validation_recall.png`
- `bert_base_validation_f1.png`

## 8. Saved Model Artifacts

- Final model package: `/content/bert_base_final_model`
- Test metrics: `/content/bert_base_experiments/final_evaluation/bert_base_test_metrics.json`
- Inference benchmark: `/content/bert_base_experiments/final_evaluation/bert_base_inference_benchmark.json`
- Learning-rate comparison: `/content/bert_base_experiments/final_evaluation/bert_base_learning_rate_comparison.csv`
- Training history: `/content/bert_base_experiments/final_evaluation/bert_base_consolidated_training_history.csv`

## 9. Conclusion

The BERT-base model completed training, validation, final test evaluation, inference benchmarking, and model packaging. The held-out test results provide an estimate of generalization performance on the HC3 Medicine dataset. Results on other domains may differ.

The model achieved a test accuracy of 99.74% and an F1-score of 99.74%.

---

Report generated: 2026-12-07 20:52:48