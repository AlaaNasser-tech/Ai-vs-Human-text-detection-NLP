# Ai-vs-Human-text-detection-NLP
NLP team project for detecting AI-generated vs. human-written text using 6 fine-tuned Hugging Face transformers (DistilBERT, RoBERTa, BERT, DeBERTa-v3, ELECTRA, MiniLM) compared against a TF-IDF baseline, with LIME/SHAP explainability, quantization, and a real-time FastAPI + Gradio app.

===========================================================
   AI-Generated vs. Human Text Detection (Project Flow)
============================================================

```mermaid
flowchart TD
    A["1. Input: Raw Text & HC3 Dataset"] --> B["2. Cleaning & Question-Grouped Split"]
    B --> C["3. Tokenization & Embeddings"]
    C --> D["4. Baseline: TF-IDF + Logistic Regression"]
    D --> E["5. Fine-Tune 6 Transformers (Seed = 42): DistilBERT, BERT-base, RoBERTa, DeBERTa-v3-small, ELECTRA-small, MiniLM"]
    E --> F["6. Evaluate & Compare (Accuracy, F1, Size, Speed)"]
    F --> G["7. Select Best Model"]
    G --> H["8. Explainability (LIME / SHAP) & Quantization"]
    H --> I["9. FastAPI Backend & Gradio UI"]
    I --> J["10. Output: Human-Written vs. AI-Generated + Confidence Score (Real-Time)"]
                                                                                                               ...
