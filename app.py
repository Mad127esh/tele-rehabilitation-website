
from pathlib import Path
import base64
import json
import re
import uuid

import requests
from flask import (
    Flask,
    Response,
    jsonify,
    request,
    send_from_directory,
    stream_with_context,
)

BASE_DIR = Path(__file__).resolve().parent

app = Flask(__name__)

# -------------------------------------------------------------------
# NEW AI SERVER
# -------------------------------------------------------------------
# The old Ollama connection has been completely removed.
NEW_AI_API_URL = "http://127.0.0.1:3000/api/chat"


# -------------------------------------------------------------------
# FRONTEND FILE ROUTES
# -------------------------------------------------------------------



@app.route("/")
def home():
    return send_from_directory(BASE_DIR, "index.html")


@app.route("/style.css")
def stylesheet():
    return send_from_directory(BASE_DIR, "style.css")


@app.route("/script.js")
def javascript():
    return send_from_directory(BASE_DIR, "script.js")


@app.route("/human-leg.glb")
def leg_model():
    return send_from_directory(BASE_DIR, "human-leg.glb")


# -------------------------------------------------------------------
# HEALTH CHECK
# -------------------------------------------------------------------

@app.route("/api/health")
def health_check():
    return jsonify({
        "status": "ok",
        "service": "RehabCare API",
        "ai_backend": "New Tele-Rehab AI Server"
    })


# -------------------------------------------------------------------
# INTENT DETECTION
# -------------------------------------------------------------------

def detect_intents(message, has_image=False, history=None):
    """
    Detect the user's likely intent.
    Multiple categories can be selected for one question.
    """

    message = (message or "").lower().strip()
    history = history or []

    detected = []

    # 1. Leg anatomy
    anatomy_keywords = [
        "anatomy", "femur", "tibia", "fibula", "patella",
        "kneecap", "bone", "bones", "muscle", "muscles",
        "ligament", "tendon", "joint", "cartilage",
        "thigh", "knee anatomy", "calf anatomy",
        "ankle anatomy", "foot anatomy", "hip anatomy"
    ]

    # 2. Symptoms and discomfort
    symptom_keywords = [
        "pain", "ache", "aching", "discomfort", "swelling",
        "injury", "stiff", "stiffness", "numb", "numbness", "tingling",
        "weakness", "cramp", "hurt", "hurts", "hurting",
        "difficulty walking", "difficulty moving"
    ]

    # 3. Medical images
    image_keywords = [
        "x-ray", "xray", "scan", "mri", "ct scan",
        "ultrasound", "medical image", "this image",
        "this picture", "what is visible"
    ]

    # 4. Rehabilitation education
    rehabilitation_keywords = [
        "rehabilitation", "physiotherapy", "physio",
        "mobility", "recovery", "exercise",
        "stretching", "movement", "posture",
        "walking exercise", "strengthening"
    ]

    # 5. General leg health
    general_health_keywords = [
        "leg health", "healthy legs", "leg care",
        "prevent", "prevention", "blood circulation",
        "leg hygiene", "healthy lifestyle"
    ]

    # 6. Haptic vibration device
    device_keywords = [
        "vibration", "vibrating", "haptic", "motor",
        "esp32", "bluetooth", "battery", "motor driver",
        "intensity", "pulse pattern", "device",
        "strap", "wearable"
    ]

    # 7. Conversation follow-ups
    followup_keywords = [
        "earlier", "previously", "before",
        "what did i tell you", "as i said",
        "that", "those", "it",
        "explain more", "tell me more",
        "continue", "what about this"
    ]

    categories = [
        ("LEG_ANATOMY", anatomy_keywords),
        ("SYMPTOMS", symptom_keywords),
        ("MEDICAL_IMAGE", image_keywords),
        ("REHABILITATION", rehabilitation_keywords),
        ("GENERAL_HEALTH", general_health_keywords),
        ("HAPTIC_DEVICE", device_keywords),
        ("FOLLOW_UP", followup_keywords),
    ]

    for category, keywords in categories:
        if any(keyword in message for keyword in keywords):
            detected.append(category)

    # An uploaded image always activates image understanding.
    if has_image and "MEDICAL_IMAGE" not in detected:
        detected.append("MEDICAL_IMAGE")

    # Check whether the message refers to earlier conversation.
    if history and any(
        phrase in message
        for phrase in followup_keywords
    ):
        if "FOLLOW_UP" not in detected:
            detected.append("FOLLOW_UP")

    # Use OTHER when no category matches.
    if not detected:
        detected.append("OTHER")

    return detected


# -------------------------------------------------------------------
# RESPONSE PLAN
# -------------------------------------------------------------------

