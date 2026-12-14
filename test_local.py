import os
import tempfile
from fastapi.testclient import TestClient
import pymupdf

with tempfile.TemporaryDirectory() as folder:
    os.environ.update(TUTOR_DATA=folder,TUTOR_PORT="17933")
    import tutor_server as t
    client=TestClient(t.app,base_url=t.ORIGIN)
    headers={"origin":t.ORIGIN,"x-tutor":"local"}
    assert not client.get("/api/state").json()["books"]
    doc=pymupdf.open()
    page=doc.new_page()
    for i in (1,2):
        page.insert_text((60,100*i),f"{i}. Calculate {i} + 2")
    result=client.post("/api/import",headers=headers,files={"papers":("demo.pdf",doc.tobytes())})
    bid=result.json()["id"]
    assert len(client.get("/api/state").json()["books"][0]["items"])==2
    for wrong in (True,False):
        client.post("/api/progress",headers=headers,json={bid:{"1":{"wrong":wrong}}})
        assert client.get("/api/state").json()["progress"][bid]["1"]["wrong"]==wrong
    print("OK")
