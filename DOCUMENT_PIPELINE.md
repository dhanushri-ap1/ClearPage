# ClearPage — Document Intelligence Pipeline Specification

## 1. Overview
The Document Intelligence Pipeline accepts digital PDFs, scanned PDFs, textbook photographs, and whiteboard images. It transforms unstructured binary files into a structured, hierarchical document tree with layout awareness, mathematical notation preservation, tabular integrity, and visual figure analysis.

---

## 2. Ingestion Stages & Status Transitions

```
[UPLOADED] ──► [VALIDATING] ──► [EXTRACTING] ──► [OCR_PROCESSING]
     │
     ▼
[STRUCTURING] ──► [CHUNKING] ──► [EMBEDDING] ──► [INDEXING] ──► [COMPLETED]
                                                                     │
                                                 (On Error) ──►  [FAILED]
```

1. **`UPLOADED`**: File received and validated (size <= 20MB, supported types: PDF, PNG, JPG, JPEG).
2. **`VALIDATING`**: Integrity check, MIME validation, format inspection.
3. **`EXTRACTING`**: PyMuPDF (`fitz`) text, layout blocks, font sizes, bounding boxes, vector drawings.
4. **`OCR_PROCESSING`**: Triggered automatically if text density is below threshold (< 50 words/page) or file is an image. Extracts text with confidence scores.
5. **`STRUCTURING`**: Reconstructs hierarchy (Document Title -> Chapter -> Section -> Subheading -> Paragraphs/Lists/Tables/Equations).
6. **`CHUNKING`**: Semantic boundary chunking (200-500 tokens), preserving heading path and parent section.
7. **`EMBEDDING`**: Computes dense vector embeddings for text chunks and figure descriptions.
8. **`INDEXING`**: Writes chunks and vectors into `document_chunks` table with full-text search tsvectors.
9. **`COMPLETED`**: Document is fully indexed and ready for adaptive reading, RAG, and video generation.

---

## 3. Layout Extraction & Block Modeling

Each page is parsed into structured blocks:
- **`heading`**: Hierarchy level 1 to 4 based on font size, boldness, and numbering schemes (e.g. "Chapter 2", "2.1").
- **`paragraph`**: Body text with reading order preserved.
- **`list_item`**: Ordered and unordered list elements.
- **`table`**: Extracted with row/column structure, cell values, and headers preserved.
- **`equation`**: Math expressions extracted into LaTeX representations (e.g. `$E = mc^2$`).
- **`figure`**: Cropped bounding box of images/charts, stored as PNG.

---

## 4. Multimodal Figure & Diagram Analysis

For every identified figure or diagram:
1. Crop image from the page canvas.
2. Send to Vision-Language Model (`gemini-1.5-flash` with prompt):
   - Short caption.
   - Detailed educational description.
   - Key labels and text visible in the diagram.
   - Scientific/conceptual relationships between elements.
   - Educational objective of the graphic.
3. Save output to `document_figures` table. Figure descriptions are indexed into the RAG vector store so diagram knowledge is fully searchable by text queries.
