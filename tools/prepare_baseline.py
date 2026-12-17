from pathlib import Path
import json, tarfile
root=Path(__file__).resolve().parent.parent
folder=root/"tests/baseline"
screen_map=json.loads((root/"data/screen-mapping.json").read_text())["screens"]
with tarfile.open(root/"workspace/backups/source-original.tar.gz") as archive:
 for member in archive.getmembers():
  if member.name.endswith("/code.html"):
   old=Path(member.name).parent.name
   if old not in screen_map: continue
   target=folder/screen_map[old]
   target.parent.mkdir(parents=True,exist_ok=True)
   target.write_bytes(archive.extractfile(member).read())
