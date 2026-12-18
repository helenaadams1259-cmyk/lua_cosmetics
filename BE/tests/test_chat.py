import pytest
from fastapi.testclient import TestClient

from app.controllers import chat_controller
from app.main import app
from app.services import chat_service as chat_module
from app.services.chat_service import ChatError

# Không dùng "with TestClient(...)" để không chạy sự kiện startup (không cần cơ sở dữ liệu).
client = TestClient(app)


@pytest.fixture(autouse=True)
def reset_state(monkeypatch):
    chat_controller.chat_service._hits.clear()
    monkeypatch.setenv("GEMINI_API_KEY", "test-key")
    # Mặc định không tra kho (không cần cơ sở dữ liệu); các test riêng sẽ ghi đè.
    monkeypatch.setattr(chat_controller.chat_service, "_find_products", lambda messages: None)
    yield
    chat_controller.chat_service._hits.clear()


def _body(*pairs):
    return {"messages": [{"role": role, "content": content} for role, content in pairs]}


def test_chat_returns_model_reply(monkeypatch):
    monkeypatch.setattr(chat_controller.chat_service, "_call_model", lambda messages, context="": "Xin chào bạn!")
    res = client.post("/chat", json=_body(("user", "Da dầu nên dùng gì?")))
    assert res.status_code == 200
    assert res.json() == {"reply": "Xin chào bạn!", "products": []}


def test_chat_trims_history_and_drops_leading_assistant(monkeypatch):
    seen = {}

    def fake(messages, context=""):
        seen["messages"] = messages
        return "ok"

    monkeypatch.setattr(chat_controller.chat_service, "_call_model", fake)
    pairs = [("assistant", "Xin chào")] + [("user", f"câu {i}") if i % 2 == 0 else ("assistant", f"đáp {i}") for i in range(14)]
    pairs.append(("user", "câu cuối"))
    res = client.post("/chat", json=_body(*pairs))
    assert res.status_code == 200
    sent = seen["messages"]
    assert len(sent) <= chat_module.MAX_HISTORY
    assert sent[0]["role"] == "user"
    assert sent[-1] == {"role": "user", "content": "câu cuối"}


def test_chat_rejects_empty_or_assistant_last_message():
    assert client.post("/chat", json={"messages": []}).status_code == 400
    res = client.post("/chat", json=_body(("user", "hi"), ("assistant", "chào")))
    assert res.status_code == 400
    res = client.post("/chat", json=_body(("user", "   ")))
    assert res.status_code == 400


def test_chat_rejects_too_long_message():
    res = client.post("/chat", json=_body(("user", "a" * 1001)))
    assert res.status_code == 400


def test_chat_without_api_key_returns_503(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "")
    res = client.post("/chat", json=_body(("user", "Xin chào")))
    assert res.status_code == 503


def test_chat_maps_upstream_error(monkeypatch):
    def boom(messages, context=""):
        raise ChatError("Trợ lý AI tạm thời không khả dụng", 502)

    monkeypatch.setattr(chat_controller.chat_service, "_call_model", boom)
    res = client.post("/chat", json=_body(("user", "Xin chào")))
    assert res.status_code == 502
    assert "không khả dụng" in res.json()["detail"]


def test_chat_rate_limit(monkeypatch):
    monkeypatch.setattr(chat_controller.chat_service, "_call_model", lambda messages, context="": "ok")
    for _ in range(chat_module.RATE_LIMIT_REQUESTS):
        assert client.post("/chat", json=_body(("user", "hi"))).status_code == 200
    assert client.post("/chat", json=_body(("user", "hi"))).status_code == 429


