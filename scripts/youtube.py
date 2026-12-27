# /// script
# requires-python = ">=3.10"
# dependencies = ["google-api-python-client>=2.150,<3","google-auth-oauthlib>=1.2,<2"]
# ///
"""YouTube Data API v3. Local validation by default, explicit channel on upload."""
import argparse, datetime, hashlib, json, os, re, subprocess, sys
from pathlib import Path
from fractions import Fraction

HOME = Path(os.environ.get("XDG_CONFIG_HOME") or Path.home()/".config")/"yuxor-3d-v4"
BASE = "https://www.googleapis.com/auth/"
def require(ok, msg):
    if not ok:
        raise ValueError(msg)

def save(path, obj):
    path.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(obj, ensure_ascii=False, indent=2)+"\n", encoding="utf8")
    tmp.chmod(0o600)
    tmp.replace(path)

def probe(path):
    require(path.is_file() and path.suffix.lower()==".mp4", "MP4 bulunamadı")
    data=json.loads(subprocess.check_output(["ffprobe","-v","error","-show_streams","-show_format","-of","json",str(path)]))
    streams=data["streams"]
    v=next((x for x in streams if x["codec_type"]=="video" and not x.get("disposition",{}).get("attached_pic")),None)
    a=next((x for x in streams if x["codec_type"]=="audio"),None)
    require(v and a,"Görüntü veya ses izi eksik. Mikslenmiş MP4 seç.")
    duration=float(data["format"]["duration"])
    require((v["width"],v["height"])==(1440,2560) and Fraction(v["avg_frame_rate"])==30,"V4 finali için 1440×2560 ve 30 fps gerekli")
    require(0<duration<=180 and abs(float(a["duration"])-float(v["duration"]))<0.25,"Süre veya ses eşleşmesi geçersiz")
    check=subprocess.run(["ffmpeg","-nostdin","-v","info","-xerror","-i",str(path),"-map","0:a:0","-af","volumedetect","-f","null","-"],stderr=subprocess.PIPE,text=True,check=True)
    peak=re.search(r"max_volume: ([-.0-9]+) dB",check.stderr)
    require(peak and float(peak[1])>-80,"Ses tamamen sessiz veya okunamıyor")
    return duration

def prepare(file):
    m=json.loads(file.read_text(encoding="utf8"))
    title=m["title"]
    desc=m["description"]
    require(isinstance(title,str) and title.strip() and len(title)<=100 and not set("<>")&set(title),"Başlık geçersiz")
    require(isinstance(desc,str) and desc.strip() and len(desc.encode())<=5000 and not set("<>")&set(desc),"Açıklama geçersiz")
    tags=m.get("tags",[])
    require(isinstance(tags,list) and all(isinstance(t,str) and t.strip() for t in tags) and len(",".join('"'+t+'"' if ' ' in t else t for t in tags))<=500,"Etiketler geçersiz")
    lang=m.get("language","tr")
    require(re.fullmatch(r"[a-z]{2,3}(-[A-Z]{2})?",lang),"Dil kodunu kontrol et")
    cat=str(m.get("categoryId","1"))
    require(cat.isdigit(),"Kategori numarası gerekli")
    privacy=m.get("privacy","private")
    require(privacy in ("private","unlisted","public"),"Görünürlük geçersiz")
    video=(file.parent/m["video"]).resolve()
    duration=probe(video)
    assets={}
    for key in ("captions","thumbnail"):
        if not m.get(key): continue
        p=(file.parent/m[key]).resolve()
        require(p.is_file() and p.stat().st_size>0,key+" dosyası eksik")
        if key=="captions":
            lines=re.findall(r"(\d\d):(\d\d):(\d\d),(\d{3}) --> (\d\d):(\d\d):(\d\d),(\d{3})",p.read_text(encoding="utf-8-sig"))
            def sec(v): return sum(float(x)*k for x,k in zip(v,[3600,60,1,.001]))
            require(p.suffix.lower()==".srt" and lines and all(sec(x[:4])<sec(x[4:])<=duration+.1 for x in lines),"SRT zamanlamasını düzelt")
        else:
            require(p.suffix.lower() in (".jpg",".jpeg",".png") and p.stat().st_size<=2*1024**2,"Kapak JPG/PNG ve en fazla 2 MB olmalı")
        assets[key]=p
    snippet=dict(title=title,description=desc,tags=tags,categoryId=cat,defaultLanguage=lang,defaultAudioLanguage=lang)
    status=dict(privacyStatus=privacy)
    for k in ("selfDeclaredMadeForKids","containsSyntheticMedia"):
        if m.get(k) is not None:
            require(type(m[k]) is bool,k+" true/false olmalı")
            status[k]=m[k]
    return video,assets,dict(snippet=snippet,status=status),duration

