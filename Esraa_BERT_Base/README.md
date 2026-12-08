
# BERT-base AI vs Human Text Detection

## Project Overview

This package contains the final BERT-base model,
training experiment results, test evaluation,
saved visualizations, and benchmarking artifacts.

## Model Information

- Model: BERT-base-uncased
- Dataset: HC3 Medicine
- Task: Human vs AI Text Classification
- Input column: text
- Label 0: Human
- Label 1: AI
- Maximum sequence length: 384
- Selected learning rate: 2e-5
- Epochs: 3
- Random seed: 42

## Training Configuration

- Training batch size: 16
- Evaluation batch size: 32
- Optimizer: AdamW
- Weight decay: 0.01
- Warmup ratio: 0.1
- Mixed precision: FP16 (when supported)

## Project Structure

01_Final_Model/
    Final trained model, tokenizer, configuration,
    metadata, and README.

02_Final_Evaluation/
    Test metrics, classification report, confusion
    matrix, predictions, and final reports.

03_Training_Experiments/
    Training histories, learning-rate comparison,
    experiment results, and benchmark files.

04_Training_and_Visual_Results/
    Saved training curves and other visualizations.

05_Project_Notebook/
    Original project notebook, if included.

## Label Interpretation

- 0 = Human-generated text
- 1 = AI-generated text

## Evaluation Note

The reported test results correspond to the saved
HC3 Medicine test split.

The notebook and saved artifacts should be reviewed
together when reproducing the project.