def build_response_plan(intents, has_image=False):
    plans = []

    if "LEG_ANATOMY" in intents:
        plans.append(
            "ANATOMY: Explain relevant leg structures accurately "
            "using simple language."
        )

    if "SYMPTOMS" in intents:
        plans.append(
            "SYMPTOMS: Discuss only reported symptoms. Separate "
            "known details from unknown details. Do not diagnose. "
            "Ask no more than three useful follow-up questions. "
            "Never repeat questions already answered."
        )

    if "MEDICAL_IMAGE" in intents or has_image:
        plans.append(
            "IMAGE: Describe visible observations only. Explain "
            "limitations and uncertainty. Avoid unsupported diagnoses."
        )

    if "REHABILITATION" in intents:
        plans.append(
            "REHABILITATION: Give general educational information. "
            "Do not prescribe individual treatment."
        )

    if "GENERAL_HEALTH" in intents:
        plans.append(
            "GENERAL HEALTH: Explain relevant leg-health information."
        )

    if "HAPTIC_DEVICE" in intents:
        plans.append(
            "HAPTIC DEVICE: Explain the device accurately. Do not "
            "claim vibration treats or cures diseases."
        )

    if "FOLLOW_UP" in intents:
        plans.append(
            "FOLLOW-UP: Use relevant previous conversation details. "
            "Do not ask for information already provided."
        )

    if "OTHER" in intents:
        plans.append(
            "GENERAL QUESTION: Answer the actual question clearly."
        )

    return "\n".join(plans)


# -------------------------------------------------------------------
# SYMPTOM QUESTION SELECTION
# -------------------------------------------------------------------

def get_next_symptom_question(history, current_message):
    user_messages = [
        item.get("content", "").lower()
        for item in history
        if item.get("role") == "user"
    ]

    user_messages.append((current_message or "").lower())

    conversation = " ".join(user_messages)

    questions = [
        (
            "duration",
            r"\b(day|days|week|weeks|month|months|year|years|"
            r"since yesterday|started yesterday)\b",
            "How long have you been experiencing this discomfort?"
        ),
        (
            "pain_type",
            r"\b(dull ache|sharp pain|aching|stiffness|burning|"
            r"throbbing|tingling)\b",
            "How would you describe the discomfort?"
        ),
        (
            "activity",
            r"\b(walking|standing|sitting|resting|stairs|"
            r"bending|bearing weight)\b",
            "When do you notice the discomfort most?"
        ),
        (
            "swelling",
            r"\b(swelling|swollen|redness|red|warmth|warm)\b",
            "Have you noticed any swelling around your knee?"
        ),
        (
            "location",
            r"\b(front|back|inner side|outer side|left side|"
            r"right side)\b",
            "Where exactly around your knee do you feel discomfort?"
        ),
    ]

    for name, pattern, question in questions:
        if not re.search(pattern, conversation):
            return question

    return None


# -------------------------------------------------------------------
# HISTORY CONTEXT
# -------------------------------------------------------------------

def build_history_context(history):
    """
    Convert the old frontend conversation history into plain text
    that can be understood by the new AI server.

    The new AI server has its own orchestration/session system.
    This context is also useful for compatibility with the old
    frontend, which already sends conversation history to Flask.
    """

    if not history:
        return ""

    lines = []

    for item in history[-10:]:
        role = item.get("role", "")
        content = item.get("content", "")

        if not isinstance(content, str) or not content.strip():
            continue

        if role == "user":
            label = "User"
        elif role == "assistant":
            label = "Assistant"
        else:
            continue

        lines.append(f"{label}: {content.strip()}")

    if not lines:
        return ""

    return (
        "\n\n--- Previous conversation context ---\n"
        + "\n".join(lines)
        + "\n--- End previous conversation context ---\n"
    )


# -------------------------------------------------------------------
# RESPONSE EXTRACTION
# -------------------------------------------------------------------

def extract_ai_reply(result):
    """
    Extract the assistant's natural-language response from the new
    AI server.

    The new server wraps the HealthEngineOrchestrator result, so this
    adapter accepts several possible response field names. This keeps
    the old Flask frontend stable if the engine response wrapper changes.
    """

    if not isinstance(result, dict):
        return ""

    # Most likely direct assistant-message fields.
    direct_fields = [
        "assistantMessage",
        "assistant_message",
        "response",
        "answer",
        "reply",
        "text",
        "content",
        "message",
    ]

    for field in direct_fields:
        value = result.get(field)

        if isinstance(value, str) and value.strip():
            return value.strip()

        if isinstance(value, dict):
            for nested_field in [
                "content",
                "text",
                "message",
                "response",
                "answer",
            ]:
                nested_value = value.get(nested_field)

                if (
                    isinstance(nested_value, str)
                    and nested_value.strip()
                ):
                    return nested_value.strip()

    # Some engines may return the actual response inside a nested
    # result object.
    nested_result = result.get("result")

    if isinstance(nested_result, dict):
        nested_reply = extract_ai_reply(nested_result)

        if nested_reply:
            return nested_reply

    return ""


