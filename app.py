import html
import json
import os
import re
import secrets
import time
from decimal import Decimal, InvalidOperation

import requests
from flask import Flask, jsonify, request, send_from_directory

app = Flask(__name__, static_folder="static", static_url_path="/static")
app.config["MAX_CONTENT_LENGTH"] = 24 * 1024

BOT_TOKEN = os.getenv("BOT_TOKEN", "").strip()
ADMIN_ID = os.getenv("ADMIN_ID", "").strip()

# Demo catalog is intentionally duplicated on the server. The browser never
# decides prices or totals; the server calculates them from this allow-list.
PRODUCTS = {'tech-macbook-air-m4': {'name': 'MacBook Air 13″ M4', 'category': 'Ноутбуки', 'price': 14500, 'sizes': ['16 GB / 256 GB', '16 GB / 512 GB', '24 GB / 512 GB'], 'colors': ['Midnight', 'Silver', 'Starlight']}, 'tech-legion-5': {'name': 'Legion 5 16″', 'category': 'Ноутбуки', 'price': 16800, 'sizes': ['Ryzen 7 / RTX 5060 / 16 GB / 1 TB', 'Ryzen 7 / RTX 5070 / 32 GB / 1 TB'], 'colors': ['Storm Grey']}, 'tech-zenbook-14': {'name': 'Zenbook 14 OLED', 'category': 'Ноутбуки', 'price': 11900, 'sizes': ['Core Ultra 5 / 16 GB / 512 GB', 'Core Ultra 7 / 32 GB / 1 TB'], 'colors': ['Jade Black', 'Ponder Blue']}, 'tech-ryzen-9800x3d': {'name': 'Ryzen 7 9800X3D', 'category': 'Комплектующие', 'price': 7200, 'sizes': ['Retail Box'], 'colors': ['Box']}, 'tech-rtx-5070ti': {'name': 'GeForce RTX 5070 Ti 16 GB', 'category': 'Комплектующие', 'price': 12900, 'sizes': ['16 GB GDDR7'], 'colors': ['Triple Fan']}, 'tech-ddr5-32': {'name': 'Fury Beast DDR5 32 GB', 'category': 'Комплектующие', 'price': 1850, 'sizes': ['2 × 16 GB · 6000 MT/s'], 'colors': ['Black', 'White']}, 'tech-990pro-2tb': {'name': '990 PRO NVMe 2 TB', 'category': 'Комплектующие', 'price': 2450, 'sizes': ['2 TB'], 'colors': ['Black']}, 'tech-tuf-b850': {'name': 'TUF Gaming B850-PLUS', 'category': 'Комплектующие', 'price': 3150, 'sizes': ['AM5 · DDR5'], 'colors': ['ATX · Wi-Fi']}, 'tech-monitor-27': {'name': 'UltraGear 27″ QHD', 'category': 'ПК и мониторы', 'price': 4250, 'sizes': ['27″ · QHD · 180 Hz'], 'colors': ['Black']}, 'tech-mx-master-3s': {'name': 'MX Master 3S', 'category': 'Периферия', 'price': 1250, 'sizes': ['Wireless · USB-C'], 'colors': ['Graphite', 'Pale Grey']}}

# Best-effort cooldown for a small private demo. Serverless instances may not
# share memory, so this is not a substitute for a production rate limiter.
_recent_requests = {}


def clean(value, limit=180):
    return re.sub(r"\s+", " ", str(value or "")).strip()[:limit]


def money(value):
    return f"{value:,.2f}".rstrip("0").rstrip(".").replace(",", " ")


@app.get("/")
def index():
    return send_from_directory("static", "index.html")

@app.get("/builder.html")
def builder_page():
    return send_from_directory("static", "builder.html")


@app.get("/product.html")
def product_page():
    return send_from_directory("static", "product.html")

@app.get("/cart.html")
def cart_page():
    return send_from_directory("static", "cart.html")

@app.get("/favorites.html")
def favorites_page():
    return send_from_directory("static", "favorites.html")


@app.get("/checkout.html")
def checkout_page():
    return send_from_directory("static", "checkout.html")


@app.get("/health")
def health():
    return jsonify({"ok": True, "service": "core-tech-store-demo-v1", "telegram_configured": bool(BOT_TOKEN and ADMIN_ID)})



