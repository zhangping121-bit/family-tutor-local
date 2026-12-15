import os
import tempfile
from fastapi.testclient import TestClient
import pymupdf

with tempfile.TemporaryDirectory() as folder:
    os.environ.update(TUTOR_DATA=folder,TUTOR_PORT="17933")
    import tutor_server as t
    client=TestClient(t.app,base_url=t.ORIGIN)
    headers={"origin":t.ORIGIN,"x-tutor":"local"}
    news=client.get("/api/updates").json()
    assert news["version"]==news["releases"][0]["version"]==client.get("/api/health").json()["version"]
    assert len(set(r["version"] for r in news["releases"]))==len(news["releases"])
    assert all(r["date"] and r["changes"] and r["title"] for r in news["releases"])
    for key in ("hub.css","hub.js","study.js","review.js","review.css"):
        assert client.get("/"+key).status_code==200
    assert client.get("/releases.json").status_code==404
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
