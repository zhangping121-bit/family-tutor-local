"""Standalone schemas. Avoid imports from the main registry while it is being built."""
TOOLS = [
    ('preview_worksheet', '整卷预检，每行是题目 | 原答 | 参考答案，也支持单行等式和制表符，最多30题。只返回草稿，不保存。', {
        'lines': dict(type='string',minLength=1,maxLength=108000),
    }),
    ('practice_variants', '按卷号或全部待复习数学错题，生成可验算的整数四则变式草稿。核对后用 create_quiz 保存，给孩子看时隐藏答案。', {
        'paper': dict(type='string',minLength=1,maxLength=80),
        'count': dict(type='integer',minimum=1,maximum=30),
    }),
]
