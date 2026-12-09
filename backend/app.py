
import os
from contextlib import asynccontextmanager

import torch
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from transformers import AutoTokenizer, AutoModelForSequenceClassification


# --------------------------------------------------
# 1. Model configuration
# --------------------------------------------------

MODEL_PATH = os.getenv(
    "ELECTRA_MODEL_PATH",
    os.path.join(os.path.dirname(__file__), "models", "ELECTRA")
)

MAX_LENGTH = 384

tokenizer = None
model = None
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")


# --------------------------------------------------
# 2. Load model when API starts
# --------------------------------------------------

@asynccontextmanager
async def lifespan(app: FastAPI):
    global tokenizer, model

    if not os.path.isdir(MODEL_PATH):
        raise RuntimeError(
            f"Model folder was not found: {MODEL_PATH}"
        )

    tokenizer = AutoTokenizer.from_pretrained(MODEL_PATH)

    model = AutoModelForSequenceClassification.from_pretrained(
        MODEL_PATH
    )

    model.to(device)
    model.eval()

    print(f"ELECTRA loaded successfully on {device}")

    yield

    # Release model resources when API stops
    model = None
    tokenizer = None


# --------------------------------------------------
# 3. Create FastAPI application
# --------------------------------------------------

app = FastAPI(
    title="AI vs Human Text Detection API",
    description="Predict whether a text is Human-written or AI-generated using ELECTRA-small.",
    version="1.0.0",
    lifespan=lifespan
)


# --------------------------------------------------
# 4. Request format
# --------------------------------------------------

class PredictionRequest(BaseModel):
    text: str = Field(
        min_length=1,
        max_length=10000,
        description="Text to classify"
    )


# --------------------------------------------------
# 5. Home endpoint
# --------------------------------------------------

@app.get("/")
def home():
    return {
        "message": "AI vs Human Detection API is running",
        "model": "ELECTRA-small"
    }


# --------------------------------------------------
# 6. Health endpoint
# --------------------------------------------------

@app.get("/health")
def health():
    return {
        "status": "healthy" if model is not None else "not_ready",
        "model_loaded": model is not None,
        "device": str(device)
    }


# --------------------------------------------------
# 7. Prediction endpoint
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
            status_code=422,
            detail="Text cannot be empty."
        )

    try:
        inputs = tokenizer(
            text,
            return_tensors="pt",
            truncation=True,
            max_length=MAX_LENGTH
        )

        inputs = {
            key: value.to(device)
            for key, value in inputs.items()
        }

        with torch.inference_mode():
            outputs = model(**inputs)

        probabilities = torch.softmax(
            outputs.logits,
            dim=-1
        )[0]

        predicted_class = int(
            torch.argmax(probabilities).item()
        )

        id2label = model.config.id2label

        prediction = id2label.get(
            predicted_class,
            id2label.get(str(predicted_class), str(predicted_class))
        )

        confidence = float(
            probabilities[predicted_class].item()
        )

        return {
            "prediction": prediction,
            "confidence": round(confidence, 6),
            "probabilities": {
                "Human": round(float(probabilities[0].item()), 6),
                "AI": round(float(probabilities[1].item()), 6)
            }
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Prediction failed: {str(error)}"
        )
