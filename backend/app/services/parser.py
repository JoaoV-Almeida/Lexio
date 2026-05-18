import io
import re
from typing import Dict, Any, List, Tuple
import pdfplumber
from docx import Document as DocxDocument
import pytesseract
from PIL import Image

class DocumentParser:
    @staticmethod
    def parse_pdf(file_bytes: bytes) -> str:
        """Parses PDF content using pdfplumber, with a fallback to OCR for scanned PDFs."""
        text_content = []
        with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
            for page_num, page in enumerate(pdf.pages):
                page_text = page.extract_text()
                if page_text and page_text.strip():
                    text_content.append(page_text)
                else:
                    # Fallback to OCR for scanned/empty page
                    try:
                        # Convert PDF page to image
                        im = page.to_image(resolution=150).original
                        ocr_text = pytesseract.image_to_string(im)
                        if ocr_text.strip():
                            text_content.append(f"[OCR PAGE {page_num + 1}]\n{ocr_text}")
                    except Exception as e:
                        text_content.append(f"[Parsing Error on page {page_num + 1}: {str(e)}]")
                        
        return "\n\n".join(text_content)

    @staticmethod
    def parse_docx(file_bytes: bytes) -> str:
        """Parses Microsoft Word DOCX content."""
        doc = DocxDocument(io.BytesIO(file_bytes))
        full_text = []
        for para in doc.paragraphs:
            if para.text.strip():
                full_text.append(para.text)
        
        # Also extract text from tables
        for table in doc.tables:
            for row in table.rows:
                row_text = [cell.text.strip() for cell in row.cells if cell.text.strip()]
                if row_text:
                    full_text.append(" | ".join(row_text))
                    
        return "\n\n".join(full_text)

    @staticmethod
    def extract_metadata(text: str) -> Dict[str, Any]:
        """
        Advanced heuristic meta-data extraction.
        Identifies Parties, Dates, Agreement Type, and Governing Law.
        """
        metadata = {
            "parties": [],
            "effective_date": None,
            "governing_law": None,
            "contract_type": "Unknown Agreement"
        }
        
        # Find contract type from first 500 characters
        header = text[:800].lower()
        if "non-disclosure" in header or "nda" in header:
            metadata["contract_type"] = "Non-Disclosure Agreement (NDA)"
        elif "service agreement" in header or "services agreement" in header:
            metadata["contract_type"] = "Master Services Agreement (MSA)"
        elif "employment" in header:
            metadata["contract_type"] = "Employment Agreement"
        elif "lease" in header:
            metadata["contract_type"] = "Lease Agreement"
        elif "license agreement" in header:
            metadata["contract_type"] = "Software License Agreement"

        # Heuristic effective date search
        date_pattern = r"(effective\s+as\s+of|dated|this\s+agreement\s+is\s+entered\s+into\s+on)\s+([A-Za-z]+\s+\d{1,2},\s+\d{4}|\d{1,2}\s+[A-Za-z]+\s+\d{4}|\d{2}/\d{2}/\d{4})"
        date_match = re.search(date_pattern, text[:1500], re.IGNORECASE)
        if date_match:
            metadata["effective_date"] = date_match.group(2)

        # Heuristic governing law search
        law_pattern = r"(governed\s+by|construed\s+in\s+accordance\s+with)\s+the\s+laws\s+of\s+(the\s+State\s+of\s+)?([A-Za-z\s]+)(,|\.|\b)"
        law_match = re.search(law_pattern, text, re.IGNORECASE)
        if law_match:
            metadata["governing_law"] = law_match.group(3).strip()

        # Heuristic party detection (e.g. "between X and Y")
        party_pattern = r"between\s+([A-Z][a-zA-Z0-9\s,\.\(\)]+?)\s+and\s+([A-Z][a-zA-Z0-9\s,\.\(\)]+?)(,\s*each|\.|\b)"
        party_match = re.search(party_pattern, text[:2000])
        if party_match:
            metadata["parties"] = [
                party_match.group(1).strip().replace("\n", " "),
                party_match.group(2).strip().replace("\n", " ")
            ]

        return metadata

    @staticmethod
    def chunk_document(text: str, chunk_size: int = 1200, overlap: int = 200) -> List[str]:
        """
        Splits legal text into overlapping chunks, taking care not to cut through
        sentences or numbered legal clauses (e.g. 'Section 4.1').
        """
        # Split text by sections/paragraphs first
        paragraphs = text.split("\n\n")
        chunks = []
        current_chunk = ""

        for para in paragraphs:
            para = para.strip()
            if not para:
                continue
                
            # If a single paragraph is too large, split it by sentences
            if len(para) > chunk_size:
                sentences = re.split(r'(?<!\w\.\w.)(?<![A-Z][a-z]\.)(?<=\.|\?)\s', para)
                for sentence in sentences:
                    if len(current_chunk) + len(sentence) + 1 <= chunk_size:
                        current_chunk += (" " + sentence if current_chunk else sentence)
                    else:
                        if current_chunk:
                            chunks.append(current_chunk)
                        # Build overlap if possible
                        current_chunk = sentence[-overlap:] if len(sentence) > overlap else sentence
            else:
                if len(current_chunk) + len(para) + 2 <= chunk_size:
                    current_chunk += ("\n\n" + para if current_chunk else para)
                else:
                    if current_chunk:
                        chunks.append(current_chunk)
                    # Start new chunk with overlap
                    overlap_start = max(0, len(current_chunk) - overlap)
                    current_chunk = current_chunk[overlap_start:] + "\n\n" + para

        if current_chunk:
            chunks.append(current_chunk)

        return chunks