def package(file,video,body,duration,replace):
    m=json.loads(file.read_text(encoding="utf8"))
    options=m.get("alternatives",[])
    require(isinstance(options,list) and len(options)==2 and all(isinstance(t,str) and t.strip() and len(t)<=100 and not set("<>")&set(t) for t in options),"İki alternatif başlık gerekli")
    info=body["snippet"]
    require(len({x.strip().casefold() for x in [info["title"],*options]})==3,"Başlıklar birbirinden farklı olmalı")
    frame=m.get("coverFrame")
    require(type(frame) is int and 0<=frame<duration*30,"Geçerli coverFrame gerekli")
    studio=file.parent/"studio.txt"
    cover=file.parent/"cover.jpg"
    require(replace or not (studio.exists() or cover.exists()),"Mevcut studio.txt ve cover.jpg korunuyor. Yenilemek için --replace kullan.")
    import tempfile
    with tempfile.TemporaryDirectory(dir=file.parent) as tmp:
        pic=Path(tmp)/"cover.jpg"
        subprocess.run(["ffmpeg","-v","error","-nostdin","-ss",f"{frame/30:.8f}","-i",str(video),"-frames:v","1","-q:v","2",str(pic)],check=True)
        require(pic.exists() and pic.stat().st_size,"Kapak çıkarılamadı")
        text=Path(tmp)/"studio.txt"
        text.write_text("\n\n".join([info["title"],info["description"],"Etiketler\n"+", ".join(info["tags"]),"Alternatif başlıklar\n"+"\n".join(options),f"Kapak karesi {frame} ({frame/30:.2f} sn)"])+"\n",encoding="utf8")
        text.replace(studio)
        pic.replace(cover)
    print(studio,cover)

def connect(captions):
    from google.oauth2.credentials import Credentials
    from google.auth.transport.requests import Request
    from google_auth_oauthlib.flow import InstalledAppFlow
    from googleapiclient.discovery import build
    scopes=[BASE+"youtube.force-ssl"] if captions else [BASE+"youtube.upload",BASE+"youtube.readonly"]
    token=HOME/("captions-token.json" if captions else "token.json")
    creds=Credentials.from_authorized_user_file(str(token),scopes) if token.exists() else None
    if creds and creds.expired and creds.refresh_token:
        creds.refresh(Request())
    if not creds or not creds.valid:
        config=HOME/"client_secret.json"
        require(config.is_file(),f"Google Desktop OAuth dosyasını buraya koy: {config}")
        flow=InstalledAppFlow.from_client_secrets_file(str(config),scopes)
        creds=flow.run_local_server(host="127.0.0.1",port=0,timeout_seconds=300,prompt="consent",authorization_prompt_message="Google izin ekranını tarayıcıda tamamla.")
    save(token,json.loads(creds.to_json()))
    api=build("youtube","v3",credentials=creds,cache_discovery=False)
    channels=api.channels().list(part="snippet",mine=True).execute()["items"]
    require(len(channels)==1,"Tek bir YouTube kanalı yetkilendir")
    ch=channels[0]
    print(ch["snippet"]["title"],ch["id"])
    return api,ch["id"]

