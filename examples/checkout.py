"""A local receipt ledger for demonstrating a lost checkout response.

Use one connection per worker. A key identifies one attempt within one store.
All amounts are integer VND. No payment provider or real customer data is used.
"""
from contextlib import closing
from pathlib import Path
import sqlite3
from tempfile import TemporaryDirectory


class AttemptConflict(ValueError):
    """The caller reused an existing attempt for a different purchase."""


def create_ledger(db):
    with db:
        db.execute("""
            CREATE TABLE IF NOT EXISTS receipts (
                receipt INTEGER PRIMARY KEY,
                store TEXT NOT NULL,
                attempt TEXT NOT NULL,
                sale TEXT NOT NULL,
                amount INTEGER NOT NULL CHECK (amount > 0),
                UNIQUE (store, attempt)
            )
        """)


def checkout(db, store, attempt, sale, amount):
    """Return (receipt number, created). Commit before handing back the result."""
    if not all(isinstance(v, str) and v.strip() for v in (store, attempt, sale)):
        raise ValueError("Store, attempt and sale are required")
    if type(amount) is not int or amount <= 0:
        raise ValueError("Amount must be a positive integer in VND")

    with db:
        inserted = db.execute("""
            INSERT INTO receipts (store, attempt, sale, amount) VALUES (?, ?, ?, ?)
            ON CONFLICT (store, attempt) DO NOTHING
        """, (store, attempt, sale, amount)).rowcount
        receipt, recorded_sale, recorded_amount = db.execute("""
            SELECT receipt, sale, amount FROM receipts WHERE store = ? AND attempt = ?
        """, (store, attempt)).fetchone()
        if (sale, amount) != (recorded_sale, recorded_amount):
            raise AttemptConflict("This attempt already belongs to a different checkout")
    return receipt, bool(inserted)


def demo():
    with TemporaryDirectory() as folder:
        path = Path(folder) / "demo.sqlite"
        request = ("store-A", "attempt-42", "sale-7", 120000)
        with closing(sqlite3.connect(path)) as db:
            create_ledger(db)
            checkout(db, *request)  # Intentionally discard the committed response.
            print("1. Saved checkout. Response lost.")
        with closing(sqlite3.connect(path)) as db:
            receipt, created = checkout(db, *request)
            print(f"2. After reconnect: receipt #{receipt}, created again = {created}.")
            try:
                checkout(db, *request[:3], 130000)
            except AttemptConflict:
                print("3. Changed amount rejected.")
            print("Receipts stored:", db.execute("SELECT COUNT(*) FROM receipts").fetchone()[0])


if __name__ == "__main__":
    demo()
