import json
import os
import re
import time
from typing import List, Optional
import yt_dlp
from google import genai
from pydantic import BaseModel

# 1. Configura tu API Key de Gemini
API_KEY = os.getenv("GEMINI_API_KEY")
client = genai.Client()

# 2. Definimos la estructura exacta del JSON que queremos para tu web React
class Receta(BaseModel):
    titulo: str
    descripcion_corta: str
    ingredientes: List[str]
    pasos: List[str]
    tiempo_estimado: Optional[str]
    categoria: str  # Ej: Postre, Pasta, Carne, Saludable, Rápida...
    imagen_url: str
    link_original: str
    plataforma: str  # "YouTube" o "Facebook"
    es_favorito: bool = False

def extraer_urls_telegram(ruta_json: str) -> List[str]:
    """Lee el result.json de Telegram y saca todos los enlaces de YouTube y Facebook."""
    with open(ruta_json, "r", encoding="utf-8") as f:
        datos = json.load(f)

    urls = []
    patron = re.compile(r"(https?://(?:www\.|m\.)?(?:youtube\.com|youtu\.be|facebook\.com|fb\.watch)[^\s\"']+)")

    for mensaje in datos.get("messages", []):
        texto = mensaje.get("text", "")
        # En Telegram el texto a veces es una lista de strings y diccionarios
        if isinstance(texto, list):
            texto_plano = "".join(
                item if isinstance(item, str) else item.get("text", "")
                for item in texto
            )
        else:
            texto_plano = str(texto)

        encontrados = patron.findall(texto_plano)
        for url in encontrados:
            if url not in urls:
                urls.append(url)

    return urls

def obtener_info_video(url: str) -> dict:
    """Usa yt-dlp para sacar título, descripción, miniatura y subtítulos sin bajar el vídeo."""
    opciones = {
        "skip_download": True,
        "writesubtitles": True,
        "writeautomaticsub": True,
        "subtitleslangs": ["es", "en"],
        "quiet": True,
        "no_warnings": True,
    }
    with yt_dlp.YoutubeDL(opciones) as ydl:
        info = ydl.extract_info(url, download=False)
        return {
            "titulo_bruto": info.get("title", ""),
            "descripcion": info.get("description", ""),
            "imagen": info.get("thumbnail", ""),
            "plataforma": "YouTube" if "youtu" in url else "Facebook",
        }

def estructurar_con_ia(url: str, metadatos: dict) -> dict:
    """Envía los datos del vídeo a Gemini y fuerza que devuelva el esquema JSON de Receta."""
    prompt = f"""
    Analiza la información de este vídeo de cocina y extrae la receta estructurada en español.
    Si falta algún detalle en la descripción (como los pasos exactos), dedúcelos de forma lógica según los ingredientes y el título.

    URL: {url}
    Plataforma: {metadatos['plataforma']}
    Título original: {metadatos['titulo_bruto']}
    Descripción del post: {metadatos['descripcion']}
    URL de imagen: {metadatos['imagen']}
    """

    respuesta = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prompt,
        config={
            "response_mime_type": "application/json",
            "response_schema": Receta,
        },
    )
    return json.loads(respuesta.text)

def main():
    urls = extraer_urls_telegram("result.json")
    print(f"Se han encontrado {len(urls)} enlaces de recetas en Telegram.")

    recetas_finales = []

    # Consejo: Empieza probando con los 5 primeros (urls[:5]) antes de lanzar todos
    for i, url in enumerate(urls[:5], start=1):
        print(f"[{i}/{len(urls[:5])}] Procesando: {url}")
        try:
            metadatos = obtener_info_video(url)
            receta_json = estructurar_con_ia(url, metadatos)
            receta_json["id"] = i  # ID útil para tu CRUD en React
            recetas_finales.append(receta_json)
            time.sleep(2)  # Pausa corta para no saturar peticiones
        except Exception as e:
            print(f"  -> Error con {url}: {e}")

    with open("recetas_limpias.json", "w", encoding="utf-8") as f:
        json.dump(recetas_finales, f, ensure_ascii=False, indent=2)

    print("¡Listo! Archivo 'recetas_limpias.json' generado.")

if __name__ == "__main__":
    main()