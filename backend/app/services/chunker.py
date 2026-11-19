from pydantic import BaseModel
from app.services.document_extractor import ExtractedBlock


class DocumentChunk(BaseModel):
    chunk_id: str
    document_id: str
    page_number: int
    parent_section: str
    heading_path: str
    text: str
    token_count: int
    block_indices: list[int] = []


class ConceptAwareChunker:
    @staticmethod
    def chunk_document(
        document_id: str,
        blocks: list[ExtractedBlock],
        target_tokens: int = 350,
        max_tokens: int = 500,
    ) -> list[DocumentChunk]:
        chunks: list[DocumentChunk] = []
        current_heading_path = "Introduction"
        current_section = "General"
        accumulated_text = []
        accumulated_tokens = 0
        current_page = 1
        chunk_counter = 0

        for idx, block in enumerate(blocks):
            # Update heading context hierarchy
            if block.block_type == "heading":
                if block.level == 1:
                    current_section = block.text
                    current_heading_path = block.text
                elif block.level == 2:
                    current_heading_path = f"{current_section} > {block.text}"
                else:
                    current_heading_path = f"{current_heading_path} > {block.text}"

            # Word approximation for tokens (approx 1 token ~= 0.75 words, or 1.33 words/token)
            approx_tokens = max(1, int(len(block.text.split()) * 1.3))

            # If adding this block exceeds target and we have accumulated enough, flush chunk
            if accumulated_tokens + approx_tokens > max_tokens and accumulated_text:
                chunk_id = f"chunk_{document_id}_{chunk_counter}"
                chunks.append(
                    DocumentChunk(
                        chunk_id=chunk_id,
                        document_id=document_id,
                        page_number=current_page,
                        parent_section=current_section,
                        heading_path=current_heading_path,
                        text=" ".join(accumulated_text),
                        token_count=accumulated_tokens,
                    )
                )
                chunk_counter += 1
                accumulated_text = []
                accumulated_tokens = 0

            accumulated_text.append(block.text)
            accumulated_tokens += approx_tokens
            current_page = block.page_number

        # Flush any remaining text
        if accumulated_text:
            chunk_id = f"chunk_{document_id}_{chunk_counter}"
            chunks.append(
                DocumentChunk(
                    chunk_id=chunk_id,
                    document_id=document_id,
                    page_number=current_page,
                    parent_section=current_section,
                    heading_path=current_heading_path,
                    text=" ".join(accumulated_text),
                    token_count=accumulated_tokens,
                )
            )

        return chunks
