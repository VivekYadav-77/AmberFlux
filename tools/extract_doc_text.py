from __future__ import annotations

import re
import struct
import sys
from pathlib import Path

import olefile


def u16(data: bytes, offset: int) -> int:
    return struct.unpack_from("<H", data, offset)[0]


def u32(data: bytes, offset: int) -> int:
    return struct.unpack_from("<I", data, offset)[0]


def fib_fc_lcb_offset(word_document: bytes) -> tuple[int, int]:
    offset = 0x20
    csw = u16(word_document, offset)
    offset += 2 + (csw * 2)
    cslw = u16(word_document, offset)
    offset += 2 + (cslw * 4)
    cb_rg_fc_lcb = u16(word_document, offset)
    return offset + 2, cb_rg_fc_lcb


def extract_text(doc_path: Path) -> str:
    with olefile.OleFileIO(doc_path) as ole:
        word_document = ole.openstream("WordDocument").read()
        flags = u16(word_document, 0x0A)
        table_stream_name = "1Table" if flags & 0x0200 else "0Table"
        table_stream = ole.openstream(table_stream_name).read()

    fc_lcb_start, pair_count = fib_fc_lcb_offset(word_document)
    if pair_count <= 66:
        raise RuntimeError("Document is missing the Word piece table pointer.")

    fc_clx = u32(word_document, fc_lcb_start + 66 * 8)
    lcb_clx = u32(word_document, fc_lcb_start + 66 * 8 + 4)
    clx = table_stream[fc_clx : fc_clx + lcb_clx]

    pos = 0
    pcdt = None
    while pos < len(clx):
        marker = clx[pos]
        pos += 1
        if marker == 0x01:
            skip = u16(clx, pos)
            pos += 2 + skip
        elif marker == 0x02:
            size = u32(clx, pos)
            pos += 4
            pcdt = clx[pos : pos + size]
            break
        else:
            raise RuntimeError(f"Unexpected CLX marker: 0x{marker:02x}")

    if not pcdt:
        fallback = word_document.decode("cp1252", errors="ignore")
        start = fallback.find("Backend Internship Assignment")
        end = fallback.find("---***---", start)
        if start != -1:
            text = fallback[start : end + len("---***---") if end != -1 else None]
            text = text.replace("\r", "\n")
            text = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f]", "", text)
            text = re.sub(r"\n{3,}", "\n\n", text)
            return "\n".join(line.rstrip() for line in text.splitlines()).strip()
        raise RuntimeError("Could not find Word piece table.")

    piece_count = (len(pcdt) - 4) // 12
    cp_offsets = [u32(pcdt, i * 4) for i in range(piece_count + 1)]
    pcd_start = 4 * (piece_count + 1)

    chunks: list[str] = []
    for i in range(piece_count):
        cp_start = cp_offsets[i]
        cp_end = cp_offsets[i + 1]
        char_count = cp_end - cp_start
        pcd = pcdt[pcd_start + i * 8 : pcd_start + (i + 1) * 8]
        fc_value = u32(pcd, 2)
        compressed = bool(fc_value & 0x40000000)
        fc = fc_value & 0x3FFFFFFF
        if compressed:
            byte_start = fc // 2
            raw = word_document[byte_start : byte_start + char_count]
            chunks.append(raw.decode("cp1252", errors="ignore"))
        else:
            byte_start = fc
            raw = word_document[byte_start : byte_start + char_count * 2]
            chunks.append(raw.decode("utf-16le", errors="ignore"))

    text = "".join(chunks)
    text = text.replace("\r", "\n").replace("\x07", "\n")
    text = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f]", "", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    text = "\n".join(line.rstrip() for line in text.splitlines())
    return text.strip()


def main() -> None:
    if len(sys.argv) != 3:
        raise SystemExit("Usage: extract_doc_text.py input.doc output.txt")
    source = Path(sys.argv[1])
    target = Path(sys.argv[2])
    target.write_text(extract_text(source), encoding="utf-8")


if __name__ == "__main__":
    main()
