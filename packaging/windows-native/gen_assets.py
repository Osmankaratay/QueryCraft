#!/usr/bin/env python3
import os
import struct
import sys

def detect_mime(path: str) -> str:
    lower = path.lower()
    if lower.endswith('.html') or lower.endswith('.htm'):
        return 'text/html; charset=utf-8'
    if lower.endswith('.js') or lower.endswith('.mjs'):
        return 'application/javascript; charset=utf-8'
    if lower.endswith('.css'):
        return 'text/css; charset=utf-8'
    if lower.endswith('.wasm'):
        return 'application/wasm'
    if lower.endswith('.json') or lower.endswith('.webmanifest'):
        return 'application/json; charset=utf-8'
    if lower.endswith('.png'):
        return 'image/png'
    if lower.endswith('.svg'):
        return 'image/svg+xml'
    if lower.endswith('.ico'):
        return 'image/x-icon'
    if lower.endswith('.jpg') or lower.endswith('.jpeg'):
        return 'image/jpeg'
    if lower.endswith('.woff2'):
        return 'font/woff2'
    if lower.endswith('.woff'):
        return 'font/woff'
    return 'application/octet-stream'

def build_ico(png_path: str, ico_path: str) -> None:
    with open(png_path, 'rb') as f:
        png_bytes = f.read()
    # Read PNG width/height from IHDR chunk (bytes 16..24)
    w, h = struct.unpack('>II', png_bytes[16:24])
    bw = 0 if w >= 256 else w
    bh = 0 if h >= 256 else h
    header = struct.pack('<HHH', 0, 1, 1)
    entry = struct.pack('<BBBBHHII', bw, bh, 0, 0, 1, 32, len(png_bytes), 6 + 16)
    with open(ico_path, 'wb') as out:
        out.write(header + entry + png_bytes)

def generate_embedded_assets(dist_dir: str, out_header: str) -> None:
    files = []
    for root, dirs, filenames in os.walk(dist_dir):
        dirs[:] = sorted(d for d in dirs if not d.startswith('.'))
        for name in sorted(filenames):
            lower = name.lower()
            if lower.endswith('.apk') or lower.endswith('.exe'):
                continue
            full = os.path.join(root, name)
            rel = '/' + os.path.relpath(full, dist_dir).replace(os.sep, '/')
            files.append((rel, full))

    with open(out_header, 'w', encoding='utf-8') as out:
        out.write('#ifndef QUERYCRAFT_EMBEDDED_ASSETS_H\n')
        out.write('#define QUERYCRAFT_EMBEDDED_ASSETS_H\n\n')
        out.write('#include <stddef.h>\n\n')
        out.write('typedef struct {\n')
        out.write('    const char* path;\n')
        out.write('    const char* mime;\n')
        out.write('    const unsigned char* data;\n')
        out.write('    size_t size;\n')
        out.write('} EmbeddedAsset;\n\n')

        entries = []
        for idx, (rel, full) in enumerate(files):
            with open(full, 'rb') as f:
                raw = f.read()
            var_name = f'asset_data_{idx}'
            out.write(f'static const unsigned char {var_name}[] = {{\n')
            for offset in range(0, len(raw), 16):
                chunk = raw[offset:offset + 16]
                out.write('    ' + ','.join(f'0x{b:02x}' for b in chunk) + ',\n')
            if len(raw) == 0:
                out.write('    0x00\n')
            out.write('};\n\n')
            entries.append((rel, detect_mime(rel), var_name, len(raw)))

        out.write('static const EmbeddedAsset EMBEDDED_ASSETS[] = {\n')
        for rel, mime, var_name, size in entries:
            out.write(f'    {{"{rel}", "{mime}", {var_name}, {size}}},\n')
        out.write('};\n\n')
        out.write(f'static const size_t EMBEDDED_ASSET_COUNT = {len(entries)};\n\n')
        out.write('#endif\n')

if __name__ == '__main__':
    dist_dir = sys.argv[1]
    png_icon = sys.argv[2]
    out_header = sys.argv[3]
    out_ico = sys.argv[4]
    build_ico(png_icon, out_ico)
    generate_embedded_assets(dist_dir, out_header)
