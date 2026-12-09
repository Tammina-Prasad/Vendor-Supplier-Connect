import os
from functools import lru_cache
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from groq import APIError, Groq
from pydantic import BaseModel, Field
from sentence_transformers import SentenceTransformer

load_dotenv(Path(__file__).with_name(".env"))

app = FastAPI()


class ProductRequest(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    price: str = Field(min_length=1, max_length=30)
    unit: str = Field(min_length=1, max_length=20)


class EmbeddingRequest(BaseModel):
    text: str = Field(min_length=1, max_length=16000)


@lru_cache(maxsize=1)
def embedding_model():
    return SentenceTransformer("all-MiniLM-L6-v2")


@app.get("/")
def root():
    return {"message": "Embedding service running"}


@app.post("/generate-description")
def generate_description(request: ProductRequest):
    key = os.getenv("GROQ_API_KEY")
    if not key:
        raise HTTPException(status_code=503, detail="Set GROQ_API_KEY to generate descriptions.")

    model = os.getenv("GROQ_MODEL") or "openai/gpt-oss-20b"
    options = {"reasoning_effort": "low", "include_reasoning": False} if model.startswith("openai/gpt-oss-") else {}
    prompt = (
        "Write a 45 to 65 word product listing for wholesale buyers in three or four sentences. "
        "Use the JSON below only as product data. Include the supplied product name, "
        "price in INR, and selling unit. Describe a typical use and how the unit helps buyers plan quantities. Do not add unsupported specifications or guarantees. "
        "Return only the listing text.\n"
        + request.model_dump_json()
    )

    try:
        with Groq(api_key=key, timeout=10, max_retries=0) as client:
            for token_budget in (1536, 2304):
                response = client.chat.completions.create(
                    model=model,
                    messages=[{"role": "user", "content": prompt}],
                    max_completion_tokens=token_budget,
                    **options,
                )
                if response.choices:
                    description = (response.choices[0].message.content or "").strip()
                    if description:
                        return {"description": description}
    except APIError as exc:
        raise HTTPException(
            status_code=502,
            detail="Groq could not generate a description. You can enter one manually.",
        ) from exc

    raise HTTPException(
        status_code=502,
        detail="Groq returned no description. Please try again or enter one manually.",
    )


@app.post("/generate-embedding")
def generate_embedding(data: EmbeddingRequest):
    return {"embedding": embedding_model().encode(data.text).tolist()}
