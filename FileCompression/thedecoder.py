"""Utilities for decoding run-length encoded strings."""


def decode(s: str) -> str:
    """Decode text where ~ marks a packed run."""
    result = []
    i = 0

    while i < len(s):
        if s[i] == "~":
            char = s[i + 1]
            count = int(s[i + 2])
            result.append(char * count)
            i += 3
        else:
            result.append(s[i])
            i += 1
    return "".join(result)
