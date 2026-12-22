import os
from contextlib import asynccontextmanager
from typing import Optional

import torch
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from tokenizers import Tokenizer as RawFastTokenizer
from transformers import AutoTokenizer, AutoModelForSequenceClassification
from fastapi.middleware.cors import CORSMiddleware


# --------------------------------------------------
# 1. Models configuration
# --------------------------------------------------
# To add another model later (BERT, RoBERTa, DeBERTa), just add one entry here
# and put its saved folder inside ./models/

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

MODEL_REGISTRY = {
    "electra": {
        "display_name": "ELECTRA-small",
        "path": os.getenv(
            "ELECTRA_MODEL_PATH",
            os.path.join(BASE_DIR, "models", "ELECTRA"),
        ),
    },
    "distilbert": {
        "display_name": "DistilBERT",
        "path": os.getenv(
            "DISTILBERT_MODEL_PATH",
            os.path.join(BASE_DIR, "models", "distilbert"),
        ),
    },
    "bert": {
        "display_name": "BERT-base",
        "path": os.getenv(
            "BERT_MODEL_PATH",
            os.path.join(BASE_DIR, "models", "BERT"),
        ),
    },
    "deberta": {
        "display_name": "DeBERTa",
        "path": os.getenv(
            "DEBERTA_MODEL_PATH",
            os.path.join(BASE_DIR, "models", "deberta"),
        ),
    },
    "minilm": {
        "display_name": "MiniLM",
        "path": os.getenv(
            "MINILM_MODEL_PATH",
            os.path.join(BASE_DIR, "models", "minilm"),
        ),
    },
    "roberta": {
        "display_name": "RoBERTa-base",
        "path": os.getenv(
            "ROBERTA_MODEL_PATH",
            os.path.join(BASE_DIR, "models", "roberta"),
        ),
    },
}
DEFAULT_MODEL = "minilm"
MAX_LENGTH = 384

# Label order used during training: 0 = Human, 1 = AI
LABELS = {0: "Human", 1: "AI"}

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

# Loaded models live here: {"electra": {"tokenizer": ..., "model": ...}, ...}
loaded_models = {}



# --------------------------------------------------
# 2. Tokenizer loading (with a safe fallback)
# --------------------------------------------------

class RawTokenizer:
    """
    Fallback tokenizer that reads tokenizer.json directly with the
    `tokenizers` library. It is used only if AutoTokenizer fails because of
    a transformers/tokenizers version mismatch. It gives the same token ids.
    """

    def __init__(self, tokenizer_file):
        self._tok = RawFastTokenizer.from_file(tokenizer_file)

    def __call__(self, text, return_tensors="pt", truncation=True, max_length=512):
        if truncation:
            self._tok.enable_truncation(max_length=max_length)
        enc = self._tok.encode(text)
        return {
            "input_ids": torch.tensor([enc.ids], dtype=torch.long),
            "attention_mask": torch.tensor([enc.attention_mask], dtype=torch.long),
        }


def load_tokenizer(path):
    try:
        return AutoTokenizer.from_pretrained(path)
    except Exception as error:
        tokenizer_file = os.path.join(path, "tokenizer.json")
        if not os.path.isfile(tokenizer_file):
            raise
        print(f"[WARNING] AutoTokenizer failed for {path}: {error}")
        print("[WARNING] Using tokenizer.json directly instead.")
        return RawTokenizer(tokenizer_file)


# --------------------------------------------------
# 3. Load all models once when the API starts
# --------------------------------------------------

