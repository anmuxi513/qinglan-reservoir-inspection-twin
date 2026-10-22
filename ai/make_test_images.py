#!/usr/bin/env python3
"""生成 AI 检测自测图（含裂缝 / 渗水暗斑 / 空白三张 JPG）。

用法：
    python ai/make_test_images.py
输出：
    ai/samples/crack_test.jpg     混凝土背景 + 深色折线裂缝（模拟真实裂缝）
    ai/samples/blank_test.jpg     无病害空白背景（用于验证 0 条或低置信度）
    ai/samples/seepage_test.jpg   深色湿渍块 + 细微裂纹（用于验证 SP/CS 候选）
"""
from __future__ import annotations

import os
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT_DIR = Path(__file__).resolve().parent / "samples"
WIDTH, HEIGHT = 1280, 960


def _concrete_background(seed: int, base: int = 150) -> Image.Image:
    rng = np.random.default_rng(seed)
    gradient = np.linspace(base - 12, base + 12, HEIGHT).reshape(HEIGHT, 1)
    array = np.tile(gradient, (1, WIDTH))
    noise = rng.normal(0.0, 5.0, (HEIGHT, WIDTH))
    array = np.clip(array + noise, 0, 255).astype(np.uint8)
    return Image.fromarray(array, mode="L").convert("RGB")


def make_crack(path: Path) -> None:
    image = _concrete_background(seed=20261021)
    draw = ImageDraw.Draw(image)
    # 主裂缝：贯穿画面的折线（不同宽度，模拟张开度变化）
    main = [(60, 180), (240, 300), (430, 280), (620, 430), (820, 470), (1010, 640), (1220, 700)]
    draw.line(main, fill=(38, 36, 34), width=5, joint="curve")
    draw.line([(300, 200), (360, 520), (520, 700)], fill=(48, 46, 44), width=3)
    draw.line([(700, 430), (760, 620), (900, 760)], fill=(52, 50, 48), width=2)
    # 细微分支
    draw.line([(430, 280), (500, 240), (560, 260)], fill=(60, 58, 56), width=2)
    draw.line([(820, 470), (880, 520), (930, 500)], fill=(60, 58, 56), width=2)
    image = image.filter(ImageFilter.GaussianBlur(0.6))
    image.save(path, "JPEG", quality=92)


def make_blank(path: Path) -> None:
    image = _concrete_background(seed=20261022, base=148)
    image = image.filter(ImageFilter.GaussianBlur(0.4))
    image.save(path, "JPEG", quality=92)


def make_seepage(path: Path) -> None:
    image = _concrete_background(seed=20261023, base=152)
    draw = ImageDraw.Draw(image)
    draw.ellipse([(520, 540), (900, 800)], fill=(95, 92, 88))
    draw.ellipse([(600, 600), (760, 720)], fill=(80, 78, 75))
    draw.line([(380, 260), (520, 430), (700, 470)], fill=(45, 43, 41), width=3)
    image = image.filter(ImageFilter.GaussianBlur(1.2))
    image.save(path, "JPEG", quality=92)


def main() -> int:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    make_crack(OUT_DIR / "crack_test.jpg")
    make_blank(OUT_DIR / "blank_test.jpg")
    make_seepage(OUT_DIR / "seepage_test.jpg")
    for name in ("crack_test.jpg", "blank_test.jpg", "seepage_test.jpg"):
        path = OUT_DIR / name
        print("[OK] {} ({} bytes)".format(path, os.path.getsize(path)))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