def send(api,channel,video,assets,body):
    from googleapiclient.http import MediaFileUpload
    digest=hashlib.sha256()
    with video.open("rb") as f:
        for chunk in iter(lambda:f.read(1024**2),b""): digest.update(chunk)
    folder=HOME/"uploads"/channel
    folder.mkdir(parents=True,mode=0o700,exist_ok=True)
    receipt=folder/(digest.hexdigest()+".json")
    if receipt.exists():
        record=json.loads(receipt.read_text())
        require(record.get("id"),"Önceki yükleme belirsiz. Çift yüklemeyi önlemek için önce YouTube Studio'yu kontrol et.")
        require(record["body"]==body,"Bu video zaten yüklendi. Mevcut video ayarlarını Studio'da kontrol et: "+record["url"])
    else:
        media=MediaFileUpload(str(video),mimetype="video/mp4",chunksize=8388608,resumable=True)
        request=api.videos().insert(part="snippet,status",body=body,media_body=media,notifySubscribers=False)
        record=dict(channel=channel,body=body,started=datetime.datetime.now(datetime.timezone.utc).isoformat())
        with receipt.open("x") as f: json.dump(record,f)
        response=None
        while response is None:
            progress,response=request.next_chunk(num_retries=5)
            if progress: print(round(progress.progress()*100),"%")
        record.update(id=response["id"],url="https://youtu.be/"+response["id"],returnedStatus=response.get("status",{}))
        save(receipt,record)
    print(record["url"],record.get("returnedStatus",{}),receipt,flush=True)
    for k,p in assets.items():
        if record.get(k): continue
        if k=="captions":
            info=dict(videoId=record["id"],language=body["snippet"]["defaultLanguage"],name="Subtitles",isDraft=False)
            api.captions().insert(part="snippet",body={"snippet":info},media_body=MediaFileUpload(str(p),mimetype="application/octet-stream")).execute()
        else:
            api.thumbnails().set(videoId=record["id"],media_body=MediaFileUpload(str(p))).execute()
        record[k]=True
        save(receipt,record)
    return record

def main():
    os.umask(0o077)
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command",choices=["check","package","channel","upload"])
    parser.add_argument("manifest",type=Path)
    parser.add_argument("--replace",action="store_true",help="Rebuild studio.txt and cover.jpg in package mode")
    parser.add_argument("--channel-id")
    parser.add_argument("--visibility",choices=["private","unlisted","public"],default="private")
    args=parser.parse_args()
    video,assets,body,duration=prepare(args.manifest.resolve())
    print(json.dumps(dict(file=str(video),seconds=duration,assets=list(assets),**body),indent=2,ensure_ascii=False))
    if args.command=="package":
        return package(args.manifest.resolve(),video,body,duration,args.replace)
    if args.command=="check":
        if "selfDeclaredMadeForKids" not in body["status"]: print("Yükleme öncesi çocuklara yönelik içerik beyanı gerekli.")
        return
    if args.command=="upload":
        require(args.channel_id and args.visibility==body["status"]["privacyStatus"],"Kanal ve görünürlük eşleşmeli")
        require("selfDeclaredMadeForKids" in body["status"],"Çocuklara yönelik içerik beyanı gerekli")
    api,channel=connect("captions" in assets)
    if args.command=="channel": return
    require(channel==args.channel_id,"Yetkili kanal eşleşmedi")
    send(api,channel,video,assets,body)

if __name__=="__main__":
    try: main()
    except (ValueError,KeyError,OSError,subprocess.CalledProcessError) as e:
        sys.exit(f"Kontrol başarısız: {e}")
    except Exception as e:
        sys.exit(f"Google işlemi tamamlanamadı ({type(e).__name__}, HTTP {getattr(getattr(e,'resp',None),'status','-')}). Kanalı, izinleri ve yükleme kaydını kontrol et.")
