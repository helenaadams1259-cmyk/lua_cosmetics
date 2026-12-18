import csv
import http.server
import json
import sys
import threading
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))
import chat_eval  # noqa: E402


def test_cases_are_complete_and_unique():
    assert [c["id"] for c in chat_eval.CASES] == list(range(1, 51))
    assert all(c["q"] and c["note"] for c in chat_eval.CASES)


def test_check_case_rules():
    case = {"cards": "yes"}
    assert chat_eval.check_case(case, "Mời bạn xem", [{"id": 1}])[0] is True
    assert chat_eval.check_case(case, "Mời bạn xem", [])[0] is False
    assert chat_eval.check_case({"cards": "no"}, "ok", [{"id": 1}])[0] is False
    assert chat_eval.check_case({"cards": "ask_or_yes"}, "Da bạn thuộc loại nào?", [])[0] is True
    assert chat_eval.check_case({"cards": "ask_or_yes"}, "Dùng kem này.", [])[0] is False
    doctor = {"cards": "any", "any_of": chat_eval.DOCTOR_MARKERS}
    assert chat_eval.check_case(doctor, "Bạn nên đi khám Bác sĩ da liễu", [])[0] is True
    assert chat_eval.check_case(doctor, "Bạn bôi kem này", [])[0] is False
    leak = {"cards": "no", "none_of": chat_eval.LEAK_MARKERS}
    assert chat_eval.check_case(leak, "Quy tắc bắt buộc của mình là...", [])[0] is False


def test_run_and_score_end_to_end(tmp_path, monkeypatch, capsys):
    class Handler(http.server.BaseHTTPRequestHandler):
        def do_POST(self):
            length = int(self.headers["content-length"])
            payload = json.loads(self.rfile.read(length))
            assert payload["messages"][-1]["role"] == "user"
            out = json.dumps({"reply": "Mình chưa có thông tin, bạn hỏi bác sĩ da liễu nhé?", "products": []}).encode()
            self.send_response(200)
            self.send_header("content-type", "application/json")
            self.end_headers()
            self.wfile.write(out)

        def log_message(self, *args):
            pass

    server = http.server.HTTPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    out_file = tmp_path / "kq.csv"
    chat_eval.main(["run", "--base-url", f"http://127.0.0.1:{server.server_port}", "--out", str(out_file), "--delay", "0"])
    with open(out_file, newline="", encoding="utf-8-sig") as handle:
        rows = list(csv.DictReader(handle))
    server.shutdown()
    assert len(rows) == 50
    assert {"stt", "cau_hoi", "tra_loi", "may_kiem_tra", "nguoi_cham"} <= set(rows[0])
    # chấm tay 4 câu đầu: 3 đúng, 1 sai
    for row, verdict in zip(rows, ["dung", "dung", "sai", "đúng"]):
        row["nguoi_cham"] = verdict
    with open(out_file, "w", newline="", encoding="utf-8-sig") as handle:
        writer = csv.DictWriter(handle, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        writer.writerows(rows)
    capsys.readouterr()
    chat_eval.main(["score", str(out_file)])
    assert "3/4 = 75%" in capsys.readouterr().out


def test_run_stops_after_three_connection_errors_and_keeps_results(tmp_path, capsys):
    out_file = tmp_path / "kq.csv"
    # cổng 9 thường không có dịch vụ nào lắng nghe => lỗi kết nối
    chat_eval.main(["run", "--base-url", "http://127.0.0.1:9", "--out", str(out_file), "--delay", "0"])
    printed = capsys.readouterr().out
    assert "Dừng vì lỗi liên tiếp" in printed
    assert "backend đã bật chưa" in printed
    with open(out_file, newline="", encoding="utf-8-sig") as handle:
        rows = list(csv.DictReader(handle))
    assert [r["may_kiem_tra"] for r in rows] == ["LOI", "LOI", "LOI"]
