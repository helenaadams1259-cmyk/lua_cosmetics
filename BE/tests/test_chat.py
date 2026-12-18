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
    yield
    chat_controller.chat_service._hits.clear()


def _body(*pairs):
    return {"messages": [{"role": role, "content": content} for role, content in pairs]}


def test_chat_returns_model_reply(monkeypatch):
    monkeypatch.setattr(chat_controller.chat_service, "_call_model", lambda messages: "Xin chào bạn!")
    res = client.post("/chat", json=_body(("user", "Da dầu nên dùng gì?")))
    assert res.status_code == 200
    assert res.json() == {"reply": "Xin chào bạn!"}


def test_chat_trims_history_and_drops_leading_assistant(monkeypatch):
    seen = {}

    def fake(messages):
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
    def boom(messages):
        raise ChatError("Trợ lý AI tạm thời không khả dụng", 502)

    monkeypatch.setattr(chat_controller.chat_service, "_call_model", boom)
    res = client.post("/chat", json=_body(("user", "Xin chào")))
    assert res.status_code == 502
    assert "không khả dụng" in res.json()["detail"]


def test_chat_rate_limit(monkeypatch):
    monkeypatch.setattr(chat_controller.chat_service, "_call_model", lambda messages: "ok")
    for _ in range(chat_module.RATE_LIMIT_REQUESTS):
        assert client.post("/chat", json=_body(("user", "hi"))).status_code == 200
    assert client.post("/chat", json=_body(("user", "hi"))).status_code == 429