# -------------------------------------------------------------------
# QUESTION LIMIT SAFETY
# -------------------------------------------------------------------

def limit_questions(text, maximum=3):
    """
    Prevent symptom responses from containing more than the allowed
    number of question marks.

    This is only a final compatibility guard. The actual response
    generation is performed by the new AI server.
    """

    if not text:
        return text

    positions = [
        index
        for index, character in enumerate(text)
        if character == "?"
    ]

    if len(positions) <= maximum:
        return text

    # Preserve everything through the third question.
    cutoff = positions[maximum - 1] + 1

    remaining = text[cutoff:].strip()

    # Avoid returning a broken partial sentence after the third question.
    # If the remainder starts with a heading/list item, stop cleanly.
    if remaining:
        return text[:cutoff].strip()

    return text[:cutoff].strip()


# -------------------------------------------------------------------
# CHAT API
# -------------------------------------------------------------------

@app.route("/api/chat", methods=["POST"])
def chat():

    data = request.get_json(silent=True) or {}

    message = data.get("message", "")
    image_data = data.get("image", "")
    history = data.get("history", [])

    # ---------------------------------------------------------------
    # Validate history
    # ---------------------------------------------------------------

    if not isinstance(history, list):
        history = []

    history = [
        item
        for item in history[-10:]
        if (
            isinstance(item, dict)
            and item.get("role") in ("user", "assistant")
            and isinstance(item.get("content"), str)
        )
    ][:10]

    # ---------------------------------------------------------------
    # Validate message
    # ---------------------------------------------------------------

    if not isinstance(message, str):
        return jsonify({
            "error": "Invalid question."
        }), 400

    if not message.strip() and not image_data:
        return jsonify({
            "error": "Please enter a question or upload an image."
        }), 400

    if len(message) > 4000:
        return jsonify({
            "error": "Please keep your question under 4000 characters."
        }), 400

    # ---------------------------------------------------------------
    # Validate image
    # ---------------------------------------------------------------

    if image_data and not isinstance(image_data, str):
        return jsonify({
            "error": "Invalid image data."
        }), 400

    if image_data and len(image_data) > 10 * 1024 * 1024:
        return jsonify({
            "error": (
                "Image is too large. Please use a smaller image."
            )
        }), 400

    is_image = bool(image_data)

    # ---------------------------------------------------------------
    # Local intent detection
    # ---------------------------------------------------------------

    detected_intents = detect_intents(
        message,
        has_image=is_image,
        history=history
    )

    print("Detected user intents:", detected_intents)

    next_symptom_question = get_next_symptom_question(
        history,
        message
    )

    print(
        "Next symptom question:",
        next_symptom_question
    )

    response_plan = build_response_plan(
        detected_intents,
        has_image=is_image
    )

    if "SYMPTOMS" in detected_intents:

        if next_symptom_question:

            response_plan += (
                "\n\nNEXT SYMPTOM QUESTION: Ask this exact question "
                "and do not add any other symptom questions:\n"
                + next_symptom_question
            )

        else:

            response_plan += (
                "\n\nNEXT SYMPTOM QUESTION: No question is selected. "
                "Do not invent additional symptom questions. "
                "Answer the user's message directly."
            )

    print("Response plan:", response_plan)

    # ---------------------------------------------------------------
    # Validate and prepare image
    # ---------------------------------------------------------------

    content = message.strip()

    image_base64 = None
    image_mime_type = None

    if is_image:

        if not image_data.startswith("data:image/"):
            return jsonify({
                "error": "Please upload a valid image."
            }), 400

        try:

            header, encoded = image_data.split(",", 1)

            image_bytes = base64.b64decode(
                encoded,
                validate=True
            )

            if len(image_bytes) > 7 * 1024 * 1024:
                return jsonify({
                    "error": (
                        "Image is too large. "
                        "Please use a smaller image."
                    )
                }), 400

            if not header.lower().startswith((
                "data:image/jpeg;",
                "data:image/png;",
                "data:image/webp;",
            )):
                return jsonify({
                    "error": (
                        "Please use a JPG, PNG, or WebP image."
                    )
                }), 400

            image_mime_type = (
                header.split(":", 1)[1]
                .split(";", 1)[0]
            )

            image_base64 = encoded

        except (ValueError, TypeError):
            return jsonify({
                "error": "Could not read this image."
            }), 400

    # ---------------------------------------------------------------
    # Build context for the NEW AI server
    # ---------------------------------------------------------------

    history_context = build_history_context(history)

    plan_context = (
        "\n\n--- Local RehabCare context ---\n"
        + response_plan
        + "\n--- End local RehabCare context ---\n"
    )

    if content:
        user_message_for_ai = (
            content
            + history_context
            + plan_context
        )
    else:
        user_message_for_ai = (
            "Describe this image and explain any visible "
            "leg-related findings and the limitations of "
            "interpreting them."
            + history_context
            + plan_context
        )

    # ---------------------------------------------------------------
    # Build files payload for the NEW AI server
    # ---------------------------------------------------------------

    files = []

    if image_base64:
        files.append({
            "name": "uploaded-image",
            "type": image_mime_type,
            "data": image_base64,
        })

    # ---------------------------------------------------------------
    # Session ID
    # ---------------------------------------------------------------
    #
    # If the frontend already provides a sessionId, preserve it.
    # Otherwise create one for this legacy Flask request.
    #
    # Later, script.js can be updated to persist and send the same
    # sessionId across messages. For now, the old history is also
    # passed explicitly above.
    # ---------------------------------------------------------------

    supplied_session_id = data.get("sessionId")

    if (
        isinstance(supplied_session_id, str)
        and supplied_session_id.strip()
    ):
        session_id = supplied_session_id.strip()
    else:
        session_id = f"legacy-{uuid.uuid4().hex}"

    # ---------------------------------------------------------------
    # Call NEW AI server
    # ---------------------------------------------------------------

    def generate():

        try:

            payload = {
                "sessionId": session_id,
                "userMessage": user_message_for_ai,
                "files": files,
            }

            print(
                "Sending request to new AI server:",
                NEW_AI_API_URL
            )

            import time
            start_time = time.perf_counter()

            response = requests.post(
                NEW_AI_API_URL,
                json=payload,
                timeout=(10, 240)
            )

            print(
                f"New AI server response time: "
                f"{time.perf_counter() - start_time:.2f} seconds"
            )

            response.raise_for_status()

            try:
                result = response.json()
            except ValueError as exc:
                raise ValueError(
                    "New AI server returned invalid JSON."
                ) from exc

            full_reply = extract_ai_reply(result)

            if not full_reply:
                raise ValueError(
                    "New AI server returned an empty response."
                )

            # -------------------------------------------------------
            # Final symptom-question safety guard.
            #
            # We do NOT call Ollama or another second AI model here.
            # The new AI engine is responsible for generation.
            # -------------------------------------------------------

            if "SYMPTOMS" in detected_intents:
                full_reply = limit_questions(
                    full_reply,
                    maximum=3
                )

            # Preserve the response format expected by the existing
            # Tele-Rehab frontend.
            yield json.dumps({
                "token": full_reply,
                "sessionId": result.get(
                    "sessionId",
                    session_id
                )
            }) + "\n"

        except requests.exceptions.ConnectionError:

            app.logger.exception(
                "Could not connect to the new AI server."
            )

            yield json.dumps({
                "error": (
                    "AI service is unavailable. "
                    "Make sure the new AI server is running "
                    "at http://127.0.0.1:3000."
                )
            }) + "\n"

        except requests.exceptions.Timeout:

            app.logger.exception(
                "The new AI server timed out."
            )

            yield json.dumps({
                "error": (
                    "The AI response timed out. "
                    "Please make sure the new AI server is running "
                    "normally and try again."
                )
            }) + "\n"

        except requests.exceptions.HTTPError as exc:

            app.logger.exception(
                "The new AI server returned an HTTP error."
            )

            status_code = (
                getattr(
                    exc.response,
                    "status_code",
                    None
                )
                if exc.response is not None
                else None
            )

            yield json.dumps({
                "error": (
                    "The new AI server returned an error"
                    + (
                        f" (HTTP {status_code})."
                        if status_code
                        else "."
                    )
                )
            }) + "\n"

        except Exception:

            app.logger.exception(
                "RehabCare AI request failed."
            )

            yield json.dumps({
                "error": (
                    "AI response failed. "
                    "Check that the new AI server is running "
                    "and try again."
                )
            }) + "\n"

    return Response(
        stream_with_context(generate()),
        content_type="application/x-ndjson"
    )


# -------------------------------------------------------------------
# LOCAL TEST / START SERVER
# -------------------------------------------------------------------

if __name__ == "__main__":

    test_questions = [
        "What is the femur?",
        "Why does my knee hurt?",
        "I have pain in my right calf.",
        "My ankle feels stiff.",
        "I have swelling near my knee.",
        "My leg feels numb.",
        "Explain this X-ray",
        "How does the vibration motor work?",
        "What did I tell you earlier?",
        "What is artificial intelligence?",
    ]

    print("\nRehabCare intent detection test:")

    for question in test_questions:
        result = detect_intents(question)

        print(f"\nQuestion: {question}")
        print(f"Detected intent: {result}")

    print("\nStarting RehabCare Flask server...")
    print("Website: http://127.0.0.1:5000")
    print("New AI server: http://127.0.0.1:3000")
    print()

    app.run(debug=True)
