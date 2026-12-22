"""Mät ljud utan att ändra filerna. Kräver ffmpeg och ffprobe."""
import json, pathlib, subprocess, sys
files=[pathlib.Path(p) for p in sys.argv[1:]] or sorted(pathlib.Path("snd").glob("*.*"))
if not files: raise SystemExit("Inga ljudfiler")
def inspect(path):
    info=json.loads(subprocess.check_output(["ffprobe","-v","error","-select_streams","a:0","-show_entries","stream=codec_name,channels,sample_rate,duration","-of","json",str(path)]))["streams"][0]
    log=subprocess.run(["ffmpeg","-hide_banner","-nostdin","-i",str(path),"-map","0:a:0","-af","loudnorm=print_format=json","-f","null","-"],stderr=subprocess.PIPE,text=True,check=True).stderr
    level=json.loads(log[log.rindex("{"):log.rindex("}")+1])
    return dict(file=str(path),**info,LUFS=level["input_i"],dBTP=level["input_tp"],LRA=level["input_lra"])
print(json.dumps([inspect(path) for path in files],ensure_ascii=False,indent=2))