BUILD_PARTS = {
    "cpu-9800": {"slot":"cpu","name":"AMD Ryzen 7 9800X3D","price":7200,"platform":"AM5"},
    "cpu-9700": {"slot":"cpu","name":"AMD Ryzen 7 9700X","price":5900,"platform":"AM5"},
    "mb-b850": {"slot":"board","name":"ASUS TUF Gaming B850-PLUS","price":3150,"platform":"AM5","memory":"DDR5","form":"ATX"},
    "mb-b650m": {"slot":"board","name":"MSI B650M Mortar WiFi","price":2750,"platform":"AM5","memory":"DDR5","form":"mATX"},
    "gpu-5070ti": {"slot":"gpu","name":"GeForce RTX 5070 Ti 16 GB","price":12900,"length":305,"min_watt":750},
    "gpu-5070": {"slot":"gpu","name":"GeForce RTX 5070 12 GB","price":9900,"length":280,"min_watt":650},
    "gpu-5060ti": {"slot":"gpu","name":"GeForce RTX 5060 Ti 16 GB","price":6900,"length":250,"min_watt":650},
    "ram-32": {"slot":"ram","name":"Kingston Fury Beast 32 GB DDR5","price":1850,"type":"DDR5"},
    "ram-64": {"slot":"ram","name":"Kingston Fury Beast 64 GB DDR5","price":3200,"type":"DDR5"},
    "ssd-2tb": {"slot":"storage","name":"Samsung 990 PRO 2 TB NVMe","price":2450},
    "ssd-1tb": {"slot":"storage","name":"WD Black SN770 1 TB NVMe","price":1250},
    "psu-850": {"slot":"psu","name":"Corsair RM850e 850 W Gold","price":1850,"watt":850},
    "psu-750": {"slot":"psu","name":"DeepCool PN750M 750 W Gold","price":1350,"watt":750},
    "case-atx": {"slot":"case","name":"Lian Li Lancool 216","price":1450,"form":"ATX","gpu_max":392},
    "case-matx": {"slot":"case","name":"DeepCool CH360","price":950,"form":"mATX","gpu_max":320},
    "cooler-air": {"slot":"cooler","name":"DeepCool AK620","price":850},
    "cooler-liquid": {"slot":"cooler","name":"DeepCool LS720 360","price":1650},
}
BUILD_SLOTS = ("cpu", "board", "gpu", "ram", "storage", "psu", "case", "cooler")

@app.post("/api/demo-build")
def demo_build():
    if not BOT_TOKEN or not ADMIN_ID:
        return jsonify({"error": "Запросы на сборку пока не подключены."}), 503
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "Некорректный запрос."}), 400
    name = clean(payload.get("name"), 80)
    phone = clean(payload.get("phone"), 40)
    parts = payload.get("parts")
    if not name or len(phone) < 6 or not re.search(r"\d", phone):
        return jsonify({"error": "Укажите имя и корректный номер телефона."}), 400
    if not isinstance(parts, dict) or set(parts.keys()) != set(BUILD_SLOTS):
        return jsonify({"error": "Не все компоненты выбраны."}), 400
    chosen = {}
    for slot in BUILD_SLOTS:
        item = BUILD_PARTS.get(clean(parts.get(slot), 40))
        if not item or item["slot"] != slot:
            return jsonify({"error": "Проверьте выбранные комплектующие."}), 400
        chosen[slot] = item
    cpu, board, gpu, ram, psu, case = (chosen[k] for k in ("cpu", "board", "gpu", "ram", "psu", "case"))
    if cpu["platform"] != board["platform"] or board["memory"] != ram["type"]:
        return jsonify({"error": "Несовместимый сокет или тип памяти."}), 400
    if board["form"] == "ATX" and case["form"] != "ATX":
        return jsonify({"error": "Корпус не поддерживает формат материнской платы."}), 400
    if gpu["length"] > case["gpu_max"] or psu["watt"] < gpu["min_watt"]:
        return jsonify({"error": "Проверьте длину видеокарты и мощность блока питания."}), 400
    total = sum(x["price"] for x in chosen.values())
    request_number = secrets.token_hex(3).upper()
    lines = ["<b>🧩 CORE — ЗАПРОС НА СБОРКУ ПК</b>", f"<b>Запрос:</b> <code>CORE-{request_number}</code>", "", f"<b>Имя:</b> {html.escape(name)}", f"<b>Телефон:</b> <code>{html.escape(phone)}</code>", "", "<b>Комплектующие:</b>"]
    for slot in BUILD_SLOTS:
        item = chosen[slot]
        lines.append(f"• {html.escape(item['name'])} — {money(item['price'])} TMT")
    lines.extend(["", f"<b>Предварительная сумма: {money(total)} TMT</b>", "<i>Демо-запрос. Совместимость и наличие необходимо подтвердить с клиентом.</i>"])
    try:
        response = requests.post(f"https://api.telegram.org/bot{BOT_TOKEN}/sendMessage", json={"chat_id": ADMIN_ID, "text": "\n".join(lines), "parse_mode": "HTML", "disable_web_page_preview": True}, timeout=8)
        if not response.ok:
            app.logger.error("Telegram build API error: status=%s body=%s", response.status_code, response.text[:1000])
            return jsonify({"error": "Telegram отклонил запрос. Проверьте настройки бота."}), 502
        result = response.json()
        if not result.get("ok"):
            app.logger.error("Telegram build rejected: %s", result)
            return jsonify({"error": "Не удалось отправить запрос в Telegram."}), 502
    except (requests.RequestException, ValueError):
        app.logger.exception("Telegram build delivery failed")
        return jsonify({"error": "Telegram временно не отвечает."}), 502
    return jsonify({"ok": True, "request_number": f"CORE-{request_number}", "total": total})

