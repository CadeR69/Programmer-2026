"""Run-length encoding utility."""


def encode(s: str) -> str:
    """Return a run-length-encoded representation of *s*."""
    result = []
    n = len(s)
    i = 0
    while i < n:
        count = 1
        while i + 1 < n and s[i] == s[i + 1] and count < 9:
            count += 1
            i += 1
        if count >= 4 or s[i] == "~":
            result.append("~")
            result.append(s[i])
            result.append(str(count))
        else:
            result.append(s[i] * count)
        i += 1
    return "".join(result)