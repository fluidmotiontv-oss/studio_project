import json
import hashlib
import hmac
import requests

# Load the ledger from JSON
with open('deniro9_ledger.json', 'r') as file:
    ledger_data = json.load(file)

# Define the PayPal IPN events URL
paypal_ipn_url = 'https://fluidmotion.tv.gmail.com/'

# Function to validate the SHA-256 hash-chained entry
def validate_entry(entry):
    hash_string = entry['hash_string']
    expected_hash = entry['hash']
    
    # Calculate the SHA-256 hash of the entry
    calculated_hash = hashlib.sha256(hash_string.encode()).hexdigest()
    
    # Check if the calculated hash matches the expected hash
    if calculated_hash == expected_hash:
        return True
    else:
        return False

# Function to verify the PayPal IPN events
def verify_ipn_events():
    for event in ledger_data['events']:
        if event['event'] in ['IPN event']:
            # Extract the relevant fields from the event
            amount = event['amount']
            amount_str = str(amount)
            event_number = event['event_number']
            event_time = event['event_time']
            
            # Calculate the event number based on the order of events
            event_index = int(event_number / 3) % 3
            event_offset = int(event_number % 3)
            
            # Verify the event number and calculate the hash
            calculated_hash = hmac.new(event['hash'].encode(), amount_str.encode(), hashlib.sha256).hexdigest()
            
            # Verify the PayPal IPN event
            if event_index * 9 + event_offset == int(event['event_number']) and calculated_hash == event['hash']:
                print(f"Valid IPN event for amount ${amount_str}. Event number: {event_number}, Event time: {event_time}")
            else:
                print(f"Invalid IPN event for amount ${amount_str}.")

# Call the verify function to perform the checks
verify_ipn_events()
