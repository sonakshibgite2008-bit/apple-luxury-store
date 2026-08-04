from fastapi import FastAPI, Request, Form
from fastapi.templating import Jinja2Templates
from fastapi.staticfiles import StaticFiles
from fastapi.responses import RedirectResponse
from pydantic import BaseModel

import json
import os
from pathlib import Path

from dotenv import load_dotenv
from groq import Groq


# =====================================================
# LOAD ENVIRONMENT VARIABLES
# =====================================================

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")

if not GROQ_API_KEY:
    print("WARNING: GROQ_API_KEY not found in .env")


# =====================================================
# GROQ CLIENT
# =====================================================

groq_client = None

if GROQ_API_KEY:

    groq_client = Groq(
        api_key=GROQ_API_KEY
    )


# =====================================================
# APP
# =====================================================

app = FastAPI(
    title="Apple Luxury Store"
)


# =====================================================
# BASE DIRECTORY
# =====================================================

BASE_DIR = Path(__file__).resolve().parent

STATIC_DIR = BASE_DIR / "static"
IMAGES_DIR = STATIC_DIR / "images"
TEMPLATES_DIR = BASE_DIR / "templates"

PRODUCT_FILE = BASE_DIR / "products.json"


# =====================================================
# STATIC FILES
# =====================================================

STATIC_DIR.mkdir(exist_ok=True)

app.mount(
    "/static",
    StaticFiles(
        directory=str(STATIC_DIR)
    ),
    name="static"
)


# =====================================================
# TEMPLATES
# =====================================================

templates = Jinja2Templates(
    directory=str(TEMPLATES_DIR)
)


# =====================================================
# LOAD PRODUCTS
# =====================================================

products = []

try:

    if PRODUCT_FILE.exists():

        with open(
            PRODUCT_FILE,
            "r",
            encoding="utf-8"
        ) as file:

            data = json.load(file)

            if isinstance(data, list):

                products = data

            else:

                print(
                    "ERROR: products.json must contain a JSON list"
                )

    else:

        print(
            f"ERROR: Product file not found: {PRODUCT_FILE}"
        )


except json.JSONDecodeError:

    print(
        "ERROR: products.json contains invalid JSON"
    )


except Exception as e:

    print(
        f"ERROR: Error loading products: {e}"
    )


print(
    f"Products loaded: {len(products)}"
)


# =====================================================
# IMAGE PATH NORMALIZER
# =====================================================

def normalize_image_path(image):

    fallback = (
        "/static/images/fallback/product.png"
    )

    if not image:

        return fallback

    image = str(image).strip()

    if not image:

        return fallback


    # External image URL

    if (
        image.startswith("http://")
        or image.startswith("https://")
    ):

        return image


    # Already correct static path

    if image.startswith("/static/"):

        return image


    # Public-style image path

    if image.startswith("/images/"):

        return "/static" + image


    # Local image filename

    filename = Path(image).name

    local_file = (
        IMAGES_DIR / filename
    )


    if local_file.exists():

        return (
            f"/static/images/{filename}"
        )


    return fallback


# =====================================================
# PREPARE PRODUCTS
# =====================================================

for product in products:

    if isinstance(product, dict):

        product["image"] = normalize_image_path(
            product.get("image")
        )


# =====================================================
# LOGIN PAGE
# =====================================================

@app.get("/login")
async def login_page(
    request: Request
):

    return templates.TemplateResponse(

        request=request,

        name="login.html",

        context={
            "request": request
        }

    )


# =====================================================
# REGISTER PAGE
# =====================================================

@app.get("/register")
async def register_page(
    request: Request
):

    return templates.TemplateResponse(

        request=request,

        name="register.html",

        context={
            "request": request
        }

    )


# =====================================================
# REGISTER SUBMIT
# =====================================================

@app.post("/register")
async def register_user(

    request: Request,

    name: str = Form(...),

    email: str = Form(...),

    password: str = Form(...)

):

    print(
        "REGISTER REQUEST"
    )

    print(
        "Name:",
        name
    )

    print(
        "Email:",
        email
    )


    return RedirectResponse(

        url="/login",

        status_code=303

    )


