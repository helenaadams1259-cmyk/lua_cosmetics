import os

os.environ["MYSQL_DATABASE"] = os.getenv("MYSQL_TEST_DATABASE", "lua_cosmetics_test")
os.environ["RESEND_API_KEY"] = ""

import pymysql
import pytest

from app import db


@pytest.fixture(scope="session", autouse=True)
def fresh_test_database():
    server = pymysql.connect(
        host=db.MYSQL_HOST,
        port=db.MYSQL_PORT,
        user=db.MYSQL_USER,
        password=db.MYSQL_PASSWORD,
        autocommit=True,
    )
    with server.cursor() as cursor:
        cursor.execute(f"DROP DATABASE IF EXISTS `{db.MYSQL_DATABASE}`")
    server.close()
    db.init_db()
    _seed_sample_products()
    yield


def _seed_sample_products():
    """Tạo dữ liệu mẫu tối thiểu để test không phụ thuộc tệp dữ liệu cũ (database.db)."""
    connection = db.get_connection()
    with connection.cursor() as cursor:
        cursor.execute("SELECT id FROM categories ORDER BY id LIMIT 1")
        category_id = cursor.fetchone()["id"]
        cursor.execute("INSERT INTO brands (name, description) VALUES (%s, %s)", ("Thương hiệu kiểm thử", "Dữ liệu mẫu cho test"))
        brand_id = cursor.lastrowid
        samples = [
            ("Sản phẩm kiểm thử 1", "san-pham-kiem-thu-1", 150000, 100),
            ("Sản phẩm kiểm thử 2", "san-pham-kiem-thu-2", 250000, 100),
            ("Sản phẩm kiểm thử 3", "san-pham-kiem-thu-3", 350000, 100),
        ]
        for name, slug, price, stock in samples:
            cursor.execute(
                "INSERT INTO products (category_id, brand_id, name, slug, price, stock) VALUES (%s, %s, %s, %s, %s, %s)",
                (category_id, brand_id, name, slug, price, stock),
            )
    connection.commit()
