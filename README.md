# Ai-vs-Human-text-detection-NLP

An end-to-end NLP team project for detecting AI-generated vs. human-written text using 6 fine-tuned Hugging Face transformers (DistilBERT, RoBERTa, BERT, DeBERTa-v3, ELECTRA, MiniLM) compared against a TF-IDF baseline, with LIME/SHAP explainability, quantization, and a real-time FastAPI + Gradio app.

The project focuses on the **HC3 (`medicine`)** domain subset with leakage-free question-grouped splitting (`seed = 42`) so all six team members train and evaluate under a clear, consistent workflow.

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

# Data

### Original dataset
- **HC3 (Human ChatGPT Comparison Corpus):** https://huggingface.co/datasets/Hello-SimpleAI/HC3
- **Subset used:** `medicine`. We used one subset to keep training of six models feasible on Colab, and documented it so it differs from other teams.
- **Shared Google Drive Folder (Processed Data):** https://drive.google.com/drive/folders/1NxPAU88OANKSWLqBii8Syx1s9wb2tr5K?usp=sharing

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
| :--- | :---: | :---: | :---: | :---: |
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
BASE = "[https://raw.githubusercontent.com/AlaaNasser-tech/Ai-vs-Human-text-detection-NLP/main/data/processed](https://raw.githubusercontent.com/AlaaNasser-tech/Ai-vs-Human-text-detection-NLP/main/data/processed)"
train = pd.read_csv(f"{BASE}/train.csv")
val = pd.read_csv(f"{BASE}/val.csv")
test = pd.read_csv(f"{BASE}/test.csv")
```

# Team Roles

| Role | Member | Responsibilities |
| :--- | :--- | :--- |
| **Role 1** | **Alaa Nasser** (@AlaaNasser-tech) | Data loading, cleaning, grouped split (`Shared_Notebook.ipynb`), and **DistilBERT** (`DistilBERT.ipynb`) |
| **Role 2** | **Eman Emad** (@emademan210-png) | Repository setup, EDA, TF-IDF baseline (`Shared_Notebook.ipynb`), and **RoBERTa** (`RoBERTa.ipynb`) |
| **Role 3** | **Esraa Sabry** (@esraasabry897-ctrl) | **BERT-base** (`BERT-base.ipynb`), model comparison charts, and **Quantization** |
| **Role 4** | **Ehdaa Mohamed** (@ehdaam675-eng) | **DeBERTa-v3** (`DeBERTa.ipynb`), comparison audit, **LIME/SHAP Explainability**, and Error Analysis |
| **Role 5** | **Rawda Ali** (@r01126652872-lab) | **ELECTRA** (`ELECTRA.ipynb`), **FastAPI Backend**, `requirements.txt`, and final documentation |
| **Role 6** | **Rawan Mohamed** (@Rony-Mo14) | **MiniLM** (`MiniLM.ipynb`) and real-time **Gradio UI** connected to FastAPI |

---

# Models Overview

All models were trained and evaluated on the **same question-grouped split** (`seed = 42`) and tested on the held-out **test set of 381 texts** (188 Human, 193 AI).

1. **TF-IDF + Logistic Regression (Baseline)** — classical NLP benchmark trained on `text_baseline` (stopwords removed).
2. **DistilBERT** — distilled, lightweight transformer for fast fine-tuning and inference.
3. **RoBERTa** — robustly optimized BERT pretraining approach (FP32 on Tesla T4).
4. **BERT-base** — standard bidirectional encoder transformer baseline.
5. **DeBERTa-v3-small** — disentangled attention transformer with enhanced decoding (FP32 on Tesla T4).
6. **ELECTRA-small** — compact replaced-token-detection transformer with minimal disk footprint.
7. **MiniLM (`MiniLM-L12-H384`)** — compact 12-layer distilled transformer optimized for speed and low memory usage.

---

# Model Evaluation & Comparison

All reported metrics were audited against each model's exported confusion matrix on the exact same 381 test samples.

| Model | Accuracy | Precision | Recall | F1-score | Errors /381 | Training Time (s) | Inference Time (s, 381 texts) | Inference (ms/text) | Model Size (MiB) | Device |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **TF-IDF + LogReg (Baseline)** | 0.9948 | 1.0000 | 0.9896 | 0.9948 | 2 | 0.0 | 0.04 | 0.10 | 0.4 | CPU |
| **DistilBERT** | **1.0000** | **1.0000** | **1.0000** | **1.0000** | **0** | 49.6 | 3.61 | 9.49 | 256.1 | Tesla T4 |
| **RoBERTa** | **1.0000** | **1.0000** | **1.0000** | **1.0000** | **0** | 315.7 | 1.96 | 5.14 | 478.9 | Tesla T4 (FP32) |
| **BERT-base** | 0.9974 | 0.9948 | 1.0000 | 0.9974 | 1 | 163.4 | 8.58 | 22.52 | 418.4 | CUDA GPU (type not recorded) |
| **DeBERTa-v3-small** | **1.0000** | **1.0000** | **1.0000** | **1.0000** | **0** | 97.6 | 5.65 | 14.82 | 549.3 | Tesla T4 (FP32) |
| **ELECTRA-small** | 0.9974 | 0.9948 | 1.0000 | 0.9974 | 1 | 50.3 | 1.11 | 2.90 | 52.6 | not recorded |
| **MiniLM** | **1.0000** | **1.0000** | **1.0000** | **1.0000** | **0** | 75.7 | **0.93** | **2.44** | **128.0** | CUDA GPU (type not recorded) |

### Best Model Selection
Four transformer models achieved **100% accuracy (0 errors / 381)** on the test set: **DistilBERT**, **RoBERTa**, **DeBERTa-v3-small**, and **MiniLM**.

When balancing **accuracy, inference latency, and model size** for real-time deployment:
- **Best Overall for Deployment: `MiniLM` (`MiniLM-L12-H384`)** — achieves **1.0000 F1 / 0 errors**, the **fastest transformer inference (0.93 s total, 2.44 ms/text)**, and the **smallest footprint among the 100%-accurate models (128.0 MiB)**.
- **Fastest Transformer to Train:** **DistilBERT** (**49.6 s** training time, 0 errors, 256.1 MiB).
- **Smallest Transformer Overall:** **ELECTRA-small** (**52.6 MiB**, 2.90 ms/text, 1 error / 381).
- **Classical Baseline:** **TF-IDF + LogReg** is remarkably strong (**0.9948 accuracy, 2 errors / 381**) at **0.4 MiB** and **0.10 ms/text** on CPU.

### Key Outputs & Visuals
Generated in the comparison notebook (`final_outputs/`):
- `final_comparison_table.csv` — full metrics table across all 7 models.
- `confusion_matrices_all_models.png` — side-by-side confusion matrices for all models.
- Individual confusion matrix PNGs per model for documentation and presentation.

---

# Key Findings & Limitations

- **Style & length shortcuts:** In the raw HC3 `medicine` subset, ChatGPT answers are substantially longer than human answers (mean **186.4** words vs. **82.2** words), and human answers frequently contain greetings and doctor signatures. Models can leverage these stylistic cues, which explains why even the TF-IDF baseline achieved 99.48% accuracy.
- **Single-domain scope:** All experiments were run on the `medicine` subset of HC3 to make fine-tuning 6 transformers feasible on Google Colab. Cross-domain generalization (e.g., finance, law, open QA) should be evaluated in future work.

---

# Explainability, Error Analysis & Quantization

- **Explainability (LIME / SHAP):** Highlights the specific tokens and phrases pushing a prediction toward **Human (`0`)** or **AI (`1`)**, improving transparency and helping verify whether predictions rely on content vs. style shortcuts (e.g., greetings, formatting).
- **Error Analysis:** Inspects the few misclassified samples (e.g., 2 errors in TF-IDF + LogReg, 1 error each in BERT-base and ELECTRA-small) to understand edge cases.
- **Quantization:** Compresses the selected model to reduce disk size and speed up CPU/edge inference while monitoring accuracy preservation.

---

# Deployment: FastAPI Backend & Gradio UI

- **FastAPI Backend (Role 5 — Rawda Ali):** Serves the selected fine-tuned transformer model through a REST API for real-time inference, accepting raw input text and returning the predicted class (`Human` vs. `AI`) and confidence score.
- **Gradio UI (Role 6 — Rawan Mohamed):** Provides an interactive web interface connected to the FastAPI backend so users can paste any text and get instant AI vs. Human detection results.

---

# Repository Structure

```text
Ai-vs-Human-text-detection-NLP/
├── data/
│   ├── raw/
│   │   └── medicine.jsonl           # original HC3 medicine dataset
│   └── processed/
│       ├── train.csv                # 1782 rows (873 questions)
│       ├── val.csv                  # 382 rows (187 questions)
│       └── test.csv                 # 381 rows (188 questions)
├── notebooks/
│   ├── Shared_Notebook.ipynb        # cleaning, grouped split, leakage checks, baseline
│   ├── DistilBERT.ipynb
│   ├── RoBERTa.ipynb
│   ├── BERT-base.ipynb
│   ├── DeBERTa.ipynb
│   ├── ELECTRA.ipynb
│   └── MiniLM.ipynb
├── results_collected/               # exported JSON/CSV metrics & confusion matrices
├── final_outputs/                   # comparison table & confusion matrix charts
├── app/                             # FastAPI backend & Gradio UI
├── requirements.txt
└── README.md
```

---

# How to Run

### 1. Clone the repository & install dependencies

.
.

```bash
git clone [https://github.com/AlaaNasser-tech/Ai-vs-Human-text-detection-NLP.git](https://github.com/AlaaNasser-tech/Ai-vs-Human-text-detection-NLP.git)
cd Ai-vs-Human-text-detection-NLP
pip install -r requirements.txt
```

### 2. Run the FastAPI backend
```bash
uvicorn app.main:app --reload
```

### 3. Launch the Gradio UI
```bash
python app/ui.py
```

---

# License & Acknowledgments
.

- Dataset: [Hello-SimpleAI/HC3](https://huggingface.co/datasets/Hello-SimpleAI/HC3) (`medicine` subset).
- Models & tokenizers powered by [Hugging Face Transformers](https://huggingface.co/docs/transformers). .
