"""원본 사진 → 청첩장에 올릴 사진으로 한 번에 변환.

쓰는 법
-------
1. 원본을 images/_raw/ 에 넣습니다. (이 폴더는 저장소에 올라가지 않습니다)

       images/_raw/main.jpg     ← 첫 화면에 쓸 사진
       images/_raw/01.jpg       ← 갤러리. 보여줄 순서대로 이름을 붙이세요.
       images/_raw/02.jpg
       images/_raw/share.jpg    ← (선택) 카톡 미리보기용. 없으면 main 으로 만듭니다.
       images/_raw/timeline/01.jpg  ← (선택) '우리의 10년' 칸의 사진.
       images/_raw/timeline/02.jpg     앞의 숫자가 몇 번째 칸인지를 뜻합니다.
                                       01 02 08 09 처럼 띄엄띄엄 넣어도
                                       1·2·8·9 번째 칸으로 제자리에 들어갑니다.

   확장자는 jpg / jpeg / png / heic 중 아무거나 됩니다.
   이름은 01, 02 … 처럼 자리수를 맞춰주세요. 그래야 10번이 2번 뒤로 가지 않습니다.

2. 실행합니다.

       python tools/photos.py

3. images/ 아래가 전부 새로 만들어지고, config.js 의 갤러리 장수도 같이 맞춰집니다.

하는 일
-------
- 큰 사진을 웹에 맞게 줄입니다. (아래 설정값)
- 격자에 쓸 작은 사진을 따로 만듭니다. 덕분에 첫 로딩이 훨씬 가볍습니다.
- **EXIF 를 지웁니다.** 폰으로 찍은 사진에는 촬영 위치(집 좌표!)와 기기 정보가
  들어 있는 경우가 많습니다. 그대로 올리면 같이 공개됩니다.
- 사진이 눕혀져 나오는 문제(회전 정보)를 미리 바로잡습니다.
"""

import io
import os
import re
import sys
import glob

try:
    from PIL import Image, ImageOps, ImageFilter
except ImportError:
    sys.exit("Pillow 가 필요합니다:  pip install pillow")


# ============================================================
#  설정 — 이 숫자만 바꾸면 됩니다
# ============================================================

# 갤러리에서 눌러 크게 봤을 때의 사진 크기 (긴 변 기준, px)
#   1080 : 요즘 폰에서 꽉 채워도 선명합니다. 인쇄하면 9cm 정도라 쓸모가 없습니다.
#   1440 : 더 선명하지만 용량이 늘고, 인쇄도 12cm 까지 됩니다.
#    800 : 가장 안전하지만 큰 화면에서 약간 흐릿합니다.
GALLERY_LONG_SIDE = 1080

# 갤러리 격자(작은 네모)에 쓸 사진 크기. 정사각으로 잘립니다.
THUMB_SIZE = 400

# 첫 화면 사진의 가로 크기
MAIN_WIDTH = 1200

# 카톡 미리보기용 (가로:세로 비율이 정해져 있습니다)
SHARE_SIZE = (1200, 630)

# 카톡 카드는 사진을 안 자릅니다. 전체가 다 보입니다.
# 다만 가로로 긴 카드라 옆에 자리가 남고, 그 자리를 같은 사진을
# 흐리게 깔아 메웁니다. 이 값은 '그 흐린 뒷배경'의 세로 기준점입니다.
# 0=맨 위, 1=맨 아래. 앞에 놓이는 사진에는 영향이 없습니다.
SHARE_FOCUS = 0.55

# 타임라인(우리의 이야기) 사진. 동그랗게 잘려 들어가므로 정사각으로 만듭니다.
# 화면에서는 작게 나오지만, 고화질 폰에서도 선명하도록 네 배로 만듭니다.
TIMELINE_SIZE = (480, 480)          # 1:1
TIMELINE_FOCUS = 0.38               # 얼굴이 잘리지 않도록 위쪽을 기준으로 잡습니다

# jpg 품질. 82 정도면 눈으로는 차이를 못 느끼면서 용량이 꽤 줄어듭니다.
QUALITY = 82


# ============================================================

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "images", "_raw")
OUT = os.path.join(ROOT, "images")
GAL = os.path.join(OUT, "gallery")
THUMB = os.path.join(GAL, "thumb")
RAW_TL = os.path.join(RAW, "timeline")
TL = os.path.join(OUT, "timeline")

EXTS = ("jpg", "jpeg", "png", "webp", "heic", "HEIC", "JPG", "JPEG", "PNG")


def load(path):
    """사진을 열고, 회전 정보를 반영하고, EXIF 를 떼어냅니다."""
    im = Image.open(path)
    im = ImageOps.exif_transpose(im)          # 눕혀진 사진 바로 세우기
    if im.mode not in ("RGB", "L"):
        im = im.convert("RGB")
    # 새 이미지로 복사하면 EXIF 가 따라오지 않습니다
    clean = Image.new(im.mode, im.size)
    clean.putdata(list(im.getdata()))
    return clean