@asynccontextmanager
async def lifespan(app: FastAPI):
    for key, cfg in MODEL_REGISTRY.items():
        path = cfg["path"]

        if not os.path.isdir(path):
            print(f"[WARNING] Folder for '{key}' not found: {path} (skipped)")
            continue

        # A broken model is skipped so the other models keep working
        try:
            tokenizer = load_tokenizer(path)
            model = AutoModelForSequenceClassification.from_pretrained(path)
            model.to(device)
            model.eval()
        except Exception as error:
            print(f"[WARNING] Failed to load '{key}' (skipped): {error}")
            continue

        loaded_models[key] = {"tokenizer": tokenizer, "model": model}
        print(f"{cfg['display_name']} loaded successfully on {device}")

    if not loaded_models:
        raise RuntimeError("No models were loaded. Check the model folders.")

    yield

    # Release model resources when API stops
    loaded_models.clear()


# --------------------------------------------------
# 4. Create FastAPI application
# --------------------------------------------------

app = FastAPI(
    title="AI vs Human Text Detection API",
    description=(
        "Predict whether a text is Human-written or AI-generated. "
        "The user can choose which model to use: "
        + ", ".join(cfg["display_name"] for cfg in MODEL_REGISTRY.values())
        + "."
    ),
    version="2.0.0",
    lifespan=lifespan,
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5173",
        "http://localhost:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --------------------------------------------------
# 5. Request format
# --------------------------------------------------

class PredictionRequest(BaseModel):
    text: str = Field(
        min_length=1,
        max_length=10000,
        description="Text to classify",
    )
    model: Optional[str] = Field(
        default=DEFAULT_MODEL,
        description="Model to use: " + ", ".join(MODEL_REGISTRY),
    )


# --------------------------------------------------
# 6. Home endpoint
# --------------------------------------------------

@app.get("/")
def home():
    return {
        "message": "AI vs Human Detection API is running",
        "available_models": list(loaded_models.keys()),
        "default_model": DEFAULT_MODEL,
    }


# --------------------------------------------------
# 7. Health endpoint
# --------------------------------------------------

@app.get("/health")
def health():
    return {
        "status": "healthy" if loaded_models else "not_ready",
        "models_loaded": list(loaded_models.keys()),
        "device": str(device),
    }


# --------------------------------------------------
# 8. List models endpoint
# --------------------------------------------------

@app.get("/models")
def list_models():
    return {
        "default_model": DEFAULT_MODEL,
        "models": [
            {"name": key, "display_name": MODEL_REGISTRY[key]["display_name"]}
            for key in loaded_models
        ],
    }


# --------------------------------------------------
# 9. Prediction endpoint
# --------------------------------------------------

@app.post("/predict")
def predict(request: PredictionRequest):

    if not loaded_models:
        raise HTTPException(
            status_code=503,
            detail="Models are not loaded yet.",
        )

    model_name = (request.model or DEFAULT_MODEL).strip().lower()

    if model_name not in loaded_models:
        raise HTTPException(
            status_code=400,
            detail=(
                f"Unknown model '{request.model}'. "
                f"Available models: {list(loaded_models.keys())}"
            ),
        )

    text = request.text.strip()

    if not text:
        raise HTTPException(
            status_code=422,
            detail="Text cannot be empty.",
        )

    tokenizer = loaded_models[model_name]["tokenizer"]
    model = loaded_models[model_name]["model"]

    try:
        inputs = tokenizer(
            text,
            return_tensors="pt",
            truncation=True,
            max_length=MAX_LENGTH,
        )

        # DistilBERT does not use token_type_ids, so drop them if present
        if model.config.model_type == "distilbert":
            inputs.pop("token_type_ids", None)

        inputs = {key: value.to(device) for key, value in inputs.items()}

        with torch.inference_mode():
            outputs = model(**inputs)

        probabilities = torch.softmax(outputs.logits, dim=-1)[0]

        predicted_class = int(torch.argmax(probabilities).item())
        prediction = LABELS[predicted_class]
        confidence = float(probabilities[predicted_class].item())

        return {
            "model": model_name,
            "prediction": prediction,
            "confidence": round(confidence, 6),
            "probabilities": {
                "Human": round(float(probabilities[0].item()), 6),
                "AI": round(float(probabilities[1].item()), 6),
            },
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Prediction failed: {str(error)}",
        )