# Ai-vs-Human-text-detection-NLP
NLP team project for detecting AI-generated vs. human-written text using 6 fine-tuned Hugging Face transformers (DistilBERT, RoBERTa, BERT, DeBERTa-v3, ELECTRA, MiniLM) compared against a TF-IDF baseline, with LIME/SHAP explainability, quantization, and a real-time FastAPI + Gradio app.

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

    classDef bigBox font-size:18px,stroke-width:2px
    class A,B,C,D,E,F,G,H,I,J bigBox
```

## Data

> Prepared by **Member 1: Alaa Nasser** (data loading, cleaning, split, and shared notebook).

### Original dataset
- **HC3 (Human ChatGPT Comparison Corpus):** https://huggingface.co/datasets/Hello-SimpleAI/HC3
- **Subset used:** `medicine`. We used one subset to keep training of six models feasible on Colab, and documented it so it differs from other teams.

### Data folder structure
```text
data/
├── raw/
│   └── medicine.jsonl      # original HC3 medicine file, exactly as downloaded
└── processed/
    ├── train.csv           # cleaned data, for training
    ├── val.csv             # cleaned data, for tuning
    └── test.csv            # cleaned data, for the final evaluation only
```

- **`data/raw/`** contains the **original** `medicine.jsonl` from Hugging Face. It is not cleaned and not split, so **do not use it for training**. It has 1248 questions, each with one human answer and 1 to 3 ChatGPT answers (2585 answers: 1248 human, 1337 AI).
- **`data/processed/`** contains the **3 final files** (train, validation, test) that every team member must use, so all models are compared on the same split.

### Labels
`0` = human-written, `1` = AI-generated (ChatGPT).

### Cleaning
Done in `notebooks/Shared_Notebook.ipynb`:
1. Decode HTML entities and collapse extra whitespace (case and punctuation are kept for the transformer models).
2. Remove texts shorter than 5 words (3 empty texts and 2 non-answers such as "Hello").
3. Remove 33 ChatGPT error messages (rate limit / network error), which are not real answers.
4. Remove exact duplicate texts.
5. Check that no text appears with both labels.

Result: 2585 rows → **2545 rows** (1244 human, 1301 AI).

### Train / validation / test split
Split **by question** (all answers to one question stay in the same set) to prevent leakage. Random seed = 42.

| Set | Rows | Questions | Human | AI |
|---|---|---|---|---|
| Train | 1782 | 873 | 869 | 913 |
| Validation | 382 | 187 | 187 | 195 |
| Test | 381 | 188 | 188 | 193 |

### Columns in the processed files
`question_id`, `text`, `text_baseline`, `label`
- `text`: cleaned text, used by all transformer models.
- `text_baseline`: same text without stopwords, used **only** by the TF-IDF baseline.

### Load the data
```python
import pandas as pd
BASE = "https://raw.githubusercontent.com/AlaaNasser-tech/Ai-vs-Human-text-detection-NLP/main/data/processed"
train = pd.read_csv(f"{BASE}/train.csv")
val = pd.read_csv(f"{BASE}/val.csv")
test = pd.read_csv(f"{BASE}/test.csv")
```

Shared Drive copy: https://drive.google.com/drive/folders/1Y0VM-6UmA1qLFvc2B8sTh4fy154xiTtU?usp=sharing
