"""Illustrative, offline commerce adapter. No customer data or external calls."""
import json


def map_product(record, fields):
    """Translate supported fields and make omissions explicit."""
    sku = record.get("sku")
    if not isinstance(sku, str) or not sku.strip() or "sku" not in fields:
        raise ValueError("A product and its destination must both support SKU")
    if len(set(fields.values())) != len(fields):
        raise ValueError("Two source fields map to the same destination")
    return {
        "payload": {dest: record[key] for key, dest in fields.items() if key in record},
        "omitted": sorted(record.keys() - fields.keys()),
    }


if __name__ == "__main__":
    sample = {"sku": "07", "price": 120000, "image": "example.png"}
    erp = {"sku": "itemCode", "price": "unitPrice"}
    for target in [erp, {**erp, "image": "thumbnail"}]:
        print(json.dumps(map_product(sample, target), indent=2))
