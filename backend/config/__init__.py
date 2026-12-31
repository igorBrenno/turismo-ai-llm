import sys

# Os prints do backend usam emoji; sem UTF-8 o Windows (cp1252) lança UnicodeEncodeError.
# Fica aqui porque todo ponto de entrada (main.py, testes, scripts) importa algo de config.
for _stream in (sys.stdout, sys.stderr):
    if hasattr(_stream, "reconfigure"):
        _stream.reconfigure(encoding="utf-8", errors="replace")
