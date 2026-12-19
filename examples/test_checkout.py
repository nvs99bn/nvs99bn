from concurrent.futures import ThreadPoolExecutor
from contextlib import closing
from pathlib import Path
import sqlite3
from tempfile import TemporaryDirectory
from threading import Barrier
import unittest

from checkout import AttemptConflict, checkout, create_ledger


class CheckoutTest(unittest.TestCase):
    def setUp(self):
        folder = TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.path = Path(folder.name) / "ledger.sqlite"
        self.db = sqlite3.connect(self.path)
        self.addCleanup(self.db.close)
        create_ledger(self.db)
        self.request = ("A", "retry-42", "sale-7", 120000)

    def test_lost_reply_survives_reconnect(self):
        receipt, created = checkout(self.db, *self.request)
        self.assertTrue(created)
        self.db.close()
        with closing(sqlite3.connect(self.path)) as db:
            self.assertEqual(checkout(db, *self.request), (receipt, False))

    def test_changed_payload_does_not_overwrite_receipt(self):
        first, _ = checkout(self.db, *self.request)
        for sale, amount in [("sale-8", 120000), ("sale-7", 130000)]:
            with self.assertRaises(AttemptConflict):
                checkout(self.db, "A", "retry-42", sale, amount)
        self.assertEqual(checkout(self.db, *self.request), (first, False))

    def test_independent_stores_and_new_sales(self):
        first, _ = checkout(self.db, *self.request)
        other, _ = checkout(self.db, "B", *self.request[1:])
        new, _ = checkout(self.db, "A", "retry-43", "sale-8", 120000)
        self.assertEqual(len({first, other, new}), 3)

    def test_concurrent_retries(self):
        gate = Barrier(4, timeout=10)

        def submit(_):
            with closing(sqlite3.connect(self.path, timeout=10)) as db:
                gate.wait()
                return checkout(db, *self.request)

        with ThreadPoolExecutor(max_workers=4) as pool:
            results = list(pool.map(submit, range(4)))
        self.assertEqual(len({r for r, _ in results}), 1)
        self.assertEqual(sum(created for _, created in results), 1)
        self.assertEqual(self.db.execute("SELECT COUNT(*) FROM receipts").fetchone()[0], 1)

    def test_invalid_inputs_leave_no_receipt(self):
        for amount in [True, 0, -1, 1.5]:
            with self.assertRaises(ValueError):
                checkout(self.db, *self.request[:3], amount)
        with self.assertRaises(ValueError):
            checkout(self.db, "A", " ", "sale-7", 120000)
        self.assertEqual(self.db.execute("SELECT COUNT(*) FROM receipts").fetchone()[0], 0)
