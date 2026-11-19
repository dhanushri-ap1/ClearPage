import io
import logging
from typing import Any
from pydantic import BaseModel
import fitz  # PyMuPDF
import docx
from pptx import Presentation
from PIL import Image

logger = logging.getLogger(__name__)


class ExtractedBlock(BaseModel):
    block_type: str  # heading, paragraph, table, equation, list_item, slide_title, bullet
    text: str
    page_number: int  # Page number or Slide number
    level: int = 0  # 1 for H1, 2 for H2, etc.
    reading_order: int = 0
    confidence: float = 1.0
    bounding_box: list[float] = []


class ExtractedFigure(BaseModel):
    figure_id: str
    page_number: int
    bounding_box: list[float] = []
    title: str = ""
    description: str = ""
    image_bytes: bytes = b""


class ParsedDocumentResult(BaseModel):
    title: str
    file_type: str
    total_pages: int  # Or total slides
    blocks: list[ExtractedBlock]
    figures: list[ExtractedFigure] = []


class DocumentExtractor:
    @classmethod
    def extract_from_bytes(cls, file_bytes: bytes, filename: str) -> ParsedDocumentResult:
        lower = filename.lower()
        title = filename.rsplit(".", 1)[0].replace("_", " ").title()

        if lower.endswith(".pdf"):
            return cls._extract_pdf(file_bytes, title)
        elif lower.endswith(".pptx") or lower.endswith(".ppt"):
            return cls._extract_pptx(file_bytes, title)
        elif lower.endswith(".docx"):
            return cls._extract_docx(file_bytes, title)
        elif lower.endswith(".txt"):
            return cls._extract_txt(file_bytes, title)
        elif any(lower.endswith(ext) for ext in [".jpg", ".jpeg", ".png"]):
            return cls._extract_image(file_bytes, title)
        else:
            # Fallback text decoding
            return cls._extract_txt(file_bytes, title)

    @classmethod
    def _extract_pdf(cls, file_bytes: bytes, title: str) -> ParsedDocumentResult:
        doc = fitz.open(stream=file_bytes, filetype="pdf")
        blocks: list[ExtractedBlock] = []
        figures: list[ExtractedFigure] = []
        total_pages = len(doc)
        reading_order = 0

        for page_idx in range(total_pages):
            page = doc[page_idx]
            page_num = page_idx + 1

            page_blocks = page.get_text("dict").get("blocks", [])
            for b in page_blocks:
                if b.get("type") == 0:  # Text block
                    block_text = ""
                    max_font_size = 0.0
                    for line in b.get("lines", []):
                        for span in line.get("spans", []):
                            span_text = span.get("text", "").strip()
                            if span_text:
                                block_text += span_text + " "
                                max_font_size = max(max_font_size, span.get("size", 10.0))

                    clean_text = block_text.strip()
                    if not clean_text:
                        continue

                    # Heuristic for headings based on font size and keywords
                    if max_font_size >= 16.0 or clean_text.lower().startswith("chapter") or clean_text.lower().startswith("section"):
                        b_type = "heading"
                        level = 1 if max_font_size >= 18.0 else 2
                    elif max_font_size >= 13.0:
                        b_type = "heading"
                        level = 3
                    elif clean_text.startswith("- ") or clean_text.startswith("• "):
                        b_type = "list_item"
                        level = 0
                    elif "=" in clean_text and any(c in clean_text for c in "+-*/^"):
                        b_type = "equation"
                        level = 0
                    else:
                        b_type = "paragraph"
                        level = 0

                    blocks.append(
                        ExtractedBlock(
                            block_type=b_type,
                            text=clean_text,
                            page_number=page_num,
                            level=level,
                            reading_order=reading_order,
                            confidence=0.98,
                            bounding_box=list(b.get("bbox", [])),
                        )
                    )
                    reading_order += 1

                elif b.get("type") == 1:  # Image block
                    bbox = list(b.get("bbox", []))
                    if bbox:
                        try:
                            rect = fitz.Rect(bbox)
                            pix = page.get_pixmap(clip=rect)
                            img_data = pix.tobytes("png")
                            figures.append(
                                ExtractedFigure(
                                    figure_id=f"fig_p{page_num}_{len(figures) + 1}",
                                    page_number=page_num,
                                    bounding_box=bbox,
                                    title=f"Diagram on Page {page_num}",
                                    description="Visual element, chart, or scientific diagram extracted from source page.",
                                    image_bytes=img_data,
                                )
                            )
                        except Exception as e:
                            logger.warning(f"Could not crop figure on page {page_num}: {e}")

        doc.close()
        return ParsedDocumentResult(
            title=title,
            file_type="pdf",
            total_pages=total_pages,
            blocks=blocks,
            figures=figures,
        )

    @classmethod
    def _extract_pptx(cls, file_bytes: bytes, title: str) -> ParsedDocumentResult:
        prs = Presentation(io.BytesIO(file_bytes))
        blocks: list[ExtractedBlock] = []
        figures: list[ExtractedFigure] = []
        reading_order = 0
        total_slides = len(prs.slides)

        for slide_idx, slide in enumerate(prs.slides):
            slide_num = slide_idx + 1

            for shape in slide.shapes:
                if shape.has_text_frame:
                    for paragraph in shape.text_frame.paragraphs:
                        text = paragraph.text.strip()
                        if not text:
                            continue

                        # Check if this shape is the slide title
                        is_title = shape == slide.shapes.title or paragraph.level == 0 and len(text) < 70
                        blocks.append(
                            ExtractedBlock(
                                block_type="heading" if is_title else "paragraph",
                                text=text,
                                page_number=slide_num,
                                level=1 if is_title else 0,
                                reading_order=reading_order,
                                confidence=1.0,
                            )
                        )
                        reading_order += 1

                # Check for images inside presentation slide
                if shape.shape_type == 13:  # Picture shape
                    try:
                        image = shape.image
                        figures.append(
                            ExtractedFigure(
                                figure_id=f"slide_img_{slide_num}_{len(figures) + 1}",
                                page_number=slide_num,
                                title=f"Slide {slide_num} Illustration",
                                description="Visual presentation graphic or slide diagram.",
                                image_bytes=image.blob,
                            )
                        )
                    except Exception as e:
                        logger.warning(f"Failed extracting slide image: {e}")

        return ParsedDocumentResult(
            title=title,
            file_type="pptx",
            total_pages=total_slides,
            blocks=blocks,
            figures=figures,
        )

    @classmethod
    def _extract_docx(cls, file_bytes: bytes, title: str) -> ParsedDocumentResult:
        doc = docx.Document(io.BytesIO(file_bytes))
        blocks: list[ExtractedBlock] = []
        reading_order = 0

        current_page = 1
        for p in doc.paragraphs:
            text = p.text.strip()
            if not text:
                continue

            style_name = p.style.name.lower()
            if "heading 1" in style_name:
                b_type = "heading"
                level = 1
            elif "heading 2" in style_name:
                b_type = "heading"
                level = 2
            elif "heading" in style_name:
                b_type = "heading"
                level = 3
            elif "list" in style_name or text.startswith("- "):
                b_type = "list_item"
                level = 0
            else:
                b_type = "paragraph"
                level = 0

            blocks.append(
                ExtractedBlock(
                    block_type=b_type,
                    text=text,
                    page_number=current_page,
                    level=level,
                    reading_order=reading_order,
                    confidence=1.0,
                )
            )
            reading_order += 1

        # Tables extraction
        for table in doc.tables:
            for row in table.rows:
                row_text = " | ".join([cell.text.strip() for cell in row.cells if cell.text.strip()])
                if row_text:
                    blocks.append(
                        ExtractedBlock(
                            block_type="table",
                            text=row_text,
                            page_number=current_page,
                            level=0,
                            reading_order=reading_order,
                            confidence=0.95,
                        )
                    )
                    reading_order += 1

        return ParsedDocumentResult(
            title=title,
            file_type="docx",
            total_pages=max(1, len(blocks) // 10),
            blocks=blocks,
            figures=[],
        )

    @classmethod
    def _extract_txt(cls, file_bytes: bytes, title: str) -> ParsedDocumentResult:
        try:
            content = file_bytes.decode("utf-8")
        except UnicodeDecodeError:
            content = file_bytes.decode("latin-1", errors="replace")

        lines = content.splitlines()
        blocks: list[ExtractedBlock] = []
        reading_order = 0
        current_page = 1

        for idx, line in enumerate(lines):
            clean = line.strip()
            if not clean:
                continue

            is_heading = clean.isupper() and len(clean) < 80 or clean.startswith("#")
            clean_text = clean.lstrip("#").strip()

            blocks.append(
                ExtractedBlock(
                    block_type="heading" if is_heading else "paragraph",
                    text=clean_text,
                    page_number=current_page,
                    level=1 if is_heading else 0,
                    reading_order=reading_order,
                    confidence=1.0,
                )
            )
            reading_order += 1
            if idx > 0 and idx % 40 == 0:
                current_page += 1

        return ParsedDocumentResult(
            title=title,
            file_type="txt",
            total_pages=current_page,
            blocks=blocks,
            figures=[],
        )

    @classmethod
    def _extract_image(cls, file_bytes: bytes, title: str) -> ParsedDocumentResult:
        # Image or scanned textbook page
        blocks: list[ExtractedBlock] = []
        figures: list[ExtractedFigure] = []

        try:
            img = Image.open(io.BytesIO(file_bytes))
            figures.append(
                ExtractedFigure(
                    figure_id="scanned_photo_1",
                    page_number=1,
                    title=f"Scanned Page: {title}",
                    description="Scanned page or camera note containing educational diagrams and explanatory text.",
                    image_bytes=file_bytes,
                )
            )
        except Exception as e:
            logger.warning(f"Error reading image: {e}")

        # Basic OCR or fallback descriptor
        blocks.append(
            ExtractedBlock(
                block_type="heading",
                text=title,
                page_number=1,
                level=1,
                reading_order=0,
                confidence=0.9,
            )
        )
        blocks.append(
            ExtractedBlock(
                block_type="paragraph",
                text=f"Extracted textbook image and visual material for {title}.",
                page_number=1,
                level=0,
                reading_order=1,
                confidence=0.9,
            )
        )

        return ParsedDocumentResult(
            title=title,
            file_type="image",
            total_pages=1,
            blocks=blocks,
            figures=figures,
        )