@app.post("/api/demo-order")
def demo_order():
    if not BOT_TOKEN or not ADMIN_ID:
        return jsonify({"error": "Демо-заказы пока не подключены. Попробуйте позже."}), 503

    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "Некорректный запрос."}), 400

    # Quiet bot-field honeypot. Real visitors should never fill this field.
    if clean(payload.get("website"), 120):
        return jsonify({"ok": True, "message": "Заявка принята."})

    remote = request.headers.get("x-forwarded-for", request.remote_addr or "unknown").split(",")[0].strip()
    now = time.time()
    if now - _recent_requests.get(remote, 0) < 12:
        return jsonify({"error": "Подождите немного перед следующим тестовым заказом."}), 429

    customer = clean(payload.get("name"), 80)
    phone = clean(payload.get("phone"), 40)
    city = clean(payload.get("city"), 80)
    method = clean(payload.get("method"), 20)
    address = clean(payload.get("address"), 180)
    comment = clean(payload.get("comment"), 300)
    consent = payload.get("consent") is True
    raw_items = payload.get("items")

    if not customer or not phone or not city:
        return jsonify({"error": "Заполните имя, телефон и город."}), 400
    if len(phone) < 6 or not re.search(r"\d", phone):
        return jsonify({"error": "Проверьте номер телефона."}), 400
    if method not in ("delivery", "pickup"):
        return jsonify({"error": "Выберите способ получения заказа."}), 400
    if method == "delivery" and not address:
        return jsonify({"error": "Укажите адрес доставки."}), 400
    if not consent:
        return jsonify({"error": "Подтвердите отправку данных для демонстрации."}), 400
    if not isinstance(raw_items, list) or not raw_items or len(raw_items) > 20:
        return jsonify({"error": "Корзина пуста или содержит слишком много позиций."}), 400

    order_lines = []
    total = Decimal("0.00")
    for item in raw_items:
        if not isinstance(item, dict):
            return jsonify({"error": "Некорректная позиция заказа."}), 400
        product_id = clean(item.get("id"), 40)
        product = PRODUCTS.get(product_id)
        try:
            quantity = int(item.get("quantity", 0))
        except (TypeError, ValueError):
            quantity = 0
        if not product or quantity < 1 or quantity > 10:
            return jsonify({"error": "Проверьте товары и их количество."}), 400
        size = clean(item.get("size"), 20)
        color = clean(item.get("color"), 40)
        if size not in product["sizes"] or color not in product["colors"]:
            return jsonify({"error": "Проверьте выбранные размер и цвет."}), 400
        line_total = product["price"] * quantity
        total += line_total
        order_lines.append((product, quantity, line_total, size, color))

    order_number = secrets.token_hex(3).upper()
    lines = [
        "<b>💻 CORE TECH — ДЕМО-ЗАКАЗ</b>",
        f"<b>Заказ:</b> <code>S09-{order_number}</code>",
        "",
        f"<b>Покупатель:</b> {html.escape(customer)}",
        f"<b>Телефон:</b> <code>{html.escape(phone)}</code>",
        f"<b>Город:</b> {html.escape(city)}",
        f"<b>Получение:</b> {'Доставка' if method == 'delivery' else 'Самовывоз'}",
    ]
    if method == "delivery":
        lines.append(f"<b>Адрес:</b> {html.escape(address)}")
    lines.extend(["", "<b>Состав заказа:</b>"])
    for product, quantity, line_total, size, color in order_lines:
        lines.append(f"• {html.escape(product['name'])} — {html.escape(size)}, {html.escape(color)} × {quantity} — {money(line_total)} TMT")
    lines.extend(["", f"<b>Итого: {money(total)} TMT</b>"])
    if comment:
        lines.extend(["", f"<b>Комментарий:</b> {html.escape(comment)}"])
    lines.extend(["", "<i>Это демонстрационный заказ. Данные отправлены посетителем для показа работы системы.</i>"])

    try:
        response = requests.post(
            f"https://api.telegram.org/bot{BOT_TOKEN}/sendMessage",
            json={"chat_id": ADMIN_ID, "text": "\n".join(lines), "parse_mode": "HTML", "disable_web_page_preview": True},
            timeout=8,
        )
        if not response.ok:
            app.logger.error("Telegram API error: status=%s body=%s", response.status_code, response.text[:1000])
            return jsonify({"error": "Telegram отклонил тестовую заявку. Проверьте настройки бота."}), 502
        telegram_result = response.json()
        if not telegram_result.get("ok"):
            app.logger.error("Telegram rejected demo order: %s", telegram_result)
            return jsonify({"error": "Не удалось отправить заявку в Telegram. Попробуйте ещё раз."}), 502
    except (requests.RequestException, ValueError):
        app.logger.exception("Telegram delivery failed")
        return jsonify({"error": "Telegram временно не отвечает. Попробуйте ещё раз."}), 502

    _recent_requests[remote] = now
    return jsonify({"ok": True, "order_number": f"S09-{order_number}", "message": "Демонстрационный заказ отправлен."})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", "5000")), debug=True)
