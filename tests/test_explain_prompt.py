"""Tests for the explain-code prompt shared by every provider.

Strings only -- no provider is contacted. All four providers build their
explain request with plainbook.ai_common.build_explain_prompt, so the audience
and level wording pinned down here is what every model sees.
"""

import pytest
from plainbook.ai_common import (
    EXPLANATION_AUDIENCES, DEFAULT_EXPLANATION_AUDIENCE, DEFAULT_EXPLANATION_DETAIL_LEVEL,
    build_explain_prompt, normalize_explanation_audience, normalize_explanation_level,
)


def _prompt(**kwargs):
    return build_explain_prompt("df = load()", "x = df.a.mean()", "Average of a", **kwargs)


@pytest.mark.parametrize("audience", sorted(EXPLANATION_AUDIENCES))
def test_each_audience_reaches_the_prompt(audience):
    prompt = _prompt(audience=audience)
    assert "AUDIENCE:" in prompt
    assert EXPLANATION_AUDIENCES[audience] in prompt
    # Only that audience's description, not the others'.
    for other in set(EXPLANATION_AUDIENCES) - {audience}:
        assert EXPLANATION_AUDIENCES[other] not in prompt


def test_everyone_asks_for_plain_language_without_code():
    text = EXPLANATION_AUDIENCES['everyone']
    assert "plain, everyday language" in text
    assert "Do not mention Python" in text


def test_default_audience_is_plain_language():
    assert DEFAULT_EXPLANATION_AUDIENCE == 'everyone'
    assert EXPLANATION_AUDIENCES['everyone'] in _prompt()


def test_unknown_audience_falls_back_to_default():
    assert normalize_explanation_audience('martians') == DEFAULT_EXPLANATION_AUDIENCE
    assert normalize_explanation_audience(None) == DEFAULT_EXPLANATION_AUDIENCE
    assert EXPLANATION_AUDIENCES[DEFAULT_EXPLANATION_AUDIENCE] in _prompt(audience='martians')


@pytest.mark.parametrize("given, expected", [
    (1, 1), (4, 4), ("3", 3), (0, 1), (9, 4), (None, DEFAULT_EXPLANATION_DETAIL_LEVEL),
    ("lots", DEFAULT_EXPLANATION_DETAIL_LEVEL),
])
def test_level_is_clamped(given, expected):
    assert normalize_explanation_level(given) == expected


def test_level_bullets_and_latex_options():
    assert "BRIEF" in _prompt(level=1)
    assert "line-by-line" in _prompt(level=4)
    assert "bullet points" in _prompt(use_bullets=True)
    assert "bullet points" not in _prompt(use_bullets=False)
    assert "Use LaTeX" in _prompt(use_latex=True)
    assert "Avoid using LaTeX" in _prompt(use_latex=False)


def test_code_and_description_are_included():
    prompt = _prompt()
    assert "CODE TO EXPLAIN:\nx = df.a.mean()" in prompt
    assert "Average of a" in prompt