def save(im, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, "JPEG", quality=QUALITY, optimize=True, progressive=True)
    return os.path.getsize(path)


def fit(im, long_side):
    """비율을 지키면서 긴 변을 맞춥니다. 원본보다 키우지는 않습니다."""
    w, h = im.size
    if max(w, h) <= long_side:
        return im.copy()
    if w >= h:
        new = (long_side, round(h * long_side / w))
    else:
        new = (round(w * long_side / h), long_side)
    return im.resize(new, Image.LANCZOS)


def fit_width(im, width):
    """가로를 맞춥니다. 첫 화면은 화면 가로를 꽉 채우므로 가로가 기준입니다."""
    w, h = im.size
    if w <= width:
        return im.copy()
    return im.resize((width, round(h * width / w)), Image.LANCZOS)


def square(im, size):
    """가운데를 정사각으로 잘라냅니다."""
    return ImageOps.fit(im, (size, size), Image.LANCZOS, centering=(0.5, 0.4))


def box(im, size):
    """카톡 미리보기 카드를 만듭니다. 사진은 한 군데도 안 잘립니다.

    카톡 카드는 가로로 긴 네모(1200x630)입니다. 그런데 우리 사진은
    세로로 깁니다. 그냥 맞추면 위아래가 왕창 잘려 나갑니다.

    그래서 잘라내는 대신 이렇게 합니다.
      1) 사진을 크게 늘려 네모를 꽉 채운 뒤 뿌옇게 흐려서 뒤에 깝니다.
      2) 그 위에 사진 전체를 통째로 가운데에 얹습니다.
    옆에 남는 자리가 흐린 사진으로 메워져서 비어 보이지 않고,
    가운데 사진은 한 군데도 안 잘립니다.
    """
    W, H = size

    # 1) 뒷배경 — 네모를 꽉 채우게 잘라 늘린 뒤 뿌옇게
    back = ImageOps.fit(im, size, Image.LANCZOS, centering=(0.5, SHARE_FOCUS))
    back = back.filter(ImageFilter.GaussianBlur(28))
    # 뒤가 너무 또렷하면 앞사진과 뒤섞여 보입니다. 살짝 하얗게 눌러둡니다.
    back = Image.blend(back, Image.new('RGB', size, (255, 255, 255)), 0.28)

    # 2) 앞사진 — 네모 안에 '통째로' 들어가는 가장 큰 크기로
    r = min(W / float(im.width), H / float(im.height))
    fw, fh = max(1, int(round(im.width * r))), max(1, int(round(im.height * r)))
    front = im.resize((fw, fh), Image.LANCZOS)

    back.paste(front, ((W - fw) // 2, (H - fh) // 2))
    return back


def timeline_sources():
    """images/_raw/timeline/ 안의 사진을 (몇 번째 칸, 파일) 짝으로 돌려줍니다.

    파일 이름 앞의 숫자가 곧 칸 번호입니다. 08.jpg 는 여덟 번째 칸입니다.
    그래서 사진이 있는 칸만 띄엄띄엄 채워도 자리가 밀리지 않습니다.
    숫자로 시작하지 않는 이름은 뒤에 남는 칸부터 차례로 넣습니다.
    """
    if not os.path.isdir(RAW_TL):
        return []
    files = []
    for e in EXTS:
        files += glob.glob(os.path.join(RAW_TL, "*." + e))

    numbered, rest = {}, []
    for f in sorted(set(files)):
        n = os.path.splitext(os.path.basename(f))[0]
        m = re.match(r"^(\d+)", n)
        if m and int(m.group(1)) >= 1:
            numbered.setdefault(int(m.group(1)), f)
        else:
            rest.append(f)

    slot = 1
    for f in sorted(rest, key=lambda p: os.path.basename(p).lower()):
        while slot in numbered:
            slot += 1
        numbered[slot] = f
        slot += 1

    return sorted(numbered.items())


def update_story_photos(by_slot):
    """config.js 의 story.items 에 사진 경로를 칸 번호대로 채웁니다.

    by_slot 은 {1: '…/01.jpg', 8: '…/08.jpg'} 처럼 몇 번째 칸인지를
    열쇠로 삼은 꾸러미입니다. story: { … } 블록 안에서만 바꾸고,
    사진이 없는 칸은 빈 액자로 둡니다. 칸보다 사진이 많으면 남는 건
    쓰이지 않습니다.
    """
    p = os.path.join(ROOT, "js", "config.js")
    s = io.open(p, encoding="utf-8").read()
    start = s.find(chr(10) + "  story: {")
    if start < 0:
        return 0
    end = s.find(chr(10) + "  },", start)
    if end < 0:
        return 0
    block = s[start:end]

    box = {"i": 0, "n": 0}

    def sub(m):
        box["i"] += 1
        val = by_slot.get(box["i"], "")
        if val:
            box["n"] += 1
        return m.group(1) + val + m.group(3)

    new_block = re.sub(r"(photo:\s*')([^']*)(')", sub, block)
    if new_block == block:
        return 0
    io.open(p, "w", encoding="utf-8", newline=chr(10)).write(s[:start] + new_block + s[end:])
    return box["n"]


def find_one(name):
    for e in EXTS:
        p = os.path.join(RAW, name + "." + e)
        if os.path.exists(p):
            return p
    return None


def gallery_sources():
    """main / share 를 뺀 나머지를 이름순으로"""
    files = []
    for e in EXTS:
        files += glob.glob(os.path.join(RAW, "*." + e))
    files = [f for f in files
             if os.path.splitext(os.path.basename(f))[0].lower() not in ("main", "share")]
    # 10 이 2 뒤로 가지 않도록 숫자는 숫자로 비교합니다
    def key(f):
        n = os.path.splitext(os.path.basename(f))[0]
        m = re.match(r"^(\d+)", n)
        return (0, int(m.group(1)), n) if m else (1, 0, n.lower())
    return sorted(set(files), key=key)


def update_config(count):
    """config.js 의 갤러리 장수를 실제 파일 수에 맞춥니다."""
    p = os.path.join(ROOT, "js", "config.js")
    s = io.open(p, encoding="utf-8").read()
    new, n = re.subn(r"galleryCount:\s*\d+", "galleryCount: %d" % count, s)
    if n and new != s:
        io.open(p, "w", encoding="utf-8", newline="\n").write(new)
        return True
    return False


def main():
    if not os.path.isdir(RAW):
        os.makedirs(RAW, exist_ok=True)
        print("images/_raw/ 를 만들었습니다. 여기에 원본을 넣고 다시 실행하세요.")
        print("  main.jpg  = 첫 화면,  01.jpg 02.jpg … = 갤러리")
        return

    total = 0

    # ---- 첫 화면 ----
    src = find_one("main")
    if src:
        im = load(src)
        big = fit_width(im, MAIN_WIDTH)
        size = save(big, os.path.join(OUT, "main.jpg"))
        total += size
        print("첫 화면   main.jpg          %sx%s  %dKB" % (big.size + (size // 1024,)))

        # 카톡 미리보기 — 따로 안 주면 첫 화면 사진에서 만듭니다
        if not find_one("share"):
            size = save(box(im, SHARE_SIZE), os.path.join(OUT, "share.jpg"))
            total += size
            print("카톡 공유 share.jpg         %sx%s  %dKB"
                  % (SHARE_SIZE + (size // 1024,)))
    else:
        print("! images/_raw/main.jpg 이 없어 첫 화면은 건너뜁니다")

    if find_one("share"):
        im = load(find_one("share"))
        size = save(box(im, SHARE_SIZE), os.path.join(OUT, "share.jpg"))
        total += size
        print("카톡 공유 share.jpg         %sx%s  %dKB" % (SHARE_SIZE + (size // 1024,)))

    # ---- 우리의 타임라인 ----
    tls = timeline_sources()
    if tls:
        for old in glob.glob(os.path.join(TL, "*.jpg")):
            os.remove(old)
        print()
        made = {}
        for slot, f in tls:
            im = load(f)
            cut = ImageOps.fit(im, TIMELINE_SIZE, Image.LANCZOS,
                               centering=(0.5, TIMELINE_FOCUS))
            name = "%02d.jpg" % slot
            size = save(cut, os.path.join(TL, name))
            total += size
            made[slot] = "images/timeline/" + name
            print("타임라인 %2d번 칸  %-20s %dKB"
                  % (slot, os.path.basename(f), size // 1024))
        n = update_story_photos(made)
        if n:
            print("config.js 의 타임라인 사진 %d 장을 연결했습니다." % n)

    # ---- 갤러리 ----
    srcs = gallery_sources()
    if srcs:
        # 지난번에 만든 것이 남아 장수가 줄었을 때 섞이지 않도록 비웁니다
        for old in glob.glob(os.path.join(GAL, "*.jpg")) + glob.glob(os.path.join(THUMB, "*.jpg")):
            os.remove(old)

        print()
        for i, f in enumerate(srcs, 1):
            im = load(f)
            big = save(fit(im, GALLERY_LONG_SIDE), os.path.join(GAL, "%d.jpg" % i))
            small = save(square(im, THUMB_SIZE), os.path.join(THUMB, "%d.jpg" % i))
            total += big + small
            print("갤러리 %2d  %-22s 크게 %dKB  격자 %dKB"
                  % (i, os.path.basename(f), big // 1024, small // 1024))

        if update_config(len(srcs)):
            print("\nconfig.js 의 갤러리 장수를 %d 로 맞췄습니다." % len(srcs))
    else:
        print("\n! images/_raw/ 에 갤러리 사진이 없습니다")

    print("\n합계 %.1fMB" % (total / 1024 / 1024))
    print("확인:  python tools/devserver.py")


if __name__ == "__main__":
    main()
