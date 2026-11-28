from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "Instagram_NR_Company"
OUT.mkdir(exist_ok=True)
SIZE = 1080
NAVY = (5, 15, 45)
WHITE = (255, 255, 255)
GRAPHITE = (25, 27, 32)
STEEL = (15, 59, 87)
OFF = (244, 245, 247)
MUTED = (148, 163, 184)
FONT_REG = r"C:\Windows\Fonts\segoeui.ttf"
FONT_BOLD = r"C:\Windows\Fonts\segoeuib.ttf"
FONT_LIGHT = r"C:\Windows\Fonts\segoeuil.ttf"

def font(size, weight="regular"):
    return ImageFont.truetype({"regular": FONT_REG, "bold": FONT_BOLD, "light": FONT_LIGHT}[weight], size)

def text(draw, xy, value, size, color, weight="regular", anchor=None):
    draw.text(xy, value, font=font(size, weight), fill=color, anchor=anchor)

def tracked(draw, xy, value, size, color, spacing=4, weight="regular"):
    x, y = xy
    f = font(size, weight)
    for char in value:
        draw.text((x, y), char, font=f, fill=color)
        x += draw.textlength(char, font=f) + spacing

def logo_mark():
    src = Image.open(ROOT / 'Logo “NR” Branco Minimalista.png').convert("RGB")
    # Recover the white mark's antialiasing as transparency from the dark source.
    px = src.load()
    mask = Image.new("L", src.size, 0)
    mp = mask.load()
    for y in range(src.height):
        for x in range(src.width):
            r, g, b = px[x, y]
            lum = (r * 299 + g * 587 + b * 114) // 1000
            mp[x, y] = max(0, min(255, int((lum - 28) * 255 / 227)))
    bbox = mask.getbbox()
    mark = Image.new("RGBA", src.size, (255, 255, 255, 0))
    mark.putalpha(mask)
    return mark.crop(bbox)

MARK = logo_mark()

def base(color):
    return Image.new("RGB", (SIZE, SIZE), color)

def save(img, name):
    path = OUT / name
    img.save(path, "PNG", optimize=True)
    return path

def footer(img, dark=True, section="NR COMPANY"):
    d = ImageDraw.Draw(img)
    c = WHITE if dark else GRAPHITE
    sub = (117, 137, 163) if dark else (95, 106, 120)
    d.line((72, 982, 1008, 982), fill=(32, 49, 78) if dark else (214, 219, 226), width=2)
    tracked(d, (74, 1001), section, 15, c, 2, "bold")
    text(d, (1005, 1000), "NR / 2026", 15, sub, "regular", "ra")

def logo_at(img, xy, width, color=WHITE):
    mark = MARK.copy()
    mark.thumbnail((width, width), Image.Resampling.LANCZOS)
    if color != WHITE:
        tint = Image.new("RGBA", mark.size, color + (255,))
        tint.putalpha(mark.getchannel("A"))
        mark = tint
    img.paste(mark, xy, mark)

def top_label(d, label, dark=True, right=None):
    c = WHITE if dark else GRAPHITE
    tracked(d, (74, 62), "NR COMPANY", 16, c, 2, "bold")
    d.line((74, 99, 1006, 99), fill=(34, 54, 84) if dark else (215, 221, 228), width=2)
    tracked(d, (74, 126), label.upper(), 14, STEEL if not dark else (127, 178, 207), 2, "bold")
    if right:
        text(d, (1006, 126), right, 14, MUTED if dark else (106, 118, 132), "regular", "ra")

def post_01():
    im = base(NAVY); d = ImageDraw.Draw(im)
    top_label(d, "Tecnologia com propósito", True, "01 / APRESENTAÇÃO")
    # Precise open-frame device: deliberate geometry, no decorative effects.
    d.rectangle((74, 245, 1006, 865), outline=(21, 49, 83), width=2)
    d.rectangle((74, 245, 89, 390), fill=STEEL)
    tracked(d, (125, 318), "UMA EMPRESA DE TECNOLOGIA", 16, (164, 185, 209), 3, "bold")
    text(d, (120, 410), "Tecnologia", 74, WHITE, "bold")
    text(d, (120, 502), "com propósito.", 74, WHITE, "light")
    d.line((124, 641, 292, 641), fill=(55, 123, 162), width=5)
    text(d, (124, 683), "Autoridade. Precisão. Evolução.", 26, (198, 210, 225), "regular")
    footer(im)
    return save(im, "01_Apresentacao.png")

def post_02():
    im = base(OFF); d = ImageDraw.Draw(im)
    top_label(d, "Princípio da marca", False, "02 / IDENTIDADE")
    # Editorial typographic layout with a restrained blue index.
    text(d, (78, 236), "A forma", 88, GRAPHITE, "bold")
    text(d, (78, 342), "e o nome", 88, GRAPHITE, "light")
    text(d, (78, 448), "carregam", 88, GRAPHITE, "bold")
    text(d, (78, 554), "a marca.", 88, GRAPHITE, "light")
    d.rectangle((823, 257, 1002, 713), fill=NAVY)
    logo_at(im, (841, 407), 144)
    text(d, (78, 762), "Identidade clara. Presença consistente.", 25, (76, 88, 104))
    footer(im, False)
    return save(im, "02_Principio_da_Marca.png")

