# Ai-vs-Human-text-detection-NLP
NLP team project for detecting AI-generated vs. human-written text using 6 fine-tuned Hugging Face transformers (DistilBERT, RoBERTa, BERT, DeBERTa-v3, ELECTRA, MiniLM) compared against a TF-IDF baseline, with LIME/SHAP explainability, quantization, and a real-time FastAPI + Gradio app.

================================================================================
            AI-Generated vs. Human Text Detection (Project Flow)
================================================================================

  [1. INPUT]
      │
      ▼
  Input Text  ──▶  HC3 Dataset (Cleaning + Question-Grouped Split)
      │
      ▼
  [2. WHAT THE MODEL DOES]
      │
      ├──▶ Tokenizes text into numerical tokens & embeddings
      ├──▶ Builds a TF-IDF + Logistic Regression baseline for comparison
      ├──▶ Fine-tunes 6 Transformers (DistilBERT, BERT-base, RoBERTa,
      │       DeBERTa-v3-small, ELECTRA-small, MiniLM) with Seed = 42
      └──▶ Evaluates & compares models (Accuracy, F1, Size, Inference Time),
           selects the best model, applies LIME/SHAP & Quantization
      │
      ▼
  [3. OUTPUT]
      │
      ├──▶ Predicted Class: Human-Written (0)  or  AI-Generated (1)
      ├──▶ Confidence Score
      └──▶ Served via FastAPI & Gradio UI (with Real-Time prediction)

================================================================================