# ----- Bước 2: gợi ý sản phẩm thật -----
PRODUCTS = [
    {
        "id": 12, "name": "Kem Rửa Mặt Hada Labo 80g", "slug": "kem-rua-mat-hada-labo", "price": 62000,
        "original_price": 91500, "skin_type": "Dry, Normal", "volume": "80g", "stock": 10,
        "ingredients": "Hyaluronic Acid, Glycerin", "usage": "Massage nhẹ lên mặt ướt rồi rửa sạch",
        "short_description": "Sạch sâu dịu nhẹ", "images": ["https://img.example/12.jpg"],
    },
    {
        "id": 15, "name": "Kem Dưỡng La Roche-Posay 40ml", "slug": "kem-duong-lrp", "price": 390000,
        "original_price": None, "skin_type": "Oily", "volume": "40ml",
        "short_description": "Giảm mụn", "images": [],
    },
]


def test_chat_adds_real_products_to_context_and_returns_cards(monkeypatch):
    seen = {}

    def fake(messages, context=""):
        seen["context"] = context
        return "Bạn có thể thử Kem Rửa Mặt Hada Labo 80g [SP12] giá 62.000đ. Ngoài ra có [SP99] không tồn tại."

    monkeypatch.setattr(chat_controller.chat_service, "_find_products", lambda messages: PRODUCTS)
    monkeypatch.setattr(chat_controller.chat_service, "_call_model", fake)
    res = client.post("/chat", json=_body(("user", "Gợi ý sữa rửa mặt cho da khô dưới 100k")))
    assert res.status_code == 200
    body = res.json()
    assert "[SP12] Kem Rửa Mặt Hada Labo 80g; giá 62.000đ; giá gốc 91.500đ" in seen["context"]
    assert "thành phần: Hyaluronic Acid, Glycerin" in seen["context"]
    assert "cách dùng: Massage nhẹ lên mặt ướt" in seen["context"]
    assert "[SP" not in body["reply"]
    # mã không có trong danh sách (SP99) bị bỏ, chỉ còn sản phẩm thật
    assert [p["id"] for p in body["products"]] == [12]
    assert body["products"][0]["image"] == "https://img.example/12.jpg"
    assert body["products"][0]["original_price"] == 91500
    assert body["products"][0]["stock"] == 10


def test_chat_tells_model_when_no_product_found(monkeypatch):
    seen = {}

    def fake(messages, context=""):
        seen["context"] = context
        return "Mình chưa tìm thấy sản phẩm phù hợp."

    monkeypatch.setattr(chat_controller.chat_service, "_find_products", lambda messages: [])
    monkeypatch.setattr(chat_controller.chat_service, "_call_model", fake)
    res = client.post("/chat", json=_body(("user", "Có serum vitamin C không?")))
    assert "Không tìm thấy sản phẩm phù hợp" in seen["context"]
    assert "chỉ hỏi cách chăm sóc da thì không nhắc" in seen["context"]
    assert res.json()["products"] == []


def test_chat_skips_product_lookup_for_general_question(monkeypatch):
    seen = {}
    monkeypatch.setattr(
        chat_controller.chat_service, "_call_model",
        lambda messages, context="": seen.setdefault("context", context) or "ok",
    )
    res = client.post("/chat", json=_body(("user", "Cảm ơn bạn nhé")))
    assert res.status_code == 200
    assert seen["context"] == ""


def test_find_products_survives_database_error(monkeypatch):
    from app.repositories import product_repository

    def boom(self):
        raise RuntimeError("không kết nối được")

    monkeypatch.setattr(product_repository.ProductRepository, "__init__", boom)
    service = chat_module.ChatService()
    found = service._find_products([{"role": "user", "content": "Gợi ý kem chống nắng"}])
    assert found == []


def test_system_prompt_has_verified_store_facts():
    prompt = chat_module.SYSTEM_PROMPT
    assert "30.000đ" in prompt  # phí giao hàng mặc định trong hệ thống
    for fact in ("Bạc từ 500.000đ", "Vàng từ 2.000.000đ", "Kim cương từ 5.000.000đ", "COD", "VNPay"):
        assert fact in prompt
    assert "hỏi lại" in prompt
