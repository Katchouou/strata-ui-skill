#!/usr/bin/env python3
"""原型静态检查：python3 scripts/check.py <原型目录或 HTML 文件>

检查项（只报告，不修改）：
  1. 页面 / 组件 CSS 里的硬编码颜色（tokens.css 与 themes/ 之外的 #hex、rgb()、rgba() 字面量）
  2. 表格或详情里用 `--` 表示空值
  3. 外部 CDN 或网络资源（图标、字体、脚本、样式）
  4. CSS / JS 链接缺少 ?v= 版本号
  5. 页面没有同时引入 tokens.css 和一个主题文件
退出码：有问题为 1，没有为 0。
"""
import pathlib
import re
import sys

HEX = re.compile(r"#[0-9A-Fa-f]{3,8}\b")
RGB = re.compile(r"rgba?\(\s*\d")
EMPTY_DASH = re.compile(r">\s*--\s*<")
EXTERNAL = re.compile(r"""(?:src|href)\s*=\s*["'](https?:)?//[^"']+["']""", re.I)
ASSET_LINK = re.compile(r"""(?:src|href)\s*=\s*["']([^"']+\.(?:css|js))(\?[^"']*)?["']""", re.I)
TOKEN_FILES = {"tokens.css"}


def is_token_file(p: pathlib.Path) -> bool:
    return p.name in TOKEN_FILES or "themes" in p.parts or p.name.endswith(".min.js")


def strip_css_comments(text):
    return re.sub(r"/\*.*?\*/", "", text, flags=re.S)


def check_css(p, problems):
    text = strip_css_comments(p.read_text(encoding="utf-8", errors="ignore"))
    for i, line in enumerate(text.splitlines(), 1):
        if HEX.search(line) or RGB.search(line):
            problems.append(f"{p}:{i} 硬编码颜色：{line.strip()[:120]}")


def check_html(p, problems):
    text = p.read_text(encoding="utf-8", errors="ignore")
    for m in EMPTY_DASH.finditer(text):
        line = text.count("\n", 0, m.start()) + 1
        problems.append(f"{p}:{line} 空值写成了 `--`，应为 `-`")
    for m in EXTERNAL.finditer(text):
        line = text.count("\n", 0, m.start()) + 1
        problems.append(f"{p}:{line} 引用了外部资源：{m.group(0)[:120]}")
    links = ASSET_LINK.findall(text)
    for href, query in links:
        if href.endswith(".min.js"):
            continue
        if not query or "v=" not in query:
            problems.append(f"{p} 资源链接缺少版本号 ?v=：{href}")
    hrefs = [h for h, _ in links]
    if not any(h.endswith("tokens.css") for h in hrefs):
        problems.append(f"{p} 没有引入 tokens.css")
    if not any("/themes/" in h or h.startswith("themes/") for h in hrefs):
        problems.append(f"{p} 没有引入主题文件（assets/css/themes/*.css）")
    for m in re.finditer(r"<style[^>]*>(.*?)</style>", text, flags=re.S):
        css = strip_css_comments(m.group(1))
        if HEX.search(css) or RGB.search(css):
            line = text.count("\n", 0, m.start()) + 1
            problems.append(f"{p}:{line} 页面内 <style> 有硬编码颜色")


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    root = pathlib.Path(sys.argv[1])
    files = [root] if root.is_file() else sorted(root.rglob("*"))
    problems = []
    for p in files:
        if not p.is_file() or is_token_file(p):
            continue
        if p.suffix == ".css":
            check_css(p, problems)
        elif p.suffix in (".html", ".htm"):
            check_html(p, problems)
    for line in problems:
        print(line)
    print(f"\n共 {len(problems)} 个问题" if problems else "检查通过")
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
