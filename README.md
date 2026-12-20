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

## ELECTRA-Small Model

### 1. Model Overview

The ELECTRA-Small model is used to classify text into
two categories: Human-written text and AI-generated text.

The model is based on the pretrained checkpoint:
`google/electra-small-discriminator`.

It is fine-tuned for a binary text classification task.

**Classification Labels:**
- 0: Human-written text
- 1: AI-generated text

### 2. Dataset

The model was trained using the HC3 dataset.

The dataset was divided into three subsets:

| Dataset | Number of Samples |
|---------|------------------:|
| Training | 1782 |
| Validation | 382 |
| Testing | 381 |
| Total | 2545 |

The model uses the following columns:
- `text`: Input text.
- `label`: Target classification label.

### 3. Model Training

The ELECTRA-Small model was fine-tuned using
the Hugging Face Transformers library.

The training process included:
- Loading the pretrained ELECTRA-Small checkpoint.
- Tokenizing the input text.
- Fine-tuning the model for binary classification.
- Evaluating the model on the validation set.
- Selecting the best learning rate based on
  the validation F1-score.
- Evaluating the selected model on the test set.

### 4. Training Configuration

| Parameter | Value |
|-----------|-------|
| Model | ELECTRA-Small |
| Random Seed | 42 |
| Maximum Sequence Length | 384 |
| Number of Epochs | 3 |
| Batch Size | 16 |
| Learning Rates | Two experiments |
| Selection Metric | Validation F1-score |
| Positive Class | AI (Label 1) |


### 5. Evaluation Results

The selected ELECTRA-Small model was evaluated on the
held-out Test dataset containing 381 samples.

The evaluation metrics are:

| Metric | Score |
|--------|------:|
| Accuracy | 0.997375 |
| Precision | 0.994845 |
| Recall | 1.000000 |
| F1-score | 0.997416 |

**Additional Performance Results:**

| Metric | Value |
|--------|------:|
| Best Learning Rate | 2e-5 |
| Training Time | 42.518856 seconds |
| Inference Time | 0.982435 seconds |
| Model Size | 52.616303 MB |

### 6. Confusion Matrix Analysis

The Confusion Matrix shows the following results:

| Actual / Predicted | Human | AI |
|--------------------|------:|---:|
| Human | 187 | 1 |
| AI | 0 | 193 |

**Observations:**
- 187 Human samples were correctly classified.
- 1 Human sample was incorrectly classified as AI.
- 193 AI samples were correctly classified.
- No AI samples were incorrectly classified as Human.

The model achieved 380 correct predictions out of
381 test samples.

### 7. Training History

The second experiment used a learning rate of 3e-5
and was trained for 3 epochs.

| Epoch | Training Loss | Validation Loss | Accuracy | F1-score |
|------:|--------------:|----------------:|---------:|---------:|
| 1 | 0.262300 | 0.186160 | 1.000000 | 1.000000 |
| 2 | 0.094200 | 0.074537 | 1.000000 | 1.000000 |
| 3 | 0.073100 | 0.057856 | 1.000000 | 1.000000 |

The training loss and validation loss decreased
throughout the three epochs, while validation
Accuracy and F1-score remained at 1.000000.



### 8. Learning Rate Comparison

Two learning rates were tested during ELECTRA-Small fine-tuning:

- 2e-5
- 3e-5

Both experiments were trained for 3 epochs.

| Learning Rate | Validation F1 | Training Time |
|---------------|--------------:|--------------:|
| 2e-5 | 1.000000 | 42.52 seconds |
| 3e-5 | 1.000000 | 41.06 seconds |

**Experiment Selection:**

Both experiments achieved the same Validation F1-score
of 1.000000.

The first experiment (2e-5) was selected because
the selection code chooses the first experiment
when both experiments have equal F1-scores.

The selected model was then evaluated on the
held-out Test dataset.


### 9. Model Saving

The best ELECTRA-Small model and its tokenizer
were saved for integration with the FastAPI backend.

**Saved Model Directory:**

`backend/models/ELECTRA/`

The saved directory contains:
- `config.json`
- `model.safetensors`
- `tokenizer.json`
- `tokenizer_config.json`
- `special_tokens_map.json`
- `vocab.txt`

The saved model is loaded by the backend
for making predictions on new text inputs.


## 10. FastAPI Backend

The trained ELECTRA-Small model is integrated into a
FastAPI backend to provide text classification through
REST API endpoints.

The backend loads the saved model and tokenizer
automatically when the application starts.

### 10.1 Model Loading

- Model: ELECTRA-Small
- Model Path: `backend/models/ELECTRA/`
- Maximum Sequence Length: 384
- Device: CUDA GPU if available, otherwise CPU.
- The model is set to evaluation mode using `model.eval()`.

The model is loaded once during application startup
using FastAPI Lifespan.

### 10.2 API Endpoints

The backend provides the following endpoints:

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Check if the API is running. |
| GET | `/health` | Check model loading status and device. |
| POST | `/predict` | Classify input text as Human or AI. |

### 10.3 Prediction Request

The `/predict` endpoint accepts a JSON request
containing the text to classify.

**Request Example:**

```json
{
  "text": "Artificial intelligence is changing the world."
}
```

**Input Validation:**

- Text must not be empty.
- Minimum length: 1 character.
- Maximum length: 10,000 characters.
- Long sequences are truncated to 384 tokens.

### 10.4 Prediction Response

The API returns the predicted class, confidence score,
and probabilities for both classes.

**Response Structure:**

```json
{
  "prediction": "AI",
  "confidence": 0.98,
  "probabilities": {
    "Human": 0.02,
    "AI": 0.98
  }
}
```

The values above are illustrative examples.

### 10.5 Health Check

The `/health` endpoint returns the API status,
whether the model is loaded, and the device being used.

**Example Response:**

```json
{
  "status": "healthy",
  "model_loaded": true,
  "device": "cpu"
}
```

The device value depends on the available hardware.

### 10.6 Swagger API Documentation

FastAPI automatically generates interactive API
documentation using Swagger UI.

The documentation is available at:

`http://127.0.0.1:8000/docs`

Swagger UI allows users to:
- View available API endpoints.
- Test the prediction endpoint.
- Submit JSON requests.
- View API responses.
- Check input validation.

### 10.7 Error Handling

The backend handles different error conditions:

| HTTP Status | Description |
|-------------|-------------|
| 422 | Invalid or empty input. |
| 500 | Prediction processing error. |
| 503 | Model is not loaded. |