# =====================================================
# LOGIN SUBMIT
# =====================================================

@app.post("/login")
async def login_user(

    request: Request,

    email: str = Form(...),

    password: str = Form(...)

):

    print(
        "LOGIN REQUEST"
    )

    print(
        "Email:",
        email
    )


    return RedirectResponse(

        url="/",

        status_code=303

    )


# =====================================================
# HOME PAGE
# =====================================================

@app.get("/")
async def home(
    request: Request
):

    return templates.TemplateResponse(

        request=request,

        name="home.html",

        context={

            "request":
                request,

            "products":
                products

        }

    )


# =====================================================
# GET ALL PRODUCTS
# =====================================================

@app.get("/api/products")
async def get_products():

    return products


# =====================================================
# CHECKOUT PAGE
# =====================================================

@app.get("/checkout")
async def checkout(
    request: Request
):

    return templates.TemplateResponse(

        request=request,

        name="checkout.html",

        context={

            "request":
                request

        }

    )


# =====================================================
# GET SINGLE PRODUCT
# =====================================================

@app.get(
    "/api/products/{product_id}"
)
async def get_product(
    product_id: int
):

    for product in products:

        if (

            isinstance(
                product,
                dict
            )

            and

            product.get(
                "id"
            ) == product_id

        ):

            return product


    return {

        "message":
            "Product not found"

    }


# =====================================================
# CHAT REQUEST MODEL
# =====================================================

class ChatRequest(
    BaseModel
):

    message: str


# =====================================================
# AI CHATBOT
# =====================================================

@app.post("/api/chat")
async def chat_with_ai(
    chat_request: ChatRequest
):

    user_message = (
        chat_request.message.strip()
    )


    if not user_message:

        return {

            "reply":
                "Please ask me something about Apple products."

        }


    if not groq_client:

        return {

            "reply":
                "AI chatbot is not configured. Please check your Groq API key in the .env file."

        }


    # =================================================
    # PRODUCT INFORMATION FOR AI
    # =================================================

    product_context = []


    for product in products[:100]:

        if not isinstance(
            product,
            dict
        ):

            continue


        product_context.append(

            f"""
Product:
{product.get('name', 'Unknown')}

Category:
{product.get('category', 'Unknown')}

Price:
₹{product.get('price', 'N/A')}

Description:
{product.get('description', 'No description available')}
"""

        )


    product_information = "\n".join(
        product_context
    )


    # =================================================
    # AI SYSTEM PROMPT
    # =================================================

    system_prompt = f"""

You are Apple Luxury Store's intelligent AI shopping assistant.

You help customers choose Apple products.

You can:

1. Explain product features.
2. Explain product specifications.
3. Compare two or more products.
4. Tell the user which product may be better for their needs.
5. Recommend products based on their requirements.
6. Explain differences between iPhone, iPad, MacBook, Apple Watch and AirPods.
7. Help users understand price and value.
8. Answer questions about products available in the Apple Luxury Store.

IMPORTANT:

Use the product information provided below when answering questions about products in this store.

If the user asks to compare two products, clearly explain:

- Price
- Performance
- Display
- Camera
- Battery
- Main features
- Best use case
- Which one is better for whom

Be honest if information is not available.

Keep answers clear, friendly and useful.

Do not claim that a product has a feature if the provided information does not support it.

Here are the products available in the store:

{product_information}

"""


    # =================================================
    # CALL GROQ AI
    # =================================================

    try:

        response = groq_client.chat.completions.create(

            model=
                "llama-3.3-70b-versatile",

            messages=[

                {

                    "role":
                        "system",

                    "content":
                        system_prompt

                },

                {

                    "role":
                        "user",

                    "content":
                        user_message

                }

            ],

            temperature=0.4,

            max_tokens=800

        )


        ai_reply = (

            response
            .choices[0]
            .message
            .content

        )


        return {

            "reply":
                ai_reply

        }


    except Exception as e:

        print(
            "GROQ ERROR:",
            str(e)
        )


        return {

            "reply":
                "Sorry, I am having trouble connecting to the AI assistant right now. Please try again."

        }