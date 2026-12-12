import hashlib
from io import StringIO

class TrustAccountant:
    def __init__(self, ledger_file="deniro9_ledger.json", ipn_file="paypal_ipn_events.csv"):
        self.ledger = self._load_ledger(ledger_file)
        self.ipn_file = ipn_file

    def _load_ledger(self, ledger_file):
        with open(ledger_file, 'r') as ledger:
            return json.loads(ledger.read())

    def verify_ipn(self):
        with open(self.ipn_file, 'r') as events:
            for event in events:
                event_data = event.strip().split(',')
                amount = int(event_data[1])
                if amount % 3 == 0 and amount % 9 == 0 and amount >= 3 and amount <= 5400:
                    self._verify_sha256_hash(amount, event_data[0])

    def _verify_sha256_hash(self, amount, hash_value):
        encoded_data = f"{amount},{hash_value}".encode()
        hash_obj = hashlib.sha256(encoded_data)
        expected_hash = hash_obj.hexdigest()
        if expected_hash == hash_value:
            print(f"Validated: {amount} - Hash: {expected_hash}")
        else:
            print(f"Invalid: {amount} - Hash: {expected_hash}")

# Usage
ta = TrustAccountant()
ta.verify_ipn()
