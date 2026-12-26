"""Render the reviewed December brochures, optionally selecting model IDs."""
import importlib.util
from pathlib import Path
import sys

import fitz
from PIL import Image
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path(r'D:\本地资源库\电脑相关\电脑册子归档\ver2')
FILES = {
    'mcipca1': '工控机IPC/A系列/MCIPCA1 brochure.pdf',
    'mcipca2': '工控机IPC/A系列/MCIPCA2 brochure.pdf',
    'mcipcb11': '工控机IPC/B系列/MCIPCB11 brochure.pdf',
    'mcipcb9': '工控机IPC/B系列/MCIPCB9 brochure.pdf',
    'mcsrg1': '软路由SR/MCSRG1 Brochure.pdf',
    'mcsrg2': '软路由SR/MCSRG2 Brochure.pdf',
    'mcsrb1': '软路由SR/MCSRB1 brochure.pdf',
}
sys.dont_write_bytecode = True
module = importlib.util.spec_from_file_location('product_views', ROOT / 'scripts/pdf-product-images.py')
helper = importlib.util.module_from_spec(module)
module.loader.exec_module(helper)

for model in sys.argv[1:] or FILES:
    relative = FILES[model]
    source = SOURCE / relative
    reader = PdfReader(source)
    assert len(reader.pages) == 1 and model.upper() in reader.pages[0].extract_text()
    if model in ('mcipca1', 'mcipca2', 'mcipcb11', 'mcsrb1'):
        views = helper.rendered_images(reader.pages[0], scale=6)
        if model == 'mcipcb11':
            # The smaller middle occurrence is an old processor badge, not a panel.
            views = [views[0], views[2]]
    else:
        # These revised PDFs wrap the artwork in Form XObjects. Render the visible
        # page regions so Form transforms, clipping and soft masks stay applied.
        with fitz.open(source) as doc:
            page = doc[0]
            photos = [im for im in page.get_image_info() if im['width'] > 100
                      and im['height'] > 100 and 100 < im['bbox'][1] < 300
                      and im['bbox'][3] < 340]
            photos.sort(key=lambda im: im['bbox'][0])
            assert len(photos) == 2, (model, photos)
            views = []
            for photo in photos:
                pix = page.get_pixmap(matrix=fitz.Matrix(6, 6), clip=fitz.Rect(photo['bbox']), alpha=False)
                views.append(Image.frombytes('RGB', (pix.width, pix.height), pix.samples).convert('RGBA'))
    assert len(views) == 2
    category = 'firewall' if model.startswith('mcsr') else 'industrial'
    folder = ROOT / f'public/assets/products/{category}/reviewed/{model}'
    folder.mkdir(parents=True, exist_ok=True)
    for side, view in zip(('front', 'rear'), views):
        view.thumbnail((1050, 1050), Image.Resampling.LANCZOS)
        transparent = model == 'mcsrb1'
        canvas = Image.new('RGBA', (1200, 1200), (255, 255, 255, 0) if transparent else 'white')
        canvas.alpha_composite(view, ((1200 - view.width) // 2, (1200 - view.height) // 2))
        output = canvas if transparent else canvas.convert('RGB')
        output.save(folder / f'{side}.webp', 'WEBP', quality=92, method=4)
    print(model, 'front / rear rendered')
