#!/usr/bin/env python3
"""从一个品牌主色生成主题文件（12 档主色阶 + 品牌相关的阴影、渐变、焦点色）。

用法：
    python3 scripts/make-theme.py "#1E63C4" ocean "海蓝" > assets/templates/assets/css/themes/ocean.css

原理：以内置参考色阶的 12 档色阶为参照，保留每一档相对主色(70 档)的明度和彩度比例，
只替换色相，所以新主题保留参考色阶的深浅节奏。生成后请目视检查：
主按钮白字对比度、表头文字(90 档)在表头底色(00 档)上是否清晰。
"""
import math
import sys

# 内置参考色阶，仅用于明度和彩度计算
REFERENCE = {
    "00": "#F5FAF7", "10": "#EAF5EE", "20": "#CDE6D5", "30": "#A5CFB3",
    "40": "#7FB995", "50": "#5EA47A", "60": "#3F9065", "70": "#2B7C4C",
    "80": "#21663E", "90": "#194A30", "100": "#123625", "110": "#0B2117",
}


def hex_to_rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def rgb_to_hex(rgb):
    return "#" + "".join(f"{round(max(0, min(1, c)) * 255):02X}" for c in rgb)


def _lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def _delin(c):
    return 12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055


def rgb_to_oklch(rgb):
    r, g, b = (_lin(c) for c in rgb)
    l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b
    m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b
    s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b
    l, m, s = (x ** (1 / 3) for x in (l, m, s))
    L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s
    a = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s
    bb = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s
    return L, math.hypot(a, bb), math.degrees(math.atan2(bb, a)) % 360


def oklch_to_rgb(L, C, H):
    a, b = C * math.cos(math.radians(H)), C * math.sin(math.radians(H))
    l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
    m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
    s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3
    r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s
    g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s
    bl = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
    return tuple(_delin(max(0.0, c)) if c >= 0 else 0.0 for c in (r, g, bl)), (r, g, bl)


def in_gamut(raw):
    return all(-1e-4 <= c <= 1 + 1e-4 for c in raw)


def fit(L, C, H):
    """超出 sRGB 时只降彩度，保持明度和色相。"""
    for _ in range(40):
        rgb, raw = oklch_to_rgb(L, C, H)
        if in_gamut(raw):
            return rgb
        C *= 0.95
    return oklch_to_rgb(L, 0, H)[0]


def scale(brand_hex):
    if brand_hex.upper() == REFERENCE["70"]:
        return dict(REFERENCE)  # 参考主色直接复用内置色阶
    ref70 = rgb_to_oklch(hex_to_rgb(REFERENCE["70"]))
    br = rgb_to_oklch(hex_to_rgb(brand_hex))
    out = {}
    for step, ref_hex in REFERENCE.items():
        L, C, _ = rgb_to_oklch(hex_to_rgb(ref_hex))
        Ln = br[0] + (L - ref70[0]) * ((1 - br[0]) / (1 - ref70[0]) if L > ref70[0] else br[0] / ref70[0])
        Cn = br[1] * (C / ref70[1]) if ref70[1] else 0
        out[step] = rgb_to_hex(fit(Ln, Cn, br[2])) if step != "70" else brand_hex.upper()
    return out


def rgb_triplet(h):
    return ", ".join(str(round(c * 255)) for c in hex_to_rgb(h))


def tint(h, toward_white):
    r = hex_to_rgb(h)
    return rgb_to_hex(tuple(c + (1 - c) * toward_white for c in r))


def render(brand_hex, key, label):
    s = scale(brand_hex)
    lines = [
        f"/* 主题：{label}（{key}）",
        f" * 由 scripts/make-theme.py 从主色 {brand_hex.upper()} 生成。只放与品牌色相关的变量，",
        " * 其余 token 在 tokens.css。切换主题：页面里把这个文件换成另一个主题文件即可。",
        " */",
        ":root {",
    ]
    lines += [f"  --primary-{k}: {v};" for k, v in s.items()]
    lines += [
        "",
        "  /* 品牌色 RGB 分量，供带透明度的阴影 / 焦点光圈使用 */",
        f"  --brand-rgb: {rgb_triplet(s['70'])};",
        f"  --shadow-rgb: {rgb_triplet(s['100'])};",
        "",
        "  /* 品牌区域：Logo 资产位底色（接入真实 Logo 后可不用） */",
        f"  --brand-mark-bg: linear-gradient(145deg, {s['50']}, {s['80']});",
        "",
        "  /* 氛围渐变：顶部导航、弹窗标题栏、概要卡、指标卡 */",
        f"  --header-bg-gradient: linear-gradient(90deg, rgba(255,255,255,.10) 0%, rgba(255,255,255,.40) 34.59%, rgba({rgb_triplet(s['00'])},.50) 100%);",
        f"  --modal-header-gradient: linear-gradient(0deg, #FFF 0%, rgba(255,255,255,.65) 46.15%, rgba({rgb_triplet(s['10'])},.35) 100%);",
        f"  --card-gradient-normal: linear-gradient(166deg, {tint(s['10'], 0.2)} 0%, #FBFCFD 100%);",
        f"  --card-gradient-success: linear-gradient(166deg, {tint(s['10'], 0.2)} 0%, {tint(s['00'], 0.5)} 100%);",
        "",
        "  /* 图表主序列中与品牌相关的三档 */",
        f"  --chart-series-1: {s['70']};",
        f"  --chart-series-4: {s['40']};",
        f"  --chart-series-6: {s['20']};",
        "}",
        "",
    ]
    return "\n".join(lines)


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    brand = sys.argv[1]
    key = sys.argv[2] if len(sys.argv) > 2 else "custom"
    label = sys.argv[3] if len(sys.argv) > 3 else key
    sys.stdout.write(render(brand, key, label))
