---
name: pdf-extract
description: Extract text and tables from PDF files, fill forms, and merge documents. Use when the user mentions PDFs, forms, or document extraction.
license: MIT
compatibility: Requires Python 3.9+ and pip. Network access for package install.
allowed-tools: bash read write
metadata:
  author: sample
  version: "1.0"
---

# PDF Extract Skill

This skill extracts text and tables from PDF files and can fill PDF forms
with structured data.

## Capabilities

- Extract text from scanned and digital PDFs
- Fill PDF forms with structured data
- Merge multiple PDFs into one document

## Requirements

- Python 3.9 or newer
- pip install pypdf reportlab

## Usage

Run the extraction script with the input PDF path as the first argument. The
script prints extracted text to stdout and writes tables to a JSON file.

## Limitations

- Scanned PDFs require OCR, which is not included in this skill.
- Encrypted PDFs are not supported.

```bash
pip install pypdf reportlab
python scripts/extract.py input.pdf
```
