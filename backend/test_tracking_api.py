"""Regression test for issue #970: GET /api/track must not mutate SHIPMENTS_DB."""
import copy
import sys
import os

sys.path.insert(0, os.path.dirname(__file__))
from tracking_api import app, SHIPMENTS_DB


def test_tracking_does_not_mutate_db():
    client = app.test_client()
    before = copy.deepcopy(SHIPMENTS_DB)

    # Repeat requests like the issue repro
    for _ in range(5):
        resp = client.get('/api/track/SHIP-12345')
        assert resp.status_code == 200

    assert SHIPMENTS_DB == before, "SHIPMENTS_DB was mutated by tracking request"


def test_response_reflects_simulated_update():
    client = app.test_client()
    stored_lat = SHIPMENTS_DB['SHIP-12345']['location']['lat']

    resp = client.get('/api/track/SHIP-12345')
    data = resp.get_json()['data']

    # Response carries simulated values, DB keeps originals
    assert data['location']['lat'] != stored_lat or data['speed'] != SHIPMENTS_DB['SHIP-12345']['speed']
    assert SHIPMENTS_DB['SHIP-12345']['location']['lat'] == stored_lat


if __name__ == '__main__':
    test_tracking_does_not_mutate_db()
    test_response_reflects_simulated_update()
    print("All tests passed.")
