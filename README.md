# AI-Generated vs. Human Text Detection (NLP)

An end-to-end NLP team project that classifies texts as **Human-written (`0`)** or **AI-generated (`1`)** on the **HC3 (`medicine`)** dataset. The pipeline benchmarks a **TF-IDF + Logistic Regression baseline** against **six fine-tuned Hugging Face Transformers** (**DistilBERT**, **RoBERTa**, **BERT-base**, **DeBERTa-v3**, **ELECTRA**, and **MiniLM**) under a unified, leakage-free setup (`seed = 42`), enhanced with **LIME/SHAP explainability**, **model quantization**, and a real-time **FastAPI + Gradio** web application.

### Key Highlights
- **Leakage-Free Question Grouping:** All human and AI answers belonging to the same question stay strictly inside one split (`70% Train / 15% Val / 15% Test`, `seed = 42`).
- **Model-Appropriate Preprocessing:** Clean natural text (`text`) is preserved for Transformer tokenizers, alongside a dedicated stopword-filtered column (`text_baseline`) for classical baselines.
- **Reproducible Team Workflow:** Centralized data splits and shared preprocessing ensure all six Transformer models are evaluated fairly on the exact same test set.

---

## Project Architecture & Workflow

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

Dataset & Preprocessing
Source & Subset
Original Dataset: https://huggingface.co/datasets/Hello-SimpleAI/HC3

Subset Used: medicine (medicine.jsonl) — selected as a focused domain subset to keep multi-model training feasible on Google Colab while remaining distinct from other teams.

Repository Data Structure
Plaintext
data/
├── raw/
│   └── medicine.jsonl      # Original HC3 medicine file (1,248 questions, 2,585 answers — do not use for training)
└── processed/
    ├── train.csv           # Cleaned training set (70%)
    ├── val.csv             # Cleaned validation set for hyperparameter tuning (15%)
    └── test.csv            # Cleaned test set for final evaluation only (15%)

Cleaning Pipeline (Shared_Notebook.ipynb)
Light Normalization: Decoded HTML entities and collapsed extra whitespace while keeping original casing and punctuation for Transformer models.

Length Filtering: Removed texts shorter than 5 words (3 empty responses and 2 non-answers such as "Hello").

Artifact Removal: Filtered out 33 ChatGPT rate-limit/network error messages so models cannot exploit them as shortcuts.

Deduplication & Integrity Check: Removed exact duplicate texts and verified zero label conflicts across identical texts.

Result: Reduced from 2,585 raw answers to 2,545 clean samples (1,244 Human 0 | 1,301 AI 1).

### Question-Grouped Split (`seed = 42`)
Split **by `question_id`** using `GroupShuffleSplit` so all answers to a given question appear in only one set:

| Split | Rows | Unique Questions | Human (`0`) | AI (`1`) |
|---|---:|---:|---:|---:|
| **Train** | 1,782 | 873 | 869 | 913 |
| **Validation** | 382 | 187 | 187 | 195 |
| **Test** | 381 | 188 | 188 | 193 |
| **Total** | **2,545** | **1,248** | **1,244** | **1,301** |

### Processed Columns & Quick Load
Each CSV in `data/processed/` contains `question_id`, `text` (for Transformers), `text_baseline` (stopwords removed, for TF-IDF only), and `label` (`0` = Human, `1` = AI):

    import pandas as pd

    BASE = "https://raw.githubusercontent.com/AlaaNasser-tech/Ai-vs-Human-text-detection-NLP/main/data/processed"
    train = pd.read_csv(f"{BASE}/train.csv")
    val = pd.read_csv(f"{BASE}/val.csv")
    test = pd.read_csv(f"{BASE}/test.csv")

---

## Team Roles & Pipeline Ownership

| Role | Member | Responsibilities & Deliverables |
|---|---|---|
| **Role 1** | **Alaa Nasser** (`@AlaaNasser-tech`) | Data loading, cleaning, leakage-free splitting (`Shared_Notebook.ipynb`), and **DistilBERT** (`DistilBERT.ipynb`) |
| **Role 2** | **Eman Emad** (`@emademan210-png`) | Repository setup, EDA, TF-IDF baseline (`Shared_Notebook.ipynb`), and **RoBERTa** (`RoBERTa.ipynb`) |
| **Role 3** | **Esraa Sabry** (`@esraasabry897-ctrl`) | **BERT-base** (`BERT-base.ipynb`), final model comparison charts, and post-training **Quantization** |
| **Role 4** | **Ehdaa Mohamed** (`@ehdaam675-eng`) | **DeBERTa-v3** (`DeBERTa.ipynb`), comparison audit, **LIME/SHAP Explainability**, and Error Analysis |
| **Role 5** | **Rawda Ali** (`@r01126652872-lab`) | **ELECTRA** (`ELECTRA.ipynb`), **FastAPI Backend**, `requirements.txt`, and final documentation |
| **Role 6** | **Rawan Mohamed** (`@Rony-Mo14`) | **MiniLM** (`MiniLM.ipynb`) and real-time **Gradio UI** connected to FastAPI |

Shared Google Drive Folder (Processed Data): https://drive.google.com/drive/folders/1NxPAU88OANKSWLqBii8Syx1s9wb2tr5K?usp=sharing
