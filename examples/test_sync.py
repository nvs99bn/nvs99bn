import unittest
from sync_example import map_product


class MappingTests(unittest.TestCase):
    def setUp(self):
        self.product = {"sku": "07", "price": 0, "image": "test.png"}
        self.fields = {"sku": "itemCode", "price": "unitPrice"}

    def test_omission_preserves_zero_and_leading_zero(self):
        result = map_product(self.product, self.fields)
        self.assertEqual(result["payload"], {"itemCode": "07", "unitPrice": 0})
        self.assertEqual(result["omitted"], ["image"])

    def test_second_destination_accepts_image(self):
        result = map_product(self.product, {**self.fields, "image": "thumbnail"})
        self.assertEqual(result["payload"]["thumbnail"], "test.png")
        self.assertFalse(result["omitted"])

    def test_missing_identity(self):
        for sku in (None, "", " "):
            with self.assertRaises(ValueError):
                map_product({"sku": sku}, self.fields)

    def test_conflicting_fields(self):
        with self.assertRaises(ValueError):
            map_product(self.product, {"sku": "id", "price": "id"})
