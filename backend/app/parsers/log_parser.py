import re
from datetime import datetime
from typing import Any, Dict, List, Optional

# Matches: 2024-01-15 12:30:45,123 - source - LEVEL - message
# e.g. Python logging.basicConfig default format
_PATTERN_PYTHON = re.compile(
    r"^(?P<timestamp>\d{4}-\d{2}-\d{2}[\sT]\d{2}:\d{2}:\d{2}(?:[,\.]\d+)?)"
    r"\s*-\s*(?P<source>\S+)"
    r"\s*-\s*(?P<level>DEBUG|INFO|WARNING|WARN|ERROR|CRITICAL)"
    r"\s*-\s*(?P<message>.+)$",
    re.IGNORECASE,
)

# Matches: 2024-01-15T12:30:45 [LEVEL] message
# e.g. common app/server log format
_PATTERN_BRACKET = re.compile(
    r"^(?P<timestamp>\d{4}-\d{2}-\d{2}[\sT]\d{2}:\d{2}:\d{2}(?:[,\.]\d+)?)"
    r"\s+\[(?P<level>DEBUG|INFO|WARNING|WARN|ERROR|CRITICAL)\]"
    r"(?:\s+(?P<source>\S+):)?"
    r"\s*(?P<message>.+)$",
    re.IGNORECASE,
)

# Matches: LEVEL: message  (no timestamp, no source)
_PATTERN_SIMPLE = re.compile(
    r"^(?P<level>DEBUG|INFO|WARNING|WARN|ERROR|CRITICAL)\s*:\s*(?P<message>.+)$",
    re.IGNORECASE,
)

_TIMESTAMP_FORMATS = [
    "%Y-%m-%d %H:%M:%S,%f",
    "%Y-%m-%d %H:%M:%S.%f",
    "%Y-%m-%d %H:%M:%S",
    "%Y-%m-%dT%H:%M:%S,%f",
    "%Y-%m-%dT%H:%M:%S.%f",
    "%Y-%m-%dT%H:%M:%S",
]


def _parse_timestamp(raw: str) -> Optional[datetime]:
    for fmt in _TIMESTAMP_FORMATS:
        try:
            return datetime.strptime(raw.strip(), fmt)
        except ValueError:
            continue
    return None


def _parse_line(line: str) -> Dict[str, Any]:
    for pattern in (_PATTERN_PYTHON, _PATTERN_BRACKET, _PATTERN_SIMPLE):
        match = pattern.match(line.strip())
        if match:
            groups = match.groupdict() # Named groups from regex
            return {
                "timestamp": _parse_timestamp(groups["timestamp"]) if groups.get("timestamp") else None,
                "level": groups.get("level", "").upper() or None,
                "source": groups.get("source") or None,
                "message": groups.get("message", "").strip(),
                "raw_line": line,
            }

    return {
        "timestamp": None,
        "level": None,
        "source": None,
        "message": line.strip(),
        "raw_line": line,
    }


def parse_log_lines(lines: List[str]) -> List[Dict[str, Any]]:
    return [_parse_line(line) for line in lines if line.strip()]