def post_03():
    im = base(NAVY); d = ImageDraw.Draw(im)
    top_label(d, "Uma marca em evolução", True, "03 / DIREÇÃO")
    text(d, (75, 235), "Feita para", 76, (179, 193, 211), "light")
    text(d, (75, 326), "evoluir.", 112, WHITE, "bold")
    # Three disciplined strokes signal progression without implying a product.
    y0 = 585
    for i, (w, label) in enumerate([(386, "HOJE"), (566, "AMANHÃ"), (746, "ADiante")]):
        y = y0 + i * 80
        d.line((78, y, w, y), fill=STEEL if i < 2 else (71, 139, 175), width=5)
        d.ellipse((w-9, y-9, w+9, y+9), fill=(121, 183, 210))
        tracked(d, (w+28, y-12), label.upper(), 15, (165, 183, 205), 2, "bold")
    text(d, (78, 858), "Uma identidade capaz de acompanhar novos caminhos.", 22, (193, 205, 220))
    footer(im)
    return save(im, "03_Feita_para_Evoluir.png")

def post_04():
    im = base(WHITE); d = ImageDraw.Draw(im)
    top_label(d, "Clareza em cada ponto de contato", False, "04 / PRINCÍPIO")
    tracked(d, (78, 231), "CLAREZA", 20, STEEL, 4, "bold")
    text(d, (74, 290), "em cada", 89, GRAPHITE, "light")
    text(d, (74, 398), "ponto de", 89, GRAPHITE, "bold")
    text(d, (74, 506), "contato.", 89, GRAPHITE, "light")
    # Ordered modules echo the manual's geometric design language.
    xs = [78, 315, 552, 789]
    labels = ["FORMA", "RITMO", "FOCO", "RESPIRO"]
    for i, x in enumerate(xs):
        d.rectangle((x, 701, x+205, 820), fill=OFF if i % 2 == 0 else (230, 236, 242))
        d.rectangle((x, 701, x+205, 711), fill=STEEL if i in (0, 3) else NAVY)
        tracked(d, (x+17, 756), labels[i], 15, GRAPHITE, 1, "bold")
    footer(im, False)
    return save(im, "04_Clareza.png")

def post_05():
    im = base(NAVY); d = ImageDraw.Draw(im)
    top_label(d, "NR Company", True, "05 / ASSINATURA")
    # Large approved monogram, isolated from its raster background.
    logo_at(im, (77, 222), 920)
    d.rectangle((78, 791, 93, 887), fill=STEEL)
    text(d, (122, 790), "NR Company", 40, WHITE, "bold")
    text(d, (122, 846), "Autoridade  /  Precisão  /  Evolução", 20, (172, 190, 211))
    footer(im)
    return save(im, "05_Nossa_Assinatura.png")

def carousel_cover():
    im = base(OFF); d = ImageDraw.Draw(im)
    top_label(d, "Fundamentos da identidade", False, "CARROSSEL 01 / 04")
    d.rectangle((744, 207, 1006, 818), fill=NAVY)
    for j, h in enumerate((116, 204, 292)):
        d.rectangle((790, 706-j*104, 956, 706-j*104+h), outline=(63, 100, 135), width=3)
    tracked(d, (78, 252), "TRÊS PRINCÍPIOS", 18, STEEL, 3, "bold")
    text(d, (74, 330), "guiam", 91, GRAPHITE, "light")
    text(d, (74, 436), "a nossa", 91, GRAPHITE, "bold")
    text(d, (74, 542), "identidade.", 91, GRAPHITE, "light")
    text(d, (78, 714), "DESLIZE PARA CONHECER", 24, (86, 101, 120), "bold")
    footer(im, False, "NR COMPANY  /  PRINCÍPIOS")
    return save(im, "06_Carrossel_1_Capa.png")

def carousel_pillar(index, title, lines, accent):
    im = base(NAVY); d = ImageDraw.Draw(im)
    top_label(d, "Fundamentos da identidade", True, f"CARROSSEL {index:02d} / 04")
    tracked(d, (79, 253), f"0{index-1}  /  PRINCÍPIO", 18, (123, 176, 204), 3, "bold")
    text(d, (72, 340), title, 92, WHITE, "bold")
    d.rectangle((78, 480, 280, 492), fill=accent)
    y = 550
    for line in lines:
        text(d, (78, y), line, 34, (208, 218, 230), "regular")
        y += 54
    d.rectangle((790, 750, 1005, 900), outline=(45, 68, 98), width=2)
    tracked(d, (815, 805), f"0{index-1}", 43, (123, 176, 204), 4, "light")
    footer(im, True, "NR COMPANY  /  PRINCÍPIOS")
    return save(im, f"06_Carrossel_{index}_Pilar_{title}.png")

def main():
    posts = [post_01(), post_02(), post_03(), post_04(), post_05(), carousel_cover(),
             carousel_pillar(2, "Autoridade", ["Uma presença firme,", "sem excessos."], (69, 133, 168)),
             carousel_pillar(3, "Precisão", ["Geometria, clareza", "e consistência."], (102, 159, 185)),
             carousel_pillar(4, "Evolução", ["Uma identidade que", "acompanha novos", "caminhos."], (136, 184, 201))]
    # Contact sheet for quick review and ordering.
    thumb = 360
    sheet = Image.new("RGB", (thumb*3, thumb*3), (228, 232, 238))
    for i, path in enumerate(posts):
        im = Image.open(path).convert("RGB").resize((thumb, thumb), Image.Resampling.LANCZOS)
        sheet.paste(im, ((i % 3)*thumb, (i // 3)*thumb))
    sheet.save(OUT / "00_Preview_da_Serie.png", "PNG", optimize=True)
    print("\n".join(str(p) for p in posts))
    print(OUT / "00_Preview_da_Serie.png")

if __name__ == "__main__":
    main()
