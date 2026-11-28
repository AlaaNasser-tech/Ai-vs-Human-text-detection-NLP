# Ai-vs-Human-text-detection-NLP
NLP team project for detecting AI-generated vs. human-written text using 6 fine-tuned Hugging Face transformers (DistilBERT, RoBERTa, BERT, DeBERTa-v3, ELECTRA, MiniLM) compared against a TF-IDF baseline, with LIME/SHAP explainability, quantization, and a real-time FastAPI + Gradio app.==

# AI-Generated vs. Human Text Detection (Project Flow)


```mermaid
flowchart LR
    A["1. Input Text<br/>& HC3 Dataset"] --> B["2. Cleaning &<br/>Grouped Split"]
    B --> C["3. Tokenization<br/>& Embeddings"]
    C --> D["4. Baseline<br/>TF-IDF + LR"]
    D --> E["5. Fine-Tune<br/>6 Transformers"]

    E --> F["6. Evaluate &<br/>Compare Models"]
    F --> G["7. Select<br/>Best Model"]
    G --> H["8. LIME/SHAP &<br/>Quantization"]
    H --> I["9. FastAPI &<br/>Gradio UI"]
    I --> J["10. Output:<br/>Human vs. AI"]

    classDef bigBox font-size:18px,padding:18px 22px,stroke-width:2px;
    class A,B,C,D,E,F,G,H,I,J bigBox;=
```
