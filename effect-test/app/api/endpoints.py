from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from fastapi.responses import Response
from celery.result import AsyncResult

from app.core.celery_app import celery_app
from app.tasks.worker import run_testing_pipeline
from app.engine.decrypt import encrypt
# from app.engine.encoder import get_encoder
# from app.engine.decoder import get_decoder

from app.effects import BaseEffect
import json
from PIL import Image
import io
import numpy as np
import base64
import cv2

router = APIRouter()

@router.post("/embed")
async def embed_image(
    image: UploadFile = File(...),
    encrypted_payload: str = Form(...),
    effect_type: str = Form(...)
):
    image_bytes = await image.read()

    img = Image.open(io.BytesIO(image_bytes)).convert("RGBA")
    img_np = np.array(img)

    payload_bytes = base64.b64decode(encrypted_payload)
    # encoder = get_encoder(effect_type)

    # stego_np = encoder.encode(img_np, payload_bytes)

    effect_cls = BaseEffect.get_effect(effect_type)
    effect = effect_cls()
    stego_np = effect.encode(img_np, payload_bytes)

    stego_img = Image.fromarray(stego_np, "RGBA")
    output_buffer = io.BytesIO()
    stego_img.save(output_buffer, format="PNG")

    encoded_img = output_buffer.getvalue()

    return Response(content=encoded_img, media_type="image/png")

@router.post("/extract")
async def extract_image(
    image: UploadFile = File(...),
    effect_type: str = Form(...)
):
    image_bytes = await image.read()

    img = Image.open(io.BytesIO(image_bytes)).convert("RGBA")
    img_np = np.array(img)

    # decoder = get_decoder(effect_type)

    # extracted_bytes = decoder.decode(img_np)

    effect_cls = BaseEffect.get_effect(effect_type)
    effect = effect_cls()
    extracted_bytes = effect.decode(img_np)

    return Response(content=bytes(extracted_bytes), media_type="application/octet-stream")

@router.post("/test")
async def start_test(
    image: UploadFile = File(...),
    plain_payload: str = Form(...),
    # stego_image: UploadFile = File(...),
    # expected_payload: str = Form(...),
    effect_type: str = Form(...),
    attacks: str = Form(...)
):
    image_bytes = await image.read()
    
    img = Image.open(io.BytesIO(image_bytes)).convert("RGBA")
    img_np = np.array(img)

    encrypted_payload = encrypt(plain_payload)
    encoded_payload = base64.b64encode(encrypted_payload)

    payload_bytes = base64.b64decode(encoded_payload)
    # encoder = get_encoder(effect_type)

    # stego_np = encoder.encode(img_np, payload_bytes)

    effect_cls = BaseEffect.get_effect(effect_type)
    effect = effect_cls()
    stego_np = effect.encode(img_np, payload_bytes)

    stego_img = Image.fromarray(stego_np, "RGBA")
    output_buffer = io.BytesIO()
    stego_img.save(output_buffer, format="PNG")

    encoded_img = output_buffer.getvalue()
    
    # if stego_image.content_type not in ["image/jpeg", "image/png"]:
    #     raise HTTPException(status_code=400, detail="Invalid stego image format.")

    try:
        selected_attacks = json.loads(attacks)
    except json.JSONDecodeError:
        raise HTTPException(status_code=400, detail="Invalid attacks configuration")
    
    # stego_bytes = await stego_image.read()

    task = run_testing_pipeline.delay(
        encoded_img,
        encrypted_payload,
        plain_payload,
        effect_type,
        selected_attacks
    )

    return {"task_id": task.id, "status": "Task enqueued"}

@router.get("/test/status/{task_id}")
async def get_task_status(task_id: str):
    task = AsyncResult(task_id, app=celery_app)

    match task.state:
        case 'PENDING':
            return {"state": task.state, "status": "Waiting in queue..."}
        case 'FAILURE':
            return {"state": task.state, "error": str(task.info)}
        case 'SUCCESS':
            return {"state": task.state, "result": task.result}
        case _:
            return {"state": task.state}

    