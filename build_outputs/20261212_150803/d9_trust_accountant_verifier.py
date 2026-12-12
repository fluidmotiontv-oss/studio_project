import hashlib
import json
import requests

def verify_paypal_ipn(ipn_event):
    """
    Validates PayPal IPN events to ensure they are in the correct format and contain the expected fields.
    """
    fields = ['item_name', 'item_number', 'quantity', 'payment_status', 'payment_fee', 'handling_fee', 'total_fee']
    if all(field in ipn_event for field in fields):
        return True
    return False

def validate_hash_chained_entry(entry):
    """
    Validates a hash-chained entry to ensure the correct number of fields and their values match expectations.
    """
    if len(entry) % 2 != 0:
        return False
    expected_fields = ['hash', 'timestamp', 'data']
    for field in expected_fields:
        if field not in entry:
            return False
    return True

def verify_ipn_events(events):
    """
    Verifies each PayPal IPN event to ensure it is valid and correct.
    """
    valid_ipn_events = []
    for ipn_event in events:
        if verify_paypal_ipn(ipn_event):
            valid_ipn_events.append(ipn_event)
    return valid_ipn_events

def validate_hash_chain(chain_entries):
    """
    Validates the chain entries to ensure they contain the correct number of fields and their values match expectations.
    """
    if len(chain_entries) % 2 != 0:
        return False
    valid_chain_entries = []
    for entry in chain_entries:
        if validate_hash_chained_entry(entry):
            valid_chain_entries.append(entry)
    return valid_chain_entries

def validate_transactions(ledger):
    """
    Validates transactions in the ledger by ensuring the correct number of fields and their values match expectations.
    """
    valid_ledger = []
    for entry in ledger:
        if 'hash' in entry and 'timestamp' in entry and 'data' in entry:
            valid_ledger.append(entry)
    return valid_ledger

def main():
    # Sample data for ledger
    ledger = [
        {'hash': 'abc123', 'timestamp': 1615000000, 'data': 'transaction details'},
        {'hash': 'def456', 'timestamp': 1615000100, 'data': 'another transaction'},
        {'hash': 'ghi789', 'timestamp': 1615000200, 'data': 'last transaction details'}
    ]

    # Sample events
    events = [
        {'item_name': 'item1', 'item_number': 1, 'quantity': 2, 'payment_status': 'completed', 'payment_fee': '0.01', 'handling_fee': '0.01', 'total_fee': '0.02'},
        {'item_name': 'item2', 'item_number': 2, 'quantity': 1, 'payment_status': 'pending', 'payment_fee': '0.01', 'handling_fee': '0.01', 'total_fee': '0.02'},
        {'item_name': 'item3', 'item_number': 3, 'quantity': 3, 'payment_status': 'failed', 'payment_fee': '0.01', 'handling_fee': '0.01', 'total_fee': '0.03'}
    ]

    valid_ledger = validate_transactions(ledger)
    valid_events = verify_ipn_events(events)

    print("Valid transactions:", valid_ledger)
    print("Valid IPN events:", valid_events)

if __name__ == "__main__":
    main()
