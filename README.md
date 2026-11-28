# Ai-vs-Human-text-detection-NLP
NLP team project for detecting AI-generated vs. human-written text using 6 fine-tuned Hugging Face transformers (DistilBERT, RoBERTa, BERT, DeBERTa-v3, ELECTRA, MiniLM) compared against a TF-IDF baseline, with LIME/SHAP explainability, quantization, and a real-time FastAPI + Gradio app.

=====================================================
AI-Generated vs. Human Text Detection (Project Flow)
=====================================================

```mermaid
flowchart LR
    subgraph Row1 [" "]
        direction LR
        A["1. Input Text & HC3"] --> B["2. Cleaning & Split"]
    end

    subgraph Row2 [" "]
        direction RL
        D["4. Baseline (TF-IDF)"] <-- C["3. Tokenization"]
    end

    subgraph Row3 [" "]
        direction LR
        E["5. 6 Transformers"] --> F["6. Compare Results"]
    end

    subgraph Row4 [" "]
        direction RL
        H["8. LIME/SHAP & Quantization"] <-- G["7. Best Model"]
    end

    subgraph Row5 [" "]
        direction LR
        I["9. FastAPI & Gradio"] --> J["10. Real-Time Output"]
    end

    B --> C
    D --> E
    F --> G
    H --> I
