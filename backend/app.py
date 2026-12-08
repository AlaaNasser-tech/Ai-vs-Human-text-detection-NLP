
import os
from contextlib import asynccontextmanager

import torch
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from transformers import AutoTokenizer, AutoModelForSequenceClassification


# --------------------------------------------------
# 1. Model Configuration
# --------------------------------------------------

MODEL_PATH = os.getenv(
    "ELECTRA_MODEL_PATH",
    os.path.join(os.path.dirname(__file__), "models", "ELECTRA")
)

MAX_LENGTH = 384

tokenizer = None
model = None

device = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)


# --------------------------------------------------
# 2. Load Model When API Starts
# --------------------------------------------------

@asynccontextmanager
async def lifespan(app: FastAPI):

    global tokenizer, model

    if not os.path.isdir(MODEL_PATH):
        raise RuntimeError(
            f"Model directory not found: {MODEL_PATH}"
        )

    tokenizer = AutoTokenizer.from_pretrained(
        MODEL_PATH,
        local_files_only=True
    )

    model = AutoModelForSequenceClassification.from_pretrained(
        MODEL_PATH,
        local_files_only=True
    )

    model.to(device)
    model.eval()

    print("ELECTRA model loaded successfully!")
    print(f"Running on: {device}")

    yield

    print("ELECTRA API is shutting down.")


# --------------------------------------------------
# 3. Create FastAPI Application
# --------------------------------------------------

app = FastAPI(
    title="ELECTRA AI Text Detection API",
    description="API for detecting Human-written and AI-generated text.",
    version="1.0.0",
    lifespan=lifespan
)


# --------------------------------------------------
# 4. Prediction Request Schema
# --------------------------------------------------

class PredictionRequest(BaseModel):

    text: str = Field(
        ...,
        min_length=1,
        description="Text to classify as Human or AI"
    )


# --------------------------------------------------
# 5. Home Endpoint
# --------------------------------------------------

@app.get("/")
def home():

    return {
        "message": "ELECTRA AI Detection API is running"
    }


# --------------------------------------------------
# 6. Health Endpoint
# --------------------------------------------------

@app.get("/health")
def health():

    return {
        "status": "healthy" if model is not None else "not ready",
        "model_loaded": model is not None,
        "device": str(device)
    }


# --------------------------------------------------
# 7. Prediction Endpoint
# --------------------------------------------------

@app.post("/predict")
def predict(request: PredictionRequest):

    if model is None or tokenizer is None:
        raise HTTPException(
            status_code=503,
            detail="Model is not loaded yet."
        )

    text = request.text.strip()

    if not text:
        raise HTTPException(
            status_code=400,
            detail="Text cannot be empty."
        )

    try:

        inputs = tokenizer(
            text,
            max_length=MAX_LENGTH,
            truncation=True,
            padding="max_length",
            return_tensors="pt"
        )

        inputs = {
            key: value.to(device)
            for key, value in inputs.items()
        }

        with torch.no_grad():

            outputs = model(**inputs)

            probabilities = torch.softmax(
                outputs.logits,
                dim=1
            )

            predicted_class = torch.argmax(
                probabilities,
                dim=1
            ).item()

        labels = {
            0: "Human",
            1: "AI"
        }

        prediction = labels[predicted_class]

        confidence = probabilities[0][predicted_class].item()

        return {
            "prediction": prediction,
            "confidence": round(confidence, 4),
            "confidence_percent": round(confidence * 100, 2),
            "probabilities": {
                "Human": round(probabilities[0][0].item(), 4),
                "AI": round(probabilities[0][1].item(), 4)
            }
        }

    except Exception as e:

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
