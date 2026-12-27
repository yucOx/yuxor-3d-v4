"""Offline behavior checks. Run with uv run --with google-api-python-client python scripts/test_youtube.py."""
import json, tempfile, unittest, sys
from pathlib import Path
from unittest.mock import patch,MagicMock
import youtube as yt

class UploadTest(unittest.TestCase):
    def setUp(self):
        tmp=tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root=Path(tmp.name)
        self.config=patch.object(yt,"HOME",self.root/"secrets")
        self.config.start()
        self.addCleanup(self.config.stop)
        self.video=self.root/"film.mp4"
        self.video.write_bytes(b"fixture")
        self.manifest=self.root/"youtube.json"
        self.data=dict(video="film.mp4",title="Bir film",description="Kısa film",selfDeclaredMadeForKids=False)
        self.api=MagicMock()
        self.insert=self.api.videos.return_value.insert
        self.insert.return_value.next_chunk.return_value=(None,dict(id="offlineID"))
    def package(self):
        self.manifest.write_text(json.dumps(self.data))
        with patch.object(yt,"probe",return_value=60):
            return yt.prepare(self.manifest)
    def test_defaults(self):
        self.assertEqual(self.package()[2]["status"]["privacyStatus"],"private")
        self.data["title"]="A"*101
        with self.assertRaises(ValueError): self.package()
        self.data["title"]="Başlık"
        self.data["description"]="ğ"*2501
        with self.assertRaises(ValueError): self.package()
    def test_wrong_channel(self):
        self.package()
        with patch.object(yt,"probe",return_value=60),patch.object(yt,"connect",return_value=(self.api,"other")),patch.object(sys,"argv",["yt","upload",str(self.manifest),"--channel-id","requested"]):
            with self.assertRaises(ValueError): yt.main()
        self.insert.assert_not_called()
    def test_reject_implicit_public(self):
        self.data["privacy"]="public"
        self.package()
        with patch.object(yt,"probe",return_value=60),patch.object(yt,"connect") as auth,patch.object(sys,"argv",["yt","upload",str(self.manifest),"--channel-id","requested"]):
            with self.assertRaises(ValueError): yt.main()
            auth.assert_not_called()
    def test_addons_and_retry(self):
        (self.root/"sub.srt").write_text("1\n00:00:00,000 --> 00:00:02,000\nMerhaba\n")
        (self.root/"thumb.jpg").write_bytes(b"fixture")
        self.data.update(captions="sub.srt",thumbnail="thumb.jpg")
        video,assets,body,_=self.package()
        req=self.api.captions.return_value.insert.return_value.execute
        req.side_effect=[RuntimeError("test"),{}]
        with self.assertRaises(RuntimeError): yt.send(self.api,"UCtest",video,assets,body)
        record=yt.send(self.api,"UCtest",video,assets,body)
        self.assertTrue(record["thumbnail"] and record["captions"])
        self.assertEqual(self.insert.call_count,1)
        self.assertTrue(self.insert.call_args.kwargs["media_body"].resumable())
        self.assertEqual(self.api.thumbnails.return_value.set.call_count,1)
    def test_uncertain_upload(self):
        self.insert.return_value.next_chunk.side_effect=TimeoutError()
        video,assets,body,_=self.package()
        with self.assertRaises(TimeoutError): yt.send(self.api,"UCtest",video,assets,body)
        with self.assertRaises(ValueError): yt.send(self.api,"UCtest",video,assets,body)
        self.assertEqual(self.insert.call_count,1)
if __name__=="__main__": unittest.main()
