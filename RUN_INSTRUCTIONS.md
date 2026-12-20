
# Project Run Instructions

## 1. Requirements

- Python installed.
- Project dependencies.
- Trained ELECTRA-Small model.

## 2. Navigate to Backend

```bash
cd backend
```

## 3. Activate Virtual Environment

Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

## 4. Install Dependencies

```bash
pip install -r requirements.txt
```

## 5. Start FastAPI Server

```bash
uvicorn app:app --reload
```

## 6. Access the API

- API Home: http://127.0.0.1:8000/
- Health Check: http://127.0.0.1:8000/health
- Swagger Documentation: http://127.0.0.1:8000/docs

## 7. Stop the Server

Press `CTRL + C` in the terminal.
